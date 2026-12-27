"use strict";

document.addEventListener("DOMContentLoaded", () => {
    initializeHomepageFeed();
});

function initializeHomepageFeed() {
    const feed = document.getElementById("marketplaceFeed");

    if (!feed) return;

    // Keep the feed empty until real marketplace data is connected.
    feed.innerHTML = "";
}
