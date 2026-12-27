
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   SERVICES PAGE
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    initializeServicesPage();
});

function initializeServicesPage() {
    const categoryFilter = document.getElementById("serviceCategory");
    const servicesFeed = document.getElementById("servicesFeed");

    if (!categoryFilter || !servicesFeed) return;

    displayServices();

    categoryFilter.addEventListener("change", () => {
        displayServices(categoryFilter.value);
    });
}

function getMarketplacePosts() {
    try {
        const savedPosts = localStorage.getItem("zenvoraPosts");
        const posts = savedPosts ? JSON.parse(savedPosts) : [];

        return Array.isArray(posts) ? posts : [];
    } catch (error) {
        console.error("Unable to read marketplace posts:", error);
        return [];
    }
}

function displayServices(selectedCategory = "all") {
    const servicesFeed = document.getElementById("servicesFeed");

    const services = getMarketplacePosts().filter(post => {
        return String(post.type || "").toLowerCase() === "service";
    });

    const filteredServices = services.filter(service => {
        if (selectedCategory === "all") return true;

        return matchesServiceCategory(
            service.category,
            selectedCategory
        );
    });

    servicesFeed.innerHTML = "";

    if (filteredServices.length === 0) {
        const emptyMessage = document.createElement("p");

        emptyMessage.className = "services-empty-message";
        emptyMessage.textContent = selectedCategory === "all"
            ? "No services are available yet."
            : "No services found in this category.";

        servicesFeed.appendChild(emptyMessage);
        return;
    }

    filteredServices.forEach(service => {
        servicesFeed.appendChild(createServiceCard(service));
    });
}

function matchesServiceCategory(category, selectedCategory) {
    const normalizedCategory = String(category || "")
        .toLowerCase()
        .trim();

    if (!normalizedCategory) {
        return selectedCategory === "other";
    }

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

    const keywords = categoryGroups[selectedCategory] || [];

    return keywords.some(keyword =>
        normalizedCategory.includes(keyword)
    );
}

function createServiceCard(service) {
    const card = document.createElement("article");
    card.className = "service-card";

    const title = document.createElement("h3");
    title.textContent = service.title || "Untitled Service";

    const category = document.createElement("p");
    category.className = "service-category";
    category.textContent = service.category || "Other Services";

    const description = document.createElement("p");
    description.className = "service-description";
    description.textContent = service.description || "";

    const details = document.createElement("div");
    details.className = "service-details";

    const price = document.createElement("span");
    const amount = Number(service.amount);

    price.textContent = Number.isFinite(amount) && service.amount !== ""
        ? `${service.currency || ""} ${amount.toLocaleString()}`
        : "Price not specified";

    const location = document.createElement("span");
    location.textContent = service.location || "Location not specified";

    details.append(price, location);

    card.append(title, category, description, details);

    if (service.deliveryTime) {
        const delivery = document.createElement("p");
        delivery.className = "service-delivery";
        delivery.textContent = `Delivery: ${service.deliveryTime}`;
        card.appendChild(delivery);
    }

    return card;
}
