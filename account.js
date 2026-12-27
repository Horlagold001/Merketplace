
"use strict";

document.addEventListener("DOMContentLoaded", () => {
    initializeAccountPage();
});

function initializeAccountPage() {
    const profile = getSavedProfile();

    displayProfile(profile);
    displayAccountStatistics(profile);
    displayRecentActivity(profile);
    initializeLogout();
}

/* GET SAVED PROFILE */

function getSavedProfile() {
    try {
        const savedProfile = localStorage.getItem("zenvoraProfile");

        if (!savedProfile) {
            return null;
        }

        return JSON.parse(savedProfile);
    } catch (error) {
        console.error("Unable to load profile:", error);
        return null;
    }
}

/* DISPLAY PROFILE INFORMATION */

function displayProfile(profile) {
    const nameElement = document.getElementById("profileName");
    const usernameElement = document.getElementById("profileUsername");
    const initialElement = document.getElementById("profileInitial");
    const roleElement = document.getElementById("accountRole");

    if (!profile || typeof profile !== "object") {
        if (nameElement) nameElement.textContent = "Your Name";
        if (usernameElement) usernameElement.textContent = "@username";
        if (initialElement) initialElement.textContent = "U";
        if (roleElement) roleElement.textContent = "Account";

        setText("profileCountry", "Country not added");
        return;
    }

    const name = profile.fullName || profile.displayName || "Your Name";
    const username = profile.username || "username";

    if (nameElement) {
        nameElement.textContent = name;
    }

    if (usernameElement) {
        usernameElement.textContent = `@${username.replace(/^@/, "")}`;
    }

    if (initialElement) {
        initialElement.textContent =
            name.trim().charAt(0).toUpperCase() || "U";
    }

    if (roleElement) {
        roleElement.textContent =
            formatRole(profile.accountType || profile.role);
    }

    setText("profileCountry", profile.country || "Country not added");
}

/* FORMAT ACCOUNT ROLE */

function formatRole(role) {
    if (!role) {
        return "Account";
    }

    const formattedRole = String(role).toLowerCase();

    if (formattedRole === "buyer") {
        return "Buyer Account";
    }

    if (formattedRole === "seller") {
        return "Seller Account";
    }

    return "Account";
}

/* DISPLAY ACCOUNT STATISTICS */

function displayAccountStatistics(profile) {
    const posts = getSavedPosts();

    const userId = profile && profile.id ? String(profile.id) : "";

    const myPosts = posts.filter(post => {
        if (!userId) return false;

        const ownerId =
            post.userId ||
            post.ownerId ||
            post.authorId;

        return ownerId && String(ownerId) === userId;
    });

    const services = myPosts.filter(post => post.type === "service");
    const projects = myPosts.filter(post => post.type === "project");
    const jobs = myPosts.filter(post => post.type === "job");

    setText("myServicesCount", services.length);
    setText("myProjectsCount", projects.length);
    setText("myJobsCount", jobs.length);

    const conversations = getSavedConversations();

    const unreadMessages = conversations.reduce((total, conversation) => {
        return total + (Number(conversation.unreadCount) || 0);
    }, 0);

    setText("unreadMessagesCount", unreadMessages);
}

/* GET SAVED POSTS */

function getSavedPosts() {
    try {
        const posts = JSON.parse(
            localStorage.getItem("zenvoraPosts") || "[]"
        );

        return Array.isArray(posts) ? posts : [];
    } catch (error) {
        console.error("Unable to load posts:", error);
        return [];
    }
}

/* GET SAVED CONVERSATIONS */

function getSavedConversations() {
    try {
        const conversations = JSON.parse(
            localStorage.getItem("zenvoraConversations") || "[]"
        );

        return Array.isArray(conversations) ? conversations : [];
    } catch (error) {
        console.error("Unable to load conversations:", error);
        return [];
    }
}

/* DISPLAY RECENT ACTIVITY */

function displayRecentActivity(profile) {
    const activityList = document.getElementById("recentActivityList");

    if (!activityList) return;

    activityList.innerHTML = "";

    const userId = profile && profile.id ? String(profile.id) : "";

    if (!userId) {
        showEmptyActivity(activityList);
        return;
    }

    const myPosts = getSavedPosts()
        .filter(post => {
            const ownerId =
                post.userId ||
                post.ownerId ||
                post.authorId;

            return ownerId && String(ownerId) === userId;
        })
        .sort((a, b) => {
            return new Date(b.createdAt || 0) -
                   new Date(a.createdAt || 0);
        })
        .slice(0, 5);

    if (myPosts.length === 0) {
        showEmptyActivity(activityList);
        return;
    }

    myPosts.forEach(post => {
        const activityItem = document.createElement("div");
        activityItem.className = "activity-item";

        const postType = capitalize(post.type || "post");
        const postTitle = post.title || "Untitled post";

        activityItem.innerHTML = `
            <div class="activity-icon">✓</div>
            <div class="activity-details">
                <h4>${escapeHTML(postType)} created</h4>
                <p>${escapeHTML(postTitle)}</p>
                <span>${formatDate(post.createdAt)}</span>
            </div>
        `;

        activityList.appendChild(activityItem);
    });
}

/* EMPTY ACTIVITY MESSAGE */

function showEmptyActivity(container) {
    container.innerHTML = `
        <div class="empty-activity">
            <p>No recent activity to display.</p>
        </div>
    `;
}

/* LOGOUT */

function initializeLogout() {
    const logoutButton = document.getElementById("logoutButton");

    if (!logoutButton) return;

    logoutButton.addEventListener("click", () => {
        alert(
            "Authentication is not connected yet. " +
            "Real account logout will be enabled after backend integration."
        );
    });
}

/* HELPER FUNCTIONS */

function setText(elementId, value) {
    const element = document.getElementById(elementId);

    if (element) {
        element.textContent = value;
    }
}

function capitalize(value) {
    const text = String(value);

    return text.charAt(0).toUpperCase() + text.slice(1);
}

function formatDate(dateValue) {
    if (!dateValue) return "Date unavailable";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "Date unavailable";
    }

    return date.toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}
