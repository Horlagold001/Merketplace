
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   MAIN JAVASCRIPT + PAGE PROTECTION
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    console.log("Zenvora Marketplace is ready.");
    initializeMarketplace();
});

const FOUNDER_EMAIL = "zenvoratechhub@gmail.com";

const MEMBER_PAGES = [
    "search.html",
    "post.html",
    "messages.html",
    "account.html"
];

const FOUNDER_PAGE = "founder-dashboard.html";

function initializeMarketplace() {
    initializeSearch();
    initializeNavigation();
}

/* ==========================================
   PAGE ACCESS PROTECTION
========================================== */

async function protectPage() {
    const currentPage = window.location.pathname
        .split("/")
        .pop()
        .toLowerCase();

    const isMemberPage = MEMBER_PAGES.includes(currentPage);
    const isFounderPage = currentPage === FOUNDER_PAGE;

    if (!isMemberPage && !isFounderPage) return;

    if (!window.supabaseClient) {
        console.error("Supabase client is not initialized.");
        window.location.replace("index.html");
        return;
    }

    try {
        const { data, error } =
            await window.supabaseClient.auth.getUser();

        if (error) throw error;

        const user = data.user;

        if (!user) {
            window.location.replace("login.html");
            return;
        }

        if (
            isFounderPage &&
            user.email?.toLowerCase() !== FOUNDER_EMAIL
        ) {
            window.location.replace("index.html");
            return;
        }

        document.documentElement.classList.remove("auth-checking");

    } catch (error) {
        console.error("Page protection error:", error);
        window.location.replace("login.html");
    }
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

    const authenticatedLinks = [
        document.getElementById("exploreNavLink"),
        document.getElementById("postNavLink"),
        document.getElementById("messagesNavLink"),
        document.getElementById("accountNavLink")
    ];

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

        if (error) throw error;

        const user = data.user;

        if (user) {
            if (loginLink) loginLink.style.display = "none";
            if (joinLink) joinLink.style.display = "none";

            authenticatedLinks.forEach(link => {
                if (link) link.style.display = "";
            });

            mobileLinks.forEach(link => {
                if (link) link.style.display = "";
            });

            if (logoutButton) logoutButton.style.display = "";

            if (
                founderLink &&
                user.email?.toLowerCase() === FOUNDER_EMAIL
            ) {
                founderLink.style.display = "";
            } else if (founderLink) {
                founderLink.style.display = "none";
            }

        } else {
            if (loginLink) loginLink.style.display = "";
            if (joinLink) joinLink.style.display = "";

            authenticatedLinks.forEach(link => {
                if (link) link.style.display = "none";
            });

            mobileLinks.forEach(link => {
                if (link) link.style.display = "none";
            });

            if (founderLink) founderLink.style.display = "none";
            if (logoutButton) logoutButton.style.display = "none";
        }

    } catch (error) {
        console.error("Navigation authentication error:", error);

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

            if (error) throw error;

            window.location.href = "index.html";

        } catch (error) {
            console.error("Logout failed:", error);

            alert("Unable to log out. Please try again.");

            logoutButton.disabled = false;
            logoutButton.textContent = "Log out";
        }
    });
}

/* ==========================================
   START PAGE PROTECTION
========================================== */

protectPage();
