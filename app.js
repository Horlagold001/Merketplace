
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
    const logoutButton = document.getElementById("logoutNavButton");

    const founderLink = document.getElementById("founderDashboardLink");

    // Desktop navigation
    const authenticatedLinks = [
        document.getElementById("exploreNavLink"),
        document.getElementById("postNavLink"),
        document.getElementById("messagesNavLink"),
        document.getElementById("accountNavLink")
    ];

    // Mobile navigation
    const mobileLinks = [
        document.getElementById("mobileExploreNavLink"),
        document.getElementById("mobilePostNavLink"),
        document.getElementById("mobileMessagesNavLink"),
        document.getElementById("mobileAccountNavLink")
    ];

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

            /* REGISTERED USER */

            // Hide login and registration buttons
            if (loginLink) loginLink.style.display = "none";
            if (joinLink) joinLink.style.display = "none";

            // Show authenticated desktop navigation
            authenticatedLinks.forEach(link => {
                if (link) link.style.display = "";
            });

            // Show authenticated mobile navigation
            mobileLinks.forEach(link => {
                if (link) link.style.display = "";
            });

            // Show logout
            if (logoutButton) logoutButton.style.display = "";

            // Founder dashboard access
            const founderEmail = "zenvoratechhub@gmail.com";

            if (
                founderLink &&
                user.email?.toLowerCase() === founderEmail.toLowerCase()
            ) {
                founderLink.style.display = "";
            } else if (founderLink) {
                founderLink.style.display = "none";
            }

        } else {

            /* UNREGISTERED VISITOR */

            // Show login and registration buttons
            if (loginLink) loginLink.style.display = "";
            if (joinLink) joinLink.style.display = "";

            // Hide authenticated desktop navigation
            authenticatedLinks.forEach(link => {
                if (link) link.style.display = "none";
            });

            // Hide authenticated mobile navigation
            mobileLinks.forEach(link => {
                if (link) link.style.display = "none";
            });

            // Hide founder dashboard and logout
            if (founderLink) founderLink.style.display = "none";
            if (logoutButton) logoutButton.style.display = "none";

        }

    } catch (error) {

        console.error("Navigation authentication error:", error);

        // Fail closed: do not expose member navigation
        authenticatedLinks.forEach(link => {
            if (link) link.style.display = "none";
        });

        mobileLinks.forEach(link => {
            if (link) link.style.display = "none";
        });

        if (founderLink) founderLink.style.display = "none";
        if (logoutButton) logoutButton.style.display = "none";

        if (loginLink) loginLink.style.display = "";
        if (joinLink) joinLink.style.display = "";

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

            window.location.href = "index.html";

        } catch (error) {

            console.error("Logout failed:", error);

            alert("Unable to log out. Please try again.");

            logoutButton.disabled = false;
            logoutButton.textContent = "Log out";

        }

    });
}
