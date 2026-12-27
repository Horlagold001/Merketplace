
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   JOBS PAGE
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    initializeJobsPage();
});

function initializeJobsPage() {
    const categoryFilter = document.getElementById("jobCategory");
    const typeFilter = document.getElementById("jobType");
    const locationFilter = document.getElementById("jobLocation");

    if (!categoryFilter || !typeFilter || !locationFilter) return;

    categoryFilter.addEventListener("change", displayJobs);
    typeFilter.addEventListener("change", displayJobs);
    locationFilter.addEventListener("change", displayJobs);

    displayJobs();
}

/* GET TEMPORARY BROWSER-SAVED POSTS */

function getJobPosts() {
    try {
        const savedPosts = localStorage.getItem("zenvoraPosts");
        const posts = savedPosts ? JSON.parse(savedPosts) : [];

        return Array.isArray(posts) ? posts : [];
    } catch (error) {
        console.error("Unable to read job posts:", error);
        return [];
    }
}

/* NORMALIZE EMPLOYMENT TYPE */

function normalizeEmploymentType(value) {
    return String(value || "")
        .toLowerCase()
        .trim()
        .replace(/[\s_]+/g, "-");
}

/* NORMALIZE WORK ARRANGEMENT */

function normalizeJobLocation(value) {
    const arrangement = String(value || "")
        .toLowerCase()
        .trim()
        .replace(/[\s_-]+/g, "");

    if (arrangement === "remote") return "remote";
    if (arrangement === "onsite") return "onsite";
    if (arrangement === "hybrid") return "hybrid";

    return "";
}

/* FILTER AND DISPLAY JOBS */

function displayJobs() {
    const jobsFeed = document.getElementById("jobsFeed");
    const categoryFilter = document.getElementById("jobCategory");
    const typeFilter = document.getElementById("jobType");
    const locationFilter = document.getElementById("jobLocation");

    if (!jobsFeed) return;

    const selectedCategory = categoryFilter.value;
    const selectedType = typeFilter.value;
    const selectedLocation = locationFilter.value;

    const jobs = getJobPosts().filter(post =>
        String(post.type || "").toLowerCase() === "job"
    );

    const filteredJobs = jobs.filter(job => {
        const categoryMatches =
            selectedCategory === "all" ||
            matchesJobCategory(job.category, selectedCategory);

        const typeMatches =
            selectedType === "all" ||
            normalizeEmploymentType(job.employmentType) === selectedType;

        const locationMatches =
            selectedLocation === "all" ||
            normalizeJobLocation(job.workArrangement) === selectedLocation;

        return categoryMatches && typeMatches && locationMatches;
    });

    jobsFeed.innerHTML = "";

    if (filteredJobs.length === 0) {
        const emptyMessage = document.createElement("p");

        emptyMessage.className = "jobs-empty-message";
        emptyMessage.textContent = jobs.length === 0
            ? "No job opportunities are available yet."
            : "No jobs match your selected filters.";

        jobsFeed.appendChild(emptyMessage);
        return;
    }

    filteredJobs.forEach(job => {
        jobsFeed.appendChild(createJobCard(job));
    });
}

/* MATCH JOB CATEGORIES */

function matchesJobCategory(category, selectedCategory) {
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

        marketing: [
            "marketing",
            "digital marketing",
            "social media",
            "seo",
            "advertising"
        ],

        writing: [
            "writing",
            "translation",
            "content",
            "copywriting",
            "editing"
        ],

        business: [
            "business",
            "administration",
            "management",
            "consulting",
            "finance",
            "accounting"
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

/* CREATE JOB CARD */

function createJobCard(job) {
    const card = document.createElement("article");
    card.className = "job-card";

    const title = document.createElement("h3");
    title.textContent = job.title || "Untitled Job";

    const category = document.createElement("p");
    category.className = "job-category";
    category.textContent = job.category || "Other";

    const description = document.createElement("p");
    description.className = "job-description";
    description.textContent = job.description || "";

    const details = document.createElement("div");
    details.className = "job-details";

    const employmentType = document.createElement("span");
    employmentType.textContent = formatEmploymentType(job.employmentType);

    const location = document.createElement("span");
    location.textContent = job.location || "Location not specified";

    details.append(employmentType, location);

    const salary = document.createElement("p");
    const amount = Number(job.amount);

    salary.className = "job-salary";

    salary.textContent =
        job.amount !== "" &&
        job.amount !== null &&
        job.amount !== undefined &&
        Number.isFinite(amount)
            ? `Compensation: ${job.currency || ""} ${amount.toLocaleString()}`
            : "Compensation not specified";

    card.append(title, category, description, details, salary);

    if (job.workArrangement) {
        const arrangement = document.createElement("p");
        arrangement.className = "job-arrangement";
        arrangement.textContent = `Work arrangement: ${job.workArrangement}`;

        card.appendChild(arrangement);
    }

    return card;
}

/* FORMAT EMPLOYMENT TYPE */

function formatEmploymentType(value) {
    if (!value) return "Employment type not specified";

    return String(value)
        .replace(/-/g, " ")
        .replace(/\b\w/g, letter => letter.toUpperCase());
}
