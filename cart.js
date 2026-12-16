document.addEventListener("DOMContentLoaded", () => {
    const cartButton = document.createElement("button");
    cartButton.type = "button";
    cartButton.className = "cart-button";
    cartButton.setAttribute("aria-expanded", "false");
    cartButton.innerHTML = "Cart (<span class='cart-count'>0</span>)";

    const panel = document.createElement("section");
    panel.className = "cart-panel";
    panel.setAttribute("aria-label", "Shopping cart");
    panel.innerHTML = `
        <div class="cart-header">
            <h2>Your Cart</h2>
            <button class="cart-close" type="button" aria-label="Close cart">&times;</button>
        </div>
        <div class="cart-items"></div>
        <button class="buy-button" type="button">Buy</button>
    `;

    document.body.append(cartButton, panel);

    function getCart() {
        return JSON.parse(localStorage.getItem("mamummyCart") || "[]");
    }

    function renderCart() {
        const cart = getCart();
        const itemContainer = panel.querySelector(".cart-items");
        const count = cart.reduce((total, item) => total + (Number(item.quantity) || 0), 0);

        document.querySelector(".cart-count").textContent = count;

        if (cart.length === 0) {
            itemContainer.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
            return;
        }

        itemContainer.innerHTML = cart.map((item, index) => {
            const priceText = item.price ? ` × ₦${Number(item.price).toLocaleString()} = ₦${(Number(item.price) * Number(item.quantity)).toLocaleString()}` : ` × ${item.quantity}`;

            return `
                <button class="cart-item" type="button" data-cart-name="${item.name}" title="Click or hold to remove">
                    <span class="cart-item-name">${item.name}</span>
                    <span class="cart-item-details">Qty: ${item.quantity}${priceText}</span>
                </button>
            `;
        }).join("");
    }

    function toggleCart(forceOpen) {
        const open = typeof forceOpen === "boolean" ? forceOpen : !panel.classList.contains("open");
        panel.classList.toggle("open", open);
        cartButton.setAttribute("aria-expanded", String(open));

        if (open) {
            renderCart();
        }
    }

    cartButton.addEventListener("click", () => toggleCart());
    panel.querySelector(".cart-close").addEventListener("click", () => toggleCart(false));
    panel.querySelector(".buy-button").addEventListener("click", () => {
        const cart = getCart();
        const snackCount = cart
            .filter((item) => item.category === "snacks")
            .reduce((total, item) => total + (Number(item.quantity) || 0), 0);

        if (snackCount > 0 && snackCount <= 5) {
            alert(`You have ${snackCount} snack item${snackCount === 1 ? "" : "s"}. Please add more than 5 items or buy in person.`);
            return;
        }

        alert("Purchase feature will be added later.");
    });

    const cartItemsContainer = panel.querySelector(".cart-items");

    cartItemsContainer.addEventListener("pointerdown", (event) => {
        const itemButton = event.target.closest(".cart-item");

        if (!itemButton) {
            return;
        }

        const name = itemButton.dataset.cartName;
        itemButton.setPointerCapture?.(event.pointerId);
        itemButton.classList.add("holding");

        removeCartItem(name);

        holdDelay = window.setTimeout(() => {
            holdInterval = window.setInterval(() => removeCartItem(name), 100);
        }, 500);
    });

    cartItemsContainer.addEventListener("click", (event) => {
        if (event.detail !== 0) {
            return;
        }

        const itemButton = event.target.closest(".cart-item");

        if (itemButton) {
            removeCartItem(itemButton.dataset.cartName);
        }
    });

    function clearHold() {
        stopRemoving();
        panel.querySelectorAll(".cart-item.holding").forEach((item) => item.classList.remove("holding"));
    }

    document.addEventListener("pointerup", clearHold);
    document.addEventListener("pointercancel", clearHold);

    function removeCartItem(name) {
        const cart = getCart();
        const index = cart.findIndex((item) => item.name === name);

        if (index === -1) {
            return;
        }

        cart[index].quantity -= 1;

        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }

        localStorage.setItem("mamummyCart", JSON.stringify(cart));
        renderCart();
    }

    let holdDelay = null;
    let holdInterval = null;

    function stopRemoving() {
        window.clearTimeout(holdDelay);
        window.clearInterval(holdInterval);
        holdDelay = null;
        holdInterval = null;
    }

    renderCart();
});
