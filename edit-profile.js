
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   EDIT PROFILE
   SUPABASE CONNECTED VERSION
========================================== */

let currentUser = null;
let currentProfile = null;
let selectedProfilePhoto = null;
let removeProfilePhoto = false;

document.addEventListener("DOMContentLoaded", initializeEditProfile);

/* INITIALIZE */

async function initializeEditProfile() {
    if (!window.supabaseClient) {
        alert("Supabase is not initialized. Please check supabase.js.");
        return;
    }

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

    await loadProfileInformation();
}

/* LOAD PROFILE FROM SUPABASE */

async function loadProfileInformation() {
    try {
        const { data: userData, error: userError } =
            await supabaseClient.auth.getUser();

        if (userError || !userData.user) {
            window.location.href = "login.html";
            return;
        }

        currentUser = userData.user;

        const { data: profile, error } = await supabaseClient
            .from("profiles")
            .select("*")
            .eq("id", currentUser.id)
            .single();

        if (error) {
            console.error("Profile loading error:", error);
            alert("Unable to load your profile. Please try again.");
            return;
        }

        currentProfile = profile;

        setField("displayName", profile.full_name);
        setField("username", profile.username);
        setField("bio", profile.bio);
        setField("location", profile.location);
        setField("website", profile.website);
        setField("profession", profile.profession);

        const discoverable = document.getElementById("discoverable");

        if (discoverable) {
            discoverable.checked = profile.discoverable !== false;
        }

        if (profile.avatar_url) {
            displayProfilePhoto(profile.avatar_url);
        }

    } catch (error) {
        console.error("Profile loading failed:", error);
        alert("Something went wrong while loading your profile.");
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

            canvas.toBlob(
                blob => {
                    if (!blob) {
                        alert("Unable to process this image.");
                        return;
                    }

                    selectedProfilePhoto = blob;
                    removeProfilePhoto = false;

                    displayProfilePhoto(
                        URL.createObjectURL(blob)
                    );
                },
                "image/jpeg",
                0.75
            );
        };

        image.onerror = () => {
            alert("Unable to process this image.");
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

/* UPLOAD PROFILE PHOTO */

async function uploadProfilePhoto() {
    if (!selectedProfilePhoto) {
        return currentProfile.avatar_url || null;
    }

    const filePath =
        currentUser.id + "/" +
        Date.now() + ".jpg";

    const { error } = await supabaseClient
        .storage
        .from("profile-photos")
        .upload(filePath, selectedProfilePhoto, {
            contentType: "image/jpeg",
            upsert: false
        });

    if (error) {
        throw error;
    }

    const { data } = supabaseClient
        .storage
        .from("profile-photos")
        .getPublicUrl(filePath);

    return data.publicUrl;
}

/* SAVE PROFILE */

async function saveProfile(event) {
    event.preventDefault();

    if (!currentUser || !currentProfile) {
        alert("Your profile has not loaded. Please refresh the page.");
        return;
    }

    const displayName = document
        .getElementById("displayName")?.value.trim() || "";

    const username = document
        .getElementById("username")?.value.trim().toLowerCase() || "";

    const bio = document
        .getElementById("bio")?.value.trim() || "";

    const location = document
        .getElementById("location")?.value.trim() || "";

    const website = document
        .getElementById("website")?.value.trim() || "";

    const profession = document
        .getElementById("profession")?.value.trim() || "";

    const discoverable =
        document.getElementById("discoverable")?.checked ?? true;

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

    const form = document.getElementById("editProfileForm");
    const submitButton = form?.querySelector('[type="submit"]');

    const originalButtonText = submitButton?.textContent;

    try {
        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Saving...";
        }

        let avatarUrl = currentProfile.avatar_url || null;

        if (removeProfilePhoto) {
            avatarUrl = null;
        } else if (selectedProfilePhoto) {
            avatarUrl = await uploadProfilePhoto();
        }

        const updatedProfile = {
            full_name: displayName,
            username: username,
            bio: bio,
            location: location,
            website: website,
            profession: profession,
            discoverable: discoverable,
            avatar_url: avatarUrl,
            updated_at: new Date().toISOString()
        };

        const { data, error } = await supabaseClient
            .from("profiles")
            .update(updatedProfile)
            .eq("id", currentUser.id)
            .select()
            .single();

        if (error) {
            throw error;
        }

        currentProfile = data;

        alert("Your profile has been updated successfully.");

        window.location.href = "account.html";

    } catch (error) {
        console.error("Profile update error:", error);

        if (error.code === "23505") {
            alert("That username is already taken. Please choose another.");
        } else {
            alert(
                "Unable to save your profile. " +
                (error.message || "Please try again.")
            );
        }

    } finally {
        if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = originalButtonText || "Save Changes";
        }
    }
}
