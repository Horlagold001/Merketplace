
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
    initializeNavigation();
}

/* ==========================================
   SEARCH
========================================== */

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
   NAVIGATION AUTHENTICATION
========================================== */

async function initializeNavigation() {

    const loginLink = document.getElementById("loginNavLink");
    const joinLink = document.getElementById("joinNavLink");
    const accountLink = document.getElementById("accountNavLink");
    const founderLink = document.getElementById("founderDashboardLink");
    const logoutButton = document.getElementById("logoutNavButton");

    if (!window.supabaseClient) {
        console.error("Supabase client is not initialized.");
        return;
    }

    try {

        const { data, error } =
            await window.supabaseClient.auth.getUser();

        if (error) {
            throw error;
        }

        const user = data.user;

        if (user) {

            // Hide guest navigation
            if (loginLink) loginLink.style.display = "none";
            if (joinLink) joinLink.style.display = "none";

            // Show account navigation
            if (accountLink) accountLink.style.display = "";

            // Show logout
            if (logoutButton) logoutButton.style.display = "";

            // Founder access
            const founderEmail = "zenvoratechhub@gmail.com";

            if (
                founderLink &&
                user.email?.toLowerCase() === founderEmail.toLowerCase()
            ) {
                founderLink.style.display = "";
            }

        } else {

            // Guest navigation
            if (loginLink) loginLink.style.display = "";
            if (joinLink) joinLink.style.display = "";

            // Hide authenticated navigation
            if (accountLink) accountLink.style.display = "none";
            if (founderLink) founderLink.style.display = "none";
            if (logoutButton) logoutButton.style.display = "none";

        }

    } catch (error) {

        console.error("Navigation authentication error:", error);

    }

    initializeLogout(logoutButton);
}

/* ==========================================
   LOGOUT
========================================== */

function initializeLogout(logoutButton) {

    if (!logoutButton) return;

    logoutButton.addEventListener("click", async () => {

        logoutButton.disabled = true;
        logoutButton.textContent = "Logging out...";

        try {

            const { error } =
                await window.supabaseClient.auth.signOut();

            if (error) {
                throw error;
            }

            window.location.href = "login.html";

        } catch (error) {

            console.error("Logout failed:", error);

            alert("Unable to log out. Please try again.");

            logoutButton.disabled = false;
            logoutButton.textContent = "Log out";

        }

    });
}
