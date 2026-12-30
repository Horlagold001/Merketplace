
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   EXPLORE SERVICES
   SUPABASE INTEGRATION
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    initializeExplorePage();
});

let exploreServices = [];
let exploreProfiles = new Map();

async function initializeExplorePage() {

    const form = document.getElementById("searchPageForm");
    const input = document.getElementById("searchPageInput");
    const categoryFilter = document.getElementById("serviceCategory");
    const servicesFeed = document.getElementById("servicesFeed");
    const resultsMessage = document.getElementById("searchResultsMessage");

    if (!form || !input || !categoryFilter ||
        !servicesFeed || !resultsMessage) {
        return;
    }

    if (!window.supabaseClient) {
        resultsMessage.textContent =
            "Unable to connect to the marketplace.";

        console.error("Supabase client is not initialized.");
        return;
    }

    resultsMessage.textContent = "Loading services...";

    /* ==========================================
       LOAD ACTIVE SERVICES FROM SUPABASE
    ========================================== */

    async function loadServices() {

        try {

            const { data, error } = await window.supabaseClient
                .from("posts")
                .select("*")
                .eq("type", "service")
                .eq("status", "active");

            if (error) throw error;

            exploreServices = Array.isArray(data) ? data : [];

            await loadSellerProfiles();

            displayServices();

        } catch (error) {

            console.error("Explore loading failed:", error);

            resultsMessage.textContent =
                "Unable to load services. Please refresh and try again.";

        }
    }

    /* ==========================================
       LOAD SELLER PROFILES
    ========================================== */

    async function loadSellerProfiles() {

        exploreProfiles.clear();

        const sellerIds = [
            ...new Set(
                exploreServices
                    .map(service => service.user_id)
                    .filter(Boolean)
            )
        ];

        if (sellerIds.length === 0) return;

        const { data, error } = await window.supabaseClient
            .from("profiles")
            .select("id, full_name")
            .in("id", sellerIds);

        if (error) {
            console.error("Could not load seller profiles:", error);
            return;
        }

        (data || []).forEach(profile => {
            exploreProfiles.set(profile.id, profile);
        });
    }

    /* ==========================================
       CATEGORY MATCHING
    ========================================== */

    function matchesCategory(category, selectedCategory) {

        if (selectedCategory === "all") return true;

        const normalized = String(category || "")
            .toLowerCase()
            .trim();

        const categoryGroups = {

            design: [
                "design",
                "creative",
                "graphics",
                "logo",
                "branding",
                "ui",
                "ux"
            ],

            development: [
                "development",
                "programming",
                "technology",
                "software",
                "web",
                "app",
                "coding"
            ],

            writing: [
                "writing",
                "translation",
                "content",
                "copywriting",
                "editing"
            ],

            marketing: [
                "marketing",
                "digital marketing",
                "social media",
                "seo",
                "advertising"
            ],

            business: [
                "business",
                "consulting",
                "finance",
                "accounting",
                "administration"
            ],

            other: [
                "other"
            ]

        };

        if (!normalized) {
            return selectedCategory === "other";
        }

        const keywords = categoryGroups[selectedCategory] || [];

        return keywords.some(keyword =>
            normalized.includes(keyword)
        );
    }

    /* ==========================================
       SEARCH MATCHING
    ========================================== */

    function matchesSearch(service, searchTerm) {

        if (!searchTerm) return true;

        const seller = exploreProfiles.get(service.user_id);

        const searchableContent = [

            service.title,
            service.description,
            service.category,
            service.location,
            service.delivery_time,
            seller?.full_name

        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

        return searchableContent.includes(searchTerm);
    }

    /* ==========================================
       CREATE SERVICE CARD
    ========================================== */

    function createServiceCard(service) {

        const card = document.createElement("article");
        card.className = "service-card";

        if (service.image_url) {

            const image = document.createElement("img");

            image.className = "service-image";
            image.src = service.image_url;
            image.alt = service.title || "Service image";
            image.loading = "lazy";

            image.addEventListener("error", () => {
                image.remove();
            });

            card.appendChild(image);
        }

        const content = document.createElement("div");
        content.className = "service-card-content";

        const category = document.createElement("span");

        category.className = "service-category";
        category.textContent = service.category || "Other Services";

        const title = document.createElement("h3");

        title.textContent = service.title || "Untitled Service";

        const description = document.createElement("p");

        description.className = "service-description";
        description.textContent = service.description || "";

        const seller = exploreProfiles.get(service.user_id);

        const sellerName = document.createElement("p");

        sellerName.className = "service-seller";
        sellerName.textContent =
            "Seller: " + (seller?.full_name || "Zenvora Seller");

        const details = document.createElement("div");

        details.className = "service-details";

        const price = document.createElement("span");

        const amount = Number(service.amount);

        price.textContent =
            service.amount !== null &&
            service.amount !== "" &&
            Number.isFinite(amount)
                ? `${service.currency || ""} ${amount.toLocaleString()}`
                : "Price not specified";

        const location = document.createElement("span");

        location.textContent =
            service.location || "Location not specified";

        details.append(price, location);

        content.append(
            category,
            title,
            description,
            sellerName,
            details
        );

        if (service.delivery_time) {

            const delivery = document.createElement("p");

            delivery.className = "service-delivery";
            delivery.textContent =
                "Delivery: " + service.delivery_time;

            content.appendChild(delivery);
        }

        card.appendChild(content);

        return card;
    }

    /* ==========================================
       DISPLAY SERVICES
    ========================================== */

    function displayServices() {

        servicesFeed.replaceChildren();

        const selectedCategory = categoryFilter.value;

        const searchTerm = input.value.trim().toLowerCase();

        const filteredServices = exploreServices.filter(service => {

            return (
                matchesCategory(service.category, selectedCategory) &&
                matchesSearch(service, searchTerm)
            );

        });

        if (filteredServices.length === 0) {

            resultsMessage.textContent = searchTerm
                ? "No services match your search. Try another keyword."
                : selectedCategory === "all"
                    ? "No services are available yet."
                    : "No services found in this category.";

            return;
        }

        resultsMessage.textContent =
            `${filteredServices.length} service(s) available.`;

        filteredServices.forEach(service => {

            servicesFeed.appendChild(
                createServiceCard(service)
            );

        });
    }

    /* ==========================================
       SEARCH FORM
    ========================================== */

    form.addEventListener("submit", event => {

        event.preventDefault();

        displayServices();

        const url = new URL(window.location.href);

        if (input.value.trim()) {
            url.searchParams.set("q", input.value.trim());
        } else {
            url.searchParams.delete("q");
        }

        window.history.replaceState({}, "", url);

    });

    /* ==========================================
       CATEGORY FILTER
    ========================================== */

    categoryFilter.addEventListener("change", () => {
        displayServices();
    });

    /* ==========================================
       INITIAL SEARCH
    ========================================== */

    const urlParams = new URLSearchParams(window.location.search);

    const initialSearch = urlParams.get("q");

    if (initialSearch) {
        input.value = initialSearch;
    }

    /* ==========================================
       START EXPLORE
    ========================================== */

    await loadServices();

}
