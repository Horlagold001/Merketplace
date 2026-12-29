
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   SUPABASE POSTING SYSTEM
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
    const amountLabel = document.getElementById("amountLabel");
    const amount = document.getElementById("postAmount");

    const deliveryGroup = document.getElementById("deliveryTimeGroup");
    const deadlineGroup = document.getElementById("projectDeadlineGroup");
    const employmentGroup = document.getElementById("employmentTypeGroup");

    const deliveryTime = document.getElementById("deliveryTime");
    const deadline = document.getElementById("projectDeadline");
    const employmentType = document.getElementById("employmentType");

    const imageInput = document.getElementById("postImage");

    const submitButton = form.querySelector('[type="submit"]');

    if (
        !postType ||
        !amountLabel ||
        !amount ||
        !deliveryGroup ||
        !deadlineGroup ||
        !employmentGroup ||
        !deliveryTime ||
        !deadline ||
        !employmentType ||
        !imageInput ||
        !submitButton
    ) {
        console.error("One or more required posting form fields are missing.");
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
       DYNAMIC POST FIELDS
    ========================================== */

    function updatePostFields() {

        const type = postType.value;

        deliveryGroup.hidden = type !== "service";
        deadlineGroup.hidden = type !== "project";
        employmentGroup.hidden = type !== "job";

        amountLabel.textContent = {
            service: "Starting Price",
            project: "Project Budget",
            job: "Salary / Compensation"
        }[type] || "Amount / Budget";

        deliveryTime.required = type === "service";
        deadline.required = type === "project";
        employmentType.required = type === "job";

        showMessage("");
    }

    postType.addEventListener("change", updatePostFields);

    updatePostFields();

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
       GET CURRENT USER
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
       GET USER ACCOUNT TYPE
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

        return data;
    }

    /* ==========================================
       CHECK POST PERMISSION
    ========================================== */

    function canPublish(accountType, postType) {

        if (postType === "service") {
            return accountType === "seller";
        }

        if (postType === "project" || postType === "job") {
            return accountType === "buyer";
        }

        return false;
    }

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
       DELETE UPLOADED IMAGE IF NECESSARY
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

        const selectedType = postType.value;

        const postTitle =
            document.getElementById("postTitle").value.trim();

        const description =
            document.getElementById("postDescription").value.trim();

        const postAmount = amount.value;

        const imageFile = imageInput.files[0];

        /* BASIC VALIDATION */

        if (
            !selectedType ||
            !postTitle ||
            !description ||
            !document.getElementById("postCategory").value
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

        if (
            selectedType === "service" &&
            !deliveryTime.value
        ) {
            showMessage("Please select a delivery time.", "#c0392b");
            deliveryTime.focus();
            return;
        }

        if (
            selectedType === "project" &&
            !deadline.value
        ) {
            showMessage("Please select a project deadline.", "#c0392b");
            deadline.focus();
            return;
        }

        if (
            selectedType === "job" &&
            !employmentType.value
        ) {
            showMessage("Please select an employment type.", "#c0392b");
            employmentType.focus();
            return;
        }

        if (!validateImage(imageFile)) return;

        /* PREVENT DOUBLE SUBMISSION */

        submitButton.disabled = true;
        submitButton.textContent = "Publishing...";

        let uploadedImagePath = null;

        try {

            /* AUTHENTICATION */

            const user = await getCurrentUser();

            if (!user) return;

            /* ACCOUNT TYPE */

            const profile = await getUserProfile(user.id);

            if (!canPublish(profile.account_type, selectedType)) {

                throw new Error(
                    selectedType === "service"
                        ? "Only seller accounts can publish services."
                        : "Only buyer accounts can publish projects and jobs."
                );
            }

            /* IMAGE UPLOAD */

            let imageURL = null;

            if (imageFile) {

                const uploadedImage =
                    await uploadPostImage(imageFile, user.id);

                imageURL = uploadedImage.url;
                uploadedImagePath = uploadedImage.path;
            }

            /* PREPARE DATABASE RECORD */

            const postData = {

                user_id: user.id,

                type: selectedType,

                title: postTitle,

                description: description,

                category:
                    document.getElementById("postCategory").value,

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
                    selectedType === "service"
                        ? deliveryTime.value
                        : null,

                deadline:
                    selectedType === "project"
                        ? deadline.value
                        : null,

                employment_type:
                    selectedType === "job"
                        ? employmentType.value
                        : null,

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

            console.log("Zenvora post published:", data);

            /* SUCCESS */

            showMessage(
                "Your post has been published successfully!",
                "#218838"
            );

            form.reset();

            updatePostFields();

            clearImagePreview();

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
