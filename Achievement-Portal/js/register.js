const registrationForm = document.getElementById("registrationForm");
const registrationMessage = document.getElementById("registrationMessage");
const registrationButton = document.getElementById("registrationButton");

function showRegistrationMessage(text, type) {
  registrationMessage.textContent = text;
  registrationMessage.className = `message ${type}`;
}

function describeRegistrationError(error) {
  const messages = {
    "auth/email-already-in-use": "An account already exists for this email. Sign in instead.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/weak-password": "Choose a stronger password with at least 8 characters.",
    "auth/operation-not-allowed": "Email and password registration is disabled in Firebase Authentication.",
    "auth/admin-restricted-operation": "Firebase is blocking public registration. Enable Email/Password registration in Firebase Console → Authentication → Sign-in method.",
    "auth/unauthorized-domain": "This website address is not authorized for Firebase sign-in. Open the hosted HTTPS site or localhost, then add its domain in Firebase Console → Authentication → Settings → Authorized domains.",
    "auth/api-key-not-valid": "Firebase rejected the web API key. Check the key in js/firebase.js and its API restrictions in Google Cloud Console.",
    "auth/invalid-api-key": "Firebase rejected the web API key. Check the key in js/firebase.js and its API restrictions in Google Cloud Console.",
    "auth/network-request-failed": "Could not reach Firebase. Check your internet connection and try again."
  };

  const detail = error.code ? ` (Firebase: ${error.code})` : "";
  return `${messages[error.code] || "Registration failed. Check Firebase Authentication settings and try again."}${detail}`;
}

if (registrationForm && registrationMessage && registrationButton) {
  registrationForm.addEventListener("submit", async event => {
    event.preventDefault();

    const formData = new FormData(registrationForm);
    const displayName = String(formData.get("displayName") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");
    const confirmPassword = String(formData.get("confirmPassword") || "");

    if (password !== confirmPassword) {
      showRegistrationMessage("The passwords do not match.", "error");
      registrationForm.elements.confirmPassword.focus();
      return;
    }

    if (
      typeof firebase === "undefined" ||
      !firebase.auth ||
      typeof isFirebaseAuthReady !== "function" ||
      !isFirebaseAuthReady()
    ) {
      showRegistrationMessage("Registration is unavailable because Firebase is not configured.", "error");
      return;
    }

    registrationButton.disabled = true;
    registrationButton.textContent = "Creating account…";
    registrationMessage.className = "message";

    let credential;
    try {
      credential = await firebase.auth().createUserWithEmailAndPassword(email, password);
    } catch (error) {
      console.error("Firebase registration failed:", error);
      showRegistrationMessage(describeRegistrationError(error), "error");
      registrationButton.disabled = false;
      registrationButton.textContent = "Register →";
      return;
    }

    let profileWarning = "";
    try {
      await credential.user.updateProfile({ displayName });
    } catch (error) {
      console.error("Account created, but the display name could not be saved:", error);
      profileWarning = " Your account was created, but its display name could not be saved.";
    }

    try {
      await firebase.auth().signOut();
    } catch (error) {
      console.error("Account created, but Firebase could not sign out automatically:", error);
      profileWarning += " You may already be signed in.";
    }

    registrationForm.reset();
    showRegistrationMessage(
      `Account created.${profileWarning} Taking you to sign in…`,
      profileWarning ? "error" : "success"
    );
    window.setTimeout(() => {
      window.location.replace("login.html?registered=1");
    }, 1000);
  });
}
