/* ==========================================================================
   CampusKart Landing Page — Vanilla JavaScript Interactivity & Backend Sync
   ========================================================================== */

const inrNumberFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2
});

function formatINR(amount) {
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount < 0) return "₹0";
  return `₹${inrNumberFormatter.format(numericAmount)}`;
}

window.formatINR = formatINR;

const FALLBACK_PRODUCTS = [
  {
    id: 1,
    name: "Engineering Mathematics Book",
    category: "Books",
    price: 150,
    retailPrice: 450,
    condition: "Like New",
    location: "North Quad • First Year Engineering",
    seller: "Aarav Mehta",
    image: "assets/images/books-math.svg",
    description:
      "Clean copy covering calculus, matrices, differential equations, and transforms. No torn pages or heavy markings."
  },
  {
    id: 2,
    name: "Java Programming Book",
    category: "Books",
    price: 220,
    retailPrice: 650,
    condition: "Like New",
    location: "CS Block • Computer Science",
    seller: "Rohan Kulkarni",
    image: "assets/images/books-java.svg",
    description:
      "Comprehensive Java reference covering OOP, collections, exception handling, and multithreading. Great for semester exams and interviews."
  },
  {
    id: 3,
    name: "Scientific Calculator",
    category: "Calculators",
    price: 450,
    retailPrice: 1150,
    condition: "Mint",
    location: "Math Building • Applied Sciences",
    seller: "Aarav Mehta",
    image: "assets/images/calculator-graphing.jpg",
    description:
      "Exam-approved scientific calculator with crisp display, fresh battery, and protective slide cover included."
  },
  {
    id: 4,
    name: "College Backpack",
    category: "Others",
    price: 500,
    retailPrice: 1499,
    condition: "Like New",
    location: "Student Union • Management",
    seller: "Rohan Kulkarni",
    image: "assets/images/others-backpack.jpg",
    description:
      "Water-resistant navy college backpack with padded 15.6-inch laptop compartment, bottle sleeve, and smooth zippers."
  },
  {
    id: 5,
    name: "Headphones",
    category: "Electronics",
    price: 350,
    retailPrice: 1299,
    condition: "Like New",
    location: "Engineering Hall • ECE",
    seller: "Maya Rao",
    image: "assets/images/electronics-headphones.jpg",
    description:
      "Comfortable over-ear wireless headphones with clean ear cushions and charging cable. Ideal for hostel and library study sessions."
  },
  {
    id: 6,
    name: "Engineering Drawing Kit",
    category: "Stationery",
    price: 180,
    retailPrice: 450,
    condition: "Good",
    location: "Design Studio • Mechanical",
    seller: "Maya Rao",
    image: "assets/images/drawing-kit.svg",
    description:
      "Complete drafting set including precision compass, set squares, scale ruler, and protractor in a protective case."
  },
  {
    id: 7,
    name: "Notebook Set",
    category: "Stationery",
    price: 100,
    retailPrice: 240,
    condition: "Mint",
    location: "Main Hostel • Architecture",
    seller: "Kabir Malhotra",
    image: "assets/images/stationery-kit.svg",
    description:
      "Unused bundle of grid-ruled spiral notebooks along with mechanical pencil, highlighter, and index tabs."
  },
  {
    id: 8,
    name: "Used Laptop",
    category: "Electronics",
    price: 18000,
    retailPrice: 45000,
    condition: "Good",
    location: "West Hostel • Data Science",
    seller: "Kabir Malhotra",
    image: "assets/images/electronics-laptop.svg",
    description:
      "Well-maintained student laptop with SSD storage, crisp 15.6-inch display, solid battery backup, and original charger."
  }
];

let liveProducts = [...FALLBACK_PRODUCTS];

const state = {
  category: "All",
  searchQuery: "",
  sortBy: "featured"
};

const navbar = document.getElementById("navbar");
const mobileMenuToggle = document.getElementById("mobileMenuToggle");
const mobileDrawer = document.getElementById("mobileDrawer");
const heroSearchForm = document.getElementById("heroSearchForm");
const heroSearchInput = document.getElementById("heroSearchInput");
const categoryCards = document.querySelectorAll(".category-card");
const filterPills = document.querySelectorAll(".filter-pill");
const sortSelect = document.getElementById("sortSelect");
const productsGrid = document.getElementById("productsGrid");
const resultsSummary = document.getElementById("resultsSummary");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");
const emptyState = document.getElementById("emptyState");
const emptyResetBtn = document.getElementById("emptyResetBtn");
const productModal = document.getElementById("productModal");
const modalBody = document.getElementById("modalBody");
const modalCloseBtn = document.getElementById("modalCloseBtn");
const toastEl = document.getElementById("toast");

let toastTimer = null;

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add("hidden");
  }, 3200);
}

function getConditionClass(condition) {
  if (condition === "Mint") return "cond-mint";
  if (condition === "Like New") return "cond-like-new";
  return "cond-good";
}

function resolveImage(imageUrl) {
  if (!imageUrl) return "images/product-placeholder.svg";
  return imageUrl.startsWith("/") ? imageUrl : imageUrl;
}

function updateCategoryCounts() {
  const counts = liveProducts.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {});

  document.querySelectorAll("[data-count-for]").forEach((el) => {
    const cat = el.getAttribute("data-count-for");
    const count = counts[cat] || 0;
    el.textContent = `${count} ${count === 1 ? "listing" : "listings"}`;
  });
}

function getFilteredProducts() {
  const query = state.searchQuery.trim().toLowerCase();

  let filtered = liveProducts.filter((item) => {
    const matchesCategory = state.category === "All" || item.category === state.category;
    const matchesSearch =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      item.location.toLowerCase().includes(query) ||
      item.condition.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });

  if (state.sortBy === "price-asc") {
    filtered = [...filtered].sort((a, b) => a.price - b.price);
  } else if (state.sortBy === "price-desc") {
    filtered = [...filtered].sort((a, b) => b.price - a.price);
  }

  return filtered;
}

function renderProducts() {
  const items = getFilteredProducts();
  const hasActiveFilters = state.category !== "All" || state.searchQuery.trim() !== "";

  resetFiltersBtn.classList.toggle("hidden", !hasActiveFilters);

  const labelParts = [];
  if (state.category !== "All") labelParts.push(`in ${state.category}`);
  if (state.searchQuery.trim()) labelParts.push(`matching "${state.searchQuery.trim()}"`);

  const suffix = labelParts.length ? ` ${labelParts.join(" ")}` : "";
  resultsSummary.textContent = `Showing ${items.length} ${items.length === 1 ? "listing" : "listings"}${suffix}`;

  if (items.length === 0) {
    productsGrid.innerHTML = "";
    productsGrid.classList.add("hidden");
    emptyState.classList.remove("hidden");
    return;
  }

  productsGrid.classList.remove("hidden");
  emptyState.classList.add("hidden");

  productsGrid.innerHTML = items
    .map(
      (item) => `
      <article class="product-card">
        <a href="pages/product-details.html?id=${item.id}" class="product-media" style="display:block;" aria-label="View details for ${item.name}">
          <img
            src="${resolveImage(item.image)}"
            alt="${item.name}"
            class="product-img"
            loading="lazy"
            onerror="this.onerror=null;this.src='images/product-placeholder.svg';"
          />
          <div class="product-badges">
            <span class="pill badge-category">${item.category}</span>
            <span class="pill badge-condition ${getConditionClass(item.condition)}">${item.condition}</span>
          </div>
        </a>
        <div class="product-body">
          <p class="product-location">${item.location}</p>
          <a href="pages/product-details.html?id=${item.id}">
            <h3 class="product-title">${item.name}</h3>
          </a>
          <div class="product-footer">
            <div class="product-price-group">
              <span class="product-price">${formatINR(item.price)}</span>
              ${item.retailPrice ? `<span class="product-retail">${formatINR(item.retailPrice)}</span>` : ""}
            </div>
            <button type="button" class="product-action-btn" data-product-id="${item.id}">
              Quick View
            </button>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

function setActiveCategory(category) {
  state.category = category;

  filterPills.forEach((pill) => {
    const isSelected = pill.dataset.filter === category;
    pill.classList.toggle("active", isSelected);
    pill.setAttribute("aria-selected", String(isSelected));
  });

  categoryCards.forEach((card) => {
    card.classList.toggle("active", card.dataset.category === category);
  });

  renderProducts();
}

function resetAllFilters() {
  state.searchQuery = "";
  state.sortBy = "featured";
  heroSearchInput.value = "";
  sortSelect.value = "featured";
  setActiveCategory("All");
}

function openProductModal(productId) {
  const item = liveProducts.find((p) => Number(p.id) === Number(productId));
  if (!item) return;

  modalBody.innerHTML = `
    <div class="modal-img-wrap">
      <img
        src="${resolveImage(item.image)}"
        alt="${item.name}"
        onerror="this.onerror=null;this.src='images/product-placeholder.svg';"
      />
    </div>
    <div class="modal-details">
      <div class="showcase-card-top">
        <span class="pill pill-purple">${item.category}</span>
        <span class="pill ${getConditionClass(item.condition)}">${item.condition}</span>
      </div>
      <h2 class="modal-title" id="modalTitle">${item.name}</h2>
      <div class="modal-price-row">
        <span class="modal-price">${formatINR(item.price)}</span>
        ${item.retailPrice ? `<span class="product-retail">${formatINR(item.retailPrice)} retail</span>` : ""}
      </div>
      <p class="modal-desc">${item.description}</p>
      <div class="modal-seller-box">
        <div><strong>Listed by:</strong> ${item.seller}</div>
        <div><strong>Campus Area:</strong> ${item.location}</div>
      </div>
      <a href="pages/product-details.html?id=${item.id}" class="btn btn-primary btn-full" style="margin-top:auto;">
        View Details &amp; Send Request
      </a>
    </div>
  `;

  productModal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  modalCloseBtn.focus();
}

function closeProductModal() {
  productModal.classList.add("hidden");
  document.body.style.overflow = "";
}

function toggleMobileMenu(forceClose = false) {
  const isOpen = mobileDrawer.classList.contains("open");
  const nextState = forceClose ? false : !isOpen;
  mobileDrawer.classList.toggle("open", nextState);
  mobileDrawer.setAttribute("aria-hidden", String(!nextState));
  mobileMenuToggle.setAttribute("aria-expanded", String(nextState));
}

function updateActiveNavOnScroll() {
  navbar.classList.toggle("scrolled", window.scrollY > 12);

  const sections = ["home", "explore-products", "how-it-works", "about-us"];
  const scrollPos = window.scrollY + 140;
  let currentId = "home";

  sections.forEach((id) => {
    const el = document.getElementById(id);
    if (el && el.offsetTop <= scrollPos) {
      currentId = id;
    }
  });

  document.querySelectorAll(".nav-link").forEach((link) => {
    const href = link.getAttribute("href");
    link.classList.toggle("active", href === `#${currentId}`);
  });
}

async function loadProductsFromBackend() {
  try {
    const resp = await fetch("/api/products?availableOnly=true");
    if (!resp.ok) return;
    const data = await resp.json();
    if (Array.isArray(data) && data.length > 0) {
      liveProducts = data.map((dto) => ({
        id: dto.id,
        name: dto.title || dto.name,
        category: dto.category,
        price: Number(dto.price),
        retailPrice: dto.retailPrice ? Number(dto.retailPrice) : null,
        condition: dto.condition,
        location: dto.location || "Campus",
        seller: dto.sellerName || "Student Seller",
        image: dto.imageUrl || "images/product-placeholder.svg",
        description: dto.description
      }));
      updateCategoryCounts();
      renderProducts();
    }
  } catch {
    // Keep fallback products if opened offline without backend
  }
}

window.addEventListener("scroll", updateActiveNavOnScroll, { passive: true });
mobileMenuToggle.addEventListener("click", () => toggleMobileMenu());

document.querySelectorAll(".mobile-nav-link, .mobile-drawer a").forEach((link) => {
  link.addEventListener("click", () => toggleMobileMenu(true));
});

heroSearchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  state.searchQuery = heroSearchInput.value;
  renderProducts();
  document.getElementById("explore-products").scrollIntoView({ behavior: "smooth" });
});

heroSearchInput.addEventListener("input", () => {
  state.searchQuery = heroSearchInput.value;
  renderProducts();
});

categoryCards.forEach((card) => {
  card.addEventListener("click", () => {
    setActiveCategory(card.dataset.category);
    document.getElementById("explore-products").scrollIntoView({ behavior: "smooth" });
  });
});

filterPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    setActiveCategory(pill.dataset.filter);
  });
});

sortSelect.addEventListener("change", () => {
  state.sortBy = sortSelect.value;
  renderProducts();
});

resetFiltersBtn.addEventListener("click", resetAllFilters);
emptyResetBtn.addEventListener("click", resetAllFilters);

productsGrid.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-product-id]");
  if (btn) {
    openProductModal(btn.dataset.productId);
  }
});

modalCloseBtn.addEventListener("click", closeProductModal);
productModal.addEventListener("click", (event) => {
  if (event.target === productModal) {
    closeProductModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !productModal.classList.contains("hidden")) {
    closeProductModal();
  }
});

document.querySelectorAll("[data-preview-action]").forEach((el) => {
  el.addEventListener("click", (event) => {
    const action = el.getAttribute("data-preview-action");
    if (action === "social" || action === "contact" || action === "help") {
      event.preventDefault();
      showToast("Contact us anytime at hello@campuskart.edu.");
    }
  });
});

// Initialize Landing Page
updateCategoryCounts();
renderProducts();
updateActiveNavOnScroll();
loadProductsFromBackend();
