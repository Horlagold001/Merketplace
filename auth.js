
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   AUTHENTICATION JAVASCRIPT
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    initializeRegistration();
    initializeLogin();
    initializeForgotPassword();
    initializePasswordReset();
});

/* ==========================================
   REGISTRATION
========================================== */

function initializeRegistration() {
    const form = document.getElementById("registerForm");

    if (!form) return;

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const username = document.getElementById("username").value.trim().toLowerCase();
        const email = document.getElementById("email").value.trim();
        const country = document.getElementById("country")?.value || "";
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        const accountType = document.querySelector(
            'input[name="accountType"]:checked'
        );

        if (!fullName || !username || !email || !country || !password || !confirmPassword) {
            alert("Please complete all required fields.");
            return;
        }

        if (!/^[a-z0-9_]{3,30}$/.test(username)) {
            alert("Username must contain 3–30 characters using only letters, numbers and underscores.");
            return;
        }

        if (!accountType) {
            alert("Please select an account type.");
            return;
        }

        if (password.length < 8) {
            alert("Your password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            alert("Your passwords do not match.");
            return;
        }

        const registrationData = {
            fullName,
            username,
            email,
            country,
            accountType: accountType.value
        };

        console.log("Registration details validated:", registrationData);

        alert("Registration details validated successfully. Supabase connection is the next step.");
    });
}

/* ==========================================
   LOGIN
========================================== */

function initializeLogin() {
    const form = document.getElementById("loginForm");

    if (!form) return;

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const email = form.querySelector('input[type="email"]').value.trim();
        const password = form.querySelector('input[type="password"]').value;

        if (!email || !password) {
            alert("Please enter your email and password.");
            return;
        }

        alert("Login form validated. Supabase connection is the next step.");
    });
}

/* ==========================================
   FORGOT PASSWORD
========================================== */

function initializeForgotPassword() {
    const form = document.getElementById("forgotPasswordForm");

    if (!form) return;

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const email = document.getElementById("resetEmail").value.trim();

        if (!email) {
            alert("Please enter your email address.");
            return;
        }

        alert("Email validated. Password recovery will be connected to Supabase.");
    });
}

/* ==========================================
   RESET PASSWORD
========================================== */

function initializePasswordReset() {
    const form = document.getElementById("resetPasswordForm");

    if (!form) return;

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const password = document.getElementById("newPassword").value;
        const confirmPassword = document.getElementById("confirmNewPassword").value;

        if (password.length < 8) {
            alert("Your new password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            alert("Your passwords do not match.");
            return;
        }

        alert("Password validated. Supabase password reset is the next step.");
    });
}
