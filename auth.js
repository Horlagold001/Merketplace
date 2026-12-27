
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   SUPABASE AUTHENTICATION
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    if (!window.supabase || typeof supabaseClient === "undefined") {
        console.error("Supabase has not been initialized.");
        alert("Connection error. Please refresh the page.");
        return;
    }

    initializeRegistration();
    initializeLogin();
    initializeForgotPassword();
    initializePasswordReset();
});

/* HELPER: SHOW MESSAGE */

function showMessage(message) {
    alert(message);
}

/* HELPER: GET FIELD VALUE */

function getValue(id) {
    return document.getElementById(id)?.value.trim() || "";
}

/* ==========================================
   REGISTRATION
========================================== */

function initializeRegistration() {
    const form = document.getElementById("registerForm");

    if (!form) return;

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const fullName = getValue("fullName");
        const username = getValue("username").toLowerCase();
        const email = getValue("email").toLowerCase();
        const country = getValue("country");
        const password = getValue("password");
        const confirmPassword = getValue("confirmPassword");

        const selectedRole = document.querySelector(
            'input[name="accountType"]:checked'
        );

        const accountType = selectedRole?.value || "";

        if (!fullName || !username || !email || !country || !password) {
            showMessage("Please complete all required fields.");
            return;
        }

        if (!/^[a-z0-9_]{3,30}$/.test(username)) {
            showMessage(
                "Username must be 3–30 characters and contain only lowercase letters, numbers or underscores."
            );
            return;
        }

        if (!["buyer", "seller"].includes(accountType)) {
            showMessage("Please select your account type.");
            return;
        }

        if (password.length < 8) {
            showMessage("Your password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            showMessage("Your passwords do not match.");
            return;
        }

        const submitButton = form.querySelector(
            'button[type="submit"], input[type="submit"]'
        );

        setLoading(submitButton, true, "Creating account...");

        try {
            const { data, error } = await supabaseClient.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: fullName,
                        username,
                        country,
                        account_type: accountType
                    },
                    emailRedirectTo: window.location.origin +
                        window.location.pathname.replace(
                            /[^/]*$/,
                            "login.html"
                        )
                }
            });

            if (error) throw error;

            if (data.session) {
                showMessage("Your Zenvora account has been created successfully.");

                window.location.href = "account.html";
            } else {
                showMessage(
                    "Registration successful! Please check your email and click the verification link before logging in."
                );

                form.reset();
            }

        } catch (error) {
            console.error("Registration error:", error);

            if (error.code === "23505" ||
                error.message?.toLowerCase().includes("duplicate")) {
                showMessage(
                    "That username is already in use. Please choose another."
                );
            } else {
                showMessage(
                    error.message || "Unable to create your account. Please try again."
                );
            }

        } finally {
            setLoading(submitButton, false, "Create Account");
        }
    });
}

/* ==========================================
   LOGIN
========================================== */

function initializeLogin() {
    const form = document.getElementById("loginForm");

    if (!form) return;

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = getValue("email").toLowerCase();
        const password = getValue("password");

        if (!email || !password) {
            showMessage("Please enter your email and password.");
            return;
        }

        const submitButton = form.querySelector(
            'button[type="submit"], input[type="submit"]'
        );

        setLoading(submitButton, true, "Logging in...");

        try {
            const { data, error } =
                await supabaseClient.auth.signInWithPassword({
                    email,
                    password
                });

            if (error) throw error;

            if (!data.session) {
                throw new Error("Unable to establish your login session.");
            }

            showMessage("Welcome back to Zenvora!");

            window.location.href = "account.html";

        } catch (error) {
            console.error("Login error:", error);

            showMessage(
                error.message || "Login failed. Please check your details."
            );

        } finally {
            setLoading(submitButton, false, "Log In");
        }
    });
}

/* ==========================================
   FORGOT PASSWORD
========================================== */

function initializeForgotPassword() {
    const form = document.getElementById("forgotPasswordForm");

    if (!form) return;

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = getValue("email").toLowerCase();

        if (!email) {
            showMessage("Please enter your email address.");
            return;
        }

        const submitButton = form.querySelector(
            'button[type="submit"], input[type="submit"]'
        );

        setLoading(submitButton, true, "Sending...");

        try {
            const redirectUrl = window.location.origin +
                window.location.pathname.replace(
                    /[^/]*$/,
                    "reset-password.html"
                );

            const { error } =
                await supabaseClient.auth.resetPasswordForEmail(email, {
                    redirectTo: redirectUrl
                });

            if (error) throw error;

            showMessage(
                "If an account exists for that email, a password recovery link will be sent. Please check your inbox."
            );

        } catch (error) {
            console.error("Password recovery error:", error);

            showMessage(
                error.message || "Unable to send the recovery email."
            );

        } finally {
            setLoading(submitButton, false, "Send Reset Link");
        }
    });
}

/* ==========================================
   RESET PASSWORD
========================================== */

function initializePasswordReset() {
    const form = document.getElementById("resetPasswordForm");

    if (!form) return;

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const password = getValue("password");
        const confirmPassword = getValue("confirmPassword");

        if (password.length < 8) {
            showMessage("Your new password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            showMessage("Your passwords do not match.");
            return;
        }

        const submitButton = form.querySelector(
            'button[type="submit"], input[type="submit"]'
        );

        setLoading(submitButton, true, "Updating password...");

        try {
            const { data, error } = await supabaseClient.auth.updateUser({
                password
            });

            if (error) throw error;

            if (!data.user) {
                throw new Error("Password could not be updated.");
            }

            showMessage(
                "Your password has been updated successfully. Please log in."
            );

            await supabaseClient.auth.signOut();

            window.location.href = "login.html";

        } catch (error) {
            console.error("Password update error:", error);

            showMessage(
                error.message ||
                "Unable to update your password. Please use a valid recovery link."
            );

        } finally {
            setLoading(submitButton, false, "Reset Password");
        }
    });
}

/* ==========================================
   BUTTON LOADING STATE
========================================== */

function setLoading(button, loading, loadingText) {
    if (!button) return;

    if (loading) {
        button.dataset.originalText =
            button.tagName === "INPUT"
                ? button.value
                : button.textContent;

        button.disabled = true;

        if (button.tagName === "INPUT") {
            button.value = loadingText;
        } else {
            button.textContent = loadingText;
        }

    } else {
        button.disabled = false;

        if (button.dataset.originalText) {
            if (button.tagName === "INPUT") {
                button.value = button.dataset.originalText;
            } else {
                button.textContent = button.dataset.originalText;
            }
        }
    }
}
