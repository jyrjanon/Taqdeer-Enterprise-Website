(() => {
  const grid = document.getElementById("productGrid");
  const filters = document.getElementById("categoryFilters");
  const search = document.getElementById("productSearch");
  const empty = document.getElementById("emptyState");
  let category = "All";
  let allProducts = [];

  const safeImage = window.TaqdeerData.safeImage;
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  function renderFilters() {
    filters.innerHTML = window.TaqdeerData.categories.map(c =>
      `<button type="button" class="filter-button ${c === category ? "active" : ""}" data-category="${esc(c)}" aria-pressed="${c === category}">${esc(c === "All" ? "All Products" : c)}</button>`
    ).join("");
  }

  function productCard(p) {
    return `
      <article class="product-card${p.featured ? " is-featured" : ""}">
        <div class="product-card-image">
          <img src="${esc(safeImage(p.image))}" alt="${esc(p.name)}" loading="lazy" decoding="async">
          <span class="product-category">${esc(p.category)}</span>
          ${p.featured ? '<span class="product-featured"><span aria-hidden="true">✦</span> Featured</span>' : ""}
        </div>
        <div class="product-card-content">
          <div class="product-card-copy">
            <h3 title="${esc(p.name)}">${esc(p.name)}</h3>
            <p title="${esc(p.description)}">${esc(p.description)}</p>
          </div>
        </div>
      </article>`;
  }

  function renderProducts() {
    const query = search.value.trim().toLowerCase();
    const products = allProducts.filter(p =>
      p.active &&
      (category === "All" || p.category === category) &&
      `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(query)
    );
    grid.innerHTML = products.map(productCard).join("");
    empty.hidden = products.length !== 0;
  }

  function renderFeatured() {
    const active = allProducts.filter(p => p.active);
    const featured = active.filter(p => p.featured);
    const selection = (featured.length ? featured : active).slice(0, 4);
    const featuredGrid = document.getElementById("featuredGrid");
    if (featuredGrid) featuredGrid.innerHTML = selection.map(productCard).join("");
    const featuredSection = document.querySelector(".featured-section");
    if (featuredSection) featuredSection.hidden = selection.length === 0;
  }

  filters.addEventListener("click", event => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    category = button.dataset.category;
    renderFilters();
    renderProducts();
  });

  search.addEventListener("input", renderProducts);

  document.querySelectorAll("[data-home-category]").forEach(tile => {
    tile.addEventListener("click", () => {
      category = tile.dataset.homeCategory;
      search.value = "";
      renderFilters();
      renderProducts();
    });
  });

  const contact = document.getElementById("contactDetails");
  function renderContact(business) {
    const waNumber = String(business.whatsapp || "").replace(/\D/g, "");
    const waLink = waNumber ? `https://wa.me/${waNumber}?text=${encodeURIComponent(business.whatsappMessage || "")}` : "";
    const rows = [];
    if (business.phone) rows.push(`<p>Phone: <a href="tel:${esc(String(business.phone).replace(/[^\d+]/g, ""))}">${esc(business.phone)}</a></p>`);
    if (waLink) rows.push(`<p>WhatsApp: <a href="${esc(waLink)}" target="_blank" rel="noopener">${esc(business.whatsapp)}</a></p>`);
    if (business.email) rows.push(`<p>Email: <a href="mailto:${esc(business.email)}">${esc(business.email)}</a></p>`);
    if (business.address) rows.push(`<p class="office-address">${esc(business.address)}</p>`);
    contact.innerHTML = rows.join("");

    // Keep the search-engine business data (JSON-LD in index.html) in sync with the contact details
    const ld = document.getElementById("ldJson");
    if (ld) {
      try {
        const data = JSON.parse(ld.textContent);
        if (business.phone) data.telephone = String(business.phone);
        if (business.email) data.email = String(business.email);
        ld.textContent = JSON.stringify(data);
      } catch (err) { /* ignore */ }
    }

    // Floating WhatsApp button (only when a WhatsApp number is set)
    const waButton = document.getElementById("waFloat");
    if (waButton) {
      if (waLink) { waButton.href = waLink; waButton.hidden = false; }
      else waButton.hidden = true;
    }
  }
  renderContact(window.TAQDEER_CONFIG || {});
  window.TaqdeerData.loadBusiness().then(renderContact);

  document.getElementById("year").textContent = new Date().getFullYear();
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("mainNav");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  nav.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (link) {
      nav.querySelectorAll("a").forEach(item => item.classList.toggle("active", item === link));
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation");
    }
  });

  renderFilters();
  grid.innerHTML = '<p class="empty-state">Loading products…</p>';
  window.TaqdeerData.load().then(list => {
    allProducts = list;
    renderProducts();
    renderFeatured();
  });
})();
