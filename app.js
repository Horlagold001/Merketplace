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
    const searchTerm = searchInput.value.trim();

    if (!searchTerm) {
      searchInput.focus();
      return;
    }

    console.log("Marketplace search:", searchTerm);
  });
}
