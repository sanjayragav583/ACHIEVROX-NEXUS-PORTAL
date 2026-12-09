/* =========================================================
   ACHIEVOX NEXUS
   Achievement Intelligence Command Center
   FIREBASE.JS
   Firebase Configuration & Initialization
   ========================================================= */


/* =========================================================
   FIREBASE CONFIGURATION
   ========================================================= */

const firebaseConfig = {

    apiKey:
        "AIzaSyCNY0_OnTCF5K4COOsGe66vvFHveKTwrv0",

    authDomain:
        "achievox-nexus-1.firebaseapp.com",

    projectId:
        "achievox-nexus-1",

    storageBucket:
        "achievox-nexus-1.firebasestorage.app",

    messagingSenderId:
        "253101473073",

    appId:
        "1:253101473073:web:92fb63da48baf2c20c0410"

};


/* =========================================================
   INITIALIZE FIREBASE
   ========================================================= */

let firebaseApp = null;

let firebaseAuth = null;

let firebaseDB = null;

let firebaseStorage = null;


const firebaseConfigured =
    Object.values(firebaseConfig).every(
        value =>
            typeof value === "string" &&
            value.trim() !== "" &&
            !value.includes("YOUR_")
    );

if (typeof firebase === "undefined") {

    console.error(
        "Firebase SDK is not loaded."
    );

} else if (!firebaseConfigured) {

    console.warn(
        "Firebase is not configured. Add your project credentials to js/firebase.js to enable live dashboard data."
    );

} else {

    try {

        /* Prevent duplicate initialization */

        if (!firebase.apps.length) {

            firebaseApp =
                firebase.initializeApp(
                    firebaseConfig
                );

        } else {

            firebaseApp =
                firebase.app();

        }

        firebaseAuth =
            typeof firebase.auth === "function"
                ? firebase.auth()
                : null;

        firebaseDB =
            typeof firebase.firestore === "function"
                ? firebase.firestore()
                : null;

        firebaseStorage =
            typeof firebase.storage === "function"
                ? firebase.storage()
                : null;

        if (!firebaseAuth) {
            console.error("Firebase Authentication SDK is unavailable.");
        }

        if (!firebaseDB) {
            console.error("Firebase Firestore SDK is unavailable.");
        }

        if (!firebaseStorage) {
            console.error("Firebase Storage SDK is unavailable.");
        }

        console.log(
            "ACHIEVOX NEXUS Firebase initialized successfully."
        );

    } catch (error) {

        console.error(
            "Firebase initialization failed:",
            error
        );

    }

}


/* =========================================================
   FIREBASE STATUS
   ========================================================= */

function isFirebaseReady() {

    return (
        firebaseApp !== null &&
        firebaseAuth !== null &&
        firebaseDB !== null &&
        firebaseStorage !== null
    );

}

function isFirebaseAuthReady() {

    return (
        firebaseApp !== null &&
        firebaseAuth !== null
    );

}


/* =========================================================
   GET FIREBASE APP
   ========================================================= */

function getFirebaseApp() {

    return firebaseApp;

}


/* =========================================================
   GET AUTH
   ========================================================= */

function getFirebaseAuth() {

    return firebaseAuth;

}


/* =========================================================
   GET FIRESTORE
   ========================================================= */

function getFirebaseDB() {

    return firebaseDB;

}


/* =========================================================
   GET STORAGE
   ========================================================= */

function getFirebaseStorage() {

    return firebaseStorage;

}


/* =========================================================
   AUTH STATE
   ========================================================= */

function getFirebaseUser() {

    if (!firebaseAuth) {

        return null;

    }


    return firebaseAuth.currentUser;

}


/* =========================================================
   FIRESTORE COLLECTION HELPERS
   ========================================================= */

function getAchievementsCollection() {

    if (!firebaseDB) {

        console.error(
            "Firestore is not initialized."
        );

        return null;

    }


    return firebaseDB.collection(
        "achievements"
    );

}


function getStudentsCollection() {

    if (!firebaseDB) {

        return null;

    }


    return firebaseDB.collection(
        "students"
    );

}


function getUsersCollection() {

    if (!firebaseDB) {

        return null;

    }


    return firebaseDB.collection(
        "users"
    );

}


/* =========================================================
   STORAGE HELPERS
   ========================================================= */

function getCertificateStorageRef(
    fileName
) {

    if (!firebaseStorage) {

        console.error(
            "Firebase Storage is not initialized."
        );

        return null;

    }


    return firebaseStorage
        .ref()
        .child(
            `certificates/${fileName}`
        );

}


/* =========================================================
   UPLOAD CERTIFICATE
   ========================================================= */

async function uploadCertificate(
    file,
    rollNo
) {

    if (!file) {

        throw new Error(
            "No certificate file selected."
        );

    }


    if (!firebaseStorage) {

        throw new Error(
            "Firebase Storage is not initialized."
        );

    }


    const safeRollNo =
        rollNo ||
        "unknown";


    const fileName =
        `${Date.now()}_${file.name}`;


    const storageRef =
        firebaseStorage
            .ref()
            .child(
                `certificates/${safeRollNo}/${fileName}`
            );


    await storageRef.put(
        file
    );


    const downloadURL =
        await storageRef.getDownloadURL();


    return {

        url:
            downloadURL,

        fileName:
            file.name,

        path:
            storageRef.fullPath

    };

}


/* =========================================================
   DELETE STORAGE FILE
   ========================================================= */

async function deleteStorageFile(
    fileURL
) {

    if (
        !fileURL ||
        !firebaseStorage
    ) {

        return;

    }


    try {

        const fileRef =
            firebaseStorage
                .refFromURL(
                    fileURL
                );


        await fileRef.delete();


    } catch (error) {

        console.warn(
            "Storage file could not be deleted:",
            error
        );

    }

}


/* =========================================================
   FIREBASE AUTH STATE LISTENER
   ========================================================= */

function onFirebaseAuthStateChanged(
    callback
) {

    if (!firebaseAuth) {

        return null;

    }


    return firebaseAuth.onAuthStateChanged(
        callback
    );

}


/* =========================================================
   GLOBAL EXPORTS
   ========================================================= */

window.firebaseApp =
    firebaseApp;

window.firebaseAuth =
    firebaseAuth;

window.firebaseDB =
    firebaseDB;

window.firebaseStorage =
    firebaseStorage;


window.isFirebaseReady =
    isFirebaseReady;

window.getFirebaseApp =
    getFirebaseApp;

window.getFirebaseAuth =
    getFirebaseAuth;

window.getFirebaseDB =
    getFirebaseDB;

window.getFirebaseStorage =
    getFirebaseStorage;

window.getFirebaseUser =
    getFirebaseUser;

window.getAchievementsCollection =
    getAchievementsCollection;

window.getStudentsCollection =
    getStudentsCollection;

window.getUsersCollection =
    getUsersCollection;

window.getCertificateStorageRef =
    getCertificateStorageRef;

window.uploadCertificate =
    uploadCertificate;

window.deleteStorageFile =
    deleteStorageFile;

window.onFirebaseAuthStateChanged =
    onFirebaseAuthStateChanged;