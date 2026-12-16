document.addEventListener("DOMContentLoaded", () => {
    const PUBLIC_KEY = "mamummyReviews";
    const PENDING_KEY = "mamummyPendingReviews";
    const ATTEMPTS_KEY = "mamummyAdminAttempts";
    const AUTH_KEY = "mamummyAdminAuthenticated";
    const loginForm = document.querySelector("#admin-login");
    const loginMessage = document.querySelector("#login-message");
    const pendingSection = document.querySelector("#pending-section");
    const pendingList = document.querySelector("#pending-list");
    const feedbackNavigation = document.querySelector("#admin-feedback-navigation");

    function readList(key) {
        try {
            const parsed = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    function addText(parent, tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        node.textContent = text;
        parent.append(node);
        return node;
    }

    function renderPending() {
        const pending = readList(PENDING_KEY);
        if (pending.length === 0) {
            pendingList.innerHTML = '<p class="empty">No reviews are waiting for approval.</p>';
            return;
        }

        pendingList.replaceChildren(...pending.map((review) => {
            const card = document.createElement("article");
            card.className = "pending-card";
            addText(card, "h3", "", review.name || "Customer");
            addText(card, "div", "review-stars", `${"★".repeat(Math.min(5, Math.max(1, Number(review.rating) || 5)))} — pending review`);
            addText(card, "p", "", review.message || "");

            const actions = document.createElement("div");
            actions.className = "review-actions";
            const approve = document.createElement("button");
            approve.type = "button";
            approve.textContent = "Approve";
            approve.addEventListener("click", () => moderateReview(review.id, true));
            const reject = document.createElement("button");
            reject.type = "button";
            reject.className = "reject-button";
            reject.textContent = "Remove";
            reject.addEventListener("click", () => moderateReview(review.id, false));
            actions.append(approve, reject);
            card.append(actions);
            return card;
        }));
    }

    function moderateReview(reviewId, approve) {
        const pending = readList(PENDING_KEY);
        const selected = pending.find((review) => review.id === reviewId);
        const remaining = pending.filter((review) => review.id !== reviewId);
        localStorage.setItem(PENDING_KEY, JSON.stringify(remaining));

        if (approve && selected) {
            const published = readList(PUBLIC_KEY);
            published.unshift(selected);
            localStorage.setItem(PUBLIC_KEY, JSON.stringify(published));
        }

        renderPending();
    }

    function showAdmin() {
        loginForm.hidden = true;
        feedbackNavigation?.classList.add("visible");
        pendingSection.classList.add("visible");
        renderPending();
    }

    if (sessionStorage.getItem(AUTH_KEY) === "true") {
        showAdmin();
    }

    loginForm.addEventListener("submit", (event) => {
        event.preventDefault();
        let attempts = Number(localStorage.getItem(ATTEMPTS_KEY) || 0);

        if (attempts >= 3) {
            loginMessage.textContent = "Too many attempts. Admin sign-in is locked in this browser.";
            loginForm.querySelector("button[type='submit']").disabled = true;
            return;
        }

        const formData = new FormData(loginForm);
        const passwordOne = String(formData.get("passwordOne") || "");
        const passwordTwo = String(formData.get("passwordTwo") || "");

        if (passwordOne === "oluchukwu" && passwordTwo === "639933") {
            localStorage.removeItem(ATTEMPTS_KEY);
            sessionStorage.setItem(AUTH_KEY, "true");
            loginMessage.textContent = "Signed in.";
            showAdmin();
            return;
        }

        attempts += 1;
        localStorage.setItem(ATTEMPTS_KEY, String(attempts));
        const remaining = 3 - attempts;
        loginMessage.textContent = remaining > 0
            ? `Incorrect passwords. ${remaining} attempt${remaining === 1 ? "" : "s"} left.`
            : "Incorrect passwords. Admin sign-in is locked in this browser.";

        if (remaining === 0) {
            loginForm.querySelector("button[type='submit']").disabled = true;
        }
    });
});
