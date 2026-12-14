let currentLang = "sk";
let currentFilter = "all";
let isExpanded = false;

function setMenuOpen(open) {
    const mainNav = document.getElementById("mainNav");
    const menuToggle = document.getElementById("menuToggle");
    const menuToggleIcon = document.getElementById("menuToggleIcon");
    
    mainNav.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggleIcon.textContent = open ? "✕" : "☰";
}

function updateProjectsView() {
    const projectRows = Array.from(document.querySelectorAll("#projectList .project-row"));
    const toggleMoreBtn = document.getElementById("toggleMoreProjects");
    const translations = window.TRANSLATIONS;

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

    if (matchingRows.length <= 4) {
        toggleMoreBtn.style.display = "none";
    } else {
        toggleMoreBtn.style.display = "inline";
        const dict = translations[currentLang];
        toggleMoreBtn.textContent = isExpanded ? dict.show_less : dict.show_more;
    }
}

function applyLanguage(lang) {
    const translations = window.TRANSLATIONS;
    currentLang = translations[lang] ? lang : "sk";
    
    document.documentElement.lang = currentLang;
    const dict = translations[currentLang];

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
        const key = el.getAttribute("data-i18n");
        if (key && dict[key] !== undefined) {
            el.textContent = dict[key];
        }
    });

    document.querySelectorAll(".lang-btn").forEach(function (btn) {
        btn.classList.toggle("is-active", btn.getAttribute("data-lang") === currentLang);
    });

    updateProjectsView();
}

function initMenuToggle() {
    const menuToggle = document.getElementById("menuToggle");
    const mainNav = document.getElementById("mainNav");

    menuToggle.addEventListener("click", function () {
        const isOpen = mainNav.classList.contains("is-open");
        setMenuOpen(!isOpen);
    });

    mainNav.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
            setMenuOpen(false);
        });
    });

    window.addEventListener("resize", function () {
        if (window.innerWidth > 768 && mainNav.classList.contains("is-open")) {
            setMenuOpen(false);
        }
    });
}

function initProjectFilters() {
    const toggleMoreBtn = document.getElementById("toggleMoreProjects");

    document.querySelectorAll(".filter-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            document.querySelectorAll(".filter-btn").forEach(function (b) {
                b.classList.remove("is-active");
            });
            btn.classList.add("is-active");
            currentFilter = btn.getAttribute("data-filter") || "all";
            updateProjectsView();
        });
    });

    toggleMoreBtn.addEventListener("click", function () {
        isExpanded = !isExpanded;
        toggleMoreBtn.setAttribute("data-expanded", String(isExpanded));
        updateProjectsView();
    });
}

function initLanguageSwitcher() {
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            applyLanguage(btn.getAttribute("data-lang"));
            if (window.innerWidth <= 768) {
                setMenuOpen(false);
            }
        });
    });

    applyLanguage("sk");
}

document.addEventListener("DOMContentLoaded", function () {
    initMenuToggle();
    initProjectFilters();
    initLanguageSwitcher();
});
