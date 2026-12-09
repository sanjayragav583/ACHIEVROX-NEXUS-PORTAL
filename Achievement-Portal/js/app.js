/* =========================================================
   ACHIEVOX NEXUS
   Achievement Intelligence Command Center
   APP.JS
   Main Application Controller
   ========================================================= */


/* =========================================================
   GLOBAL APP STATE
   ========================================================= */

const AchievoxApp = {

    currentPage: "",

    initialized: false,

    user: null

};


/* =========================================================
   DOM READY
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        initializeApp();

    }
);


/* =========================================================
   INITIALIZE APPLICATION
   ========================================================= */

function initializeApp() {

    if (AchievoxApp.initialized) {
        return;
    }


    AchievoxApp.initialized = true;


    initializeSidebar();

    initializeNavigation();

    initializeMobileMenu();

    initializeLogout();

    initializePageTitle();

    initializeUserMenu();

    initializeClock();

    initializeTooltips();

    detectCurrentPage();

}


/* =========================================================
   SIDEBAR
   ========================================================= */

function initializeSidebar() {

    const sidebar =
        document.querySelector(".sidebar");

    const toggleButton =
        document.getElementById(
            "sidebarToggle"
        );

    const closeButton =
        document.getElementById(
            "sidebarClose"
        );


    if (
        !sidebar ||
        !toggleButton
    ) {
        return;
    }


    toggleButton.addEventListener(
        "click",
        () => {

            sidebar.classList.toggle(
                "collapsed"
            );

            document.body.classList.toggle(
                "sidebar-collapsed"
            );

            saveSidebarState();

        }
    );


    if (closeButton) {

        closeButton.addEventListener(
            "click",
            closeSidebar
        );

    }


    restoreSidebarState();

}


/* =========================================================
   SIDEBAR STATE
   ========================================================= */

function saveSidebarState() {

    const sidebar =
        document.querySelector(".sidebar");


    if (!sidebar) {
        return;
    }


    const collapsed =
        sidebar.classList.contains(
            "collapsed"
        );


    localStorage.setItem(
        "achievox_sidebar_collapsed",
        collapsed
    );

}


function restoreSidebarState() {

    const collapsed =
        localStorage.getItem(
            "achievox_sidebar_collapsed"
        );


    const sidebar =
        document.querySelector(".sidebar");


    if (
        collapsed === "true" &&
        sidebar
    ) {

        sidebar.classList.add(
            "collapsed"
        );

        document.body.classList.add(
            "sidebar-collapsed"
        );

    }

}


/* =========================================================
   NAVIGATION
   ========================================================= */

function initializeNavigation() {

    const navigationLinks =
        document.querySelectorAll(
            ".sidebar a[href]"
        );


    navigationLinks.forEach(
        link => {

            link.addEventListener(
                "click",
                event => {

                    const href =
                        link.getAttribute(
                            "href"
                        );


                    if (
                        !href ||
                        href === "#" ||
                        href.startsWith(
                            "javascript:"
                        )
                    ) {

                        return;

                    }


                    setActiveNavigation(
                        link
                    );


                    closeSidebar();

                }
            );

        }
    );

}


/* =========================================================
   ACTIVE NAVIGATION
   ========================================================= */

function detectCurrentPage() {

    const currentPath =
        window.location.pathname
            .split("/")
            .pop()
            .toLowerCase();


    const links =
        document.querySelectorAll(
            ".sidebar a[href]"
        );


    links.forEach(
        link => {

            const href =
                link.getAttribute(
                    "href"
                );


            if (!href) {
                return;
            }


            const linkPage =
                href
                    .split("/")
                    .pop()
                    .split("?")[0]
                    .toLowerCase();


            link.classList.remove(
                "active"
            );


            if (
                linkPage &&
                linkPage === currentPath
            ) {

                link.classList.add(
                    "active"
                );

            }

        }
    );

}


function setActiveNavigation(link) {

    const links =
        document.querySelectorAll(
            ".sidebar a[href]"
        );


    links.forEach(
        item => {

            item.classList.remove(
                "active"
            );

        }
    );


    link.classList.add(
        "active"
    );

}


/* =========================================================
   MOBILE MENU
   ========================================================= */

function initializeMobileMenu() {

    const menuButton =
        document.getElementById(
            "mobileMenuBtn"
        );

    const overlay =
        document.getElementById(
            "sidebarOverlay"
        );


    if (menuButton) {

        menuButton.addEventListener(
            "click",
            toggleMobileSidebar
        );

    }


    if (overlay) {

        overlay.addEventListener(
            "click",
            closeSidebar
        );

    }

}


function toggleMobileSidebar() {

    const sidebar =
        document.querySelector(
            ".sidebar"
        );


    if (!sidebar) {
        return;
    }


    sidebar.classList.toggle(
        "mobile-open"
    );


    document.body.classList.toggle(
        "sidebar-open"
    );


    const overlay =
        document.getElementById(
            "sidebarOverlay"
        );


    if (overlay) {

        overlay.classList.toggle(
            "show"
        );

    }

}


function closeSidebar() {

    const sidebar =
        document.querySelector(
            ".sidebar"
        );


    if (sidebar) {

        sidebar.classList.remove(
            "mobile-open"
        );

    }


    document.body.classList.remove(
        "sidebar-open"
    );


    const overlay =
        document.getElementById(
            "sidebarOverlay"
        );


    if (overlay) {

        overlay.classList.remove(
            "show"
        );

    }

}


/* =========================================================
   LOGOUT
   ========================================================= */

function initializeLogout() {

    const logoutButtons =
        document.querySelectorAll(
            "#logoutBtn, .logout-btn, [data-action='logout']"
                + ", #logoutButton"
        );


    logoutButtons.forEach(
        button => {

            button.addEventListener(
                "click",
                handleLogout
            );

        }
    );

}


async function handleLogout(event) {

    if (event) {
        event.preventDefault();
    }


    const confirmed =
        confirm(
            "Are you sure you want to logout?"
        );


    if (!confirmed) {
        return;
    }


    try {

        if (
            typeof firebase !==
                "undefined" &&
            firebase.auth &&
            typeof isFirebaseAuthReady === "function" &&
            isFirebaseAuthReady()
        ) {

            await firebase
                .auth()
                .signOut();

        }


        sessionStorage.clear();

        localStorage.removeItem(
            "achievox_user"
        );


        window.location.href =
            "login.html";


    } catch (error) {

        console.error(
            "Logout error:",
            error
        );


        showAppMessage(
            "Unable to logout. Please try again.",
            "error"
        );

    }

}


/* =========================================================
   FIREBASE AUTH STATE
   ========================================================= */

function initializeAuth() {

    if (
        typeof firebase ===
            "undefined" ||
        typeof isFirebaseAuthReady !== "function" ||
        !isFirebaseAuthReady()
    ) {
        return;
    }


    if (!firebase.auth) {
        return;
    }


    firebase
        .auth()
        .onAuthStateChanged(
            user => {

                AchievoxApp.user =
                    user || null;

                if (!user && window.location.pathname.toLowerCase().endsWith("dashboard.html")) {
                    window.location.replace("login.html");
                    return;
                }

                updateUserInterface(
                    user
                );

                if (user) {
                    updateDashboardProfileName(
                        user.displayName || user.email || "Student"
                    );
                }

            }
        );

}


function updateUserInterface(user) {

    const userNameElements =
        document.querySelectorAll(
            "#userName, .user-name"
        );


    const userEmailElements =
        document.querySelectorAll(
            "#userEmail, .user-email"
        );


    if (user) {

        const displayName =
            user.displayName ||
            "Administrator";


        userNameElements.forEach(
            element => {

                element.textContent =
                    displayName;

            }
        );


        userEmailElements.forEach(
            element => {

                element.textContent =
                    user.email || "";

            }
        );

    }

}


/* =========================================================
   PAGE TITLE
   ========================================================= */

function initializePageTitle() {

    const titleElement =
        document.getElementById(
            "pageTitle"
        );


    if (!titleElement) {
        return;
    }


    const path =
        window.location.pathname
            .split("/")
            .pop()
            .toLowerCase();


    const titles = {

        "index.html":
            "Dashboard",

        "":
            "Dashboard",

        "dashboard.html":
            "Dashboard",

        "achievement.html":
            "Achievements",

        "achievements.html":
            "Achievements",

        "analysis.html":
            "Achievement Analysis",

        "students.html":
            "Students",

        "certificates.html":
            "Certificates",

        "admin.html":
            "Admin Panel",

        "settings.html":
            "Settings"

    };


    titleElement.textContent =
        titles[path] ||
        "Achievement Intelligence";

}


/* =========================================================
   USER MENU
   ========================================================= */

function initializeUserMenu() {

    const userButton =
        document.getElementById(
            "profileButton"
        );


    const userMenu =
        document.getElementById(
            "profileDropdown"
        );

    const profileDetailsDialog = document.getElementById("profileDetailsDialog");
    const accountSettingsDialog = document.getElementById("accountSettingsDialog");
    const openProfileButton = document.getElementById("openProfileButton");
    const openAccountSettingsButton = document.getElementById("openAccountSettingsButton");
    const accountSettingsForm = document.getElementById("accountSettingsForm");


    if (
        !userButton ||
        !userMenu
    ) {
        return;
    }

    updateDashboardProfileName(getCurrentDisplayName());

    userButton.addEventListener(
        "click",
        event => {

            event.stopPropagation();

            const isOpen = userMenu.classList.toggle("show");
            userButton.setAttribute("aria-expanded", String(isOpen));

        }
    );


    document.addEventListener(
        "click",
        () => {

            userMenu.classList.remove(
                "show"
            );
            userButton.setAttribute("aria-expanded", "false");

        }
    );


    userMenu.addEventListener(
        "click",
        event => {

            event.stopPropagation();

        }
    );

    if (openProfileButton && profileDetailsDialog) {
        openProfileButton.addEventListener("click", () => {
            populateProfileDetails();
            userMenu.classList.remove("show");
            userButton.setAttribute("aria-expanded", "false");
            profileDetailsDialog.showModal();
        });
    }

    if (openAccountSettingsButton && accountSettingsDialog) {
        openAccountSettingsButton.addEventListener("click", () => {
            const displayName = getCurrentDisplayName();
            document.getElementById("accountDisplayName").value = displayName;
            document.getElementById("accountSettingsMessage").hidden = true;
            userMenu.classList.remove("show");
            userButton.setAttribute("aria-expanded", "false");
            accountSettingsDialog.showModal();
        });
    }

    document.querySelectorAll("[data-close-dialog]").forEach(button => {
        button.addEventListener("click", () => {
            document.getElementById(button.dataset.closeDialog)?.close();
        });
    });

    [profileDetailsDialog, accountSettingsDialog].forEach(dialog => {
        if (dialog) {
            dialog.addEventListener("click", event => {
                if (event.target === dialog) {
                    dialog.close();
                }
            });
        }
    });

    if (accountSettingsForm) {
        accountSettingsForm.addEventListener("submit", event => {
            event.preventDefault();
            const input = document.getElementById("accountDisplayName");
            const displayName = input.value.trim();
            const message = document.getElementById("accountSettingsMessage");

            if (!displayName) {
                message.textContent = "Enter a display name.";
                message.hidden = false;
                input.focus();
                return;
            }

            localStorage.setItem("achievox_display_name", displayName);
            updateDashboardProfileName(displayName);
            message.textContent = "Display name saved in this browser.";
            message.hidden = false;
        });
    }

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            userMenu.classList.remove("show");
            userButton.setAttribute("aria-expanded", "false");
            profileDetailsDialog?.close();
            accountSettingsDialog?.close();
        }
    });

}

function getCurrentDisplayName() {
    const savedName = localStorage.getItem("achievox_display_name");
    const user = typeof firebase !== "undefined" && firebase.auth
        ? firebase.auth().currentUser
        : null;

    return savedName || user?.displayName || "Administrator";
}

function populateProfileDetails() {
    const user = typeof firebase !== "undefined" && firebase.auth
        ? firebase.auth().currentUser
        : null;
    const demoEmail = sessionStorage.getItem("achievoxDemoEmail");
    const email = user?.email || demoEmail || "No email available";
    const displayName = getCurrentDisplayName();

    document.getElementById("profileDetailsName").textContent = displayName;
    document.getElementById("profileDetailsEmail").textContent = email;
    document.getElementById("profileDetailsRole").textContent = user
        ? "Authenticated account"
        : sessionStorage.getItem("achievoxDemoRole") === "student"
            ? "Student demo access"
            : "Demo preview";
    document.getElementById("profileAccountNote").textContent = user
        ? "Account details are provided by Firebase Authentication."
        : "This is a local demo profile, not a verified account.";
}

function updateDashboardProfileName(displayName) {
    const avatarText = displayName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part.charAt(0))
        .join("")
        .toUpperCase();

    ["profileButtonName", "profileMenuName"].forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = displayName;
        }
    });

    ["profileButtonAvatar", "profileMenuAvatar"].forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = avatarText || "A";
        }
    });
}


/* =========================================================
   LIVE CLOCK
   ========================================================= */

function initializeClock() {

    const clock =
        document.getElementById(
            "liveClock"
        );


    const dateElement =
        document.getElementById(
            "currentDate"
        );


    if (
        !clock &&
        !dateElement
    ) {
        return;
    }


    function updateClock() {

        const now =
            new Date();


        if (clock) {

            clock.textContent =
                now.toLocaleTimeString(
                    [],
                    {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit"
                    }
                );

        }


        if (dateElement) {

            dateElement.textContent =
                now.toLocaleDateString(
                    [],
                    {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric"
                    }
                );

        }

    }


    updateClock();

    setInterval(
        updateClock,
        1000
    );

}


/* =========================================================
   TOOLTIPS
   ========================================================= */

function initializeTooltips() {

    const tooltipElements =
        document.querySelectorAll(
            "[data-tooltip]"
        );


    tooltipElements.forEach(
        element => {

            element.addEventListener(
                "mouseenter",
                () => {

                    const text =
                        element.dataset
                            .tooltip;


                    if (!text) {
                        return;
                    }


                    element.setAttribute(
                        "title",
                        text
                    );

                }
            );

        }
    );

}


/* =========================================================
   GLOBAL SEARCH
   ========================================================= */

function initializeGlobalSearch() {

    const searchInput =
        document.getElementById(
            "globalSearch"
        );


    if (!searchInput) {
        return;
    }


    searchInput.addEventListener(
        "keydown",
        event => {

            if (
                event.key !==
                "Enter"
            ) {
                return;
            }


            const query =
                searchInput.value
                    .trim();


            if (!query) {
                return;
            }


            const achievementPage =
                "achievement.html?search=" +
                encodeURIComponent(
                    query
                );


            window.location.href =
                achievementPage;

        }
    );

}


/* =========================================================
   BACK TO TOP
   ========================================================= */

function initializeBackToTop() {

    const button =
        document.getElementById(
            "backToTop"
        );


    if (!button) {
        return;
    }


    window.addEventListener(
        "scroll",
        () => {

            if (
                window.scrollY >
                400
            ) {

                button.classList.add(
                    "show"
                );

            } else {

                button.classList.remove(
                    "show"
                );

            }

        }
    );


    button.addEventListener(
        "click",
        () => {

            window.scrollTo({

                top: 0,

                behavior: "smooth"

            });

        }
    );

}


/* =========================================================
   KEYBOARD SHORTCUTS
   ========================================================= */

function initializeKeyboardShortcuts() {

    document.addEventListener(
        "keydown",
        event => {

            /* Ctrl + K */

            if (
                event.ctrlKey &&
                event.key.toLowerCase() ===
                    "k"
            ) {

                event.preventDefault();


                const search =
                    document.getElementById(
                        "globalSearch"
                    );


                if (search) {

                    search.focus();

                }

            }


            /* Escape */

            if (
                event.key ===
                "Escape"
            ) {

                closeSidebar();

                const menus =
                    document.querySelectorAll(
                        ".show"
                    );


                menus.forEach(
                    menu => {

                        menu.classList.remove(
                            "show"
                        );

                    }
                );

            }

        }
    );

}


/* =========================================================
   PAGE TRANSITION
   ========================================================= */

function initializePageTransition() {

    document.body.classList.add(
        "app-loaded"
    );


    const links =
        document.querySelectorAll(
            "a[href]"
        );


    links.forEach(
        link => {

            const href =
                link.getAttribute(
                    "href"
                );


            if (
                !href ||
                href.startsWith("#") ||
                href.startsWith("http") ||
                href.startsWith("mailto:")
            ) {

                return;

            }


            link.addEventListener(
                "click",
                event => {

                    if (
                        event.ctrlKey ||
                        event.shiftKey ||
                        event.metaKey
                    ) {

                        return;

                    }


                    document.body.classList.add(
                        "page-exiting"
                    );

                }
            );

        }
    );

}


/* =========================================================
   APP MESSAGE
   ========================================================= */

function showAppMessage(
    message,
    type = "success"
) {

    let messageBox =
        document.getElementById(
            "appMessage"
        );


    if (!messageBox) {

        messageBox =
            document.createElement(
                "div"
            );

        messageBox.id =
            "appMessage";

        messageBox.className =
            "app-message";


        document.body.appendChild(
            messageBox
        );

    }


    messageBox.textContent =
        message;


    messageBox.className =
        `app-message ${type} show`;


    setTimeout(
        () => {

            messageBox.classList.remove(
                "show"
            );

        },
        3000
    );

}


/* =========================================================
   WINDOW RESIZE
   ========================================================= */

window.addEventListener(
    "resize",
    () => {

        if (
            window.innerWidth >
            768
        ) {

            closeSidebar();

        }

    }
);


/* =========================================================
   INITIALIZE EXTRA FEATURES
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        initializeAuth();

        initializeGlobalSearch();

        initializeBackToTop();

        initializeKeyboardShortcuts();

        initializePageTransition();

    }
);


/* =========================================================
   GLOBAL APP FUNCTIONS
   ========================================================= */

window.AchievoxApp =
    AchievoxApp;

window.handleLogout =
    handleLogout;

window.toggleMobileSidebar =
    toggleMobileSidebar;

window.closeSidebar =
    closeSidebar;

window.refreshApplication =
    () => {

        window.location.reload();

    };