"use strict";

/* ==========================================
   ZENVORA FOUNDER DASHBOARD
   FRONTEND INTERACTIONS
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    initializeFounderDashboard();
});

function initializeFounderDashboard() {
    initializeSidebar();
    initializeDashboardNavigation();
    initializeDateFilter();
}

/* MOBILE SIDEBAR */

function initializeSidebar() {
    const sidebar = document.getElementById("founderSidebar");
    const toggle = document.getElementById("sidebarToggle");

    if (!sidebar || !toggle) return;

    toggle.addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });

    document.addEventListener("click", (event) => {
        const clickedInsideSidebar = sidebar.contains(event.target);
        const clickedToggle = toggle.contains(event.target);

        if (!clickedInsideSidebar && !clickedToggle) {
            sidebar.classList.remove("open");
        }
    });
}

/* DASHBOARD NAVIGATION */

function initializeDashboardNavigation() {
    const links = document.querySelectorAll(".founder-nav-link");

    if (!links.length) return;

    links.forEach((link) => {
        link.addEventListener("click", () => {
            links.forEach((item) => {
                item.classList.remove("active");
            });

            link.classList.add("active");

            const sidebar = document.getElementById("founderSidebar");

            if (sidebar) {
                sidebar.classList.remove("open");
            }
        });
    });

    const sections = document.querySelectorAll(".founder-section");

    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            const sectionId = entry.target.id;

            links.forEach((link) => {
                link.classList.toggle(
                    "active",
                    link.getAttribute("href") === "#" + sectionId
                );
            });
        });
    }, {
        rootMargin: "-20% 0px -65% 0px"
    });

    sections.forEach((section) => {
        observer.observe(section);
    });
}

/* DATE FILTER */

function initializeDateFilter() {
    const periodSelector = document.getElementById("dashboardPeriod");

    if (!periodSelector) return;

    periodSelector.addEventListener("change", () => {
        const selectedPeriod = periodSelector.value;

        console.log(
            "Selected dashboard period:",
            selectedPeriod
        );

        // Real analytics filtering will be connected later.
    });
}
