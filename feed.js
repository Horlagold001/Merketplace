
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   HOMEPAGE FEED
   SUPABASE INTEGRATION
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    initializeHomepageFeed();
});

async function initializeHomepageFeed() {
    const feed = document.getElementById("marketplaceFeed");

    if (!feed) return;

    if (!window.supabaseClient) {
        feed.innerHTML = "<p>Unable to connect to the marketplace. Please refresh.</p>";
        console.error("Supabase client is not initialized.");
        return;
    }

    feed.innerHTML = "<p>Loading marketplace posts...</p>";

    try {
        // GET ACTIVE POSTS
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

        // GET AUTHORS' PROFILES
        const userIds = [...new Set(posts.map(post => post.user_id))];

        const { data: profiles, error: profileError } =
            await window.supabaseClient
                .from("profiles")
                .select("id, full_name, username, avatar_url, account_type")
                .in("id", userIds);

        if (profileError) {
            console.error("Could not load author profiles:", profileError);
        }

        const profileMap = new Map(
            (profiles || []).map(profile => [profile.id, profile])
        );

        // DISPLAY POSTS
        feed.innerHTML = `
            <div class="marketplace-post-grid">
                ${posts.map(post =>
                    createMarketplacePostCard(
                        post,
                        profileMap.get(post.user_id)
                    )
                ).join("")}
            </div>
        `;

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
   CREATE POST CARD
========================================== */

function createMarketplacePostCard(post, profile) {

    const authorName = profile?.full_name || "Zenvora Member";

    const authorUsername = profile?.username
        ? "@" + profile.username
        : "";

    const accountType = profile?.account_type || "member";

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
            <span class="marketplace-post-price">
                ${escapeHTML(post.currency || "")}
                ${Number(post.amount).toLocaleString()}
            </span>
        `
        : "";

    const date = post.created_at
        ? new Date(post.created_at).toLocaleDateString()
        : "";

    return `
        <article class="marketplace-post-card">

            ${image}

            <div class="marketplace-post-content">

                <div class="marketplace-post-type">
                    ${escapeHTML(post.type || "Post")}
                </div>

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
                            ${escapeHTML(authorUsername)}
                            ${authorUsername ? " · " : ""}
                            ${escapeHTML(accountType)}
                        </small>
                    </div>
                </div>

                <small class="marketplace-post-date">
                    Posted ${escapeHTML(date)}
                </small>

            </div>

        </article>
    `;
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
