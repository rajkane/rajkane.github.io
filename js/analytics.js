const consentKey = "analytics-consent";
const consentDuration = 180 * 24 * 60 * 60 * 1000;

const internalTrafficKey = "dtorac-internal-traffic";
const analyticsId = document.currentScript.dataset.gaId;

const banner = document.getElementById("cookie-banner");
const error = banner.querySelector(".cookie-error");

let choice;

// Activate internal traffic mode using:
// https://dtorac.dev/en/?dtorac_internal=1
const activationUrl = new URL(window.location.href);
const activationParameter = activationUrl.searchParams.get("dtorac_internal");

if (activationParameter === "1" || activationParameter === "0") {
    try {
        localStorage.setItem(
            internalTrafficKey,
            String(activationParameter === "1")
        );

        // Remove the activation parameter from the address bar.
        activationUrl.searchParams.delete("dtorac_internal");

        history.replaceState(
            history.state,
            "",
            activationUrl.pathname +
            activationUrl.search +
            activationUrl.hash
        );
    } catch (err) {
        console.error("Could not activate internal traffic mode:", err);
    }
}

// Check whether this browser belongs to the website owner.
let isInternalTraffic = false;

try {
    isInternalTraffic =
        localStorage.getItem(internalTrafficKey) === "true";
} catch (err) {
    console.error("Could not read internal traffic setting:", err);
}

// Read saved analytics consent.
try {
    const saved = JSON.parse(localStorage.getItem(consentKey));

    if (
        saved &&
        ["accepted", "rejected"].includes(saved.choice) &&
        Number.isFinite(saved.expires) &&
        saved.expires > Date.now()
    ) {
        choice = saved.choice;
    }
} catch (err) {
    console.error("Could not read analytics consent:", err);
}

// Delete existing Google Analytics cookies.
function deleteAnalyticsCookies() {
    const host = location.hostname.split(".");
    const domains = [""];

    for (let i = 0; i < host.length - 1; i++) {
        domains.push(`; domain=${host.slice(i).join(".")}`);
    }

    for (const cookie of document.cookie.split(";")) {
        const name = cookie.trim().split("=")[0];

        if (!/^_ga(?:_|$)|^_gid$|^_gat(?:_|$)/.test(name)) {
            continue;
        }

        for (const domain of domains) {
            document.cookie =
                `${name}=; max-age=0; path=/${domain}; SameSite=Lax`;
        }
    }
}

// Initialize Google Analytics after consent.
function startAnalytics() {
    window[`ga-disable-${analyticsId}`] = false;

    window.dataLayer = window.dataLayer || [];

    function gtag() {
        window.dataLayer.push(arguments);
    }

    gtag("js", new Date());

    // Mark all events from this browser as internal.
    // This must be set before the Google tag configuration
    // so that the automatic page_view event is also marked.
    if (isInternalTraffic) {
        gtag("set", {
            traffic_type: "internal"
        });
    }

    gtag("config", analyticsId, {
        allow_google_signals: false,
        allow_ad_personalization_signals: false
    });

    const script = document.createElement("script");

    script.async = true;
    script.src =
        `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(analyticsId)}`;

    script.onerror = () => {
        console.error("Could not load Google Analytics.");
    };

    document.head.appendChild(script);
}

// Apply the saved consent decision.
if (choice === "accepted") {
    startAnalytics();
} else {
    deleteAnalyticsCookies();
    banner.hidden = choice === "rejected";
}

// Cookie settings buttons.
document.querySelectorAll("[data-cookie-settings]").forEach((button) => {
    button.classList.toggle("has-choice", Boolean(choice));

    button.addEventListener("click", () => {
        error.hidden = true;
        banner.hidden = false;
        banner.querySelector("button").focus();
    });
});

// Accept / Reject buttons.
banner.querySelectorAll("[data-cookie-choice]").forEach((button) => {
    button.addEventListener("click", () => {
        const next = button.dataset.cookieChoice;

        if (next === "rejected") {
            window[`ga-disable-${analyticsId}`] = true;
            deleteAnalyticsCookies();
        }

        try {
            localStorage.setItem(
                consentKey,
                JSON.stringify({
                    choice: next,
                    expires: Date.now() + consentDuration
                })
            );
        } catch (err) {
            console.error("Could not save analytics consent:", err);
            error.hidden = false;
            return;
        }

        if (choice === "accepted" && next === "rejected") {
            location.reload();
            return;
        }

        if (choice !== "accepted" && next === "accepted") {
            startAnalytics();
        }

        choice = next;

        document.querySelectorAll("[data-cookie-settings]").forEach(
            (settingsButton) => {
                settingsButton.classList.add("has-choice");
            }
        );

        error.hidden = true;
        banner.hidden = true;
    });
});

// Synchronize consent and internal traffic settings across browser tabs.
window.addEventListener("storage", (event) => {
    if (
        event.key === consentKey ||
        event.key === internalTrafficKey
    ) {
        location.reload();
    }
});
