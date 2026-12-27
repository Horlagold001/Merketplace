
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   MESSAGES PAGE
   FRONTEND VERSION
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    initializeMessages();
});

let conversations = [];
let activeConversationId = null;

function initializeMessages() {
    loadConversations();

    const searchInput = document.getElementById("conversationSearch");
    const messageForm = document.getElementById("messageForm");
    const messageInput = document.getElementById("messageInput");

    searchInput.addEventListener("input", displayConversations);
    messageForm.addEventListener("submit", sendMessage);

    messageInput.addEventListener("input", () => {
        messageInput.style.height = "auto";
        messageInput.style.height =
            Math.min(messageInput.scrollHeight, 120) + "px";
    });

    displayConversations();
}

/* LOAD TEMPORARY LOCAL CONVERSATIONS */

function loadConversations() {
    try {
        const saved = localStorage.getItem("zenvoraConversations");
        const parsed = saved ? JSON.parse(saved) : [];

        conversations = Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        console.error("Unable to load conversations:", error);
        conversations = [];
    }
}

/* SAVE TEMPORARY LOCAL CONVERSATIONS */

function saveConversations() {
    try {
        localStorage.setItem(
            "zenvoraConversations",
            JSON.stringify(conversations)
        );
    } catch (error) {
        console.error("Unable to save conversations:", error);
        alert("Unable to save this message in browser storage.");
    }
}

/* DISPLAY CONVERSATION LIST */

function displayConversations() {
    const list = document.getElementById("conversationList");
    const searchInput = document.getElementById("conversationSearch");
    const count = document.querySelector(".conversation-count");

    const searchTerm = searchInput.value.trim().toLowerCase();

    const filtered = conversations.filter(conversation => {
        const name = String(conversation.userName || "").toLowerCase();

        return name.includes(searchTerm);
    });

    list.innerHTML = "";

    count.textContent = conversations.length;

    if (filtered.length === 0) {
        const empty = document.createElement("p");

        empty.className = "conversation-empty";
        empty.textContent = conversations.length === 0
            ? "You don't have any conversations yet."
            : "No conversations match your search.";

        list.appendChild(empty);
        return;
    }

    filtered.forEach(conversation => {
        const item = document.createElement("button");

        item.type = "button";
        item.className = "conversation-item";

        if (conversation.id === activeConversationId) {
            item.classList.add("active");
        }

        const avatar = document.createElement("span");
        avatar.className = "conversation-avatar";
        avatar.textContent = getInitial(conversation.userName);

        const details = document.createElement("span");
        details.className = "conversation-details";

        const name = document.createElement("strong");
        name.textContent = conversation.userName || "Zenvora Member";

        const preview = document.createElement("small");
        preview.textContent = getLastMessage(conversation);

        details.append(name, preview);
        item.append(avatar, details);

        item.addEventListener("click", () => {
            openConversation(conversation.id);
        });

        list.appendChild(item);
    });
}

/* GET USER INITIAL */

function getInitial(name) {
    return String(name || "U").trim().charAt(0).toUpperCase();
}

/* GET LAST MESSAGE */

function getLastMessage(conversation) {
    const messages = Array.isArray(conversation.messages)
        ? conversation.messages
        : [];

    if (messages.length === 0) return "No messages yet";

    return messages[messages.length - 1].text || "Message";
}

/* OPEN A CONVERSATION */

function openConversation(conversationId) {
    const conversation = conversations.find(item =>
        item.id === conversationId
    );

    if (!conversation) return;

    activeConversationId = conversationId;

    document.getElementById("chatEmpty").hidden = true;
    document.getElementById("activeChat").hidden = false;

    document.getElementById("chatAvatar").textContent =
        getInitial(conversation.userName);

    document.getElementById("chatUserName").textContent =
        conversation.userName || "Zenvora Member";

    document.getElementById("chatUserStatus").textContent =
        "Conversation";

    displayMessages(conversation);
    displayConversations();
}

/* DISPLAY CHAT MESSAGES */

function displayMessages(conversation) {
    const chatMessages = document.getElementById("chatMessages");

    chatMessages.innerHTML = "";

    const messages = Array.isArray(conversation.messages)
        ? conversation.messages
        : [];

    if (messages.length === 0) {
        const empty = document.createElement("p");

        empty.className = "chat-no-messages";
        empty.textContent = "No messages yet. Start the conversation.";

        chatMessages.appendChild(empty);
        return;
    }

    messages.forEach(message => {
        const wrapper = document.createElement("div");

        wrapper.className = message.sender === "me"
            ? "message-bubble sent"
            : "message-bubble received";

        const text = document.createElement("p");
        text.textContent = message.text || "";

        const time = document.createElement("small");

        time.textContent = message.createdAt
            ? new Date(message.createdAt).toLocaleString()
            : "";

        wrapper.append(text, time);
        chatMessages.appendChild(wrapper);
    });

    chatMessages.scrollTop = chatMessages.scrollHeight;
}

/* SEND A TEMPORARY LOCAL MESSAGE */

function sendMessage(event) {
    event.preventDefault();

    const input = document.getElementById("messageInput");
    const messageText = input.value.trim();

    if (!messageText || !activeConversationId) return;

    const conversation = conversations.find(item =>
        item.id === activeConversationId
    );

    if (!conversation) return;

    if (!Array.isArray(conversation.messages)) {
        conversation.messages = [];
    }

    conversation.messages.push({
        id: Date.now().toString(),
        sender: "me",
        text: messageText,
        createdAt: new Date().toISOString()
    });

    saveConversations();

    input.value = "";
    input.style.height = "auto";

    displayMessages(conversation);
    displayConversations();
}
