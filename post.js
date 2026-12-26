
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   POST FORM JAVASCRIPT
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    initializePostForm();
});

function initializePostForm() {
    const postType = document.getElementById("postType");
    const amountLabel = document.getElementById("amountLabel");

    const deliveryTimeGroup = document.getElementById("deliveryTimeGroup");
    const projectDeadlineGroup = document.getElementById("projectDeadlineGroup");
    const employmentTypeGroup = document.getElementById("employmentTypeGroup");

    const deliveryTime = document.getElementById("deliveryTime");
    const projectDeadline = document.getElementById("projectDeadline");
    const employmentType = document.getElementById("employmentType");

    if (!postType || !amountLabel) return;

    function updatePostFields() {
        const type = postType.value;

        deliveryTimeGroup.hidden = type !== "service";
        projectDeadlineGroup.hidden = type !== "project";
        employmentTypeGroup.hidden = type !== "job";

        if (type === "service") {
            amountLabel.textContent = "Starting Price";
        } else if (type === "project") {
            amountLabel.textContent = "Project Budget";
        } else if (type === "job") {
            amountLabel.textContent = "Salary / Compensation";
        } else {
            amountLabel.textContent = "Amount / Budget";
        }

        deliveryTime.required = type === "service";
        projectDeadline.required = type === "project";
        employmentType.required = type === "job";
    }

    postType.addEventListener("change", updatePostFields);

    updatePostFields();
}
