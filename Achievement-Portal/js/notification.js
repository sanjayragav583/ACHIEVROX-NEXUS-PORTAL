/* =========================================================
   ACHIEVOX NEXUS
   Achievement Intelligence Command Center
   NOTIFICATION.JS
   Notification Controller
   ========================================================= */


/* =========================================================
   GLOBAL DATA
   ========================================================= */

let achievoxNotifications = [];

const NOTIFICATION_STORAGE_KEY =
    "achievox_notifications";


/* =========================================================
   DOM READY
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        initializeNotifications();

    }
);


/* =========================================================
   INITIALIZE
   ========================================================= */

function initializeNotifications() {

    loadNotifications();

    setupNotificationButtons();

    renderNotifications();

    updateNotificationCount();

}


/* =========================================================
   LOAD NOTIFICATIONS
   ========================================================= */

function loadNotifications() {

    try {

        const saved =
            localStorage.getItem(
                NOTIFICATION_STORAGE_KEY
            );


        if (saved) {

            achievoxNotifications =
                JSON.parse(
                    saved
                );

        } else {

            achievoxNotifications =
                [];

        }

    } catch (error) {

        console.error(
            "Notification loading error:",
            error
        );

        achievoxNotifications =
            [];

    }

}


/* =========================================================
   SAVE NOTIFICATIONS
   ========================================================= */

function saveNotifications() {

    try {

        localStorage.setItem(
            NOTIFICATION_STORAGE_KEY,
            JSON.stringify(
                achievoxNotifications
            )
        );

    } catch (error) {

        console.error(
            "Notification save error:",
            error
        );

    }

}


/* =========================================================
   SETUP BUTTONS
   ========================================================= */

function setupNotificationButtons() {

    const notificationButton =
        document.getElementById(
            "notificationBtn"
        );


    const clearButton =
        document.getElementById(
            "clearNotifications"
        );


    const markAllButton =
        document.getElementById(
            "markAllRead"
        );


    const closeButton =
        document.getElementById(
            "closeNotifications"
        );


    if (notificationButton) {

        notificationButton.addEventListener(
            "click",
            toggleNotificationPanel
        );

    }


    if (clearButton) {

        clearButton.addEventListener(
            "click",
            clearAllNotifications
        );

    }


    if (markAllButton) {

        markAllButton.addEventListener(
            "click",
            markAllNotificationsRead
        );

    }


    if (closeButton) {

        closeButton.addEventListener(
            "click",
            closeNotificationPanel
        );

    }


    document.addEventListener(
        "click",
        handleOutsideNotificationClick
    );

}


/* =========================================================
   TOGGLE PANEL
   ========================================================= */

function toggleNotificationPanel(
    event
) {

    if (event) {

        event.stopPropagation();

    }


    const panel =
        document.getElementById(
            "notificationPanel"
        );


    if (!panel) {
        return;
    }


    panel.classList.toggle(
        "active"
    );

}


/* =========================================================
   CLOSE PANEL
   ========================================================= */

function closeNotificationPanel() {

    const panel =
        document.getElementById(
            "notificationPanel"
        );


    if (panel) {

        panel.classList.remove(
            "active"
        );

    }

}


/* =========================================================
   OUTSIDE CLICK
   ========================================================= */

function handleOutsideNotificationClick(
    event
) {

    const panel =
        document.getElementById(
            "notificationPanel"
        );


    const button =
        document.getElementById(
            "notificationBtn"
        );


    if (
        !panel ||
        !button
    ) {

        return;

    }


    if (
        !panel.contains(
            event.target
        ) &&
        !button.contains(
            event.target
        )
    ) {

        panel.classList.remove(
            "active"
        );

    }

}


/* =========================================================
   ADD NOTIFICATION
   ========================================================= */

function addNotification(
    title,
    message,
    type = "info",
    link = null
) {

    const notification = {

        id:
            Date.now().toString(),

        title:
            title || "Notification",

        message:
            message || "",

        type:
            type,

        link:
            link,

        read:
            false,

        createdAt:
            new Date().toISOString()

    };


    achievoxNotifications.unshift(
        notification
    );


    /* Keep latest 50 */

    if (
        achievoxNotifications.length >
        50
    ) {

        achievoxNotifications =
            achievoxNotifications.slice(
                0,
                50
            );

    }


    saveNotifications();

    renderNotifications();

    updateNotificationCount();

    showNotificationToast(
        notification
    );


    return notification;

}


/* =========================================================
   ACHIEVEMENT NOTIFICATION
   ========================================================= */

function notifyAchievementAdded(
    studentName,
    achievementTitle
) {

    return addNotification(

        "New Achievement 🏆",

        `${studentName || "Student"} added ${
            achievementTitle ||
            "a new achievement"
        }.`,

        "achievement",

        "achievement.html"

    );

}


/* =========================================================
   CERTIFICATE NOTIFICATION
   ========================================================= */

function notifyCertificateUploaded(
    studentName
) {

    return addNotification(

        "Certificate Uploaded 📜",

        `Certificate uploaded for ${
            studentName ||
            "student"
        }.`,

        "certificate",

        "achievement.html"

    );

}


/* =========================================================
   SUCCESS NOTIFICATION
   ========================================================= */

function notifySuccess(
    title,
    message
) {

    return addNotification(

        title,

        message,

        "success"

    );

}


/* =========================================================
   WARNING NOTIFICATION
   ========================================================= */

function notifyWarning(
    title,
    message
) {

    return addNotification(

        title,

        message,

        "warning"

    );

}


/* =========================================================
   ERROR NOTIFICATION
   ========================================================= */

function notifyError(
    title,
    message
) {

    return addNotification(

        title,

        message,

        "error"

    );

}


/* =========================================================
   RENDER NOTIFICATIONS
   ========================================================= */

function renderNotifications() {

    const container =
        document.getElementById(
            "notificationList"
        );


    if (!container) {
        return;
    }


    if (
        achievoxNotifications.length ===
        0
    ) {

        container.innerHTML = `

            <div class="notification-empty">

                <div class="notification-empty-icon">
                    🔔
                </div>

                <h4>
                    No Notifications
                </h4>

                <p>
                    You're all caught up!
                </p>

            </div>

        `;

        return;

    }


    container.innerHTML =
        achievoxNotifications
            .map(
                notification =>
                    createNotificationHTML(
                        notification
                    )
            )
            .join("");


    attachNotificationItemEvents();

}


/* =========================================================
   CREATE NOTIFICATION HTML
   ========================================================= */

function createNotificationHTML(
    notification
) {

    const unreadClass =
        notification.read
            ? ""
            : "unread";


    const icon =
        getNotificationIcon(
            notification.type
        );


    return `

        <div
            class="notification-item ${unreadClass}"
            data-id="${escapeNotificationHTML(
                notification.id
            )}">

            <div
                class="notification-icon
                       notification-${escapeNotificationHTML(
                           notification.type
                       )}">

                ${icon}

            </div>


            <div
                class="notification-content">

                <div
                    class="notification-title">

                    ${escapeNotificationHTML(
                        notification.title
                    )}

                </div>


                <div
                    class="notification-message">

                    ${escapeNotificationHTML(
                        notification.message
                    )}

                </div>


                <div
                    class="notification-time">

                    ${formatNotificationTime(
                        notification.createdAt
                    )}

                </div>

            </div>


            ${
                !notification.read
                    ? `
                        <button
                            class="notification-read-btn"
                            title="Mark as read"
                            data-id="${escapeNotificationHTML(
                                notification.id
                            )}">

                            ✓

                        </button>
                    `
                    : ""
            }

        </div>

    `;

}


/* =========================================================
   ATTACH ITEM EVENTS
   ========================================================= */

function attachNotificationItemEvents() {

    const items =
        document.querySelectorAll(
            ".notification-item"
        );


    items.forEach(
        item => {

            item.addEventListener(
                "click",
                event => {

                    if (
                        event.target.closest(
                            ".notification-read-btn"
                        )
                    ) {

                        return;

                    }


                    const id =
                        item.dataset.id;


                    handleNotificationClick(
                        id
                    );

                }
            );

        }
    );


    const readButtons =
        document.querySelectorAll(
            ".notification-read-btn"
        );


    readButtons.forEach(
        button => {

            button.addEventListener(
                "click",
                event => {

                    event.stopPropagation();


                    markNotificationAsRead(
                        button.dataset.id
                    );

                }
            );

        }
    );

}


/* =========================================================
   NOTIFICATION CLICK
   ========================================================= */

function handleNotificationClick(
    id
) {

    const notification =
        achievoxNotifications.find(
            item =>
                item.id === id
        );


    if (!notification) {
        return;
    }


    markNotificationAsRead(
        id
    );


    if (
        notification.link
    ) {

        window.location.href =
            notification.link;

    }

}


/* =========================================================
   MARK AS READ
   ========================================================= */

function markNotificationAsRead(
    id
) {

    const notification =
        achievoxNotifications.find(
            item =>
                item.id === id
        );


    if (!notification) {
        return;
    }


    notification.read =
        true;


    saveNotifications();

    renderNotifications();

    updateNotificationCount();

}


/* =========================================================
   MARK ALL READ
   ========================================================= */

function markAllNotificationsRead() {

    achievoxNotifications.forEach(
        notification => {

            notification.read =
                true;

        }
    );


    saveNotifications();

    renderNotifications();

    updateNotificationCount();


    showNotificationToast({

        title:
            "Notifications",

        message:
            "All notifications marked as read.",

        type:
            "success"

    });

}


/* =========================================================
   CLEAR ALL
   ========================================================= */

function clearAllNotifications() {

    if (
        achievoxNotifications.length ===
        0
    ) {

        return;

    }


    const confirmed =
        confirm(
            "Clear all notifications?"
        );


    if (!confirmed) {
        return;
    }


    achievoxNotifications =
        [];


    saveNotifications();

    renderNotifications();

    updateNotificationCount();


    showNotificationToast({

        title:
            "Notifications",

        message:
            "All notifications cleared.",

        type:
            "success"

    });

}


/* =========================================================
   UPDATE COUNT
   ========================================================= */

function updateNotificationCount() {

    const unreadCount =
        achievoxNotifications.filter(
            notification =>
                !notification.read
        ).length;


    const badges =
        document.querySelectorAll(
            "#notificationCount, .notification-count"
        );


    badges.forEach(
        badge => {

            badge.textContent =
                unreadCount;


            if (
                unreadCount ===
                0
            ) {

                badge.classList.add(
                    "hidden"
                );

            } else {

                badge.classList.remove(
                    "hidden"
                );

            }

        }
    );


    const buttons =
        document.querySelectorAll(
            "#notificationBtn, .notification-btn"
        );


    buttons.forEach(
        button => {

            if (
                unreadCount > 0
            ) {

                button.classList.add(
                    "has-notifications"
                );

            } else {

                button.classList.remove(
                    "has-notifications"
                );

            }

        }
    );

}


/* =========================================================
   TOAST
   ========================================================= */

function showNotificationToast(
    notification
) {

    let toast =
        document.getElementById(
            "notificationToast"
        );


    if (!toast) {

        toast =
            document.createElement(
                "div"
            );


        toast.id =
            "notificationToast";


        toast.className =
            "notification-toast";


        document.body.appendChild(
            toast
        );

    }


    toast.innerHTML = `

        <div
            class="toast-icon">

            ${getNotificationIcon(
                notification.type
            )}

        </div>


        <div>

            <strong>

                ${escapeNotificationHTML(
                    notification.title
                )}

            </strong>

            <p>

                ${escapeNotificationHTML(
                    notification.message
                )}

            </p>

        </div>

    `;


    toast.classList.add(
        "show"
    );


    clearTimeout(
        toast.hideTimer
    );


    toast.hideTimer =
        setTimeout(
            () => {

                toast.classList.remove(
                    "show"
                );

            },
            4000
        );

}


/* =========================================================
   GET ICON
   ========================================================= */

function getNotificationIcon(
    type
) {

    switch (type) {

        case "achievement":

            return "🏆";


        case "certificate":

            return "📜";


        case "success":

            return "✅";


        case "warning":

            return "⚠️";


        case "error":

            return "❌";


        default:

            return "🔔";

    }

}


/* =========================================================
   FORMAT TIME
   ========================================================= */

function formatNotificationTime(
    dateValue
) {

    if (!dateValue) {

        return "Just now";

    }


    const date =
        new Date(
            dateValue
        );


    if (
        isNaN(
            date.getTime()
        )
    ) {

        return "Just now";

    }


    const now =
        new Date();


    const difference =
        now.getTime() -
        date.getTime();


    const seconds =
        Math.floor(
            difference / 1000
        );


    if (
        seconds < 60
    ) {

        return "Just now";

    }


    const minutes =
        Math.floor(
            seconds / 60
        );


    if (
        minutes < 60
    ) {

        return `${minutes} min ago`;

    }


    const hours =
        Math.floor(
            minutes / 60
        );


    if (
        hours < 24
    ) {

        return `${hours} hr ago`;

    }


    const days =
        Math.floor(
            hours / 24
        );


    if (
        days < 7
    ) {

        return `${days} day${days > 1 ? "s" : ""} ago`;

    }


    return date.toLocaleDateString(
        "en-IN",
        {

            day:
                "2-digit",

            month:
                "short",

            year:
                "numeric"

        }
    );

}


/* =========================================================
   ESCAPE HTML
   ========================================================= */

function escapeNotificationHTML(
    value
) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";

    }


    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}


/* =========================================================
   CLEAR OLD NOTIFICATIONS
   ========================================================= */

function removeOldNotifications(
    days = 30
) {

    const cutoff =
        Date.now() -
        (
            days *
            24 *
            60 *
            60 *
            1000
        );


    achievoxNotifications =
        achievoxNotifications.filter(
            notification => {

                const date =
                    new Date(
                        notification.createdAt
                    ).getTime();


                return (
                    date >= cutoff
                );

            }
        );


    saveNotifications();

    renderNotifications();

    updateNotificationCount();

}


/* =========================================================
   GET UNREAD COUNT
   ========================================================= */

function getUnreadNotificationCount() {

    return achievoxNotifications.filter(
        notification =>
            !notification.read
    ).length;

}


/* =========================================================
   GLOBAL FUNCTIONS
   ========================================================= */

window.addNotification =
    addNotification;

window.notifyAchievementAdded =
    notifyAchievementAdded;

window.notifyCertificateUploaded =
    notifyCertificateUploaded;

window.notifySuccess =
    notifySuccess;

window.notifyWarning =
    notifyWarning;

window.notifyError =
    notifyError;

window.markNotificationAsRead =
    markNotificationAsRead;

window.markAllNotificationsRead =
    markAllNotificationsRead;

window.clearAllNotifications =
    clearAllNotifications;

window.toggleNotificationPanel =
    toggleNotificationPanel;

window.closeNotificationPanel =
    closeNotificationPanel;

window.removeOldNotifications =
    removeOldNotifications;

window.getUnreadNotificationCount =
    getUnreadNotificationCount;