let currentLang = "sk";
let currentFilter = "all";
let isExpanded = false;

function getInitialLanguage() {
    const translations = window.TRANSLATIONS || {};
    const params = new URLSearchParams(window.location.search);
    const urlLang = (params.get("lang") || "").toLowerCase();
    if (translations[urlLang]) {
        return urlLang;
    }
    try {
        const savedLang = (localStorage.getItem("preferred_lang") || "").toLowerCase();
        if (translations[savedLang]) {
            return savedLang;
        }
    } catch (_) {
        // Ignore storage restrictions
    }
    return "sk";
}

function persistLanguage(lang) {
    try {
        localStorage.setItem("preferred_lang", lang);
    } catch (_) {
        // Ignore storage restrictions
    }
    try {
        const url = new URL(window.location.href);
        url.searchParams.set("lang", lang);
        window.history.replaceState({}, "", url.toString());
    } catch (_) {
        // Ignore history restrictions in file:// contexts
    }
}

function updateMenuToggleState(isOpen) {
    const menuToggle = document.getElementById("menuToggle");
    const menuIcon = menuToggle ? menuToggle.querySelector(".menu-icon") : null;
    const dict = (window.TRANSLATIONS && window.TRANSLATIONS[currentLang]) || {};

    if (!menuToggle) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
        "aria-label",
        isOpen ? (dict.menu_close || "Zavrieť menu") : (dict.menu_open || "Otvoriť menu")
    );
    if (menuIcon) {
        menuIcon.textContent = isOpen ? "✕" : "☰";
    }
}

function toggleMenu() {
    const mainNav = document.getElementById("mainNav");
    if (!mainNav) return;
    const isOpen = !mainNav.classList.contains("is-open");
    mainNav.classList.toggle("is-open", isOpen);
    updateMenuToggleState(isOpen);
}

function closeMenu() {
    const mainNav = document.getElementById("mainNav");
    if (!mainNav) return;
    mainNav.classList.remove("is-open");
    updateMenuToggleState(false);
}

function updateProjectsView() {
    const projectRows = Array.from(document.querySelectorAll("#projectList .project-row"));
    const toggleMoreBtn = document.getElementById("toggleMoreProjects");
    const statusEl = document.getElementById("projectsStatus");
    const translations = window.TRANSLATIONS || {};
    const dict = translations[currentLang] || translations.sk || {};

    const matchingRows = projectRows.filter(function (row) {
        if (currentFilter === "all") return true;
        const cats = (row.getAttribute("data-cat") || "").split(/\s+/);
        return cats.includes(currentFilter);
    });

    projectRows.forEach(function (row) {
        const matches = matchingRows.includes(row);
        row.classList.toggle("is-hidden-by-filter", !matches);
    });

    const shouldCollapse = !isExpanded && matchingRows.length > 4;
    matchingRows.forEach(function (row, idx) {
        row.classList.toggle("is-collapsed", shouldCollapse && idx >= 4);
    });

    const visibleCount = matchingRows.filter(function (row) {
        return !row.classList.contains("is-collapsed");
    }).length;

    if (toggleMoreBtn) {
        toggleMoreBtn.setAttribute("aria-expanded", String(isExpanded));
        if (matchingRows.length <= 4) {
            toggleMoreBtn.style.display = "none";
        } else {
            toggleMoreBtn.style.display = "inline";
            toggleMoreBtn.textContent = isExpanded
                ? (dict.show_less || "Zbaliť")
                : (dict.show_more || "Zobraziť všetky");
        }
    }

    if (statusEl) {
        const template = dict.projects_shown_status || "Zobrazených {visible} z {total} projektov";
        statusEl.textContent = template
            .replace("{visible}", String(visibleCount))
            .replace("{total}", String(matchingRows.length));
    }
}

function applyLanguage(lang, shouldPersist) {
    const translations = window.TRANSLATIONS || {};
    currentLang = translations[lang] ? lang : "sk";

    document.documentElement.lang = currentLang;
    const dict = translations[currentLang] || {};

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
        const key = el.getAttribute("data-i18n");
        if (key && dict[key] !== undefined) {
            if (el.tagName === "META") {
                el.setAttribute("content", dict[key]);
            } else {
                el.textContent = dict[key];
            }
        }
    });

    document.querySelectorAll("[data-i18n-aria-label]").forEach(function (el) {
        const key = el.getAttribute("data-i18n-aria-label");
        if (key && dict[key] !== undefined) {
            el.setAttribute("aria-label", dict[key]);
        }
    });

    const mainNav = document.getElementById("mainNav");
    if (mainNav && dict.nav_aria_label) {
        mainNav.setAttribute("aria-label", dict.nav_aria_label);
    }

    document.querySelectorAll(".lang-btn").forEach(function (btn) {
        const isSelected = btn.getAttribute("data-lang") === currentLang;
        btn.classList.toggle("is-active", isSelected);
        btn.setAttribute("aria-pressed", String(isSelected));
    });

    const isMenuOpen = mainNav ? mainNav.classList.contains("is-open") : false;
    updateMenuToggleState(isMenuOpen);

    if (shouldPersist) {
        persistLanguage(currentLang);
    }

    updateProjectsView();
}

function initMenuToggle() {
    const menuToggle = document.getElementById("menuToggle");
    const mainNav = document.getElementById("mainNav");
    const header = document.querySelector("header");

    if (!menuToggle || !mainNav) return;

    menuToggle.addEventListener("click", toggleMenu);

    mainNav.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && mainNav.classList.contains("is-open")) {
            closeMenu();
            menuToggle.focus();
        }
    });

    document.addEventListener("click", function (event) {
        if (!mainNav.classList.contains("is-open")) return;
        const clickedInsideHeader = header && header.contains(event.target);
        if (!clickedInsideHeader) {
            closeMenu();
        }
    });

    window.addEventListener("resize", function () {
        if (window.innerWidth > 768) {
            closeMenu();
        }
    });
}

function initProjectFilters() {
    const toggleMoreBtn = document.getElementById("toggleMoreProjects");
    const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));

    filterButtons.forEach(function (btn) {
        btn.addEventListener("click", function () {
            filterButtons.forEach(function (b) {
                b.classList.remove("is-active");
                b.setAttribute("aria-pressed", "false");
            });
            btn.classList.add("is-active");
            btn.setAttribute("aria-pressed", "true");
            currentFilter = btn.getAttribute("data-filter") || "all";
            updateProjectsView();
        });
    });

    if (toggleMoreBtn) {
        toggleMoreBtn.addEventListener("click", function () {
            isExpanded = !isExpanded;
            toggleMoreBtn.setAttribute("aria-expanded", String(isExpanded));
            updateProjectsView();
        });
    }
}

function initLanguageSwitcher() {
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
        btn.addEventListener("click", function (e) {
            e.preventDefault();
            applyLanguage(btn.getAttribute("data-lang"), true);
        });
    });

    applyLanguage(getInitialLanguage(), false);
}

document.addEventListener("DOMContentLoaded", function () {
    initMenuToggle();
    initProjectFilters();
    initLanguageSwitcher();
});
