const PUBLIC_REVIEW_KEY = "mamummyReviews";
const PENDING_REVIEW_KEY = "mamummyPendingReviews";
const flaggedTerms = ["fuck", "shit", "bitch", "bastard", "asshole", "damn"];

function readReviewList(key) {
    try {
        const value = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(value) ? value : [];
    } catch {
        return [];
    }
}

function looksLikeGibberish(text) {
    const letters = text.toLowerCase().replace(/[^a-z]/g, "");
    if (letters.length < 12) return false;

    const vowelCount = (letters.match(/[aeiou]/g) || []).length;
    const vowelRatio = vowelCount / letters.length;
    const longConsonantRun = /[bcdfghjklmnpqrstvwxyz]{7,}/i.test(text);
    const repeatedCharacters = /(.)\1{5,}/i.test(text);

    return vowelRatio < 0.12 || longConsonantRun || repeatedCharacters;
}

function reviewNeedsModeration(text) {
    const normalized = text.toLowerCase();
    const containsFlaggedTerm = flaggedTerms.some((word) =>
        new RegExp(`\\b${word}\\b`, "i").test(normalized)
    );
    return containsFlaggedTerm || looksLikeGibberish(text);
}

function renderPublishedReviews() {
    const reviewList = document.querySelector("#review-list");
    if (!reviewList) return;

    const reviews = readReviewList(PUBLIC_REVIEW_KEY);
    const isAdmin = sessionStorage.getItem("mamummyAdminAuthenticated") === "true";
    const adminFeedbackLink = document.querySelector("#admin-feedback-link");
    adminFeedbackLink?.classList.toggle("visible", isAdmin);

    if (reviews.length === 0) {
        reviewList.innerHTML = '<p class="empty-reviews">No reviews yet. Be the first to leave one!</p>';
        return;
    }

    reviewList.replaceChildren(...reviews.map((review, reviewIndex) => {
        const card = document.createElement("article");
        card.className = "review-card";

        const heading = document.createElement("div");
        heading.className = "review-heading";
        const author = document.createElement("span");
        author.textContent = review.name || "Customer";
        const rating = document.createElement("span");
        rating.className = "review-stars";
        const stars = Math.min(5, Math.max(1, Number(review.rating) || 5));
        rating.textContent = `${"★".repeat(stars)}${"☆".repeat(5 - stars)}`;
        const message = document.createElement("p");
        message.textContent = review.message || "";

        heading.append(author, rating);
        card.append(heading, message);

        if (isAdmin) {
            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.className = "delete-review-button";
            removeButton.textContent = "Delete review";
            removeButton.addEventListener("click", () => {
                const remainingReviews = readReviewList(PUBLIC_REVIEW_KEY);
                remainingReviews.splice(reviewIndex, 1);
                localStorage.setItem(PUBLIC_REVIEW_KEY, JSON.stringify(remainingReviews));
                renderPublishedReviews();
            });
            card.append(removeButton);
        }

        return card;
    }));
}

document.addEventListener("DOMContentLoaded", () => {
    renderPublishedReviews();
    const form = document.querySelector("#feedback-form");
    if (!form) return;

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const formData = new FormData(form);
        const message = String(formData.get("message") || "").trim();
        if (!message) return;

        const review = {
            id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
            name: String(formData.get("name") || "").trim(),
            rating: Number(formData.get("rating")) || 5,
            message,
            date: new Date().toISOString()
        };

        if (reviewNeedsModeration(message)) {
            const pending = readReviewList(PENDING_REVIEW_KEY);
            pending.unshift(review);
            localStorage.setItem(PENDING_REVIEW_KEY, JSON.stringify(pending));
            alert("Thanks for your review. It has been sent to an admin for review before it can be published.");
        } else {
            const reviews = readReviewList(PUBLIC_REVIEW_KEY);
            reviews.unshift(review);
            localStorage.setItem(PUBLIC_REVIEW_KEY, JSON.stringify(reviews));
            alert("Thanks for your review!");
        }

        form.reset();
        renderPublishedReviews();
    });
});
