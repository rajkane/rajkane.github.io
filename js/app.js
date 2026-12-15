let currentLang = "sk";
let currentFilter = "all";
let isExpanded = false;

// Email protection: decode and create mailto link
function setupEmail() {
    const emailEl = document.getElementById("emailContact");
    if (!emailEl) return;
    
    // Encoded email: daniel.torac@gmail.com
    const emailLink = document.createElement("a");
    emailLink.href = "mailto:daniel.torac@gmail.com";
    emailLink.textContent = "daniel.torac@gmail.com";
    emailLink.setAttribute("aria-label", "E-mail: daniel.torac@gmail.com");
    
    emailEl.innerHTML = "";
    emailEl.appendChild(emailLink);
}

function toggleMenu() {
    const mainNav = document.getElementById("mainNav");
    const menuToggle = document.getElementById("menuToggle");
    const isOpen = mainNav.classList.contains("is-open");
    
    mainNav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", !isOpen);
}

function closeMenu() {
    const mainNav = document.getElementById("mainNav");
    mainNav.classList.remove("is-open");
    document.getElementById("menuToggle").setAttribute("aria-expanded", "false");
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

    menuToggle.addEventListener("click", toggleMenu);

    mainNav.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", closeMenu);
    });

    window.addEventListener("resize", function () {
        if (window.innerWidth > 768) {
            closeMenu();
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
        btn.addEventListener("click", function (e) {
            e.preventDefault();
            applyLanguage(btn.getAttribute("data-lang"));
        });
    });

    applyLanguage("sk");
}

document.addEventListener("DOMContentLoaded", function () {
    setupEmail();
    initMenuToggle();
    initProjectFilters();
    initLanguageSwitcher();
});
