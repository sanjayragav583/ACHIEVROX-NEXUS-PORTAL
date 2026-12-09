/* =========================================================
   ACHIEVOX NEXUS
   Achievement Intelligence Command Center
   AUTH.JS
   Firebase Authentication Controller
   ========================================================= */


/* =========================================================
   FIREBASE AUTH
   ========================================================= */

let auth = null;


/* =========================================================
   INITIALIZE AUTH
   ========================================================= */

function initializeAuthSystem() {

    if (
        typeof firebase === "undefined"
    ) {

        console.error(
            "Firebase SDK is not loaded."
        );

        return false;

    }


    if (!firebase.auth) {

        console.error(
            "Firebase Authentication is not available."
        );

        return false;

    }


    auth =
        firebase.auth();


    return true;

}


/* =========================================================
   DOM READY
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        if (
            !initializeAuthSystem()
        ) {
            return;
        }


        initializeLoginForm();

        initializePasswordToggle();

        initializeLogoutButtons();

        protectDashboard();

        restoreUserDetails();

    }
);


/* =========================================================
   LOGIN FORM
   ========================================================= */

function initializeLoginForm() {

    const loginForm =
        document.getElementById(
            "loginForm"
        );


    if (!loginForm) {
        return;
    }


    loginForm.addEventListener(
        "submit",
        handleLogin
    );

}


/* =========================================================
   LOGIN
   ========================================================= */

async function handleLogin(event) {

    event.preventDefault();


    const emailInput =
        document.getElementById(
            "email"
        );


    const passwordInput =
        document.getElementById(
            "password"
        );


    if (
        !emailInput ||
        !passwordInput
    ) {

        showAuthMessage(
            "Login fields not found.",
            "error"
        );

        return;

    }


    const email =
        emailInput.value
            .trim();


    const password =
        passwordInput.value;


    /* ---------- Validation ---------- */

    if (!email) {

        showAuthMessage(
            "Please enter your email.",
            "error"
        );

        emailInput.focus();

        return;

    }


    if (!isValidEmail(email)) {

        showAuthMessage(
            "Please enter a valid email address.",
            "error"
        );

        emailInput.focus();

        return;

    }


    if (!password) {

        showAuthMessage(
            "Please enter your password.",
            "error"
        );

        passwordInput.focus();

        return;

    }


    try {

        setLoginLoading(true);


        const userCredential =
            await auth.signInWithEmailAndPassword(
                email,
                password
            );


        const user =
            userCredential.user;


        /* ---------- Save user details ---------- */

        localStorage.setItem(
            "achievox_user",
            JSON.stringify({

                uid:
                    user.uid,

                email:
                    user.email,

                displayName:
                    user.displayName ||
                    "Administrator"

            })
        );


        sessionStorage.setItem(
            "achievox_logged_in",
            "true"
        );


        showAuthMessage(
            "Login successful! Redirecting...",
            "success"
        );


        setTimeout(
            () => {

                window.location.href =
                    "dashboard.html";

            },
            700
        );


    } catch (error) {

        console.error(
            "Firebase login error:",
            error
        );


        handleAuthError(
            error
        );


    } finally {

        setLoginLoading(false);

    }

}


/* =========================================================
   PASSWORD TOGGLE
   ========================================================= */

function initializePasswordToggle() {

    const toggleButtons =
        document.querySelectorAll(
            "#togglePassword, .toggle-password"
        );


    toggleButtons.forEach(
        button => {

            button.addEventListener(
                "click",
                () => {

                    const passwordInput =
                        document.getElementById(
                            "password"
                        );


                    if (!passwordInput) {
                        return;
                    }


                    if (
                        passwordInput.type ===
                        "password"
                    ) {

                        passwordInput.type =
                            "text";


                        button.textContent =
                            "🙈";

                    } else {

                        passwordInput.type =
                            "password";


                        button.textContent =
                            "👁️";

                    }

                }
            );

        }
    );

}


/* =========================================================
   LOGOUT BUTTONS
   ========================================================= */

function initializeLogoutButtons() {

    const logoutButtons =
        document.querySelectorAll(
            "#logoutBtn, .logout-btn"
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


/* =========================================================
   LOGOUT
   ========================================================= */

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

        if (auth) {

            await auth.signOut();

        }


        localStorage.removeItem(
            "achievox_user"
        );


        sessionStorage.removeItem(
            "achievox_logged_in"
        );


        window.location.href =
            "login.html";


    } catch (error) {

        console.error(
            "Logout error:",
            error
        );


        showAuthMessage(
            "Logout failed. Please try again.",
            "error"
        );

    }

}


/* =========================================================
   PROTECT DASHBOARD
   ========================================================= */

function protectDashboard() {

    if (!auth) {
        return;
    }


    const currentPage =
        window.location.pathname
            .split("/")
            .pop()
            .toLowerCase();


    const publicPages = [

        "",

        "index.html",

        "login.html"

    ];


    if (
        publicPages.includes(
            currentPage
        )
    ) {

        return;

    }


    auth.onAuthStateChanged(
        user => {

            if (!user) {

                localStorage.removeItem(
                    "achievox_user"
                );

                sessionStorage.removeItem(
                    "achievox_logged_in"
                );


                window.location.href =
                    "login.html";

            }

        }
    );

}


/* =========================================================
   RESTORE USER DETAILS
   ========================================================= */

function restoreUserDetails() {

    const savedUser =
        localStorage.getItem(
            "achievox_user"
        );


    if (!savedUser) {
        return;
    }


    try {

        const user =
            JSON.parse(
                savedUser
            );


        const nameElements =
            document.querySelectorAll(
                "#userName, .user-name"
            );


        const emailElements =
            document.querySelectorAll(
                "#userEmail, .user-email"
            );


        nameElements.forEach(
            element => {

                element.textContent =
                    user.displayName ||
                    "Administrator";

            }
        );


        emailElements.forEach(
            element => {

                element.textContent =
                    user.email ||
                    "";

            }
        );


    } catch (error) {

        console.error(
            "Unable to restore user details:",
            error
        );

    }

}


/* =========================================================
   CHECK LOGIN STATUS
   ========================================================= */

function isUserLoggedIn() {

    if (!auth) {
        return false;
    }


    return !!auth.currentUser;

}


/* =========================================================
   GET CURRENT USER
   ========================================================= */

function getCurrentUser() {

    if (!auth) {
        return null;
    }


    return auth.currentUser;

}


/* =========================================================
   EMAIL VALIDATION
   ========================================================= */

function isValidEmail(email) {

    const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


    return emailPattern.test(
        email
    );

}


/* =========================================================
   LOGIN BUTTON LOADING
   ========================================================= */

function setLoginLoading(
    loading
) {

    const loginButton =
        document.getElementById(
            "loginBtn"
        );


    if (!loginButton) {
        return;
    }


    if (loading) {

        loginButton.disabled =
            true;


        loginButton.innerHTML = `
            <span class="login-spinner"></span>
            Signing In...
        `;

    } else {

        loginButton.disabled =
            false;


        loginButton.innerHTML =
            "Sign In";

    }

}


/* =========================================================
   AUTH ERROR HANDLER
   ========================================================= */

function handleAuthError(error) {

    let message =
        "Unable to login. Please try again.";


    switch (
        error.code
    ) {

        case
            "auth/invalid-email":

            message =
                "Invalid email address.";

            break;


        case
            "auth/user-disabled":

            message =
                "This account has been disabled.";

            break;


        case
            "auth/user-not-found":

            message =
                "No account found with this email.";

            break;


        case
            "auth/wrong-password":

            message =
                "Incorrect password.";

            break;


        case
            "auth/invalid-credential":

            message =
                "Incorrect email or password.";

            break;


        case
            "auth/too-many-requests":

            message =
                "Too many failed attempts. Please try again later.";

            break;


        case
            "auth/network-request-failed":

            message =
                "Network error. Please check your internet connection.";

            break;


        default:

            console.error(
                "Unknown Firebase Auth error:",
                error
            );

            break;

    }


    showAuthMessage(
        message,
        "error"
    );

}


/* =========================================================
   AUTH MESSAGE
   ========================================================= */

function showAuthMessage(
    message,
    type = "error"
) {

    let messageBox =
        document.getElementById(
            "authMessage"
        );


    if (!messageBox) {

        messageBox =
            document.createElement(
                "div"
            );

        messageBox.id =
            "authMessage";

        messageBox.className =
            "auth-message";


        const loginForm =
            document.getElementById(
                "loginForm"
            );


        if (loginForm) {

            loginForm.prepend(
                messageBox
            );

        } else {

            document.body.prepend(
                messageBox
            );

        }

    }


    messageBox.textContent =
        message;


    messageBox.className =
        `auth-message ${type} show`;


    clearTimeout(
        messageBox.hideTimer
    );


    messageBox.hideTimer =
        setTimeout(
            () => {

                messageBox.classList.remove(
                    "show"
                );

            },
            4000
        );

}


/* =========================================================
   AUTH STATE LISTENER
   ========================================================= */

function watchAuthState(
    callback
) {

    if (!auth) {
        return;
    }


    auth.onAuthStateChanged(
        user => {

            if (
                typeof callback ===
                "function"
            ) {

                callback(
                    user
                );

            }

        }
    );

}


/* =========================================================
   FORGOT PASSWORD
   ========================================================= */

async function resetPassword() {

    const emailInput =
        document.getElementById(
            "email"
        );


    if (!emailInput) {
        return;
    }


    const email =
        emailInput.value
            .trim();


    if (!email) {

        showAuthMessage(
            "Enter your email first.",
            "error"
        );

        emailInput.focus();

        return;

    }


    if (!isValidEmail(email)) {

        showAuthMessage(
            "Enter a valid email address.",
            "error"
        );

        return;

    }


    try {

        await auth.sendPasswordResetEmail(
            email
        );


        showAuthMessage(
            "Password reset email sent successfully.",
            "success"
        );


    } catch (error) {

        console.error(
            "Password reset error:",
            error
        );


        handleAuthError(
            error
        );

    }

}


/* =========================================================
   ENTER KEY LOGIN
   ========================================================= */

document.addEventListener(
    "keydown",
    event => {

        if (
            event.key ===
            "Enter"
        ) {

            const activeElement =
                document.activeElement;


            if (
                activeElement &&
                (
                    activeElement.id ===
                        "email" ||
                    activeElement.id ===
                        "password"
                )
            ) {

                const form =
                    document.getElementById(
                        "loginForm"
                    );


                if (form) {

                    form.requestSubmit();

                }

            }

        }

    }
);


/* =========================================================
   GLOBAL FUNCTIONS
   ========================================================= */

window.handleLogin =
    handleLogin;

window.handleLogout =
    handleLogout;

window.resetPassword =
    resetPassword;

window.isUserLoggedIn =
    isUserLoggedIn;

window.getCurrentUser =
    getCurrentUser;

window.watchAuthState =
    watchAuthState;

window.showAuthMessage =
    showAuthMessage;