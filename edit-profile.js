
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   EDIT PROFILE
   FRONTEND VERSION
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    initializeEditProfile();
});

let selectedProfilePhoto = null;
let removeProfilePhoto = false;

/* INITIALIZE */

function initializeEditProfile() {
    loadProfileInformation();

    const form = document.getElementById("editProfileForm");
    const photoInput = document.getElementById("profilePhoto");
    const usernameInput = document.getElementById("username");

    if (form) {
        form.addEventListener("submit", saveProfile);
    }

    if (photoInput) {
        photoInput.addEventListener("change", handleProfilePhoto);
    }

    if (usernameInput) {
        usernameInput.addEventListener("input", () => {
            usernameInput.value = usernameInput.value
                .toLowerCase()
                .replace(/[^a-z0-9_]/g, "");
        });
    }

    initializePhotoRemoval();
}

/* LOAD SAVED PROFILE */

function loadProfileInformation() {
    const profile = getProfile();

    if (!profile) return;

    setField("displayName", profile.displayName || profile.fullName);
    setField("username", profile.username);
    setField("bio", profile.bio);
    setField("location", profile.location);
    setField("website", profile.website);
    setField("profession", profile.profession);

    const discoverable = document.getElementById("discoverable");

    if (discoverable) {
        discoverable.checked = profile.discoverable !== false;
    }

    if (profile.photoDataUrl) {
        displayProfilePhoto(profile.photoDataUrl);
    }
}

/* GET PROFILE */

function getProfile() {
    try {
        const saved = localStorage.getItem("zenvoraProfile");

        if (!saved) return null;

        return JSON.parse(saved);
    } catch (error) {
        console.error("Unable to load profile:", error);
        return null;
    }
}

/* SET FORM FIELD */

function setField(id, value) {
    const field = document.getElementById(id);

    if (field && value !== undefined && value !== null) {
        field.value = value;
    }
}

/* HANDLE PROFILE PHOTO */

function handleProfilePhoto(event) {
    const file = event.target.files[0];

    if (!file) return;

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        alert("Please select a PNG, JPG or WEBP image.");
        event.target.value = "";
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        alert("Your profile photo must not exceed 2MB.");
        event.target.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = () => {
        const image = new Image();

        image.onload = () => {
            const canvas = document.createElement("canvas");
            const maxDimension = 512;

            const scale = Math.min(
                1,
                maxDimension / Math.max(image.width, image.height)
            );

            canvas.width = Math.round(image.width * scale);
            canvas.height = Math.round(image.height * scale);

            const context = canvas.getContext("2d");

            if (!context) {
                alert("Unable to process this image.");
                return;
            }

            context.drawImage(
                image,
                0,
                0,
                canvas.width,
                canvas.height
            );

            selectedProfilePhoto = canvas.toDataURL(
                "image/jpeg",
                0.75
            );

            removeProfilePhoto = false;

            displayProfilePhoto(selectedProfilePhoto);
        };

        image.onerror = () => {
            alert("Unable to process this image. Please try another.");
        };

        image.src = reader.result;
    };

    reader.onerror = () => {
        alert("Unable to read the selected image.");
    };

    reader.readAsDataURL(file);
}

/* DISPLAY PROFILE PHOTO */

function displayProfilePhoto(photo) {
    const preview = document.getElementById("profilePhotoPreview");

    if (!preview) return;

    preview.innerHTML = "";

    const image = document.createElement("img");

    image.src = photo;
    image.alt = "Profile photo";

    image.style.width = "100%";
    image.style.height = "100%";
    image.style.objectFit = "cover";
    image.style.borderRadius = "50%";

    preview.appendChild(image);
}

/* REMOVE PROFILE PHOTO */

function initializePhotoRemoval() {
    const removeButton = document.getElementById("removeProfilePhoto");

    if (!removeButton) return;

    removeButton.addEventListener("click", () => {
        selectedProfilePhoto = null;
        removeProfilePhoto = true;

        const preview = document.getElementById("profilePhotoPreview");

        if (preview) {
            preview.innerHTML = "<span>U</span>";
        }

        const photoInput = document.getElementById("profilePhoto");

        if (photoInput) {
            photoInput.value = "";
        }
    });
}

/* SAVE PROFILE */

function saveProfile(event) {
    event.preventDefault();

    const displayName = document
        .getElementById("displayName")?.value.trim() || "";

    const username = document
        .getElementById("username")?.value.trim().toLowerCase() || "";

    const bio = document
        .getElementById("bio")?.value.trim() || "";

    if (displayName.length < 2) {
        alert("Please enter your full name.");
        return;
    }

    if (!/^[a-z0-9_]{3,30}$/.test(username)) {
        alert(
            "Username must be 3–30 characters and contain only lowercase letters, numbers or underscores."
        );
        return;
    }

    const previousProfile = getProfile() || {};

    const profile = {
        ...previousProfile,

        displayName: displayName,
        username: username,
        bio: bio,

        location: document
            .getElementById("location")?.value.trim() || "",

        website: document
            .getElementById("website")?.value.trim() || "",

        profession: document
            .getElementById("profession")?.value.trim() || "",

        discoverable: document
            .getElementById("discoverable")?.checked ?? true,

        photoDataUrl: removeProfilePhoto
            ? null
            : selectedProfilePhoto || previousProfile.photoDataUrl || null,

        updatedAt: new Date().toISOString()
    };

    try {
        localStorage.setItem(
            "zenvoraProfile",
            JSON.stringify(profile)
        );

        alert(
            "Your profile changes have been saved on this browser."
        );

        window.location.href = "account.html";

    } catch (error) {
        console.error("Unable to save profile:", error);

        alert(
            "Unable to save your profile in browser storage. " +
            "Try using a smaller profile photo."
        );
    }
}
