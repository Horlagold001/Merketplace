
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   PROJECTS PAGE
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    initializeProjectsPage();
});

function initializeProjectsPage() {
    const categoryFilter = document.getElementById("projectCategory");
    const locationFilter = document.getElementById("projectLocation");

    if (!categoryFilter || !locationFilter) return;

    categoryFilter.addEventListener("change", displayProjects);
    locationFilter.addEventListener("change", displayProjects);

    displayProjects();
}

/* GET TEMPORARY BROWSER-SAVED POSTS */

function getProjectPosts() {
    try {
        const savedPosts = localStorage.getItem("zenvoraPosts");
        const posts = savedPosts ? JSON.parse(savedPosts) : [];

        return Array.isArray(posts) ? posts : [];
    } catch (error) {
        console.error("Unable to read project posts:", error);
        return [];
    }
}

/* FILTER AND DISPLAY PROJECTS */

function displayProjects() {
    const projectsFeed = document.getElementById("projectsFeed");
    const categoryFilter = document.getElementById("projectCategory");
    const locationFilter = document.getElementById("projectLocation");

    if (!projectsFeed || !categoryFilter || !locationFilter) return;

    const selectedCategory = categoryFilter.value;
    const selectedLocation = locationFilter.value;

    const projects = getProjectPosts().filter(post =>
        String(post.type || "").toLowerCase() === "project"
    );

    const filteredProjects = projects.filter(project => {
        const categoryMatches =
            selectedCategory === "all" ||
            matchesProjectCategory(project.category, selectedCategory);

        const arrangement = normalizeArrangement(project.workArrangement);

        const locationMatches =
            selectedLocation === "all" ||
            arrangement === selectedLocation;

        return categoryMatches && locationMatches;
    });

    projectsFeed.innerHTML = "";

    if (filteredProjects.length === 0) {
        const emptyMessage = document.createElement("p");

        emptyMessage.className = "projects-empty-message";
        emptyMessage.textContent = projects.length === 0
            ? "No projects are available yet."
            : "No projects match your selected filters.";

        projectsFeed.appendChild(emptyMessage);
        return;
    }

    filteredProjects.forEach(project => {
        projectsFeed.appendChild(createProjectCard(project));
    });
}

/* NORMALIZE WORK ARRANGEMENT */

function normalizeArrangement(value) {
    const arrangement = String(value || "")
        .toLowerCase()
        .trim()
        .replace(/[\s_-]+/g, "");

    if (arrangement === "remote") return "remote";
    if (arrangement === "onsite") return "onsite";
    if (arrangement === "hybrid") return "hybrid";

    return "";
}

/* MATCH PROJECT CATEGORIES */

function matchesProjectCategory(category, selectedCategory) {
    const normalizedCategory = String(category || "")
        .toLowerCase()
        .trim();

    const categoryGroups = {
        development: [
            "development",
            "programming",
            "technology",
            "software",
            "web",
            "app",
            "coding"
        ],

        design: [
            "design",
            "creative",
            "graphics",
            "logo",
            "branding",
            "ui",
            "ux"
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

    if (!normalizedCategory) {
        return selectedCategory === "other";
    }

    const keywords = categoryGroups[selectedCategory] || [];

    return keywords.some(keyword =>
        normalizedCategory.includes(keyword)
    );
}

/* CREATE PROJECT CARD */

function createProjectCard(project) {
    const card = document.createElement("article");
    card.className = "project-card";

    const title = document.createElement("h3");
    title.textContent = project.title || "Untitled Project";

    const category = document.createElement("p");
    category.className = "project-category";
    category.textContent = project.category || "Other";

    const description = document.createElement("p");
    description.className = "project-description";
    description.textContent = project.description || "";

    const details = document.createElement("div");
    details.className = "project-details";

    const amount = document.createElement("span");
    const numericAmount = Number(project.amount);

    amount.textContent =
        project.amount !== "" &&
        project.amount !== null &&
        project.amount !== undefined &&
        Number.isFinite(numericAmount)
            ? `Budget: ${project.currency || ""} ${numericAmount.toLocaleString()}`
            : "Budget not specified";

    const location = document.createElement("span");
    location.textContent = project.location || "Location not specified";

    details.append(amount, location);

    card.append(title, category, description, details);

    if (project.workArrangement) {
        const arrangement = document.createElement("p");
        arrangement.className = "project-arrangement";
        arrangement.textContent =
            `Work arrangement: ${project.workArrangement}`;

        card.appendChild(arrangement);
    }

    if (project.deadline) {
        const deadline = document.createElement("p");
        deadline.className = "project-deadline";
        deadline.textContent = `Deadline: ${project.deadline}`;

        card.appendChild(deadline);
    }

    return card;
}
