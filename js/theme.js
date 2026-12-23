(() => {
    const key = "site-theme";
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
    let preference = null;

    try {
        const saved = localStorage.getItem(key);
        if (saved === "light" || saved === "dark") preference = saved;
    } catch (error) {
        console.error("Could not read the theme preference:", error);
    }

    function applyTheme() {
        const theme = preference || (systemTheme.matches ? "dark" : "light");
        document.documentElement.dataset.theme = theme;
        const themeColor = document.querySelector('meta[name="theme-color"]');
        if (themeColor) themeColor.setAttribute("content", theme === "dark" ? "#14191f" : "#ffffff");
        const button = document.querySelector("[data-theme-toggle]");
        if (!button) return;
        const label = theme === "dark" ? button.dataset.labelLight : button.dataset.labelDark;
        button.setAttribute("aria-label", label);
        button.title = label;
        button.querySelector("[data-theme-moon]").toggleAttribute("hidden", theme === "dark");
        button.querySelector("[data-theme-sun]").toggleAttribute("hidden", theme !== "dark");
        button.hidden = false;
    }

    applyTheme();
    systemTheme.addEventListener("change", () => {
        if (!preference) applyTheme();
    });
    window.addEventListener("storage", (event) => {
        if (event.key !== key && event.key !== null) return;
        preference = event.newValue === "light" || event.newValue === "dark" ? event.newValue : null;
        applyTheme();
    });

    document.addEventListener("DOMContentLoaded", () => {
        const button = document.querySelector("[data-theme-toggle]");
        if (!button) return;
        applyTheme();
        button.addEventListener("click", () => {
            preference = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
            applyTheme();
            try {
                localStorage.setItem(key, preference);
            } catch (error) {
                console.error("Could not save the theme preference:", error);
                window.alert(button.dataset.saveError);
            }
        });
    });
})();
