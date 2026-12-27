
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   ACCOUNT DASHBOARD
   FRONTEND VERSION
========================================== */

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

        return savedProfile ? JSON.parse(savedProfile) : null;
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
        nameElement.textContent = "Your Name";
        usernameElement.textContent = "@username";
        initialElement.textContent = "U";
        roleElement.textContent = "Account";
        return;
    }

    const name = profile.fullName || profile.displayName || "Your Name";
    const username = profile.username || "username";

    nameElement.textContent = name;
    usernameElement.textContent = `@${username.replace(/^@/, "")}`;
    initialElement.textContent = name.trim().charAt(0).toUpperCase() || "U";
    roleElement.textContent = formatRole(profile.accountType || profile.role);
}

/* FORMAT ACCOUNT ROLE */

function formatRole(role) {
    if (!role) return "Account";

    return String(role)
        .replace(/-/g, " ")
        .replace(/\b\w/g, letter => letter.toUpperCase());
}

/* GET TEMPORARY POSTS */

function getSavedPosts() {
    try {
        const savedPosts = localStorage.getItem("zenvoraPosts");
        const posts = savedPosts ? JSON.parse(savedPosts) : [];

        return Array.isArray(posts) ? posts : [];
    } catch (error) {
        console.error("Unable to load posts:", error);
        return [];
    }
}

/* GET USER'S OWN POSTS ONLY */

function getMyPosts(profile) {
    if (!profile || !profile.id) return [];

    return getSavedPosts().filter(post => {
        const ownerId = post.userId || post.ownerId || post.authorId;

        return ownerId && String(ownerId) === String(profile.id);
    });
}

/* DISPLAY ACCOUNT STATISTICS */

function displayAccountStatistics(profile) {
    const myPosts = getMyPosts(profile);

    const services = myPosts.filter(post => post.type === "service");
    const projects = myPosts.filter(post => post.type === "project");
    const jobs = myPosts.filter(post => post.type === "job");

    setText("myServicesCount", services.length);
    setText("myProjectsCount", projects.length);
    setText("myJobsCount", jobs.length);

    displayUnreadMessagesCount();
}

/* DISPLAY UNREAD MESSAGE COUNT */

function displayUnreadMessagesCount() {
    try {
        const saved = localStorage.getItem("zenvoraConversations");
        const conversations = saved ? JSON.parse(saved) : [];

        if (!Array.isArray(conversations)) {
            setText("unreadMessagesCount", 0);
            return;
        }

        const unread = conversations.reduce((total, conversation) => {
            return total + (Number(conversation.unreadCount) || 0);
        }, 0);

        setText("unreadMessagesCount", unread);

    } catch (error) {
        console.error("Unable to count unread messages:", error);
        setText("unreadMessagesCount", 0);
    }
}

/* DISPLAY RECENT ACTIVITY */

function displayRecentActivity(profile) {
    const activityList = document.getElementById("recentActivityList");

    if (!activityList) return;

    activityList.innerHTML = "";

    const myPosts = getMyPosts(profile);

    if (myPosts.length === 0) {
        const emptyMessage = document.createElement("p");

        emptyMessage.className = "activity-empty";
        emptyMessage.textContent = profile
            ? "You have no recent activity yet."
            : "Your account activity will appear here after account setup.";

        activityList.appendChild(emptyMessage);
        return;
    }

    const sortedPosts = [...myPosts].sort((a, b) => {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });

    sortedPosts.slice(0, 5).forEach(post => {
        const item = document.createElement("div");
        item.className = "activity-item";

        const title = document.createElement("strong");
        title.textContent = post.title || "Untitled post";

        const description = document.createElement("p");
        description.textContent =
            `You created a ${post.type || "marketplace"} post.`;

        const date = document.createElement("small");

        date.textContent = post.createdAt
            ? new Date(post.createdAt).toLocaleDateString()
            : "";

        item.append(title, description, date);
        activityList.appendChild(item);
    });
}

/* SAFE TEXT UPDATE */

function setText(elementId, value) {
    const element = document.getElementById(elementId);

    if (element) {
        element.textContent = String(value);
    }
}

/* LOGOUT */

function initializeLogout() {
    const logoutButton = document.getElementById("logoutButton");

    if (!logoutButton) return;

    logoutButton.addEventListener("click", () => {
        alert(
            "Account authentication is not connected yet. " +
            "The logout feature will be activated during Supabase integration."
        );
    });
}
