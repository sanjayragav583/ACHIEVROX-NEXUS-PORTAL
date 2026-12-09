/* =========================================================
   ACHIEVOX NEXUS
   Achievement Management JavaScript
   Firebase Firestore + Storage
   ========================================================= */

/* ---------- Firebase References ---------- */

const db = firebase.firestore();
const storage = firebase.storage();

const achievementCollection = db.collection("achievements");


/* ---------- DOM Elements ---------- */

const achievementForm =
    document.getElementById("achievementForm");

const achievementTableBody =
    document.getElementById("achievementTableBody");

const searchInput =
    document.getElementById("achievementSearch");

const certificateInput =
    document.getElementById("certificateFile");

const certificatePreview =
    document.getElementById("certificatePreview");

const submitBtn =
    document.getElementById("achievementSubmitBtn");

const cancelBtn =
    document.getElementById("cancelEditBtn");


/* ---------- State ---------- */

let achievements = [];
let editingAchievementId = null;


/* =========================================================
   LOAD ACHIEVEMENTS
   ========================================================= */

async function loadAchievements() {

    try {

        achievementTableBody.innerHTML = `
            <tr>
                <td colspan="10" class="loading-row">
                    Loading achievements...
                </td>
            </tr>
        `;

        const snapshot = await achievementCollection
            .orderBy("createdAt", "desc")
            .get();

        achievements = [];

        snapshot.forEach(doc => {

            achievements.push({
                id: doc.id,
                ...doc.data()
            });

        });

        displayAchievements(achievements);

        updateAchievementCount();

    } catch (error) {

        console.error("Error loading achievements:", error);

        achievementTableBody.innerHTML = `
            <tr>
                <td colspan="10" class="empty-row">
                    Unable to load achievements.
                </td>
            </tr>
        `;

    }

}


/* =========================================================
   DISPLAY ACHIEVEMENTS
   ========================================================= */

function displayAchievements(data) {

    if (!achievementTableBody) return;

    if (data.length === 0) {

        achievementTableBody.innerHTML = `
            <tr>
                <td colspan="10" class="empty-row">
                    No achievements found.
                </td>
            </tr>
        `;

        return;
    }


    achievementTableBody.innerHTML = "";


    data.forEach((achievement, index) => {

        const row = document.createElement("tr");

        const certificateButton =
            achievement.certificateURL
                ? `
                    <button
                        class="certificate-btn"
                        onclick="viewCertificate('${achievement.certificateURL}')">
                        View
                    </button>
                  `
                : `<span class="no-certificate">No File</span>`;


        row.innerHTML = `

            <td>${index + 1}</td>

            <td>
                <strong>
                    ${escapeHTML(achievement.studentName || "-")}
                </strong>
            </td>

            <td>
                ${escapeHTML(achievement.rollNo || "-")}
            </td>

            <td>
                ${escapeHTML(achievement.department || "-")}
            </td>

            <td>
                ${escapeHTML(achievement.achievementTitle || "-")}
            </td>

            <td>
                <span class="achievement-category">
                    ${escapeHTML(achievement.category || "-")}
                </span>
            </td>

            <td>
                ${escapeHTML(achievement.level || "-")}
            </td>

            <td>
                ${escapeHTML(achievement.position || "-")}
            </td>

            <td>
                ${certificateButton}
            </td>

            <td>

                <div class="action-buttons">

                    <button
                        class="edit-btn"
                        onclick="editAchievement('${achievement.id}')"
                        title="Edit">
                        ✏️
                    </button>

                    <button
                        class="delete-btn"
                        onclick="deleteAchievement('${achievement.id}')"
                        title="Delete">
                        🗑️
                    </button>

                </div>

            </td>

        `;

        achievementTableBody.appendChild(row);

    });

}


/* =========================================================
   ADD ACHIEVEMENT
   ========================================================= */

async function addAchievement(event) {

    if (event) {
        event.preventDefault();
    }

    if (!achievementForm) return;


    const studentName =
        getValue("studentName");

    const rollNo =
        getValue("rollNo");

    const department =
        getValue("department");

    const achievementTitle =
        getValue("achievementTitle");

    const category =
        getValue("category");

    const level =
        getValue("level");

    const position =
        getValue("position");

    const eventName =
        getValue("eventName");

    const achievementDate =
        getValue("achievementDate");


    /* ---------- Validation ---------- */

    if (
        !studentName ||
        !rollNo ||
        !achievementTitle ||
        !category
    ) {

        showMessage(
            "Please fill all required fields.",
            "error"
        );

        return;
    }


    try {

        setButtonLoading(true);


        let certificateURL = "";
        let certificateName = "";


        /* ---------- Certificate Upload ---------- */

        if (
            certificateInput &&
            certificateInput.files &&
            certificateInput.files.length > 0
        ) {

            const file =
                certificateInput.files[0];


            if (file.size > 10 * 1024 * 1024) {

                showMessage(
                    "Certificate file must be below 10 MB.",
                    "error"
                );

                setButtonLoading(false);

                return;
            }


            const allowedTypes = [
                "application/pdf",
                "image/jpeg",
                "image/png",
                "image/jpg"
            ];


            if (!allowedTypes.includes(file.type)) {

                showMessage(
                    "Only PDF, JPG and PNG files are allowed.",
                    "error"
                );

                setButtonLoading(false);

                return;
            }


            const fileName =
                `${Date.now()}_${file.name}`;

            const storageRef =
                storage
                    .ref()
                    .child(
                        `certificates/${rollNo}/${fileName}`
                    );


            await storageRef.put(file);

            certificateURL =
                await storageRef.getDownloadURL();

            certificateName =
                file.name;

        }


        /* ---------- Firestore Data ---------- */

        const achievementData = {

            studentName: studentName,

            rollNo: rollNo,

            department: department,

            achievementTitle: achievementTitle,

            category: category,

            level: level,

            position: position,

            eventName: eventName,

            achievementDate: achievementDate,

            certificateURL: certificateURL,

            certificateName: certificateName,

            createdAt:
                firebase.firestore.FieldValue.serverTimestamp(),

            updatedAt:
                firebase.firestore.FieldValue.serverTimestamp()

        };


        /* ---------- Save ---------- */

        await achievementCollection.add(
            achievementData
        );


        showMessage(
            "Achievement added successfully! 🎉",
            "success"
        );


        achievementForm.reset();

        clearCertificatePreview();

        await loadAchievements();


    } catch (error) {

        console.error(
            "Error adding achievement:",
            error
        );

        showMessage(
            "Failed to add achievement.",
            "error"
        );

    } finally {

        setButtonLoading(false);

    }

}


/* =========================================================
   EDIT ACHIEVEMENT
   ========================================================= */

function editAchievement(id) {

    const achievement =
        achievements.find(item => item.id === id);


    if (!achievement) {

        showMessage(
            "Achievement not found.",
            "error"
        );

        return;
    }


    editingAchievementId = id;


    setValue(
        "studentName",
        achievement.studentName
    );

    setValue(
        "rollNo",
        achievement.rollNo
    );

    setValue(
        "department",
        achievement.department
    );

    setValue(
        "achievementTitle",
        achievement.achievementTitle
    );

    setValue(
        "category",
        achievement.category
    );

    setValue(
        "level",
        achievement.level
    );

    setValue(
        "position",
        achievement.position
    );

    setValue(
        "eventName",
        achievement.eventName
    );

    setValue(
        "achievementDate",
        achievement.achievementDate
    );


    if (submitBtn) {

        submitBtn.innerHTML =
            "Update Achievement";

    }


    if (cancelBtn) {

        cancelBtn.style.display =
            "inline-flex";

    }


    if (achievement.certificateURL) {

        if (certificatePreview) {

            certificatePreview.innerHTML = `

                <div class="existing-certificate">

                    <span>
                        📄 ${escapeHTML(
                            achievement.certificateName ||
                            "Existing Certificate"
                        )}
                    </span>

                    <a
                        href="${achievement.certificateURL}"
                        target="_blank">
                        View
                    </a>

                </div>

            `;

        }

    }


    achievementForm.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


/* =========================================================
   UPDATE ACHIEVEMENT
   ========================================================= */

async function updateAchievement(event) {

    if (event) {
        event.preventDefault();
    }


    if (!editingAchievementId) {

        addAchievement(event);

        return;
    }


    try {

        setButtonLoading(true);


        const existing =
            achievements.find(
                item =>
                    item.id === editingAchievementId
            );


        if (!existing) {

            throw new Error(
                "Achievement not found."
            );

        }


        const updatedData = {

            studentName:
                getValue("studentName"),

            rollNo:
                getValue("rollNo"),

            department:
                getValue("department"),

            achievementTitle:
                getValue("achievementTitle"),

            category:
                getValue("category"),

            level:
                getValue("level"),

            position:
                getValue("position"),

            eventName:
                getValue("eventName"),

            achievementDate:
                getValue("achievementDate"),

            updatedAt:
                firebase.firestore.FieldValue.serverTimestamp()

        };


        /* ---------- New Certificate ---------- */

        if (
            certificateInput &&
            certificateInput.files &&
            certificateInput.files.length > 0
        ) {

            const file =
                certificateInput.files[0];


            if (file.size > 10 * 1024 * 1024) {

                showMessage(
                    "Certificate must be below 10 MB.",
                    "error"
                );

                return;
            }


            const fileName =
                `${Date.now()}_${file.name}`;


            const storageRef =
                storage
                    .ref()
                    .child(
                        `certificates/${updatedData.rollNo}/${fileName}`
                    );


            await storageRef.put(file);


            updatedData.certificateURL =
                await storageRef.getDownloadURL();


            updatedData.certificateName =
                file.name;

        }


        await achievementCollection
            .doc(editingAchievementId)
            .update(updatedData);


        showMessage(
            "Achievement updated successfully! ✅",
            "success"
        );


        resetAchievementForm();

        await loadAchievements();


    } catch (error) {

        console.error(
            "Error updating achievement:",
            error
        );

        showMessage(
            "Failed to update achievement.",
            "error"
        );

    } finally {

        setButtonLoading(false);

    }

}


/* =========================================================
   DELETE ACHIEVEMENT
   ========================================================= */

async function deleteAchievement(id) {

    const achievement =
        achievements.find(
            item => item.id === id
        );


    if (!achievement) return;


    const confirmed =
        confirm(
            `Delete achievement of ${achievement.studentName}?`
        );


    if (!confirmed) return;


    try {

        await achievementCollection
            .doc(id)
            .delete();


        showMessage(
            "Achievement deleted successfully.",
            "success"
        );


        await loadAchievements();


    } catch (error) {

        console.error(
            "Error deleting achievement:",
            error
        );


        showMessage(
            "Failed to delete achievement.",
            "error"
        );

    }

}


/* =========================================================
   SEARCH
   ========================================================= */

function searchAchievements() {

    if (!searchInput) return;


    const searchTerm =
        searchInput.value
            .toLowerCase()
            .trim();


    if (!searchTerm) {

        displayAchievements(
            achievements
        );

        return;

    }


    const filtered =
        achievements.filter(
            achievement => {

                const searchableText = `

                    ${achievement.studentName || ""}

                    ${achievement.rollNo || ""}

                    ${achievement.department || ""}

                    ${achievement.achievementTitle || ""}

                    ${achievement.category || ""}

                    ${achievement.level || ""}

                    ${achievement.position || ""}

                    ${achievement.eventName || ""}

                `.toLowerCase();


                return searchableText
                    .includes(searchTerm);

            }
        );


    displayAchievements(filtered);

}


/* =========================================================
   CERTIFICATE PREVIEW
   ========================================================= */

function previewCertificate() {

    if (!certificateInput ||
        !certificatePreview) {

        return;
    }


    const file =
        certificateInput.files[0];


    if (!file) {

        clearCertificatePreview();

        return;

    }


    const fileURL =
        URL.createObjectURL(file);


    if (file.type === "application/pdf") {

        certificatePreview.innerHTML = `

            <div class="certificate-preview-box">

                <iframe
                    src="${fileURL}"
                    title="Certificate Preview">
                </iframe>

            </div>

        `;

    } else {

        certificatePreview.innerHTML = `

            <div class="certificate-preview-box">

                <img
                    src="${fileURL}"
                    alt="Certificate Preview">

            </div>

        `;

    }

}


/* =========================================================
   VIEW CERTIFICATE
   ========================================================= */

function viewCertificate(url) {

    if (!url) {

        showMessage(
            "Certificate is not available.",
            "error"
        );

        return;
    }


    window.open(
        url,
        "_blank"
    );

}


/* =========================================================
   RESET FORM
   ========================================================= */

function resetAchievementForm() {

    if (achievementForm) {

        achievementForm.reset();

    }


    editingAchievementId = null;


    if (submitBtn) {

        submitBtn.innerHTML =
            "Add Achievement";

    }


    if (cancelBtn) {

        cancelBtn.style.display =
            "none";

    }


    clearCertificatePreview();

}


/* =========================================================
   CLEAR CERTIFICATE PREVIEW
   ========================================================= */

function clearCertificatePreview() {

    if (certificatePreview) {

        certificatePreview.innerHTML = "";

    }

}


/* =========================================================
   UPDATE DASHBOARD COUNT
   ========================================================= */

function updateAchievementCount() {

    const countElements = [

        document.getElementById(
            "achievementCount"
        ),

        document.getElementById(
            "totalAchievements"
        ),

        document.getElementById(
            "dashboardAchievementCount"
        )

    ];


    countElements.forEach(element => {

        if (element) {

            element.textContent =
                achievements.length;

        }

    });

}


/* =========================================================
   FORM BUTTON LOADING
   ========================================================= */

function setButtonLoading(isLoading) {

    if (!submitBtn) return;


    if (isLoading) {

        submitBtn.disabled = true;

        submitBtn.innerHTML =
            "Saving...";

    } else {

        submitBtn.disabled = false;


        submitBtn.innerHTML =
            editingAchievementId
                ? "Update Achievement"
                : "Add Achievement";

    }

}


/* =========================================================
   HELPER FUNCTIONS
   ========================================================= */

function getValue(id) {

    const element =
        document.getElementById(id);


    if (!element) return "";


    return element.value.trim();

}


function setValue(id, value) {

    const element =
        document.getElementById(id);


    if (element) {

        element.value =
            value || "";

    }

}


function escapeHTML(value) {

    if (value === null ||
        value === undefined) {

        return "";

    }


    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


/* =========================================================
   MESSAGE SYSTEM
   ========================================================= */

function showMessage(message, type = "success") {

    let messageBox =
        document.getElementById(
            "achievementMessage"
        );


    if (!messageBox) {

        messageBox =
            document.createElement("div");

        messageBox.id =
            "achievementMessage";

        messageBox.className =
            "achievement-message";


        document.body.appendChild(
            messageBox
        );

    }


    messageBox.textContent =
        message;


    messageBox.className =
        `achievement-message ${type}`;


    messageBox.classList.add(
        "show"
    );


    setTimeout(() => {

        messageBox.classList.remove(
            "show"
        );

    }, 3000);

}


/* =========================================================
   EVENT LISTENERS
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        /* Load data */

        loadAchievements();


        /* Search */

        if (searchInput) {

            searchInput.addEventListener(
                "input",
                searchAchievements
            );

        }


        /* Certificate preview */

        if (certificateInput) {

            certificateInput.addEventListener(
                "change",
                previewCertificate
            );

        }


        /* Form */

        if (achievementForm) {

            achievementForm.addEventListener(
                "submit",
                event => {

                    if (
                        editingAchievementId
                    ) {

                        updateAchievement(
                            event
                        );

                    } else {

                        addAchievement(
                            event
                        );

                    }

                }
            );

        }


        /* Cancel edit */

        if (cancelBtn) {

            cancelBtn.addEventListener(
                "click",
                resetAchievementForm
            );

        }

    }
);


/* =========================================================
   GLOBAL FUNCTIONS
   ========================================================= */

window.loadAchievements =
    loadAchievements;

window.addAchievement =
    addAchievement;

window.editAchievement =
    editAchievement;

window.updateAchievement =
    updateAchievement;

window.deleteAchievement =
    deleteAchievement;

window.searchAchievements =
    searchAchievements;

window.viewCertificate =
    viewCertificate;

window.resetAchievementForm =
    resetAchievementForm;

window.previewCertificate =
    previewCertificate;