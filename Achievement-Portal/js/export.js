/* =========================================================
   ACHIEVOX NEXUS
   Achievement Intelligence Command Center
   EXPORT.JS
   Export & Reporting Controller
   Firebase Firestore
   ========================================================= */


/* =========================================================
   GLOBAL DATA
   ========================================================= */

let exportAchievements = [];


/* =========================================================
   DOM READY
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        initializeExport();

    }
);


/* =========================================================
   INITIALIZE
   ========================================================= */

function initializeExport() {

    initializeExportButtons();

    loadExportData();

}


/* =========================================================
   BUTTONS
   ========================================================= */

function initializeExportButtons() {

    const csvButtons =
        document.querySelectorAll(
            "#exportCSV, .export-csv"
        );


    const printButtons =
        document.querySelectorAll(
            "#exportPDF, #printReport, .export-pdf, .print-report"
        );


    const jsonButtons =
        document.querySelectorAll(
            "#exportJSON, .export-json"
        );


    csvButtons.forEach(
        button => {

            button.addEventListener(
                "click",
                exportCSV
            );

        }
    );


    printButtons.forEach(
        button => {

            button.addEventListener(
                "click",
                exportPDF
            );

        }
    );


    jsonButtons.forEach(
        button => {

            button.addEventListener(
                "click",
                exportJSON
            );

        }
    );

}


/* =========================================================
   LOAD FIRESTORE DATA
   ========================================================= */

async function loadExportData() {

    try {

        if (
            typeof firebase ===
            "undefined"
        ) {

            throw new Error(
                "Firebase SDK is not loaded."
            );

        }


        const db =
            firebase.firestore();


        const snapshot =
            await db
                .collection("achievements")
                .get();


        exportAchievements = [];


        snapshot.forEach(
            doc => {

                exportAchievements.push({

                    id:
                        doc.id,

                    ...doc.data()

                });

            }
        );


        console.log(
            "Export data loaded:",
            exportAchievements.length
        );


        updateExportCount();


    } catch (error) {

        console.error(
            "Export data error:",
            error
        );

        showExportMessage(
            "Unable to load achievement data.",
            "error"
        );

    }

}


/* =========================================================
   CSV EXPORT
   ========================================================= */

function exportCSV() {

    if (
        exportAchievements.length === 0
    ) {

        showExportMessage(
            "No achievement data available.",
            "error"
        );

        return;

    }


    const headers = [

        "Student Name",

        "Roll No",

        "Department",

        "Achievement",

        "Category",

        "Level",

        "Position",

        "Event Name",

        "Achievement Date",

        "Certificate"

    ];


    const rows =
        exportAchievements.map(
            achievement => [

                achievement.studentName ||
                    "",

                achievement.rollNo ||
                    "",

                achievement.department ||
                    "",

                achievement.achievementTitle ||
                    "",

                achievement.category ||
                    "",

                achievement.level ||
                    "",

                achievement.position ||
                    "",

                achievement.eventName ||
                    "",

                formatExportDate(
                    achievement.achievementDate
                ),

                achievement.certificateURL
                    ? "Available"
                    : "Not Available"

            ]
        );


    const csvRows = [

        headers,

        ...rows

    ];


    const csv =
        csvRows
            .map(
                row =>
                    row
                        .map(
                            value =>
                                `"${String(value)
                                    .replace(
                                        /"/g,
                                        '""'
                                    )}"`
                        )
                        .join(",")
            )
            .join("\n");


    downloadFile(

        csv,

        "achievox-achievements.csv",

        "text/csv;charset=utf-8;"

    );


    showExportMessage(
        "CSV exported successfully.",
        "success"
    );

}


/* =========================================================
   JSON EXPORT
   ========================================================= */

function exportJSON() {

    if (
        exportAchievements.length === 0
    ) {

        showExportMessage(
            "No achievement data available.",
            "error"
        );

        return;

    }


    const json =
        JSON.stringify(
            exportAchievements,
            null,
            2
        );


    downloadFile(

        json,

        "achievox-achievements.json",

        "application/json"

    );


    showExportMessage(
        "JSON exported successfully.",
        "success"
    );

}


/* =========================================================
   PDF / PRINT EXPORT
   ========================================================= */

function exportPDF() {

    if (
        exportAchievements.length === 0
    ) {

        showExportMessage(
            "No achievement data available.",
            "error"
        );

        return;

    }


    const reportWindow =
        window.open(
            "",
            "_blank",
            "width=1200,height=800"
        );


    if (!reportWindow) {

        showExportMessage(
            "Please allow pop-ups to export the report.",
            "error"
        );

        return;

    }


    const reportHTML =
        createPrintableReport();


    reportWindow.document.open();

    reportWindow.document.write(
        reportHTML
    );

    reportWindow.document.close();


    reportWindow.onload =
        () => {

            setTimeout(
                () => {

                    reportWindow.focus();

                    reportWindow.print();

                },
                500
            );

        };


    showExportMessage(
        "Print report opened successfully.",
        "success"
    );

}


/* =========================================================
   CREATE REPORT
   ========================================================= */

function createPrintableReport() {

    const total =
        exportAchievements.length;


    const students =
        new Set(
            exportAchievements
                .map(
                    item =>
                        item.rollNo ||
                        item.studentName
                )
                .filter(Boolean)
        ).size;


    const certificates =
        exportAchievements.filter(
            item =>
                item.certificateURL
        ).length;


    const rows =
        exportAchievements
            .map(
                (achievement, index) => {

                    return `

                        <tr>

                            <td>
                                ${index + 1}
                            </td>

                            <td>
                                ${escapeExportHTML(
                                    achievement.studentName ||
                                    "-"
                                )}
                            </td>

                            <td>
                                ${escapeExportHTML(
                                    achievement.rollNo ||
                                    "-"
                                )}
                            </td>

                            <td>
                                ${escapeExportHTML(
                                    achievement.department ||
                                    "-"
                                )}
                            </td>

                            <td>
                                ${escapeExportHTML(
                                    achievement.achievementTitle ||
                                    "-"
                                )}
                            </td>

                            <td>
                                ${escapeExportHTML(
                                    achievement.category ||
                                    "-"
                                )}
                            </td>

                            <td>
                                ${escapeExportHTML(
                                    achievement.level ||
                                    "-"
                                )}
                            </td>

                            <td>
                                ${formatExportDate(
                                    achievement.achievementDate
                                )}
                            </td>

                        </tr>

                    `;

                }
            )
            .join("");


    return `

<!DOCTYPE html>

<html lang="en">

<head>

<meta charset="UTF-8">

<title>
    ACHIEVOX NEXUS - Achievement Report
</title>


<style>

    * {
        box-sizing: border-box;
    }


    body {

        margin: 0;

        padding: 30px;

        font-family:
            Arial,
            Helvetica,
            sans-serif;

        color: #111827;

        background: #ffffff;

    }


    .report-header {

        display: flex;

        justify-content:
            space-between;

        align-items:
            center;

        border-bottom:
            3px solid #2563eb;

        padding-bottom: 20px;

        margin-bottom: 25px;

    }


    .brand {

        display: flex;

        align-items:
            center;

        gap: 15px;

    }


    .logo {

        width: 55px;

        height: 55px;

        display: flex;

        align-items:
            center;

        justify-content:
            center;

        border-radius: 12px;

        background:
            #2563eb;

        color: white;

        font-size: 25px;

        font-weight: bold;

    }


    .brand h1 {

        margin: 0;

        font-size: 24px;

        letter-spacing:
            1px;

    }


    .brand p {

        margin: 4px 0 0;

        color: #64748b;

        font-size: 13px;

    }


    .report-date {

        text-align:
            right;

        color: #64748b;

        font-size: 13px;

    }


    .summary {

        display: grid;

        grid-template-columns:
            repeat(3, 1fr);

        gap: 15px;

        margin-bottom: 25px;

    }


    .summary-card {

        border:
            1px solid #e2e8f0;

        border-radius: 10px;

        padding: 18px;

        background:
            #f8fafc;

    }


    .summary-card span {

        display: block;

        color: #64748b;

        font-size: 12px;

        margin-bottom: 6px;

    }


    .summary-card strong {

        font-size: 25px;

        color: #1e3a8a;

    }


    table {

        width: 100%;

        border-collapse:
            collapse;

        font-size: 11px;

    }


    th {

        background:
            #1e3a8a;

        color: white;

        padding: 10px 7px;

        text-align:
            left;

    }


    td {

        padding: 9px 7px;

        border-bottom:
            1px solid #e2e8f0;

        vertical-align:
            top;

    }


    tr:nth-child(even) {

        background:
            #f8fafc;

    }


    .footer {

        margin-top: 30px;

        padding-top: 15px;

        border-top:
            1px solid #e2e8f0;

        display: flex;

        justify-content:
            space-between;

        color: #64748b;

        font-size: 11px;

    }


    @media print {

        body {

            padding: 10px;

        }


        .report-header {

            break-inside:
                avoid;

        }


        table {

            page-break-inside:
                auto;

        }


        tr {

            page-break-inside:
                avoid;

            page-break-after:
                auto;

        }


        thead {

            display:
                table-header-group;

        }

    }

</style>

</head>


<body>


<div class="report-header">

    <div class="brand">

        <div class="logo">
            A
        </div>

        <div>

            <h1>
                ACHIEVOX NEXUS
            </h1>

            <p>
                Achievement Intelligence Command Center
            </p>

        </div>

    </div>


    <div class="report-date">

        Generated On<br>

        <strong>
            ${new Date().toLocaleString(
                "en-IN"
            )}
        </strong>

    </div>

</div>


<div class="summary">

    <div class="summary-card">

        <span>
            Total Achievements
        </span>

        <strong>
            ${total}
        </strong>

    </div>


    <div class="summary-card">

        <span>
            Students
        </span>

        <strong>
            ${students}
        </strong>

    </div>


    <div class="summary-card">

        <span>
            Certificates
        </span>

        <strong>
            ${certificates}
        </strong>

    </div>

</div>


<table>

    <thead>

        <tr>

            <th>#</th>

            <th>Student</th>

            <th>Roll No</th>

            <th>Department</th>

            <th>Achievement</th>

            <th>Category</th>

            <th>Level</th>

            <th>Date</th>

        </tr>

    </thead>


    <tbody>

        ${rows}

    </tbody>

</table>


<div class="footer">

    <span>
        ACHIEVOX NEXUS
    </span>

    <span>
        Student Achievement Portal
    </span>

</div>


</body>

</html>

    `;

}


/* =========================================================
   DOWNLOAD FILE
   ========================================================= */

function downloadFile(
    content,
    fileName,
    mimeType
) {

    const blob =
        new Blob(
            [content],
            {
                type:
                    mimeType
            }
        );


    const url =
        URL.createObjectURL(
            blob
        );


    const link =
        document.createElement(
            "a"
        );


    link.href =
        url;


    link.download =
        fileName;


    document.body.appendChild(
        link
    );


    link.click();


    document.body.removeChild(
        link
    );


    URL.revokeObjectURL(
        url
    );

}


/* =========================================================
   FORMAT DATE
   ========================================================= */

function formatExportDate(
    value
) {

    if (!value) {
        return "-";
    }


    let date;


    if (
        value &&
        typeof value.toDate ===
            "function"
    ) {

        date =
            value.toDate();

    } else {

        date =
            new Date(value);

    }


    if (
        isNaN(
            date.getTime()
        )
    ) {

        return String(value);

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
   UPDATE EXPORT COUNT
   ========================================================= */

function updateExportCount() {

    const elements =
        document.querySelectorAll(
            "#exportCount, .export-count"
        );


    elements.forEach(
        element => {

            element.textContent =
                exportAchievements.length;

        }
    );

}


/* =========================================================
   ESCAPE HTML
   ========================================================= */

function escapeExportHTML(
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
   MESSAGE
   ========================================================= */

function showExportMessage(
    message,
    type = "success"
) {

    let messageBox =
        document.getElementById(
            "exportMessage"
        );


    if (!messageBox) {

        messageBox =
            document.createElement(
                "div"
            );

        messageBox.id =
            "exportMessage";

        messageBox.className =
            "export-message";


        document.body.appendChild(
            messageBox
        );

    }


    messageBox.textContent =
        message;


    messageBox.className =
        `export-message ${type} show`;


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
   REFRESH EXPORT DATA
   ========================================================= */

async function refreshExportData() {

    await loadExportData();

}


/* =========================================================
   GLOBAL FUNCTIONS
   ========================================================= */

window.initializeExport =
    initializeExport;

window.loadExportData =
    loadExportData;

window.exportCSV =
    exportCSV;

window.exportJSON =
    exportJSON;

window.exportPDF =
    exportPDF;

window.refreshExportData =
    refreshExportData;