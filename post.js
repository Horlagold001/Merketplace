
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   SERVICES-ONLY POSTING SYSTEM
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    initializePostForm();
});

async function initializePostForm() {

    const form = document.getElementById("createPostForm");

    if (!form) return;

    if (!window.supabaseClient) {
        console.error("Supabase client is not initialized.");
        return;
    }

    const postType = document.getElementById("postType");
    const title = document.getElementById("postTitle");
    const description = document.getElementById("postDescription");
    const category = document.getElementById("postCategory");
    const amount = document.getElementById("postAmount");
    const amountLabel = document.getElementById("amountLabel");
    const deliveryGroup = document.getElementById("deliveryTimeGroup");
    const deliveryTime = document.getElementById("deliveryTime");
    const imageInput = document.getElementById("postImage");
    const submitButton = form.querySelector('[type="submit"]');

    const pageTitle = document.getElementById("postPageTitle");
    const pageDescription = document.getElementById("postPageDescription");
    const formTitle = document.getElementById("postFormTitle");
    const formDescription = document.getElementById("postFormDescription");

    const requiredFields = [
        postType,
        title,
        description,
        category,
        amount,
        amountLabel,
        deliveryGroup,
        deliveryTime,
        imageInput,
        submitButton
    ];

    if (requiredFields.some(field => !field)) {
        console.error("Required posting form fields are missing.");
        return;
    }

    /* ==========================================
       STATUS MESSAGE
    ========================================== */

    const statusMessage = document.createElement("p");

    statusMessage.id = "postStatusMessage";
    statusMessage.setAttribute("role", "status");
    statusMessage.setAttribute("aria-live", "polite");

    const actions = form.querySelector(".post-form-actions");

    if (actions) {
        actions.prepend(statusMessage);
    }

    function showMessage(message, color = "#3978D5") {
        statusMessage.textContent = message;
        statusMessage.style.color = color;
    }

    /* ==========================================
       IMAGE PREVIEW
    ========================================== */

    const imagePreview = document.createElement("img");

    imagePreview.id = "postImagePreview";
    imagePreview.alt = "Selected post image preview";
    imagePreview.hidden = true;
    imagePreview.style.maxWidth = "100%";
    imagePreview.style.maxHeight = "220px";
    imagePreview.style.objectFit = "contain";

    imageInput.parentElement.appendChild(imagePreview);

    let imagePreviewURL = null;

    function clearImagePreview() {

        if (imagePreviewURL) {
            URL.revokeObjectURL(imagePreviewURL);
            imagePreviewURL = null;
        }

        imagePreview.hidden = true;
        imagePreview.removeAttribute("src");
    }

    /* ==========================================
       AUTHENTICATION
    ========================================== */

    async function getCurrentUser() {

        const { data, error } =
            await window.supabaseClient.auth.getUser();

        if (error) throw error;

        if (!data.user) {
            window.location.href = "login.html";
            return null;
        }

        return data.user;
    }

    /* ==========================================
       GET USER PROFILE
    ========================================== */

    async function getUserProfile(userId) {

        const { data, error } = await window.supabaseClient
            .from("profiles")
            .select("id, account_type, full_name")
            .eq("id", userId)
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            throw new Error(
                "Your Zenvora profile was not found. Please complete your profile first."
            );
        }

        if (!["buyer", "seller"].includes(data.account_type)) {
            throw new Error("Your account type is not supported.");
        }

        return data;
    }

    /* ==========================================
       ACCOUNT TYPE FORM DISPLAY
    ========================================== */

    let currentUser = null;
    let currentProfile = null;

    function updatePostForm() {

        if (!currentProfile) return;

        postType.value = "service";

        const isSeller = currentProfile.account_type === "seller";

        deliveryGroup.hidden = !isSeller;
        deliveryTime.required = isSeller;

        if (isSeller) {

            if (pageTitle) {
                pageTitle.textContent = "Offer Your Services.";
            }

            if (pageDescription) {
                pageDescription.textContent =
                    "Show buyers what you can do and connect with people who need your skills.";
            }

            if (formTitle) {
                formTitle.textContent = "Offer a Service";
            }

            if (formDescription) {
                formDescription.textContent =
                    "Describe the service you provide so buyers can find you.";
            }

            amountLabel.textContent = "Starting Price";

            title.placeholder =
                "Example: Professional Website Development";

            description.placeholder =
                "Describe the service you offer, your skills, experience and what buyers will receive.";

            if (document.getElementById("deliveryTimeLabel")) {
                document.getElementById("deliveryTimeLabel").textContent =
                    "Delivery Time";
            }

            deliveryTime.value = "";

        } else {

            if (pageTitle) {
                pageTitle.textContent = "Request a Service.";
            }

            if (pageDescription) {
                pageDescription.textContent =
                    "Describe the service you need and connect with sellers who can help.";
            }

            if (formTitle) {
                formTitle.textContent = "Request a Service";
            }

            if (formDescription) {
                formDescription.textContent =
                    "Tell sellers what you need so they can respond to your request.";
            }

            amountLabel.textContent = "Your Budget (Optional)";

            title.placeholder =
                "Example: I need a professional website developed";

            description.placeholder =
                "Describe the service you need, your requirements and expected results.";

            deliveryTime.value = "";
        }

        showMessage("");
    }

    /* ==========================================
       LOAD ACCOUNT
    ========================================== */

    try {

        currentUser = await getCurrentUser();

        if (!currentUser) return;

        currentProfile = await getUserProfile(currentUser.id);

        updatePostForm();

    } catch (error) {

        console.error("Unable to load posting account:", error);

        showMessage(
            error.message || "Unable to load your account.",
            "#c0392b"
        );

        submitButton.disabled = true;
        return;
    }

    /* ==========================================
       IMAGE VALIDATION
    ========================================== */

    function validateImage(file) {

        if (!file) return true;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            showMessage(
                "Please upload a JPG, PNG or WEBP image.",
                "#c0392b"
            );

            return false;
        }

        if (file.size > 5 * 1024 * 1024) {
            showMessage(
                "Your image must not exceed 5MB.",
                "#c0392b"
            );

            return false;
        }

        return true;
    }

    imageInput.addEventListener("change", () => {

        const file = imageInput.files[0];

        clearImagePreview();

        if (!file) return;

        if (!validateImage(file)) {
            imageInput.value = "";
            return;
        }

        imagePreviewURL = URL.createObjectURL(file);

        imagePreview.src = imagePreviewURL;
        imagePreview.hidden = false;

        showMessage("");
    });

    /* ==========================================
       UPLOAD POST IMAGE
    ========================================== */

    async function uploadPostImage(file, userId) {

        if (!file) return null;

        const extension = {
            "image/jpeg": "jpg",
            "image/png": "png",
            "image/webp": "webp"
        }[file.type];

        if (!extension) {
            throw new Error("Unsupported image format.");
        }

        const filePath =
            userId + "/" + Date.now() + "." + extension;

        const { error } = await window.supabaseClient
            .storage
            .from("post-images")
            .upload(filePath, file, {
                cacheControl: "3600",
                contentType: file.type,
                upsert: false
            });

        if (error) throw error;

        const { data } = window.supabaseClient
            .storage
            .from("post-images")
            .getPublicUrl(filePath);

        return {
            url: data.publicUrl,
            path: filePath
        };
    }

    /* ==========================================
       CLEAN UP UPLOADED IMAGE
    ========================================== */

    async function removeUploadedImage(filePath) {

        if (!filePath) return;

        const { error } = await window.supabaseClient
            .storage
            .from("post-images")
            .remove([filePath]);

        if (error) {
            console.error("Image cleanup failed:", error);
        }
    }

    /* ==========================================
       SUBMIT POST
    ========================================== */

    form.addEventListener("submit", async (event) => {

        event.preventDefault();

        showMessage("");

        if (!currentUser || !currentProfile) {
            showMessage("Your account could not be verified.", "#c0392b");
            return;
        }

        const isSeller = currentProfile.account_type === "seller";

        const postTitle = title.value.trim();
        const postDescription = description.value.trim();
        const postAmount = amount.value;
        const imageFile = imageInput.files[0];

        if (
            !postTitle ||
            !postDescription ||
            !category.value
        ) {
            showMessage(
                "Please complete all required fields.",
                "#c0392b"
            );
            return;
        }

        if (
            postAmount !== "" &&
            (
                !Number.isFinite(Number(postAmount)) ||
                Number(postAmount) < 0
            )
        ) {
            showMessage("Please enter a valid amount.", "#c0392b");
            amount.focus();
            return;
        }

        if (isSeller && !deliveryTime.value) {
            showMessage("Please select a delivery time.", "#c0392b");
            deliveryTime.focus();
            return;
        }

        if (!validateImage(imageFile)) return;

        submitButton.disabled = true;
        submitButton.textContent = "Publishing...";

        let uploadedImagePath = null;

        try {

            /* VERIFY ACCOUNT AGAIN */

            const verifiedUser = await getCurrentUser();

            if (!verifiedUser) return;

            const verifiedProfile = await getUserProfile(verifiedUser.id);

            if (verifiedProfile.account_type !== currentProfile.account_type) {
                throw new Error("Your account details have changed. Please refresh the page.");
            }

            /* UPLOAD IMAGE */

            let imageURL = null;

            if (imageFile) {

                const uploadedImage =
                    await uploadPostImage(imageFile, verifiedUser.id);

                imageURL = uploadedImage.url;
                uploadedImagePath = uploadedImage.path;
            }

            /* PREPARE SERVICE POST */

            const postData = {

                user_id: verifiedUser.id,

                // Both offers and requests use the existing service type.
                type: "service",

                title: postTitle,

                description: postDescription,

                category: category.value,

                amount:
                    postAmount === ""
                        ? null
                        : Number(postAmount),

                currency:
                    document.getElementById("postCurrency").value,

                location:
                    document.getElementById("postLocation").value.trim() || null,

                work_arrangement:
                    document.getElementById("workArrangement").value || null,

                delivery_time:
                    isSeller ? deliveryTime.value : null,

                deadline: null,

                employment_type: null,

                image_url: imageURL,

                status: "active"
            };

            /* SAVE TO SUPABASE */

            const { data, error } = await window.supabaseClient
                .from("posts")
                .insert([postData])
                .select()
                .single();

            if (error) throw error;

            console.log("Zenvora service post published:", data);

            showMessage(
                isSeller
                    ? "Your service offer has been published successfully!"
                    : "Your service request has been published successfully!",
                "#218838"
            );

            form.reset();

            clearImagePreview();

            updatePostForm();

        } catch (error) {

            console.error("Post submission failed:", error);

            if (uploadedImagePath) {
                await removeUploadedImage(uploadedImagePath);
            }

            showMessage(
                error.message ||
                "Unable to publish your post. Please try again.",
                "#c0392b"
            );

        } finally {

            submitButton.disabled = false;
            submitButton.textContent = "Publish Post";
        }

    });

}
