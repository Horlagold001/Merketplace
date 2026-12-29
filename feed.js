
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   HOMEPAGE FEED
   ROLE-BASED VISIBILITY
   PROFILE + MESSAGING INTEGRATION
========================================== */

let homepageProfiles = new Map();
let homepageCurrentUserId = null;

document.addEventListener("DOMContentLoaded", () => {
    initializeHomepageFeed();
});

/* ==========================================
   INITIALIZE HOMEPAGE FEED
========================================== */

async function initializeHomepageFeed() {
    const feed = document.getElementById("marketplaceFeed");

    if (!feed) return;

    if (!window.supabaseClient) {
        feed.innerHTML = "<p>Marketplace connection unavailable.</p>";
        return;
    }

    feed.innerHTML = "<p>Loading marketplace posts...</p>";

    try {
        // GET CURRENT AUTHENTICATED USER

        const { data: authData, error: authError } =
            await window.supabaseClient.auth.getUser();

        if (authError) throw authError;

        homepageCurrentUserId = authData.user?.id || null;

        let currentAccountType = null;

        // GET CURRENT USER ACCOUNT TYPE

        if (homepageCurrentUserId) {
            const { data: currentProfile, error: currentProfileError } =
                await window.supabaseClient
                    .from("profiles")
                    .select("account_type")
                    .eq("id", homepageCurrentUserId)
                    .maybeSingle();

            if (currentProfileError) throw currentProfileError;

            currentAccountType =
                currentProfile?.account_type?.toLowerCase().trim();

            if (!["buyer", "seller"].includes(currentAccountType)) {
                feed.innerHTML = `
                    <div class="feed-error">
                        <h3>Account information unavailable</h3>
                        <p>Please complete your account profile and refresh.</p>
                    </div>
                `;
                return;
            }
        }

        // GET ALL ACTIVE POSTS

        const { data: posts, error } = await window.supabaseClient
            .from("posts")
            .select(`
                id,
                user_id,
                type,
                title,
                description,
                category,
                amount,
                currency,
                location,
                work_arrangement,
                delivery_time,
                deadline,
                employment_type,
                image_url,
                created_at
            `)
            .eq("status", "active")
            .order("created_at", { ascending: false });

        if (error) throw error;

        if (!posts || posts.length === 0) {
            feed.innerHTML = `
                <div class="feed-empty">
                    <h3>No posts available yet</h3>
                    <p>New services, projects and jobs will appear here.</p>
                </div>
            `;
            return;
        }

        // GET ALL POST AUTHORS

        const userIds = [...new Set(posts.map(post => post.user_id))];

        const { data: profiles, error: profileError } =
            await window.supabaseClient
                .from("profiles")
                .select(`
                    id,
                    full_name,
                    username,
                    avatar_url,
                    account_type,
                    bio,
                    location,
                    website,
                    profession
                `)
                .in("id", userIds);

        if (profileError) throw profileError;

        homepageProfiles = new Map(
            (profiles || []).map(profile => [
                profile.id,
                profile
            ])
        );

        // ROLE-BASED POST VISIBILITY

        let visiblePosts = posts;

        // SELLERS SEE BUYER POSTS ONLY

        if (currentAccountType === "seller") {
            visiblePosts = posts.filter(post => {
                const profile = homepageProfiles.get(post.user_id);

                return profile?.account_type?.toLowerCase().trim() === "buyer";
            });
        }

        // BUYERS SEE SELLER POSTS ONLY

        else if (currentAccountType === "buyer") {
            visiblePosts = posts.filter(post => {
                const profile = homepageProfiles.get(post.user_id);

                return profile?.account_type?.toLowerCase().trim() === "seller";
            });
        }

        // LOGGED-OUT VISITORS SEE ALL POSTS

        if (visiblePosts.length === 0) {
            feed.innerHTML = `
                <div class="feed-empty">
                    <h3>No opportunities available</h3>
                    <p>
                        ${currentAccountType
                            ? "There are no opportunities from the other account type yet. Check back soon."
                            : "New services, projects and jobs will appear here."}
                    </p>
                </div>
            `;
            return;
        }

        // DISPLAY MARKETPLACE POSTS

        feed.innerHTML = `
            <div class="marketplace-post-grid">
                ${visiblePosts.map(post =>
                    createMarketplacePostCard(
                        post,
                        homepageProfiles.get(post.user_id)
                    )
                ).join("")}
            </div>
        `;

        initializeFeedActions(feed);

    } catch (error) {
        console.error("Homepage feed error:", error);

        feed.innerHTML = `
            <div class="feed-error">
                <h3>Unable to load posts</h3>
                <p>Please refresh the page and try again.</p>
            </div>
        `;
    }
}

/* ==========================================
   CREATE MARKETPLACE CARD
========================================== */

function createMarketplacePostCard(post, profile) {
    const authorName = profile?.full_name || "Zenvora Member";

    const avatar = profile?.avatar_url
        ? `
            <img
                src="${escapeHTML(profile.avatar_url)}"
                alt="${escapeHTML(authorName)}"
                class="post-author-avatar"
            >
        `
        : `
            <div class="post-author-avatar post-avatar-placeholder">
                ${escapeHTML(authorName.charAt(0).toUpperCase())}
            </div>
        `;

    const image = post.image_url
        ? `
            <img
                src="${escapeHTML(post.image_url)}"
                alt="${escapeHTML(post.title)}"
                class="marketplace-post-image"
                loading="lazy"
            >
        `
        : "";

    const price = post.amount !== null && post.amount !== undefined
        ? `
            <div class="marketplace-post-price">
                ${escapeHTML(post.currency || "")}
                ${Number(post.amount).toLocaleString()}
            </div>
        `
        : "";

    const date = post.created_at
        ? new Date(post.created_at).toLocaleDateString()
        : "";

    const isOwnPost = post.user_id === homepageCurrentUserId;

    return `
        <article class="marketplace-post-card">

            ${image}

            <div class="marketplace-post-content">

                <span class="marketplace-post-type">
                    ${escapeHTML(post.type || "Post")}
                </span>

                <h3>${escapeHTML(post.title)}</h3>

                <p class="marketplace-post-description">
                    ${escapeHTML(post.description)}
                </p>

                <div class="marketplace-post-details">

                    ${post.category
                        ? `<span>${escapeHTML(post.category)}</span>`
                        : ""}

                    ${post.location
                        ? `<span>${escapeHTML(post.location)}</span>`
                        : ""}

                </div>

                ${price}

                <div class="marketplace-post-author">

                    ${avatar}

                    <div>
                        <strong>${escapeHTML(authorName)}</strong>

                        <small>
                            ${escapeHTML(profile?.username
                                ? "@" + profile.username
                                : profile?.account_type || "Member")}
                        </small>
                    </div>

                </div>

                <small class="marketplace-post-date">
                    Posted ${escapeHTML(date)}
                </small>

                <div class="feed-card-actions">

                    <button
                        type="button"
                        class="feed-profile-button"
                        data-action="profile"
                        data-user-id="${escapeHTML(post.user_id)}"
                    >
                        View Profile
                    </button>

                    <button
                        type="button"
                        class="feed-contact-button"
                        data-action="contact"
                        data-user-id="${escapeHTML(post.user_id)}"
                        ${isOwnPost ? "disabled" : ""}
                    >
                        ${isOwnPost ? "Your Post" : "Contact Poster"}
                    </button>

                </div>

            </div>
        </article>
    `;
}

/* ==========================================
   FEED BUTTON ACTIONS
========================================== */

function initializeFeedActions(feed) {
    feed.addEventListener("click", async event => {
        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const userId = button.dataset.userId;

        if (button.dataset.action === "profile") {
            showPosterProfile(userId);
        }

        if (button.dataset.action === "contact") {
            await contactPoster(userId, button);
        }
    });
}

/* ==========================================
   VIEW POSTER PROFILE
========================================== */

function showPosterProfile(userId) {
    const profile = homepageProfiles.get(userId);

    if (!profile) {
        alert("This profile is currently unavailable.");
        return;
    }

    let modal = document.getElementById("posterProfileModal");

    if (!modal) {
        modal = document.createElement("div");
        modal.id = "posterProfileModal";
        modal.className = "poster-profile-modal";

        document.body.appendChild(modal);
    }

    const name = profile.full_name || "Zenvora Member";

    const avatar = profile.avatar_url
        ? `
            <img
                src="${escapeHTML(profile.avatar_url)}"
                class="poster-profile-avatar"
                alt="${escapeHTML(name)}"
            >
        `
        : `
            <div class="poster-profile-avatar poster-avatar-placeholder">
                ${escapeHTML(name.charAt(0).toUpperCase())}
            </div>
        `;

    modal.innerHTML = `
        <div class="poster-profile-overlay" data-close-profile></div>

        <div class="poster-profile-box">

            <button
                type="button"
                class="poster-profile-close"
                data-close-profile
                aria-label="Close profile"
            >&times;</button>

            ${avatar}

            <h2>${escapeHTML(name)}</h2>

            <p class="poster-profile-username">
                ${escapeHTML(profile.username
                    ? "@" + profile.username
                    : "")}
            </p>

            <span class="poster-profile-type">
                ${escapeHTML(profile.account_type || "Member")}
            </span>

            ${profile.profession
                ? `<h4>${escapeHTML(profile.profession)}</h4>`
                : ""}

            ${profile.bio
                ? `<p class="poster-profile-bio">${escapeHTML(profile.bio)}</p>`
                : `<p class="poster-profile-bio">No biography available.</p>`}

            ${profile.location
                ? `<p class="poster-profile-info">Location: ${escapeHTML(profile.location)}</p>`
                : ""}

            ${profile.website
                ? `<p class="poster-profile-info">Website: ${escapeHTML(profile.website)}</p>`
                : ""}

            <button
                type="button"
                class="feed-contact-button poster-modal-contact"
                data-modal-contact="${escapeHTML(userId)}"
                ${userId === homepageCurrentUserId ? "disabled" : ""}
            >
                Contact Poster
            </button>

        </div>
    `;

    modal.classList.add("show");
    document.body.style.overflow = "hidden";

    modal.querySelectorAll("[data-close-profile]").forEach(element => {
        element.addEventListener("click", closePosterProfile);
    });

    modal.querySelector("[data-modal-contact]")?.addEventListener(
        "click",
        async event => {
            await contactPoster(
                event.currentTarget.dataset.modalContact,
                event.currentTarget
            );
        }
    );
}

function closePosterProfile() {
    const modal = document.getElementById("posterProfileModal");

    if (modal) modal.classList.remove("show");

    document.body.style.overflow = "";
}

/* ==========================================
   CONTACT POSTER
========================================== */

async function contactPoster(posterId, button) {
    if (!posterId) return;

    if (!homepageCurrentUserId) {
        window.location.href = "login.html";
        return;
    }

    if (posterId === homepageCurrentUserId) {
        alert("You cannot contact yourself.");
        return;
    }

    const originalText = button.textContent;

    button.disabled = true;
    button.textContent = "Opening chat...";

    try {
        const { data, error } = await window.supabaseClient.rpc(
            "create_conversation",
            {
                p_recipient_id: posterId
            }
        );

        if (error) throw error;

        let conversationId = data;

        if (Array.isArray(conversationId)) {
            conversationId = conversationId[0];
        }

        if (conversationId && typeof conversationId === "object") {
            conversationId =
                conversationId.id || conversationId.conversation_id;
        }

        if (!conversationId) {
            throw new Error("Conversation ID was not returned.");
        }

        window.location.href =
            window.location.origin +
            "/messages.html?conversation=" +
            encodeURIComponent(conversationId);

    } catch (error) {
        console.error("Contact poster error:", error);

        alert("Unable to open this conversation. Please try again.");

        button.disabled = false;
        button.textContent = originalText;
    }
}

/* ==========================================
   HTML SECURITY
========================================== */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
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
