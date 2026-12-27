
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   POST FORM JAVASCRIPT
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    initializePostForm();
});

function initializePostForm() {
    const form = document.getElementById("createPostForm");

    if (!form) return;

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

    if (!postType || !amountLabel) return;

    const statusMessage = document.createElement("p");
    statusMessage.id = "postStatusMessage";
    statusMessage.setAttribute("role", "status");
    statusMessage.setAttribute("aria-live", "polite");

    form.querySelector(".post-form-actions").prepend(statusMessage);

    const imagePreview = document.createElement("img");
    imagePreview.id = "postImagePreview";
    imagePreview.alt = "Selected post image preview";
    imagePreview.hidden = true;
    imagePreview.style.maxWidth = "100%";
    imagePreview.style.maxHeight = "220px";
    imagePreview.style.objectFit = "contain";

    imageInput.parentElement.appendChild(imagePreview);

    let imagePreviewURL = null;

    // DYNAMIC POST FIELDS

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

        statusMessage.textContent = "";
    }

    postType.addEventListener("change", updatePostFields);

    updatePostFields();

    // IMAGE VALIDATION AND PREVIEW

    imageInput.addEventListener("change", () => {
        const file = imageInput.files[0];

        if (imagePreviewURL) {
            URL.revokeObjectURL(imagePreviewURL);
            imagePreviewURL = null;
        }

        imagePreview.hidden = true;

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            alert("Please upload a JPG, PNG or WEBP image.");
            imageInput.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert("Your image must not exceed 5MB.");
            imageInput.value = "";
            return;
        }

        imagePreviewURL = URL.createObjectURL(file);
        imagePreview.src = imagePreviewURL;
        imagePreview.hidden = false;
    });

    // LOAD EXISTING POSTS

    function getSavedPosts() {
        try {
            const saved = JSON.parse(
                localStorage.getItem("zenvoraPosts") || "[]"
            );

            return Array.isArray(saved) ? saved : [];

        } catch (error) {
            console.error("Could not read saved posts:", error);
            return [];
        }
    }

    // SAVE SUBMITTED POST

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        statusMessage.textContent = "";

        const selectedType = postType.value;
        const postTitle = document.getElementById("postTitle").value.trim();
        const description = document.getElementById("postDescription").value.trim();

        const postAmount = amount.value;
        const imageFile = imageInput.files[0];

        if (!selectedType || !postTitle || !description) {
            alert("Please complete all required fields.");
            return;
        }

        if (postAmount !== "" &&
            (!Number.isFinite(Number(postAmount)) || Number(postAmount) < 0)) {
            alert("Please enter a valid amount.");
            amount.focus();
            return;
        }

        if (selectedType === "service" && !deliveryTime.value) {
            alert("Please select a delivery time.");
            deliveryTime.focus();
            return;
        }

        if (selectedType === "project" && !deadline.value) {
            alert("Please select a project deadline.");
            deadline.focus();
            return;
        }

        if (selectedType === "job" && !employmentType.value) {
            alert("Please select an employment type.");
            employmentType.focus();
            return;
        }

        if (imageFile) {
            const allowedTypes = [
                "image/jpeg",
                "image/png",
                "image/webp"
            ];

            if (!allowedTypes.includes(imageFile.type) ||
                imageFile.size > 5 * 1024 * 1024) {
                alert("Please select a valid image not exceeding 5MB.");
                return;
            }
        }

        const post = {
            id: "post_" + Date.now(),
            type: selectedType,
            title: postTitle,
            description: description,
            category: document.getElementById("postCategory").value,
            amount: postAmount === "" ? null : Number(postAmount),
            currency: document.getElementById("postCurrency").value,
            location: document.getElementById("postLocation").value.trim(),
            workArrangement: document.getElementById("workArrangement").value,
            deliveryTime: selectedType === "service" ? deliveryTime.value : null,
            deadline: selectedType === "project" ? deadline.value : null,
            employmentType: selectedType === "job" ? employmentType.value : null,
            createdAt: new Date().toISOString()
        };

        const savedPosts = getSavedPosts();

        savedPosts.unshift(post);

        try {
            localStorage.setItem(
                "zenvoraPosts",
                JSON.stringify(savedPosts)
            );

            statusMessage.textContent =
                "Your post has been submitted successfully on this browser.";

            statusMessage.style.color = "#3978D5";

            console.log("Zenvora post saved:", post);

            form.reset();

            updatePostFields();

            if (imagePreviewURL) {
                URL.revokeObjectURL(imagePreviewURL);
                imagePreviewURL = null;
            }

            imagePreview.hidden = true;
            imagePreview.removeAttribute("src");

        } catch (error) {
            console.error("Could not save post:", error);

            statusMessage.textContent =
                "Unable to save this post in browser storage. Please try again.";

            statusMessage.style.color = "#c0392b";
        }
    });
}
