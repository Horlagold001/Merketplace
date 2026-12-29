
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   SUPABASE MESSAGING SYSTEM
========================================== */

let conversations = [];
let activeConversationId = null;
let currentUserId = null;
let messagingChannel = null;

document.addEventListener("DOMContentLoaded", initializeMessages);

async function initializeMessages() {
    const searchInput = document.getElementById("conversationSearch");
    const messageForm = document.getElementById("messageForm");

    if (!window.supabaseClient) {
        showMessageError("Supabase is not initialized. Check supabase.js.");
        return;
    }

    try {
        const { data: authData, error: authError } =
            await window.supabaseClient.auth.getUser();

        if (authError) throw authError;

        if (!authData.user) {
            window.location.href = "login.html";
            return;
        }

        currentUserId = authData.user.id;

        if (searchInput) {
            searchInput.addEventListener("input", displayConversations);
        }

        if (messageForm) {
            messageForm.addEventListener("submit", sendMessage);
        }

        await loadConversations();

        const params = new URLSearchParams(window.location.search);
        const requestedConversation = params.get("conversation");

        if (requestedConversation) {
            const found = conversations.find(
                item => item.id === requestedConversation
            );

            if (found) {
                await openConversation(requestedConversation);
            }
        }

        subscribeToMessages();

    } catch (error) {
        console.error("Messages initialization error:", error);
        showMessageError(error.message || "Unable to load messages.");
    }
}

/* ==========================================
   LOAD CONVERSATIONS
========================================== */

async function loadConversations() {
    const client = window.supabaseClient;

    const { data: memberships, error: membershipError } = await client
        .from("conversation_participants")
        .select("conversation_id, user_id")
        .eq("user_id", currentUserId);

    if (membershipError) throw membershipError;

    if (!memberships || memberships.length === 0) {
        conversations = [];
        displayConversations();
        return;
    }

    const conversationIds = [
        ...new Set(memberships.map(item => item.conversation_id))
    ];

    const { data: conversationRows, error: conversationError } =
        await client
            .from("conversations")
            .select("id, created_at")
            .in("id", conversationIds)
            .order("created_at", { ascending: false });

    if (conversationError) throw conversationError;

    const { data: participantRows, error: participantError } =
        await client
            .from("conversation_participants")
            .select("conversation_id, user_id")
            .in("conversation_id", conversationIds);

    if (participantError) throw participantError;

    const otherUserIds = [
        ...new Set(
            (participantRows || [])
                .filter(item => item.user_id !== currentUserId)
                .map(item => item.user_id)
        )
    ];

    let profiles = [];

    if (otherUserIds.length > 0) {
        const { data, error } = await client
            .from("profiles")
            .select("id, full_name, username, avatar_url, account_type")
            .in("id", otherUserIds);

        if (error) throw error;

        profiles = data || [];
    }

    const { data: messageRows, error: messageError } = await client
        .from("messages")
        .select("id, conversation_id, sender_id, content, is_read, created_at")
        .in("conversation_id", conversationIds)
        .order("created_at", { ascending: true });

    if (messageError) throw messageError;

    conversations = (conversationRows || []).map(conversation => {
        const otherParticipant = (participantRows || []).find(
            item =>
                item.conversation_id === conversation.id &&
                item.user_id !== currentUserId
        );

        const profile = profiles.find(
            item => item.id === otherParticipant?.user_id
        );

        const messages = (messageRows || []).filter(
            item => item.conversation_id === conversation.id
        );

        return {
            id: conversation.id,
            createdAt: conversation.created_at,
            userId: otherParticipant?.user_id || null,
            userName:
                profile?.full_name ||
                profile?.username ||
                "Zenvora Member",
            avatarUrl: profile?.avatar_url || "",
            accountType: profile?.account_type || "",
            messages
        };
    });

    displayConversations();
}

/* ==========================================
   DISPLAY CONVERSATION LIST
========================================== */

function displayConversations() {
    const list = document.getElementById("conversationList");
    const searchInput = document.getElementById("conversationSearch");
    const count = document.querySelector(".conversation-count");

    if (!list) return;

    const searchTerm = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    const filtered = conversations.filter(conversation =>
        conversation.userName.toLowerCase().includes(searchTerm)
    );

    list.innerHTML = "";

    if (count) {
        count.textContent = conversations.length;
    }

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

        if (conversation.avatarUrl) {
            const image = document.createElement("img");
            image.src = conversation.avatarUrl;
            image.alt = conversation.userName;
            avatar.appendChild(image);
        } else {
            avatar.textContent = getInitial(conversation.userName);
        }

        const details = document.createElement("span");
        details.className = "conversation-details";

        const name = document.createElement("strong");
        name.textContent = conversation.userName;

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

/* ==========================================
   HELPER FUNCTIONS
========================================== */

function getInitial(name) {
    return String(name || "U").trim().charAt(0).toUpperCase();
}

function getLastMessage(conversation) {
    const messages = conversation.messages || [];

    if (messages.length === 0) return "No messages yet";

    const lastMessage = messages[messages.length - 1];

    return lastMessage.content || "Message";
}

/* ==========================================
   OPEN CONVERSATION
========================================== */

async function openConversation(conversationId) {
    const conversation = conversations.find(
        item => item.id === conversationId
    );

    if (!conversation) return;

    activeConversationId = conversationId;

    document.getElementById("chatEmpty").hidden = true;
    document.getElementById("activeChat").hidden = false;

    const avatar = document.getElementById("chatAvatar");

    if (avatar) {
        avatar.src = conversation.avatarUrl || "";
        avatar.alt = conversation.userName;
    }

    document.getElementById("chatUserName").textContent =
        conversation.userName;

    document.getElementById("chatUserStatus").textContent =
        conversation.accountType || "Zenvora Member";

    await loadConversationMessages(conversationId);

    try {
        const { error } = await window.supabaseClient.rpc(
            "mark_conversation_messages_read",
            { p_conversation_id: conversationId }
        );

        if (error) {
            console.error("Unable to mark messages as read:", error);
        }
    } catch (error) {
        console.error("Read status error:", error);
    }

    displayConversations();
}

/* ==========================================
   LOAD CONVERSATION MESSAGES
========================================== */

async function loadConversationMessages(conversationId) {
    const { data, error } = await window.supabaseClient
        .from("messages")
        .select("id, conversation_id, sender_id, content, is_read, created_at")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });

    if (error) {
        console.error("Message loading error:", error);
        showMessageError("Unable to load this conversation.");
        return;
    }

    const conversation = conversations.find(
        item => item.id === conversationId
    );

    if (!conversation) return;

    conversation.messages = data || [];

    displayMessages(conversation);
    displayConversations();
}

/* ==========================================
   DISPLAY CHAT MESSAGES
========================================== */

function displayMessages(conversation) {
    const chatMessages = document.getElementById("chatMessages");

    if (!chatMessages) return;

    chatMessages.innerHTML = "";

    const messages = conversation.messages || [];

    if (messages.length === 0) {
        const empty = document.createElement("p");
        empty.className = "chat-no-messages";
        empty.textContent = "No messages yet. Start the conversation.";

        chatMessages.appendChild(empty);
        return;
    }

    messages.forEach(message => {
        const wrapper = document.createElement("div");

        wrapper.className = message.sender_id === currentUserId
            ? "message-bubble sent"
            : "message-bubble received";

        const text = document.createElement("p");
        text.textContent = message.content || "";

        const time = document.createElement("small");

        time.textContent = message.created_at
            ? new Date(message.created_at).toLocaleString()
            : "";

        wrapper.append(text, time);
        chatMessages.appendChild(wrapper);
    });

    chatMessages.scrollTop = chatMessages.scrollHeight;
}

/* ==========================================
   SEND MESSAGE
========================================== */

async function sendMessage(event) {
    event.preventDefault();

    const input = document.getElementById("messageInput");
    const messageText = input.value.trim();

    if (!messageText || !activeConversationId) return;

    const sendButton = event.submitter ||
        document.querySelector("#messageForm button[type='submit']");

    if (sendButton) sendButton.disabled = true;

    try {
        const { error } = await window.supabaseClient
            .from("messages")
            .insert({
                conversation_id: activeConversationId,
                sender_id: currentUserId,
                content: messageText
            });

        if (error) throw error;

        input.value = "";

        await loadConversationMessages(activeConversationId);

    } catch (error) {
        console.error("Send message error:", error);
        showMessageError(error.message || "Unable to send your message.");
    } finally {
        if (sendButton) sendButton.disabled = false;
    }
}

/* ==========================================
   REAL-TIME MESSAGE UPDATES
========================================== */

function subscribeToMessages() {
    if (messagingChannel) {
        window.supabaseClient.removeChannel(messagingChannel);
    }

    messagingChannel = window.supabaseClient
        .channel("zenvora-messages-" + currentUserId)
        .on(
            "postgres_changes",
            {
                event: "INSERT",
                schema: "public",
                table: "messages"
            },
            async payload => {
                const conversationId = payload.new.conversation_id;

                if (
                    conversations.some(
                        item => item.id === conversationId
                    )
                ) {
                    await loadConversations();

                    if (activeConversationId === conversationId) {
                        await loadConversationMessages(conversationId);
                    }
                }
            }
        )
        .subscribe();
}

/* ==========================================
   ERROR MESSAGE
========================================== */

function showMessageError(message) {
    console.error(message);

    const list = document.getElementById("conversationList");

    if (list) {
        list.innerHTML = "";

        const error = document.createElement("p");
        error.className = "conversation-empty";
        error.textContent = message;

        list.appendChild(error);
    }
}

