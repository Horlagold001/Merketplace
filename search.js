
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   EXPLORE SERVICES
   ROLE-BASED VISIBILITY
   SUPABASE INTEGRATION
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    initializeExplorePage();
});

let exploreServices = [];
let exploreProfiles = new Map();
let exploreCurrentProfile = null;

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
       GET CURRENT USER AND ACCOUNT TYPE
    ========================================== */

    async function loadCurrentProfile() {

        const { data: authData, error: authError } =
            await window.supabaseClient.auth.getUser();

        if (authError) throw authError;

        if (!authData.user) {
            window.location.href = "login.html";
            return null;
        }

        const { data: profile, error } = await window.supabaseClient
            .from("profiles")
            .select("id, full_name, account_type")
            .eq("id", authData.user.id)
            .maybeSingle();

        if (error) throw error;

        if (!profile) {
            throw new Error("Your Zenvora profile could not be found.");
        }

        if (!["buyer", "seller"].includes(profile.account_type)) {
            throw new Error("Your account type is not supported.");
        }

        return profile;
    }

    /* ==========================================
       LOAD ACTIVE SERVICE POSTS
    ========================================== */

    async function loadServices() {

        try {

            exploreCurrentProfile = await loadCurrentProfile();

            if (!exploreCurrentProfile) return;

            const { data, error } = await window.supabaseClient
                .from("posts")
                .select("*")
                .eq("type", "service")
                .eq("status", "active");

            if (error) throw error;

            const allServices = Array.isArray(data) ? data : [];

            await loadPostProfiles(allServices);

            /*
             * SELLERS SEE BUYER REQUESTS.
             * BUYERS SEE SELLER OFFERS.
             */

            const oppositeRole =
                exploreCurrentProfile.account_type === "seller"
                    ? "buyer"
                    : "seller";

            exploreServices = allServices.filter(service => {

                const author = exploreProfiles.get(service.user_id);

                return author?.account_type === oppositeRole;

            });

            displayServices();

        } catch (error) {

            console.error("Explore loading failed:", error);

            resultsMessage.textContent =
                error.message ||
                "Unable to load services. Please refresh and try again.";
        }
    }

    /* ==========================================
       LOAD POST AUTHORS
    ========================================== */

    async function loadPostProfiles(posts) {

        exploreProfiles.clear();

        const userIds = [
            ...new Set(
                posts
                    .map(post => post.user_id)
                    .filter(Boolean)
            )
        ];

        if (userIds.length === 0) return;

        const { data, error } = await window.supabaseClient
            .from("profiles")
            .select("id, full_name, account_type")
            .in("id", userIds);

        if (error) throw error;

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

        const author = exploreProfiles.get(service.user_id);

        const searchableContent = [

            service.title,
            service.description,
            service.category,
            service.location,
            service.delivery_time,
            author?.full_name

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

        const author = exploreProfiles.get(service.user_id);

        const isBuyerRequest =
            author?.account_type === "buyer";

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

        const postLabel = document.createElement("span");

        postLabel.className = "service-category";
        postLabel.textContent = isBuyerRequest
            ? "Service Request"
            : "Service Offer";

        const category = document.createElement("span");

        category.className = "service-category";
        category.textContent = service.category || "Other Services";

        const title = document.createElement("h3");

        title.textContent = service.title || "Untitled Service";

        const description = document.createElement("p");

        description.className = "service-description";
        description.textContent = service.description || "";

        const authorName = document.createElement("p");

        authorName.className = "service-seller";

        authorName.textContent =
            (isBuyerRequest ? "Buyer: " : "Seller: ") +
            (author?.full_name || "Zenvora Member");

        const details = document.createElement("div");

        details.className = "service-details";

        const price = document.createElement("span");

        const amount = Number(service.amount);

        const hasAmount =
            service.amount !== null &&
            service.amount !== "" &&
            Number.isFinite(amount);

        if (hasAmount) {

            price.textContent =
                `${service.currency || ""} ${amount.toLocaleString()}`;

        } else {

            price.textContent = isBuyerRequest
                ? "Budget not specified"
                : "Price not specified";
        }

        const location = document.createElement("span");

        location.textContent =
            service.location || "Location not specified";

        details.append(price, location);

        content.append(
            postLabel,
            category,
            title,
            description,
            authorName,
            details
        );

        if (service.delivery_time && !isBuyerRequest) {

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
                ? "No matching service posts found. Try another keyword."
                : selectedCategory === "all"
                    ? "No service posts from the other account type are available yet."
                    : "No service posts found in this category.";

            return;
        }

        resultsMessage.textContent =
            `${filteredServices.length} service post(s) available.`;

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

