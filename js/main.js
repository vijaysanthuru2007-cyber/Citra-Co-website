
// ==========================================
// CITRA & CO. - SHARED JAVASCRIPT
// Shopping Bag + Navigation + Local Storage
// ==========================================

const BAG_KEY = "citraCoBag";
const FREE_SHIPPING_LIMIT = 80;


// 1. READ SHOPPING BAG
function readBag() {
    try {
        const savedBag = localStorage.getItem(BAG_KEY);
        return savedBag ? JSON.parse(savedBag) : [];
    } catch (error) {
        console.error("Error reading shopping bag:", error);
        return [];
    }
}


// 2. SAVE SHOPPING BAG
function saveBag(bag) {
    try {
        localStorage.setItem(BAG_KEY, JSON.stringify(bag));
        updateBagUI();
    } catch (error) {
        console.error("Error saving shopping bag:", error);
        alert("Could not save your shopping bag.");
    }
}


// 3. ADD PRODUCT TO BAG
function addToBag(product, quantity = 1) {

    if (!product || !product.id) {
        console.error("Invalid product:", product);
        return;
    }

    const bag = readBag();

    const existing = bag.find(
        item => item.id === product.id
    );

    if (existing) {
        existing.quantity += quantity;
    } else {
        bag.push({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            emoji: product.emoji || "🛍️",
            quantity: quantity
        });
    }

    saveBag(bag);

    console.log("Product added successfully:", product.name);
}


// 4. UPDATE SHOPPING BAG UI
function updateBagUI() {

    const bag = readBag();

    const count = bag.reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0
    );

    // Update bag count
    document.querySelectorAll("[data-bag-count]").forEach(element => {
        element.textContent = count;
    });

    const list = document.getElementById("bagItems");

    if (!list) return;

    list.innerHTML = "";

    // Empty bag message
    if (bag.length === 0) {
        list.innerHTML = `
            <p class="empty-state">
                Your bag is empty. Find something lovely in the shop.
            </p>
        `;
    }

    // Display products
    bag.forEach(item => {

        const line = document.createElement("div");

        line.className = "bag-line";

        line.innerHTML = `
            <div class="bag-thumb">
                ${item.emoji || "🛍️"}
            </div>

            <div>
                <h4>${item.name}</h4>

                <p>$${Number(item.price).toFixed(2)}</p>

                <div class="quantity-controls">

                    <button
                        data-bag-change="-1"
                        data-id="${item.id}">
                        −
                    </button>

                    <span>${item.quantity}</span>

                    <button
                        data-bag-change="1"
                        data-id="${item.id}">
                        +
                    </button>

                </div>
            </div>

            <button
                class="remove-item"
                data-bag-remove="${item.id}">
                Remove
            </button>
        `;

        list.appendChild(line);
    });


    // Calculate subtotal
    const subtotal = bag.reduce(
        (sum, item) =>
            sum + Number(item.price) * Number(item.quantity),
        0
    );

    const subtotalElement = document.getElementById("bagSubtotal");

    if (subtotalElement) {
        subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
    }


    // Shipping progress
    const progress = document.getElementById("shippingProgress");

    if (progress) {
        progress.style.width =
            `${Math.min(100, subtotal / FREE_SHIPPING_LIMIT * 100)}%`;
    }


    // Shipping message
    const message = document.getElementById("shippingMessage");

    if (message) {
        message.textContent =
            subtotal >= FREE_SHIPPING_LIMIT
                ? "You have unlocked free shipping!"
                : `You are $${(FREE_SHIPPING_LIMIT - subtotal).toFixed(2)} away from free shipping.`;
    }
}


// 5. OPEN SHOPPING BAG
function openBag() {

    document.getElementById("bagDrawer")
        ?.classList.add("open");

    document.getElementById("bagBackdrop")
        ?.classList.add("open");

    document.getElementById("bagDrawer")
        ?.setAttribute("aria-hidden", "false");

    updateBagUI();
}


// 6. CLOSE SHOPPING BAG
function closeBag() {

    document.getElementById("bagDrawer")
        ?.classList.remove("open");

    document.getElementById("bagBackdrop")
        ?.classList.remove("open");

    document.getElementById("bagDrawer")
        ?.setAttribute("aria-hidden", "true");
}


// 7. PAGE INITIALIZATION
document.addEventListener("DOMContentLoaded", () => {

    // Mobile navigation
    const menuButton = document.getElementById("mobileMenuButton");
    const nav = document.getElementById("mainNav");

    menuButton?.addEventListener("click", () => {

        const isOpen = nav.classList.toggle("open");

        menuButton.setAttribute(
            "aria-expanded",
            String(isOpen)
        );
    });


    // Open and close shopping bag
    document.getElementById("openBagButton")
        ?.addEventListener("click", openBag);

    document.getElementById("closeBagButton")
        ?.addEventListener("click", closeBag);

    document.getElementById("bagBackdrop")
        ?.addEventListener("click", closeBag);


    // Increase, decrease and remove products
    document.getElementById("bagItems")
        ?.addEventListener("click", event => {

            const changeButton = event.target.closest("[data-bag-change]");
            const removeButton = event.target.closest("[data-bag-remove]");

            const bag = readBag();

            if (changeButton) {

                const item = bag.find(
                    entry => entry.id === changeButton.dataset.id
                );

                if (item) {
                    item.quantity += Number(changeButton.dataset.bagChange);
                }

                saveBag(
                    bag.filter(item => item.quantity > 0)
                );
            }

            if (removeButton) {

                saveBag(
                    bag.filter(
                        item => item.id !== removeButton.dataset.bagRemove
                    )
                );
            }
        });


    // Checkout
    document.getElementById("checkoutButton")
        ?.addEventListener("click", () => {

            if (readBag().length === 0) {
                alert("Your shopping bag is empty.");
            } else {
                alert("Thank you! Checkout is a demo for this assignment.");
            }
        });


    // Load saved shopping bag
    updateBagUI();

});
