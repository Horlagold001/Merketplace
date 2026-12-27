
"use strict";

document.addEventListener("DOMContentLoaded", () => {
    loadSettings();
    initializeSettingsNavigation();
    initializeSettingsActions();
});

const SETTINGS_KEY = "zenvoraSettings";

const defaultSettings = {
    language: "en",
    country: "",
    emailNotifications: true,
    messageNotifications: true,
    marketplaceNotifications: true,
    publicProfile: true,
    searchVisibility: true
};

function getSettings() {
    try {
        const saved = localStorage.getItem(SETTINGS_KEY);

        return saved
            ? { ...defaultSettings, ...JSON.parse(saved) }
            : { ...defaultSettings };
    } catch (error) {
        console.error("Unable to load settings:", error);
        return { ...defaultSettings };
    }
}

function loadSettings() {
    const settings = getSettings();

    document.getElementById("languagePreference").value =
        settings.language;

    document.getElementById("countryPreference").value =
        settings.country;

    document.getElementById("emailNotifications").checked =
        settings.emailNotifications;

    document.getElementById("messageNotifications").checked =
        settings.messageNotifications;

    document.getElementById("marketplaceNotifications").checked =
        settings.marketplaceNotifications;

    document.getElementById("publicProfile").checked =
        settings.publicProfile;

    document.getElementById("searchVisibility").checked =
        settings.searchVisibility;
}

function collectSettings() {
    return {
        language: document.getElementById("languagePreference").value,
        country: document.getElementById("countryPreference").value,

        emailNotifications:
            document.getElementById("emailNotifications").checked,

        messageNotifications:
            document.getElementById("messageNotifications").checked,

        marketplaceNotifications:
            document.getElementById("marketplaceNotifications").checked,

        publicProfile:
            document.getElementById("publicProfile").checked,

        searchVisibility:
            document.getElementById("searchVisibility").checked,

        updatedAt: new Date().toISOString()
    };
}

function saveSettings() {
    try {
        const settings = collectSettings();

        localStorage.setItem(
            SETTINGS_KEY,
            JSON.stringify(settings)
        );

        alert("Your settings have been saved on this browser.");

    } catch (error) {
        console.error("Settings could not be saved:", error);

        alert(
            "Unable to save your settings. Please check your browser storage."
        );
    }
}

function initializeSettingsActions() {
    const saveButton = document.getElementById("saveSettings");

    if (saveButton) {
        saveButton.addEventListener("click", saveSettings);
    }

    const sessionsButton = document.getElementById("manageSessions");

    if (sessionsButton) {
        sessionsButton.addEventListener("click", () => {
            alert(
                "Active session management will be available after Zenvora authentication is connected."
            );
        });
    }

    const deleteButton = document.getElementById("deleteAccount");

    if (deleteButton) {
        deleteButton.addEventListener("click", () => {
            const confirmed = confirm(
                "Are you sure you want to delete your Zenvora account? " +
                "Account deletion is not available until secure authentication is connected."
            );

            if (confirmed) {
                alert(
                    "Your account has not been deleted. " +
                    "Secure account deletion will be implemented with the backend."
                );
            }
        });
    }
}

function initializeSettingsNavigation() {
    const navigationLinks = document.querySelectorAll(".settings-nav");

    navigationLinks.forEach(link => {
        link.addEventListener("click", () => {
            navigationLinks.forEach(item => {
                item.classList.remove("active");
            });

            link.classList.add("active");
        });
    });
}
