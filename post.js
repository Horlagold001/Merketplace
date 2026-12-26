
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

    // Create submission message
    const statusMessage = document.createElement("p");
    statusMessage.id = "postStatusMessage";
    statusMessage.setAttribute("role", "status");
    statusMessage.setAttribute("aria-live", "polite");

    form.querySelector(".post-form-actions").prepend(statusMessage);

    // Create image preview
    const imagePreview = document.createElement("img");
    imagePreview.id = "postImagePreview";
    imagePreview.alt = "Selected post image preview";
    imagePreview.hidden = true;
    imagePreview.style.maxWidth = "100%";
    imagePreview.style.maxHeight = "220px";
    imagePreview.style.objectFit = "contain";

    imageInput.parentElement.appendChild(imagePreview);

    let imagePreviewURL = null;

    // Dynamic fields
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

    // Image validation and preview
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

    // Form submission
    form.addEventListener("submit", (event) => {
        event.preventDefault();

        statusMessage.textContent = "";

        const selectedType = postType.value;
        const postTitle = document.getElementById("postTitle").value.trim();
        const description = document.getElementById("postDescription").value.trim();

        const postAmount = amount.value;

        if (!selectedType) {
            alert("Please select a post type.");
            postType.focus();
            return;
        }

        if (!postTitle || !description) {
            alert("Please complete the title and description.");
            return;
        }

        if (postAmount !== "" && Number(postAmount) < 0) {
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

        statusMessage.textContent =
            "Your post has passed validation. Actual publishing will be enabled when the backend is connected.";

        statusMessage.style.color = "#3978D5";

        console.log("Validated Zenvora post:", {
            type: selectedType,
            title: postTitle,
            description: description,
            amount: postAmount,
            currency: document.getElementById("postCurrency").value
        });
    });
}
