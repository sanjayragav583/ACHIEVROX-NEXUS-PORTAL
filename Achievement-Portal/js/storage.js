/* =========================================================
   ACHIEVOX NEXUS
   Achievement Intelligence Command Center
   STORAGE.JS
   Firebase Storage Controller
   ========================================================= */


/* =========================================================
   CONFIGURATION
   ========================================================= */

const STORAGE_CONFIG = {

    maxFileSize:
        10 * 1024 * 1024, // 10 MB

    allowedTypes: [

        "application/pdf",

        "image/jpeg",

        "image/png",

        "image/webp"

    ],

    allowedExtensions: [

        ".pdf",

        ".jpg",

        ".jpeg",

        ".png",

        ".webp"

    ]

};


/* =========================================================
   GLOBAL STATE
   ========================================================= */

let selectedCertificateFile =
    null;

let currentCertificateURL =
    null;


/* =========================================================
   DOM READY
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        initializeStorage();

    }
);


/* =========================================================
   INITIALIZE
   ========================================================= */

function initializeStorage() {

    initializeCertificateInput();

    initializeStorageButtons();

}


/* =========================================================
   FILE INPUT
   ========================================================= */

function initializeCertificateInput() {

    const input =
        document.getElementById(
            "certificateFile"
        );


    if (!input) {
        return;
    }


    input.addEventListener(
        "change",
        handleCertificateSelection
    );

}


/* =========================================================
   STORAGE BUTTONS
   ========================================================= */

function initializeStorageButtons() {

    const uploadButton =
        document.getElementById(
            "uploadCertificateBtn"
        );


    const deleteButton =
        document.getElementById(
            "deleteCertificateBtn"
        );


    const previewButton =
        document.getElementById(
            "previewCertificateBtn"
        );


    if (uploadButton) {

        uploadButton.addEventListener(
            "click",
            uploadSelectedCertificate
        );

    }


    if (deleteButton) {

        deleteButton.addEventListener(
            "click",
            deleteCurrentCertificate
        );

    }


    if (previewButton) {

        previewButton.addEventListener(
            "click",
            previewCertificate
        );

    }

}


/* =========================================================
   FILE SELECTION
   ========================================================= */

function handleCertificateSelection(
    event
) {

    const file =
        event.target.files[0];


    if (!file) {

        selectedCertificateFile =
            null;

        return;

    }


    const validation =
        validateCertificateFile(
            file
        );


    if (!validation.valid) {

        showStorageMessage(
            validation.message,
            "error"
        );


        event.target.value =
            "";


        selectedCertificateFile =
            null;


        return;

    }


    selectedCertificateFile =
        file;


    showFilePreview(
        file
    );


    showStorageMessage(
        "Certificate selected successfully.",
        "success"
    );

}


/* =========================================================
   VALIDATE FILE
   ========================================================= */

function validateCertificateFile(
    file
) {

    if (!file) {

        return {

            valid:
                false,

            message:
                "Please select a certificate file."

        };

    }


    if (
        file.size >
        STORAGE_CONFIG.maxFileSize
    ) {

        return {

            valid:
                false,

            message:
                "File size must be less than 10 MB."

        };

    }


    const extension =
        "." +
        file.name
            .split(".")
            .pop()
            .toLowerCase();


    const validExtension =
        STORAGE_CONFIG.allowedExtensions
            .includes(
                extension
            );


    const validType =
        STORAGE_CONFIG.allowedTypes
            .includes(
                file.type
            );


    if (
        !validExtension ||
        !validType
    ) {

        return {

            valid:
                false,

            message:
                "Only PDF, JPG, PNG and WEBP files are allowed."

        };

    }


    return {

        valid:
            true,

        message:
            "Valid file."

    };

}


/* =========================================================
   SHOW FILE PREVIEW
   ========================================================= */

function showFilePreview(
    file
) {

    const preview =
        document.getElementById(
            "certificatePreview"
        );


    const fileName =
        document.getElementById(
            "certificateFileName"
        );


    const fileSize =
        document.getElementById(
            "certificateFileSize"
        );


    if (fileName) {

        fileName.textContent =
            file.name;

    }


    if (fileSize) {

        fileSize.textContent =
            formatFileSize(
                file.size
            );

    }


    if (!preview) {
        return;
    }


    preview.innerHTML =
        "";


    if (
        file.type ===
        "application/pdf"
    ) {

        preview.innerHTML = `

            <div class="certificate-preview-pdf">

                <div class="pdf-icon">
                    📄
                </div>

                <strong>
                    PDF Certificate
                </strong>

                <span>
                    ${escapeStorageHTML(
                        file.name
                    )}
                </span>

            </div>

        `;


        return;

    }


    if (
        file.type.startsWith(
            "image/"
        )
    ) {

        const reader =
            new FileReader();


        reader.onload =
            event => {

                preview.innerHTML = `

                    <img
                        src="${event.target.result}"
                        alt="Certificate Preview"
                        class="certificate-preview-image">

                `;

            };


        reader.readAsDataURL(
            file
        );

    }

}


/* =========================================================
   UPLOAD CERTIFICATE
   ========================================================= */

async function uploadSelectedCertificate(
    rollNo = null
) {

    if (
        !selectedCertificateFile
    ) {

        const input =
            document.getElementById(
                "certificateFile"
            );


        if (
            input &&
            input.files.length
        ) {

            selectedCertificateFile =
                input.files[0];

        }

    }


    if (
        !selectedCertificateFile
    ) {

        showStorageMessage(
            "Please select a certificate first.",
            "error"
        );

        return null;

    }


    const validation =
        validateCertificateFile(
            selectedCertificateFile
        );


    if (!validation.valid) {

        showStorageMessage(
            validation.message,
            "error"
        );

        return null;

    }


    try {

        setStorageLoading(
            true
        );


        if (
            typeof firebase ===
            "undefined"
        ) {

            throw new Error(
                "Firebase SDK is not loaded."
            );

        }


        const storage =
            firebase.storage();


        const safeRollNo =
            sanitizeFileName(
                rollNo ||
                "student"
            );


        const timestamp =
            Date.now();


        const originalName =
            sanitizeFileName(
                selectedCertificateFile.name
            );


        const storagePath =
            `certificates/${safeRollNo}/${timestamp}_${originalName}`;


        const storageRef =
            storage.ref(
                storagePath
            );


        const uploadTask =
            storageRef.put(
                selectedCertificateFile
            );


        const result =
            await trackUploadProgress(
                uploadTask
            );


        const downloadURL =
            await result.ref.getDownloadURL();


        currentCertificateURL =
            downloadURL;


        showStorageMessage(
            "Certificate uploaded successfully.",
            "success"
        );


        showUploadSuccess(
            downloadURL
        );


        setStorageLoading(
            false
        );


        return {

            url:
                downloadURL,

            path:
                storagePath,

            fileName:
                selectedCertificateFile.name,

            size:
                selectedCertificateFile.size,

            type:
                selectedCertificateFile.type

        };


    } catch (error) {

        console.error(
            "Certificate upload error:",
            error
        );


        setStorageLoading(
            false
        );


        showStorageMessage(
            getStorageErrorMessage(
                error
            ),
            "error"
        );


        return null;

    }

}


/* =========================================================
   TRACK UPLOAD PROGRESS
   ========================================================= */

function trackUploadProgress(
    uploadTask
) {

    return new Promise(
        (
            resolve,
            reject
        ) => {

            uploadTask.on(

                "state_changed",

                snapshot => {

                    const progress =
                        (
                            snapshot.bytesTransferred /
                            snapshot.totalBytes
                        ) *
                        100;


                    updateUploadProgress(
                        progress
                    );

                },

                error => {

                    reject(
                        error
                    );

                },

                () => {

                    resolve(
                        uploadTask.snapshot
                    );

                }

            );

        }
    );

}


/* =========================================================
   UPDATE PROGRESS
   ========================================================= */

function updateUploadProgress(
    progress
) {

    const progressContainer =
        document.getElementById(
            "uploadProgress"
        );


    const progressBar =
        document.getElementById(
            "uploadProgressBar"
        );


    const progressText =
        document.getElementById(
            "uploadProgressText"
        );


    if (progressContainer) {

        progressContainer.style.display =
            "block";

    }


    if (progressBar) {

        progressBar.style.width =
            `${Math.round(progress)}%`;

    }


    if (progressText) {

        progressText.textContent =
            `${Math.round(progress)}%`;

    }

}


/* =========================================================
   DELETE CERTIFICATE
   ========================================================= */

async function deleteCurrentCertificate(
    fileURL = null
) {

    const url =
        fileURL ||
        currentCertificateURL;


    if (!url) {

        showStorageMessage(
            "No certificate selected for deletion.",
            "error"
        );

        return false;

    }


    const confirmed =
        confirm(
            "Are you sure you want to delete this certificate?"
        );


    if (!confirmed) {

        return false;

    }


    try {

        setStorageLoading(
            true
        );


        const storage =
            firebase.storage();


        const fileRef =
            storage.refFromURL(
                url
            );


        await fileRef.delete();


        currentCertificateURL =
            null;


        clearCertificatePreview();


        showStorageMessage(
            "Certificate deleted successfully.",
            "success"
        );


        setStorageLoading(
            false
        );


        return true;


    } catch (error) {

        console.error(
            "Certificate delete error:",
            error
        );


        setStorageLoading(
            false
        );


        showStorageMessage(
            getStorageErrorMessage(
                error
            ),
            "error"
        );


        return false;

    }

}


/* =========================================================
   PREVIEW CERTIFICATE
   ========================================================= */

function previewCertificate(
    url = null
) {

    const certificateURL =
        url ||
        currentCertificateURL;


    if (!certificateURL) {

        showStorageMessage(
            "No certificate available for preview.",
            "error"
        );

        return;

    }


    window.open(
        certificateURL,
        "_blank",
        "noopener,noreferrer"
    );

}


/* =========================================================
   DOWNLOAD CERTIFICATE
   ========================================================= */

function downloadCertificate(
    url = null,
    fileName = "certificate"
) {

    const certificateURL =
        url ||
        currentCertificateURL;


    if (!certificateURL) {

        showStorageMessage(
            "Certificate URL not available.",
            "error"
        );

        return;

    }


    const link =
        document.createElement(
            "a"
        );


    link.href =
        certificateURL;


    link.target =
        "_blank";


    link.rel =
        "noopener noreferrer";


    link.download =
        fileName;


    document.body.appendChild(
        link
    );


    link.click();


    document.body.removeChild(
        link
    );

}


/* =========================================================
   CLEAR PREVIEW
   ========================================================= */

function clearCertificatePreview() {

    const preview =
        document.getElementById(
            "certificatePreview"
        );


    const fileName =
        document.getElementById(
            "certificateFileName"
        );


    const fileSize =
        document.getElementById(
            "certificateFileSize"
        );


    const input =
        document.getElementById(
            "certificateFile"
        );


    if (preview) {

        preview.innerHTML = `

            <div class="empty-certificate-preview">

                📜

                <span>
                    No certificate selected
                </span>

            </div>

        `;

    }


    if (fileName) {

        fileName.textContent =
            "";

    }


    if (fileSize) {

        fileSize.textContent =
            "";

    }


    if (input) {

        input.value =
            "";

    }


    selectedCertificateFile =
        null;


    currentCertificateURL =
        null;

}


/* =========================================================
   UPLOAD SUCCESS
   ========================================================= */

function showUploadSuccess(
    url
) {

    const container =
        document.getElementById(
            "certificateActions"
        );


    if (!container) {
        return;
    }


    container.innerHTML = `

        <button
            type="button"
            id="previewCertificateBtn"
            class="storage-btn preview-btn"
            onclick="previewCertificate('${escapeAttribute(
                url
            )}')">

            👁 Preview

        </button>


        <button
            type="button"
            class="storage-btn download-btn"
            onclick="downloadCertificate('${escapeAttribute(
                url
            )}')">

            ⬇ Download

        </button>


        <button
            type="button"
            id="deleteCertificateBtn"
            class="storage-btn delete-btn"
            onclick="deleteCurrentCertificate('${escapeAttribute(
                url
            )}')">

            🗑 Delete

        </button>

    `;

}


/* =========================================================
   STORAGE LOADING
   ========================================================= */

function setStorageLoading(
    loading
) {

    const uploadButton =
        document.getElementById(
            "uploadCertificateBtn"
        );


    if (!uploadButton) {
        return;
    }


    if (loading) {

        uploadButton.disabled =
            true;


        uploadButton.dataset.originalText =
            uploadButton.innerHTML;


        uploadButton.innerHTML = `

            <span class="storage-spinner"></span>

            Uploading...

        `;

    } else {

        uploadButton.disabled =
            false;


        uploadButton.innerHTML =
            uploadButton.dataset.originalText ||
            "Upload Certificate";

    }

}


/* =========================================================
   FORMAT FILE SIZE
   ========================================================= */

function formatFileSize(
    bytes
) {

    if (
        !bytes ||
        bytes <= 0
    ) {

        return "0 Bytes";

    }


    const units = [

        "Bytes",

        "KB",

        "MB",

        "GB"

    ];


    const index =
        Math.floor(
            Math.log(bytes) /
            Math.log(1024)
        );


    return (

        bytes /
        Math.pow(
            1024,
            index
        )

    ).toFixed(
        index === 0
            ? 0
            : 2
    ) +
    " " +
    units[index];

}


/* =========================================================
   SANITIZE FILE NAME
   ========================================================= */

function sanitizeFileName(
    fileName
) {

    return String(
        fileName
    )

        .replace(
            /[^a-zA-Z0-9._-]/g,
            "_"
        )

        .substring(
            0,
            150
        );

}


/* =========================================================
   STORAGE ERROR
   ========================================================= */

function getStorageErrorMessage(
    error
) {

    if (!error) {

        return "Storage operation failed.";

    }


    switch (
        error.code
    ) {

        case
            "storage/unauthorized":

            return "You don't have permission to access this file.";


        case
            "storage/canceled":

            return "Upload was cancelled.";


        case
            "storage/quota-exceeded":

            return "Firebase Storage quota has been exceeded.";


        case
            "storage/invalid-format":

            return "Invalid file format.";


        case
            "storage/object-not-found":

            return "Certificate file was not found.";


        case
            "storage/retry-limit-exceeded":

            return "Upload failed after multiple attempts.";


        case
            "storage/network-request-failed":

            return "Network error. Please check your internet connection.";


        default:

            return (
                error.message ||
                "Storage operation failed."
            );

    }

}


/* =========================================================
   MESSAGE
   ========================================================= */

function showStorageMessage(
    message,
    type = "success"
) {

    let box =
        document.getElementById(
            "storageMessage"
        );


    if (!box) {

        box =
            document.createElement(
                "div"
            );


        box.id =
            "storageMessage";


        box.className =
            "storage-message";


        document.body.appendChild(
            box
        );

    }


    box.textContent =
        message;


    box.className =
        `storage-message ${type} show`;


    clearTimeout(
        box.hideTimer
    );


    box.hideTimer =
        setTimeout(
            () => {

                box.classList.remove(
                    "show"
                );

            },
            3500
        );

}


/* =========================================================
   ESCAPE HTML
   ========================================================= */

function escapeStorageHTML(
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
   ESCAPE ATTRIBUTE
   ========================================================= */

function escapeAttribute(
    value
) {

    return String(
        value || ""
    )

        .replace(
            /\\/g,
            "\\\\"
        )

        .replace(
            /'/g,
            "\\'"
        )

        .replace(
            /"/g,
            "&quot;"
        );

}


/* =========================================================
   GLOBAL FUNCTIONS
   ========================================================= */

window.uploadSelectedCertificate =
    uploadSelectedCertificate;

window.deleteCurrentCertificate =
    deleteCurrentCertificate;

window.previewCertificate =
    previewCertificate;

window.downloadCertificate =
    downloadCertificate;

window.handleCertificateSelection =
    handleCertificateSelection;

window.validateCertificateFile =
    validateCertificateFile;

window.clearCertificatePreview =
    clearCertificatePreview;

window.formatFileSize =
    formatFileSize;