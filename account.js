
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   ACCOUNT DASHBOARD
   SUPABASE VERSION
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    initializeAccountPage();
});

async function initializeAccountPage() {
    try {
        const client = window.supabaseClient;

        if (!client) {
            console.error("Supabase client is not initialized.");
            return;
        }

        const { data: authData, error: authError } =
            await client.auth.getUser();

        if (authError || !authData.user) {
            window.location.href = "login.html";
            return;
        }

        const user = authData.user;

        const { data: databaseProfile, error: profileError } =
            await client
                .from("profiles")
                .select("*")
                .eq("id", user.id)
                .single();

        if (profileError) {
            console.error("Profile loading error:", profileError);
            alert("Unable to load your profile. Please refresh the page.");
            return;
        }

        const profile = {
            id: user.id,
            fullName: databaseProfile.full_name,
            displayName: databaseProfile.full_name,
            username: databaseProfile.username,
            email: databaseProfile.email || user.email,
            country: databaseProfile.country,
            accountType: databaseProfile.account_type,
            bio: databaseProfile.bio,
            location: databaseProfile.location,
            website: databaseProfile.website,
            profession: databaseProfile.profession,
            avatar_url: databaseProfile.avatar_url,
            discoverable: databaseProfile.discoverable
        };

        displayProfile(profile);
        displayAccountStatistics(profile);
        displayRecentActivity(profile);
        initializeLogout();

    } catch (error) {
        console.error("Account initialization error:", error);
        alert("Something went wrong loading your account.");
    }
}

/* DISPLAY PROFILE */

function displayProfile(profile) {
    const nameElement = document.getElementById("profileName");
    const usernameElement = document.getElementById("profileUsername");
    const initialElement = document.getElementById("profileInitial");
    const roleElement = document.getElementById("accountRole");

    const name = profile.fullName || "Your Name";
    const username = profile.username || "username";

    if (nameElement) {
        nameElement.textContent = name;
    }

    if (usernameElement) {
        usernameElement.textContent =
            `@${username.replace(/^@/, "")}`;
    }

    if (initialElement) {
        initialElement.textContent =
            name.trim().charAt(0).toUpperCase() || "U";

        const avatarContainer = initialElement.closest(".profile-avatar");

        if (avatarContainer) {
            const existingImage =
                avatarContainer.querySelector(".account-profile-photo");

            if (existingImage) {
                existingImage.remove();
            }

            if (profile.avatar_url) {
                const image = document.createElement("img");

                image.src = profile.avatar_url;
                image.alt = `${name}'s profile photo`;
                image.className = "account-profile-photo";

                image.onerror = () => {
                    image.remove();
                    initialElement.style.display = "";
                };

                image.onload = () => {
                    initialElement.style.display = "none";
                };

                avatarContainer.insertBefore(image, initialElement);
            } else {
                initialElement.style.display = "";
            }
        }
    }

    if (roleElement) {
        roleElement.textContent =
            formatRole(profile.accountType);
    }

    setText("profileCountry", profile.country || "Country not added");
}

/* FORMAT ROLE */

function formatRole(role) {
    if (role === "buyer") return "Buyer Account";
    if (role === "seller") return "Seller Account";
    return "Account";
}

/* DISPLAY STATISTICS */

function displayAccountStatistics(profile) {
    const posts = getSavedPosts();

    const myPosts = posts.filter(post => {
        const ownerId =
            post.userId || post.ownerId || post.authorId;

        return ownerId && String(ownerId) === String(profile.id);
    });

    setText("myServicesCount",
        myPosts.filter(post => post.type === "service").length);

    setText("myProjectsCount",
        myPosts.filter(post => post.type === "project").length);

    setText("myJobsCount",
        myPosts.filter(post => post.type === "job").length);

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

/* RECENT ACTIVITY */

function displayRecentActivity(profile) {
    const activityList =
        document.getElementById("recentActivityList");

    if (!activityList) return;

    activityList.innerHTML = "";

    const myPosts = getSavedPosts()
        .filter(post => {
            const ownerId =
                post.userId || post.ownerId || post.authorId;

            return ownerId && String(ownerId) === String(profile.id);
        })
        .sort((a, b) => {
            return new Date(b.createdAt || 0) -
                   new Date(a.createdAt || 0);
        })
        .slice(0, 5);

    if (myPosts.length === 0) {
        activityList.innerHTML = `
            <div class="empty-activity">
                <p>No recent activity to display.</p>
            </div>
        `;
        return;
    }

    myPosts.forEach(post => {
        const item = document.createElement("div");

        item.className = "activity-item";

        item.innerHTML = `
            <div class="activity-icon">✓</div>
            <div class="activity-details">
                <h4>${escapeHTML(capitalize(post.type))} created</h4>
                <p>${escapeHTML(post.title || "Untitled post")}</p>
                <span>${formatDate(post.createdAt)}</span>
            </div>
        `;

        activityList.appendChild(item);
    });
}

/* LOGOUT */

function initializeLogout() {
    const logoutButton =
        document.getElementById("logoutButton");

    if (!logoutButton) return;

    logoutButton.addEventListener("click", async () => {
        const confirmed = confirm("Are you sure you want to log out?");

        if (!confirmed) return;

        const { error } =
            await window.supabaseClient.auth.signOut();

        if (error) {
            console.error("Logout error:", error);
            alert("Unable to log out. Please try again.");
            return;
        }

        window.location.href = "login.html";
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
    const text = String(value || "");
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
