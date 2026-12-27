
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   SEARCH JAVASCRIPT
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    initializeSearchPage();
});

function initializeSearchPage() {
    const form = document.getElementById("searchPageForm");
    const input = document.getElementById("searchPageInput");
    const resultsList = document.getElementById("searchResultsList");
    const resultsMessage = document.getElementById("searchResultsMessage");

    if (!form || !input || !resultsList || !resultsMessage) return;

    function getMarketplacePosts() {
        try {
            const posts = JSON.parse(
                localStorage.getItem("zenvoraPosts") || "[]"
            );

            return Array.isArray(posts) ? posts : [];
        } catch (error) {
            console.error("Could not load marketplace posts:", error);
            return [];
        }
    }

    function searchMarketplace(searchTerm) {
        const posts = getMarketplacePosts();
        const term = searchTerm.toLowerCase();

        return posts.filter((post) => {
            const searchableContent = [
                post.title,
                post.description,
                post.category,
                post.location,
                post.type
            ].join(" ").toLowerCase();

            return searchableContent.includes(term);
        });
    }

    function displayResults(results, searchTerm) {
        resultsList.replaceChildren();

        if (results.length === 0) {
            resultsMessage.textContent =
                `No results found for "${searchTerm}". Try another search.`;
            return;
        }

        resultsMessage.textContent =
            `${results.length} result(s) found for "${searchTerm}".`;

        results.forEach((post) => {
            const card = document.createElement("article");
            card.className = "search-result-card";

            const type = document.createElement("span");
            type.className = "search-result-type";
            type.textContent = post.type || "Opportunity";

            const title = document.createElement("h3");
            title.textContent = post.title || "Untitled post";

            const description = document.createElement("p");
            description.textContent = post.description || "";

            const details = document.createElement("p");
            details.className = "search-result-details";

            const category = post.category || "Uncategorized";
            const location = post.location || "Location not specified";

            details.textContent = `${category} · ${location}`;

            card.append(type, title, description, details);
            resultsList.appendChild(card);
        });
    }

    function performSearch(searchTerm) {
        const term = searchTerm.trim();

        if (!term) {
            resultsList.replaceChildren();
            resultsMessage.textContent =
                "Enter a search term to discover opportunities.";
            return;
        }

        const results = searchMarketplace(term);
        displayResults(results, term);
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const searchTerm = input.value.trim();

        if (!searchTerm) {
            input.focus();
            return;
        }

        performSearch(searchTerm);

        const url = new URL(window.location.href);
        url.searchParams.set("q", searchTerm);

        window.history.replaceState({}, "", url);
    });

    // Support searches opened through a URL.
    const urlParams = new URLSearchParams(window.location.search);
    const initialSearch = urlParams.get("q");

    if (initialSearch) {
        input.value = initialSearch;
        performSearch(initialSearch);
    }
}
