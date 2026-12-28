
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

/* ==========================================
   FOUNDER DASHBOARD VISIBILITY
========================================== */

async function checkFounderAccess() {
    const founderEmail = "zenvoratechhub@gmail.com";

    const dashboardLink =
        document.getElementById("founderDashboardLink");

    if (!dashboardLink || !window.supabaseClient) return;

    try {
        const { data, error } =
            await window.supabaseClient.auth.getUser();

        if (error || !data.user) return;

        if (
            data.user.email?.toLowerCase() ===
            founderEmail.toLowerCase()
        ) {
            dashboardLink.style.display = "";
        }

    } catch (error) {
        console.error("Founder access check failed:", error);
    }
}

document.addEventListener("DOMContentLoaded", checkFounderAccess);
