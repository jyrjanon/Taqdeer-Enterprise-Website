(() => {
  const grid = document.getElementById("productGrid");
  const filters = document.getElementById("categoryFilters");
  const search = document.getElementById("productSearch");
  const empty = document.getElementById("emptyState");
  let category = "All";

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
          <img src="${esc(p.image || "")}" alt="${esc(p.name)}" loading="lazy" decoding="async">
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
    const products = window.TaqdeerData.getProducts().filter(p =>
      p.active &&
      (category === "All" || p.category === category) &&
      `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(query)
    );
    grid.innerHTML = products.map(productCard).join("");
    empty.hidden = products.length !== 0;
  }

  function renderFeatured() {
    const active = window.TaqdeerData.getProducts().filter(p => p.active);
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

  const business = window.TaqdeerData.getBusiness();
  const contact = document.getElementById("contactDetails");
  const rows = [];
  if (business.phone) rows.push(`<p>Phone: <a href="tel:${esc(business.phone)}">${esc(business.phone)}</a></p>`);
  if (business.whatsapp) rows.push(`<p>WhatsApp: <a href="https://wa.me/${esc(business.whatsapp.replace(/\D/g, ""))}" target="_blank" rel="noopener">${esc(business.whatsapp)}</a></p>`);
  if (business.email) rows.push(`<p>Email: <a href="mailto:${esc(business.email)}">${esc(business.email)}</a></p>`);
  rows.push(`<p class="office-address">${esc((!business.address || business.address === "Gandhidham, Gujarat, India") ? "NO 71, 72, Taqdeer Enterprise, Khanna Market, SRC Godown, near Takdir Chicken Shop, Ward 12B, Gandhidham, Gujarat 370201, India" : business.address)}</p>`);
  contact.innerHTML = rows.join("");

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
  renderProducts();
  renderFeatured();
})();
