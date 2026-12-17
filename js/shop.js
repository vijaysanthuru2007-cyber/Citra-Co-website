// Shop catalogue: all product cards are rendered from this JavaScript data array.
const products = [
  {id:"amber-bud-vase",name:"Amber Bud Vase",category:"Vases",price:48,rating:4.9,tag:"STUDIO PICK",description:"Hand-glazed stoneware, 14cm. Perfect for a single stem or dried grass.",emoji:"🏺"},
  {id:"chalk-moon-vase",name:"Chalk Moon Vase",category:"Vases",price:64,rating:4.8,tag:"BESTSELLER",description:"A round, chalky white vessel with a matte mineral glaze. Made for olive branches.",emoji:"⚪"},
  {id:"peach-column-vase",name:"Peach Column Vase",category:"Vases",price:42,rating:4.6,tag:"",description:"Tall and slender in soft peach clay. Lovely in pairs on a shelf.",emoji:"🪴"},
  {id:"citrus-fruit-bowl",name:"Citrus Fruit Bowl",category:"Tableware",price:56,rating:4.9,tag:"NEW",description:"A wide, deep bowl thrown for piles of seasonal fruit on the kitchen table.",emoji:"🍊"},
  {id:"morning-cup",name:"Morning Cup",category:"Tableware",price:18,rating:4.7,tag:"",description:"Holds a generous 300ml of tea or coffee. Glazed inside, raw clay outside.",emoji:"☕"},
  {id:"trinket-dish",name:"Trinket Dish",category:"Tableware",price:14,rating:4.5,tag:"",description:"A small shallow dish for rings, keys or a slice of something sweet.",emoji:"🍽️"},
  {id:"golden-hour-candle",name:"Golden Hour Candle",category:"Candles",price:24,rating:4.8,tag:"BESTSELLER",description:"Soy wax pillar scented with neroli, bergamot and warm amber.",emoji:"🕯️"},
  {id:"orange-peel-tin",name:"Orange Peel Tin",category:"Candles",price:16,rating:4.4,tag:"",description:"A travel tin candle that smells like peeling a fresh orange.",emoji:"🍊"},
  {id:"dried-pampas-bundle",name:"Dried Pampas Bundle",category:"Botanicals",price:22,rating:4.6,tag:"",description:"Fluffy, naturally dried pampas stems that last for years.",emoji:"🌾"},
  {id:"olive-stem-bunch",name:"Olive Stem Bunch",category:"Botanicals",price:28,rating:4.7,tag:"NEW",description:"Preserved olive branches with silvery green leaves.",emoji:"🌿"},
  {id:"dried-citrus-garland",name:"Dried Citrus Garland",category:"Botanicals",price:19,rating:4.5,tag:"",description:"Slow-dried orange slices strung on cotton twine. Smells like the holidays.",emoji:"🍊"},
  {id:"morning-set",name:"Morning Set",category:"Sets",price:96,rating:5.0,tag:"SAVE 15%",description:"Two morning cups, a trinket dish and a candle — the full slow-morning ritual.",emoji:"🍵"}
];
const WISHLIST_KEY = "citraCoWishlist";
let activeCategory = "All";
let quickQuantity = 1;
let quickProduct = null;

function readWishlist() {
  try { return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || []; }
  catch (error) { return []; }
}
function saveWishlist(items) {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
  document.getElementById("wishlistCount").textContent = items.length;
}
function filteredProducts() {
  const query = document.getElementById("productSearch").value.trim().toLowerCase();
  const maxPrice = Number(document.getElementById("maxPrice").value);
  const wishlist = readWishlist();
  let result = products.filter(product => {
    const categoryMatch = activeCategory === "All" || product.category === activeCategory;
    const searchMatch = `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query);
    const priceMatch = product.price <= maxPrice;
    const wishMatch = !document.getElementById("wishlistOnly").checked || wishlist.includes(product.id);
    return categoryMatch && searchMatch && priceMatch && wishMatch;
  });
  const sort = document.getElementById("sortProducts").value;
  if (sort === "low-high") result.sort((a,b) => a.price-b.price);
  if (sort === "high-low") result.sort((a,b) => b.price-a.price);
  if (sort === "name") result.sort((a,b) => a.name.localeCompare(b.name));
  if (sort === "rating") result.sort((a,b) => b.rating-a.rating);
  return result;
}
function renderProducts() {
  const grid = document.getElementById("productGrid");
  const result = filteredProducts();
  const wishlist = readWishlist();
  grid.innerHTML = "";
  result.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-visual">
        ${product.tag ? `<span class="product-tag">${product.tag}</span>` : ""}
        <button class="wishlist-button ${wishlist.includes(product.id) ? "active" : ""}" data-wishlist="${product.id}" aria-label="Add ${product.name} to wishlist">${wishlist.includes(product.id) ? "♥" : "♡"}</button>
        <span class="object" aria-hidden="true">${product.emoji}</span>
      </div>
      <div class="product-info">
        <div class="product-meta"><span>${product.category.toUpperCase()}</span><span class="rating">★ ${product.rating.toFixed(1)}</span></div>
        <h3>${product.name}</h3><p>${product.description}</p>
        <div class="product-bottom"><span class="product-price">$${product.price}</span>
          <div class="product-actions"><button class="small-action" data-view="${product.id}">VIEW</button><button class="small-action add" data-add="${product.id}">ADD</button></div>
        </div>
      </div>`;
    grid.appendChild(card);
  });
  document.getElementById("resultCount").textContent = `${result.length} OF ${products.length} PIECES`;
  document.getElementById("emptyState").hidden = result.length !== 0;
  document.getElementById("wishlistCount").textContent = wishlist.length;
}
function toggleWishlist(id) {
  const wishlist = readWishlist();
  const next = wishlist.includes(id) ? wishlist.filter(item => item !== id) : [...wishlist, id];
  saveWishlist(next);
  renderProducts();
}
function openQuickView(product, quantity = 1) {
  quickProduct = product;
  quickQuantity = quantity;
  document.getElementById("quickViewContent").innerHTML = `
    <div class="quick-view-layout">
      <div class="quick-view-art" aria-hidden="true">${product.emoji}</div>
      <div><p class="eyebrow">${product.category.toUpperCase()} / CITRA STUDIO</p>
        <h2 id="quickViewTitle">${product.name}</h2><span class="rating">★ ${product.rating.toFixed(1)}</span>
        <p>${product.description}</p><strong class="product-price">$${product.price}</strong>
        <div class="quick-quantity"><button id="quickMinus" aria-label="Decrease quantity">−</button><span id="quickQuantity">${quickQuantity}</span><button id="quickPlus" aria-label="Increase quantity">+</button></div>
        <button class="quick-add" id="quickAddButton">ADD TO BAG — $${(product.price*quickQuantity).toFixed(2)}</button>
      </div>
    </div>`;
  document.getElementById("quickView").classList.add("open");
  document.getElementById("quickViewBackdrop").classList.add("open");
  document.getElementById("quickView").setAttribute("aria-hidden", "false");
  document.getElementById("quickMinus").addEventListener("click", () => changeQuickQuantity(-1));
  document.getElementById("quickPlus").addEventListener("click", () => changeQuickQuantity(1));
  document.getElementById("quickAddButton").addEventListener("click", () => {
    addToBag(quickProduct, quickQuantity);
    closeQuickView();
  });
}
function changeQuickQuantity(amount) {
  quickQuantity = Math.max(1, quickQuantity + amount);
  document.getElementById("quickQuantity").textContent = quickQuantity;
  document.getElementById("quickAddButton").textContent = `ADD TO BAG — $${(quickProduct.price*quickQuantity).toFixed(2)}`;
}
function closeQuickView() {
  document.getElementById("quickView").classList.remove("open");
  document.getElementById("quickViewBackdrop").classList.remove("open");
  document.getElementById("quickView").setAttribute("aria-hidden", "true");
  const url = new URL(window.location.href);
  url.searchParams.delete("product");
  history.replaceState({}, "", url);
}
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("categoryFilters").addEventListener("click", event => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    activeCategory = button.dataset.category;
    document.querySelectorAll(".filter-button").forEach(item => item.classList.toggle("selected", item === button));
    renderProducts();
  });
  ["productSearch","sortProducts","maxPrice","wishlistOnly"].forEach(id => {
    document.getElementById(id).addEventListener("input", () => {
      document.getElementById("maxPriceValue").textContent = `$${document.getElementById("maxPrice").value}`;
      renderProducts();
    });
  });
  document.getElementById("productGrid").addEventListener("click", event => {
    const wish = event.target.closest("[data-wishlist]");
    const add = event.target.closest("[data-add]");
    const view = event.target.closest("[data-view]");
    if (wish) toggleWishlist(wish.dataset.wishlist);
    if (add) {
      const product = products.find(item => item.id === add.dataset.add);
      addToBag(product);
      add.textContent = "ADDED";
      setTimeout(() => { if (add.isConnected) add.textContent = "ADD"; }, 900);
    }
    if (view) {
      const product = products.find(item => item.id === view.dataset.view);
      const url = new URL(window.location.href);
      url.searchParams.set("product", product.id);
      history.replaceState({}, "", url);
      openQuickView(product);
    }
  });
  document.getElementById("closeQuickView").addEventListener("click", closeQuickView);
  document.getElementById("quickViewBackdrop").addEventListener("click", closeQuickView);
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeQuickView(); });
  renderProducts();
  const requestedProduct = new URLSearchParams(window.location.search).get("product");
  if (requestedProduct) {
    const product = products.find(item => item.id === requestedProduct);
    if (product) openQuickView(product);
  }
});