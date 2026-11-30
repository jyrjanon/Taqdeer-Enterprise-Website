(() => {
  // Do not run inside someone else's page (clickjacking protection)
  if (window.top !== window.self) { document.documentElement.hidden = true; return; }

  const $ = id => document.getElementById(id);
  const A = window.TaqdeerData.admin;
  const safeImage = window.TaqdeerData.safeImage;
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  const views = {setup: $("setupView"), login: $("loginView"), app: $("adminView")};
  function show(name) {
    Object.entries(views).forEach(([key, el]) => { el.hidden = key !== name; });
    $("logoutBtn").hidden = name !== "app";
    if (name !== "app") $("userEmail").hidden = true;
  }

  if (!A.configured) { show("setup"); return; }

  const dialog = $("productDialog"), form = $("productForm");
  let products = [];
  let pickedImage = "";      // photo chosen from the computer (resized, stored as text)
  let existingImage = "";    // image of the product being edited

  // ---------- Errors in plain words ----------
  function friendly(err) {
    const code = err && err.code || "";
    if (code === "permission-denied") return "This account is not allowed to change data. Check the Firestore rules (see README).";
    if (code.includes("network")) return "No internet connection. Please try again.";
    if (code === "unavailable") return "Could not reach Firebase. Please try again.";
    return (err && err.message) || "Something went wrong. Please try again.";
  }
  function say(el, text, ok) { el.textContent = text || ""; el.classList.toggle("ok", !!ok); el.classList.toggle("error", !ok); }

  // ---------- Login ----------
  $("loginForm").addEventListener("submit", async e => {
    e.preventDefault();
    const btn = $("loginBtn"), msg = $("loginMessage");
    btn.disabled = true; say(msg, "");
    try { await A.signIn($("loginEmail").value.trim(), $("loginPassword").value); }
    catch (err) {
      const code = err.code || "";
      if (["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found", "auth/invalid-email"].includes(code)) say(msg, "Wrong email or password.");
      else if (code === "auth/too-many-requests") say(msg, "Too many attempts. Wait a few minutes or reset your password.");
      else say(msg, friendly(err));
    } finally { btn.disabled = false; }
  });

  $("resetBtn").addEventListener("click", async () => {
    const email = $("loginEmail").value.trim(), msg = $("loginMessage");
    if (!email) { say(msg, "Type your email above first, then tap “Forgot password?”."); return; }
    try { await A.resetPassword(email); }
    catch (err) { if (!["auth/user-not-found", "auth/invalid-email"].includes(err.code)) { say(msg, friendly(err)); return; } }
    say(msg, "If this email belongs to the admin account, a reset link has been sent.", true);
  });

  $("logoutBtn").addEventListener("click", () => A.signOut());

  // Automatic log out after 30 minutes without activity
  let idleTimer = null;
  const IDLE_MS = 30 * 60 * 1000;
  function resetIdle() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { A.signOut(); say($("loginMessage"), "You were logged out after 30 minutes of inactivity."); }, IDLE_MS);
  }
  ["click", "keydown", "touchstart", "mousemove"].forEach(ev => document.addEventListener(ev, () => { if (!views.app.hidden) resetIdle(); }, {passive: true}));

  A.onAuth(user => {
    if (user) {
      $("userEmail").textContent = user.email; $("userEmail").hidden = false;
      show("app");
      resetIdle();
      loadAll();
    } else {
      products = [];
      clearTimeout(idleTimer);
      show("login");
    }
  });

  // ---------- Load ----------
  async function loadAll() {
    try {
      products = await A.getProducts();
      say($("listMessage"), "");
    } catch (err) { say($("listMessage"), friendly(err)); }
    refresh();
    try {
      const b = await A.getBusiness();
      $("businessPhone").value = b.phone || "";
      $("businessWhatsapp").value = b.whatsapp || "";
      $("businessEmail").value = b.email || "";
      $("businessAddress").value = b.address || "";
    } catch (err) { /* contact form just stays empty */ }
  }

  function refresh() {
    $("totalProducts").textContent = products.length;
    $("visibleProducts").textContent = products.filter(p => p.active).length;
    $("categoryCount").textContent = new Set(products.map(p => p.category)).size;
    const q = $("adminSearch").value.trim().toLowerCase();
    const list = products.filter(p => `${p.name} ${p.category}`.toLowerCase().includes(q));
    $("adminProductRows").innerHTML = list.map(p => `<tr>
      <td><div class="admin-product"><img src="${esc(safeImage(p.image))}" alt=""><span>${esc(p.name)}</span></div></td>
      <td>${esc(p.category)}</td>
      <td><button class="status-pill ${p.active ? "" : "hidden"}" data-toggle="${esc(p.id)}" type="button">${p.active ? "Visible" : "Hidden"}</button></td>
      <td><div class="row-actions"><button data-edit="${esc(p.id)}" type="button">Edit</button><button class="delete-button" data-delete="${esc(p.id)}" type="button">Delete</button></div></td>
    </tr>`).join("");
    $("adminEmpty").hidden = products.length !== 0;
  }

  // ---------- Product list actions ----------
  $("adminSearch").addEventListener("input", refresh);

  $("adminProductRows").addEventListener("click", async e => {
    const edit = e.target.closest("[data-edit]"), del = e.target.closest("[data-delete]"), toggle = e.target.closest("[data-toggle]");
    const msg = $("listMessage");
    try {
      if (edit) openEdit(edit.dataset.edit);
      if (del) {
        const p = products.find(x => x.id === del.dataset.delete);
        if (p && confirm(`Delete “${p.name}”? This cannot be undone.`)) {
          await A.deleteProduct(p.id);
          products = products.filter(x => x.id !== p.id);
          refresh(); say(msg, "");
        }
      }
      if (toggle) {
        const p = products.find(x => x.id === toggle.dataset.toggle);
        if (p) { await A.setActive(p.id, !p.active); p.active = !p.active; refresh(); say(msg, ""); }
      }
    } catch (err) { say(msg, friendly(err)); }
  });

  $("seedBtn").addEventListener("click", async () => {
    const btn = $("seedBtn"); btn.disabled = true;
    try { await A.seedStarter(); await loadAll(); }
    catch (err) { say($("listMessage"), friendly(err)); }
    finally { btn.disabled = false; }
  });

  // ---------- Add / edit dialog ----------
  function setPreview(src) {
    const img = $("imagePreview");
    const safe = safeImage(src);
    img.src = safe; img.hidden = !safe;
  }

  function openNew() {
    form.reset();
    $("productId").value = ""; $("productActive").checked = true; $("productFeatured").checked = false;
    $("dialogTitle").textContent = "Add product"; $("dialogEyebrow").textContent = "NEW PRODUCT";
    say($("productMessage"), ""); pickedImage = ""; existingImage = ""; setPreview("");
    dialog.showModal();
  }

  function openEdit(id) {
    const p = products.find(x => x.id === id); if (!p) return;
    form.reset();
    $("productId").value = p.id; $("productName").value = p.name; $("productCategory").value = p.category;
    $("productDescription").value = p.description;
    $("productActive").checked = !!p.active; $("productFeatured").checked = !!p.featured;
    existingImage = p.image || ""; pickedImage = "";
    $("productImage").value = existingImage.startsWith("data:") ? "" : existingImage;   // uploaded photos are long text, don't show it
    setPreview(existingImage);
    $("dialogTitle").textContent = "Edit product"; $("dialogEyebrow").textContent = "UPDATE PRODUCT";
    say($("productMessage"), ""); dialog.showModal();
  }

  $("addProductBtn").addEventListener("click", openNew);
  $("closeDialog").addEventListener("click", () => dialog.close());
  $("cancelDialog").addEventListener("click", () => dialog.close());

  // Resize + compress the photo so it is small enough to store (~100–300 KB).
  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        for (const maxSide of [1000, 800, 600, 450]) {
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          for (const q of [0.82, 0.7, 0.55]) {
            const out = canvas.toDataURL("image/jpeg", q);
            if (out.length < 600000) return resolve(out);
          }
        }
        reject(new Error("This photo is too large. Please choose a smaller one."));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read this image file.")); };
      img.src = url;
    });
  }

  $("productImageFile").addEventListener("change", async e => {
    const file = e.target.files && e.target.files[0]; if (!file) return;
    const msg = $("productMessage"); say(msg, "Preparing photo…", true);
    try {
      pickedImage = await compressImage(file);
      setPreview(pickedImage); say(msg, "");
    } catch (err) { pickedImage = ""; e.target.value = ""; say(msg, err.message); }
  });

  $("productImage").addEventListener("input", e => {
    if (!pickedImage) setPreview(e.target.value.trim() || existingImage);
  });

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const msg = $("productMessage"), btn = $("saveProductBtn");
    const id = $("productId").value;
    const image = pickedImage || $("productImage").value.trim() || existingImage;
    if (!image) { say(msg, "Please choose a photo or paste an image link."); return; }
    if (!safeImage(image)) { say(msg, "The image link must start with https://"); return; }
    const data = {
      name: $("productName").value, category: $("productCategory").value, description: $("productDescription").value,
      image, active: $("productActive").checked, featured: $("productFeatured").checked
    };
    btn.disabled = true; say(msg, "Saving…", true);
    try {
      if (id) {
        const updated = await A.updateProduct(id, data);
        products = products.map(p => p.id === id ? {...p, ...updated} : p);
      } else {
        products = [await A.addProduct(data), ...products];
      }
      refresh(); dialog.close(); say(msg, "");
    } catch (err) { say(msg, friendly(err)); }
    finally { btn.disabled = false; }
  });

  // ---------- Contact details ----------
  $("businessForm").addEventListener("submit", async e => {
    e.preventDefault();
    const msg = $("businessMessage"), btn = $("businessBtn");
    btn.disabled = true; say(msg, "Saving…", true);
    try {
      await A.saveBusiness({
        phone: $("businessPhone").value.trim(), whatsapp: $("businessWhatsapp").value.trim(),
        email: $("businessEmail").value.trim(), address: $("businessAddress").value.trim()
      });
      say(msg, "Contact details saved. They are live on the website.", true);
    } catch (err) { say(msg, friendly(err)); }
    finally { btn.disabled = false; }
  });
})();
