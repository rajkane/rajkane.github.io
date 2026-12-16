let currentFilter = "all";
let isExpanded = false;
const siteStrings = document.currentScript.dataset;

function getStrings() {
    const s = siteStrings;
    return {
        menuOpen: s.menuOpen || "Otvoriť menu",
        menuClose: s.menuClose || "Zavrieť menu",
        showMore: s.showMore || "Zobraziť všetky",
        showLess: s.showLess || "Zbaliť",
        statusTemplate: s.statusTemplate || "Zobrazených {visible} z {total} projektov"
    };
}

function updateMenuToggleState(isOpen) {
    const menuToggle = document.getElementById("menuToggle");
    const menuIcon = menuToggle ? menuToggle.querySelector(".menu-icon") : null;
    const str = getStrings();

    if (!menuToggle) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? str.menuClose : str.menuOpen);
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
    const str = getStrings();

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
            toggleMoreBtn.textContent = isExpanded ? str.showLess : str.showMore;
        }
    }

    if (statusEl) {
        statusEl.textContent = str.statusTemplate
            .replace("{visible}", String(visibleCount))
            .replace("{total}", String(matchingRows.length));
    }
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

    updateProjectsView();
}

document.addEventListener("DOMContentLoaded", function () {
    initMenuToggle();
    initProjectFilters();
});