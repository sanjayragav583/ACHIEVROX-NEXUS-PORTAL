/* =========================================================
   ACHIEVOX NEXUS
   Achievement Intelligence Command Center
   ANALYSIS.JS
   Firebase Firestore + Chart.js
   ========================================================= */


/* =========================================================
   FIREBASE
   ========================================================= */

const analysisDB =
    typeof firebase !== "undefined" &&
    typeof isFirebaseReady === "function" &&
    isFirebaseReady()
        ? firebase.firestore()
        : null;

const analysisCollection =
    analysisDB
        ? analysisDB.collection("achievements")
        : null;


/* =========================================================
   GLOBAL DATA
   ========================================================= */

let analysisData = [];

let categoryChart = null;
let departmentChart = null;
let levelChart = null;
let yearlyChart = null;


/* =========================================================
   DOM READY
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        initializeAnalysis();

    }
);


/* =========================================================
   INITIALIZE
   ========================================================= */

async function initializeAnalysis() {

    try {

        showAnalysisLoading();

        await loadAnalysisData();

        calculateStatistics();

        createCategoryChart();

        createDepartmentChart();

        createLevelChart();

        createYearlyChart();

        hideAnalysisLoading();

    } catch (error) {

        console.error(
            "Analysis initialization error:",
            error
        );

        showAnalysisError();

    }

}


/* =========================================================
   LOAD FIRESTORE DATA
   ========================================================= */

async function loadAnalysisData() {

    try {

        if (!analysisCollection) {
            analysisData = [];
            showAnalysisError();
            return;
        }

        const snapshot =
            await analysisCollection
                .get();

        analysisData = [];

        snapshot.forEach(
            document => {

                analysisData.push({
                    id: document.id,
                    ...document.data()
                });

            }
        );


        console.log(
            "Analysis Data:",
            analysisData
        );


    } catch (error) {

        console.error(
            "Firestore error:",
            error
        );

        throw error;

    }

}


/* =========================================================
   CALCULATE STATISTICS
   ========================================================= */

function calculateStatistics() {

    const total =
        analysisData.length;


    /* ---------- Students ---------- */

    const students =
        new Set(
            analysisData
                .map(
                    item =>
                        item.rollNo ||
                        item.studentName
                )
                .filter(Boolean)
        );


    /* ---------- Categories ---------- */

    const categories =
        new Set(
            analysisData
                .map(
                    item =>
                        item.category
                )
                .filter(Boolean)
        );


    /* ---------- Departments ---------- */

    const departments =
        new Set(
            analysisData
                .map(
                    item =>
                        item.department
                )
                .filter(Boolean)
        );


    /* ---------- Update Cards ---------- */

    updateElement(
        "totalAchievements",
        total
    );

    updateElement(
        "achievementCount",
        total
    );

    updateElement(
        "totalStudents",
        students.size
    );

    updateElement(
        "studentCount",
        students.size
    );

    updateElement(
        "totalCategories",
        categories.size
    );

    updateElement(
        "categoryCount",
        categories.size
    );

    updateElement(
        "totalDepartments",
        departments.size
    );

    updateElement(
        "departmentCount",
        departments.size
    );


    /* ---------- Additional Statistics ---------- */

    calculateTopCategory();

    calculateTopDepartment();

    calculateTopStudent();

}


/* =========================================================
   TOP CATEGORY
   ========================================================= */

function calculateTopCategory() {

    const categoryCounts = {};


    analysisData.forEach(
        item => {

            const category =
                item.category ||
                "Other";

            categoryCounts[category] =
                (categoryCounts[category] || 0) + 1;

        }
    );


    const sorted =
        Object.entries(
            categoryCounts
        )
        .sort(
            (a, b) =>
                b[1] - a[1]
        );


    const top =
        sorted.length
            ? sorted[0]
            : ["None", 0];


    updateElement(
        "topCategory",
        top[0]
    );

    updateElement(
        "topCategoryCount",
        top[1]
    );

}


/* =========================================================
   TOP DEPARTMENT
   ========================================================= */

function calculateTopDepartment() {

    const departmentCounts = {};


    analysisData.forEach(
        item => {

            const department =
                item.department ||
                "Unknown";

            departmentCounts[department] =
                (departmentCounts[department] || 0) + 1;

        }
    );


    const sorted =
        Object.entries(
            departmentCounts
        )
        .sort(
            (a, b) =>
                b[1] - a[1]
        );


    const top =
        sorted.length
            ? sorted[0]
            : ["None", 0];


    updateElement(
        "topDepartment",
        top[0]
    );

    updateElement(
        "topDepartmentCount",
        top[1]
    );

}


/* =========================================================
   TOP STUDENT
   ========================================================= */

function calculateTopStudent() {

    const studentCounts = {};


    analysisData.forEach(
        item => {

            const student =
                item.studentName ||
                "Unknown";

            studentCounts[student] =
                (studentCounts[student] || 0) + 1;

        }
    );


    const sorted =
        Object.entries(
            studentCounts
        )
        .sort(
            (a, b) =>
                b[1] - a[1]
        );


    const top =
        sorted.length
            ? sorted[0]
            : ["None", 0];


    updateElement(
        "topStudent",
        top[0]
    );

    updateElement(
        "topStudentCount",
        top[1]
    );

}


/* =========================================================
   CATEGORY CHART
   ========================================================= */

function createCategoryChart() {

    const canvas =
        document.getElementById(
            "categoryChart"
        );


    if (!canvas) return;


    const counts = {};


    analysisData.forEach(
        item => {

            const category =
                item.category ||
                "Other";

            counts[category] =
                (counts[category] || 0) + 1;

        }
    );


    const labels =
        Object.keys(counts);

    const values =
        Object.values(counts);


    if (categoryChart) {

        categoryChart.destroy();

    }


    categoryChart =
        new Chart(
            canvas.getContext("2d"),
            {

                type: "doughnut",

                data: {

                    labels: labels,

                    datasets: [

                        {

                            label:
                                "Achievements",

                            data: values,

                            backgroundColor: [

                                "#2563eb",
                                "#7c3aed",
                                "#06b6d4",
                                "#10b981",
                                "#f59e0b",
                                "#ef4444",
                                "#ec4899",
                                "#8b5cf6"

                            ],

                            borderWidth: 2,

                            borderColor:
                                "#0b1120"

                        }

                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    plugins: {

                        legend: {

                            position: "bottom",

                            labels: {

                                color: "#dbeafe",

                                padding: 15

                            }

                        }

                    }

                }

            }
        );

}


/* =========================================================
   DEPARTMENT CHART
   ========================================================= */

function createDepartmentChart() {

    const canvas =
        document.getElementById(
            "departmentChart"
        );


    if (!canvas) return;


    const counts = {};


    analysisData.forEach(
        item => {

            const department =
                item.department ||
                "Unknown";

            counts[department] =
                (counts[department] || 0) + 1;

        }
    );


    const labels =
        Object.keys(counts);

    const values =
        Object.values(counts);


    if (departmentChart) {

        departmentChart.destroy();

    }


    departmentChart =
        new Chart(
            canvas.getContext("2d"),
            {

                type: "bar",

                data: {

                    labels: labels,

                    datasets: [

                        {

                            label:
                                "Achievements",

                            data: values,

                            backgroundColor:
                                "#2563eb",

                            borderRadius: 8,

                            borderSkipped: false

                        }

                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    scales: {

                        x: {

                            ticks: {

                                color:
                                    "#cbd5e1"

                            },

                            grid: {

                                display: false

                            }

                        },

                        y: {

                            beginAtZero: true,

                            ticks: {

                                color:
                                    "#cbd5e1",

                                precision: 0

                            },

                            grid: {

                                color:
                                    "rgba(148,163,184,0.12)"

                            }

                        }

                    },

                    plugins: {

                        legend: {

                            labels: {

                                color:
                                    "#dbeafe"

                            }

                        }

                    }

                }

            }
        );

}


/* =========================================================
   LEVEL CHART
   ========================================================= */

function createLevelChart() {

    const canvas =
        document.getElementById(
            "levelChart"
        );


    if (!canvas) return;


    const counts = {};


    analysisData.forEach(
        item => {

            const level =
                item.level ||
                "Other";

            counts[level] =
                (counts[level] || 0) + 1;

        }
    );


    const labels =
        Object.keys(counts);

    const values =
        Object.values(counts);


    if (levelChart) {

        levelChart.destroy();

    }


    levelChart =
        new Chart(
            canvas.getContext("2d"),
            {

                type: "polarArea",

                data: {

                    labels: labels,

                    datasets: [

                        {

                            label:
                                "Achievement Level",

                            data: values,

                            backgroundColor: [

                                "rgba(37,99,235,0.75)",

                                "rgba(124,58,237,0.75)",

                                "rgba(6,182,212,0.75)",

                                "rgba(16,185,129,0.75)",

                                "rgba(245,158,11,0.75)"

                            ],

                            borderColor:
                                "#0f172a",

                            borderWidth: 2

                        }

                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    scales: {

                        r: {

                            ticks: {

                                color:
                                    "#cbd5e1",

                                backdropColor:
                                    "transparent",

                                precision: 0

                            },

                            grid: {

                                color:
                                    "rgba(148,163,184,0.15)"

                            }

                        }

                    },

                    plugins: {

                        legend: {

                            position:
                                "bottom",

                            labels: {

                                color:
                                    "#dbeafe",

                                padding: 15

                            }

                        }

                    }

                }

            }
        );

}


/* =========================================================
   YEARLY CHART
   ========================================================= */

function createYearlyChart() {

    const canvas =
        document.getElementById(
            "yearlyChart"
        );


    if (!canvas) return;


    const yearCounts = {};


    analysisData.forEach(
        item => {

            let date =
                item.achievementDate;


            if (!date) return;


            let year;


            if (
                typeof date ===
                "string"
            ) {

                year =
                    new Date(date)
                        .getFullYear();

            } else if (
                date &&
                date.toDate
            ) {

                year =
                    date
                        .toDate()
                        .getFullYear();

            }


            if (
                year &&
                !isNaN(year)
            ) {

                yearCounts[year] =
                    (yearCounts[year] || 0) + 1;

            }

        }
    );


    const sortedYears =
        Object.keys(yearCounts)
            .sort(
                (a, b) =>
                    Number(a) - Number(b)
            );


    const values =
        sortedYears.map(
            year =>
                yearCounts[year]
        );


    if (yearlyChart) {

        yearlyChart.destroy();

    }


    yearlyChart =
        new Chart(
            canvas.getContext("2d"),
            {

                type: "line",

                data: {

                    labels: sortedYears,

                    datasets: [

                        {

                            label:
                                "Achievements",

                            data: values,

                            borderColor:
                                "#3b82f6",

                            backgroundColor:
                                "rgba(59,130,246,0.15)",

                            borderWidth: 3,

                            fill: true,

                            tension: 0.4,

                            pointRadius: 5,

                            pointHoverRadius: 8

                        }

                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    scales: {

                        x: {

                            ticks: {

                                color:
                                    "#cbd5e1"

                            },

                            grid: {

                                display: false

                            }

                        },

                        y: {

                            beginAtZero: true,

                            ticks: {

                                color:
                                    "#cbd5e1",

                                precision: 0

                            },

                            grid: {

                                color:
                                    "rgba(148,163,184,0.12)"

                            }

                        }

                    },

                    plugins: {

                        legend: {

                            labels: {

                                color:
                                    "#dbeafe"

                            }

                        }

                    }

                }

            }
        );

}


/* =========================================================
   REFRESH ANALYSIS
   ========================================================= */

async function refreshAnalysis() {

    try {

        await loadAnalysisData();

        calculateStatistics();

        createCategoryChart();

        createDepartmentChart();

        createLevelChart();

        createYearlyChart();

        showMessage(
            "Analysis refreshed successfully.",
            "success"
        );

    } catch (error) {

        console.error(
            "Refresh error:",
            error
        );

        showMessage(
            "Unable to refresh analysis.",
            "error"
        );

    }

}


/* =========================================================
   EXPORT ANALYSIS DATA
   ========================================================= */

function exportAnalysisCSV() {

    if (
        !analysisData ||
        analysisData.length === 0
    ) {

        showMessage(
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
        "Event",
        "Achievement Date"

    ];


    const rows =
        analysisData.map(
            item => [

                item.studentName || "",

                item.rollNo || "",

                item.department || "",

                item.achievementTitle || "",

                item.category || "",

                item.level || "",

                item.position || "",

                item.eventName || "",

                item.achievementDate || ""

            ]
        );


    const csv = [

        headers,

        ...rows

    ]
        .map(
            row =>
                row
                    .map(
                        value =>
                            `"${String(value)
                                .replace(/"/g, '""')}"`
                    )
                    .join(",")
        )
        .join("\n");


    const blob =
        new Blob(
            [csv],
            {
                type:
                    "text/csv;charset=utf-8;"
            }
        );


    const url =
        URL.createObjectURL(blob);


    const link =
        document.createElement("a");


    link.href = url;

    link.download =
        "achievox-analysis.csv";


    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);


    showMessage(
        "Analysis CSV exported successfully.",
        "success"
    );

}


/* =========================================================
   HELPER - UPDATE ELEMENT
   ========================================================= */

function updateElement(
    id,
    value
) {

    const element =
        document.getElementById(id);


    if (element) {

        element.textContent =
            value;

    }

}


/* =========================================================
   LOADING
   ========================================================= */

function showAnalysisLoading() {

    const loader =
        document.getElementById(
            "analysisLoader"
        );


    if (loader) {

        loader.style.display =
            "flex";

    }

}


function hideAnalysisLoading() {

    const loader =
        document.getElementById(
            "analysisLoader"
        );


    if (loader) {

        loader.style.display =
            "none";

    }

}


/* =========================================================
   ERROR
   ========================================================= */

function showAnalysisError() {

    const loader =
        document.getElementById(
            "achievementChartLoading"
        );
    const emptyState =
        document.getElementById(
            "achievementChartEmpty"
        );

    if (loader) {
        loader.innerHTML = `

            <div class="analysis-error">

                <h3>
                    Analytics are not connected yet
                </h3>

                <p>
                    Add your Firebase project credentials to load live achievement data.
                </p>

                <button
                    onclick="initializeAnalysis()">
                    Retry connection
                </button>

            </div>

        `;
        loader.style.display = "flex";
    }

    if (emptyState) {
        emptyState.style.display = "none";
    }

}


/* =========================================================
   MESSAGE
   ========================================================= */

function showMessage(
    message,
    type = "success"
) {

    let box =
        document.getElementById(
            "analysisMessage"
        );


    if (!box) {

        box =
            document.createElement("div");

        box.id =
            "analysisMessage";

        box.className =
            "analysis-message";

        document.body.appendChild(box);

    }


    box.textContent =
        message;


    box.className =
        `analysis-message ${type} show`;


    setTimeout(
        () => {

            box.classList.remove(
                "show"
            );

        },
        3000
    );

}


/* =========================================================
   GLOBAL FUNCTIONS
   ========================================================= */

window.initializeAnalysis =
    initializeAnalysis;

window.loadAnalysisData =
    loadAnalysisData;

window.refreshAnalysis =
    refreshAnalysis;

window.exportAnalysisCSV =
    exportAnalysisCSV;

window.createCategoryChart =
    createCategoryChart;

window.createDepartmentChart =
    createDepartmentChart;

window.createLevelChart =
    createLevelChart;

window.createYearlyChart =
    createYearlyChart;