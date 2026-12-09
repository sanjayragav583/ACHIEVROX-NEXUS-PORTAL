const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");

function showLoginMessage(text, type) {
  loginMessage.textContent = text;
  loginMessage.className = `message ${type}`;
}

function describeLoginError(error) {
  const messages = {
    "auth/invalid-email": "Enter a valid email address.",
    "auth/user-disabled": "This account has been disabled. Contact your administrator.",
    "auth/user-not-found": "No account was found for this email. Register first.",
    "auth/wrong-password": "The email or password is incorrect.",
    "auth/invalid-credential": "The email or password is incorrect.",
    "auth/too-many-requests": "Too many attempts. Wait a moment and try again.",
    "auth/network-request-failed": "Could not reach Firebase. Check your internet connection."
  };

  return messages[error.code] || "Sign-in failed. Check your Firebase Authentication setup and try again.";
}

if (loginForm && loginMessage && loginButton) {
  if (new URLSearchParams(window.location.search).get("registered") === "1") {
    showLoginMessage("Registration complete. Sign in with your new account.", "success");
  }

  loginForm.addEventListener("submit", async event => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
      showLoginMessage("Enter your email and password.", "error");
      return;
    }

    if (
      typeof firebase === "undefined" ||
      !firebase.auth ||
      typeof isFirebaseAuthReady !== "function" ||
      !isFirebaseAuthReady()
    ) {
      showLoginMessage("Sign-in is unavailable because Firebase is not configured.", "error");
      return;
    }

    loginButton.disabled = true;
    loginButton.textContent = "Signing in…";
    loginMessage.className = "message";

    try {
      const credential = await firebase.auth().signInWithEmailAndPassword(email, password);
      const user = credential.user;

      localStorage.setItem("achievox_user", JSON.stringify({
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || "Student"
      }));
      sessionStorage.setItem("achievox_logged_in", "true");
      sessionStorage.setItem("achievoxDemoRole", "student");
      sessionStorage.setItem("achievoxDemoEmail", user.email || email);
      localStorage.removeItem("achievox_display_name");

      window.location.href = "dashboard.html";
    } catch (error) {
      console.error("Firebase sign-in failed:", error);
      showLoginMessage(describeLoginError(error), "error");
    } finally {
      loginButton.disabled = false;
      loginButton.textContent = "Sign In →";
    }
  });
}
