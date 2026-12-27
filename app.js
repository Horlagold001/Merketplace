
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   MAIN JAVASCRIPT
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    console.log("Zenvora Marketplace is ready.");

    initializeMarketplace();
});

function initializeMarketplace() {
    initializeSearch();
}

function initializeSearch() {
    const searchForm = document.getElementById("marketplaceSearch");

    if (!searchForm) return;

    searchForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const searchInput = document.getElementById("searchInput");

        if (!searchInput) return;

        const searchTerm = searchInput.value.trim();

        if (!searchTerm) {
            searchInput.focus();
            return;
        }

        window.location.href =
            "search.html?q=" + encodeURIComponent(searchTerm);
    });
}
