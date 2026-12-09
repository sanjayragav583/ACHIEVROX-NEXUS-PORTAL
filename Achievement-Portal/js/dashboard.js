/* =========================================================
   ACHIEVOX NEXUS
   Achievement Intelligence Command Center
   DASHBOARD.JS
   ========================================================= */

let dashboardAchievements = [];

let dashboardCategoryChart = null;
let dashboardLevelChart = null;
let dashboardGrowthChart = null;
let certificatePhotoPreviewUrl = null;


/* =========================================================
   DOM READY
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        initializeDashboard();
        initializeDashboardControls();

    }
);


function initializeDashboardControls() {

    const reportButton =
        document.getElementById("reportButton");

    const searchInput =
        document.querySelector(".search-box input");

    const verificationForm =
        document.getElementById("verificationForm");

    const addAchievementButton =
        document.getElementById("achievementButton");

    const achievementDialog =
        document.getElementById("achievementDialog");

    const achievementEntryForm =
        document.getElementById("achievementEntryForm");

    const closeAchievementDialog =
        document.getElementById("closeAchievementDialog");

    const cancelAchievementEntry =
        document.getElementById("cancelAchievementEntry");

    const certificatePhotoInput =
        document.getElementById("certificatePhotoInput");

    const removeCertificatePhoto =
        document.getElementById("removeCertificatePhoto");

    if (reportButton) {
        reportButton.addEventListener(
            "click",
            exportDashboardReport
        );
    }

    if (addAchievementButton && achievementDialog) {
        addAchievementButton.addEventListener("click", () => {
            if (!isFirebaseReady()) {
                showDashboardMessage(
                    "Achievement entry is unavailable because Firebase is not connected.",
                    "error"
                );
                return;
            }

            achievementDialog.showModal();
        });
    }

    if (achievementEntryForm) {
        achievementEntryForm.addEventListener("submit", saveAchievementEntry);
    }

    if (certificatePhotoInput) {
        certificatePhotoInput.addEventListener("change", previewCertificatePhoto);
    }

    if (removeCertificatePhoto) {
        removeCertificatePhoto.addEventListener("click", clearCertificatePhoto);
    }

    [closeAchievementDialog, cancelAchievementEntry].forEach(button => {
        if (button && achievementDialog) {
            button.addEventListener("click", () => achievementDialog.close());
        }
    });

    if (searchInput) {
        searchInput.addEventListener("input", () => {
            renderRecentAchievements(searchInput.value.trim());
        });
    }

    if (verificationForm) {
        verificationForm.addEventListener("submit", event => {
            event.preventDefault();
            showDashboardMessage(
                "Certificate verification is unavailable until Firebase is configured.",
                "error"
            );
        });
    }
}

async function saveAchievementEntry(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const dialog = document.getElementById("achievementDialog");
    const message = document.getElementById("achievementFormMessage");
    const submitButton = document.getElementById("saveAchievementButton");
    const photoInput = document.getElementById("certificatePhotoInput");
    const formData = new FormData(form);
    const value = name => String(formData.get(name) || "").trim();
    const photo = photoInput.files && photoInput.files[0];

    if (!isFirebaseReady()) {
        message.textContent = "Firebase is not connected. The record was not saved.";
        message.hidden = false;
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Saving…";
    message.hidden = true;

    try {
        const db = getFirebaseDB();
        let certificateURL = value("certificateURL");
        let certificateName = "";

        if (photo) {
            if (!photo.type.startsWith("image/")) {
                throw new Error("Choose an image file for the certificate photo.");
            }

            if (photo.size > 10 * 1024 * 1024) {
                throw new Error("Certificate photos must be smaller than 10 MB.");
            }

            const storage = getFirebaseStorage();
            if (!storage) {
                throw new Error("Firebase Storage is unavailable. The certificate photo was not uploaded.");
            }

            const safeFileName = photo.name.replace(/[^\w.-]/g, "_");
            const storagePath = `certificates/${encodeURIComponent(value("rollNo"))}/${Date.now()}_${safeFileName}`;
            const upload = await storage.ref().child(storagePath).put(photo, {
                contentType: photo.type
            });
            certificateURL = await upload.ref.getDownloadURL();
            certificateName = photo.name;
        }

        await db.collection("achievements").add({
            studentName: value("studentName"),
            rollNo: value("rollNo"),
            department: value("department"),
            achievementTitle: value("achievementTitle"),
            category: value("category"),
            level: value("level"),
            position: value("position"),
            eventName: value("eventName"),
            achievementDate: value("achievementDate"),
            certificateURL,
            certificateName,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        });

        form.reset();
        clearCertificatePhoto();
        dialog.close();
        await initializeDashboard();
        showDashboardMessage("Achievement saved successfully.", "success");
    } catch (error) {
        console.error("Could not save achievement:", error);
        message.textContent = error.message && (
            error.message.startsWith("Choose an image") ||
            error.message.startsWith("Certificate photos") ||
            error.message.startsWith("Firebase Storage")
        )
            ? error.message
            : error.code === "permission-denied"
            ? "Firebase rejected this save. Check your Firestore security rules and sign-in requirements."
            : error.code === "storage/unauthorized"
                ? "Firebase Storage denied the upload. Check your Storage security rules and sign-in requirements."
                : "The achievement could not be saved. Check your Firebase connection and Firestore/Storage rules, then try again.";
        message.hidden = false;
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Save achievement";
    }
}

function previewCertificatePhoto(event) {
    const file = event.target.files && event.target.files[0];
    const preview = document.getElementById("certificatePhotoPreview");
    const image = document.getElementById("certificatePhotoPreviewImage");
    const fileName = document.getElementById("certificatePhotoFileName");
    const message = document.getElementById("achievementFormMessage");

    if (!file) {
        clearCertificatePhoto();
        return;
    }

    if (!file.type.startsWith("image/")) {
        message.textContent = "Select an image file for the certificate photo.";
        message.hidden = false;
        event.target.value = "";
        clearCertificatePhoto();
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        message.textContent = "Certificate photos must be smaller than 10 MB.";
        message.hidden = false;
        event.target.value = "";
        clearCertificatePhoto();
        return;
    }

    if (certificatePhotoPreviewUrl) {
        URL.revokeObjectURL(certificatePhotoPreviewUrl);
    }

    certificatePhotoPreviewUrl = URL.createObjectURL(file);
    image.src = certificatePhotoPreviewUrl;
    fileName.textContent = file.name;
    preview.hidden = false;
    message.hidden = true;
}

function clearCertificatePhoto() {
    const input = document.getElementById("certificatePhotoInput");
    const preview = document.getElementById("certificatePhotoPreview");
    const image = document.getElementById("certificatePhotoPreviewImage");
    const fileName = document.getElementById("certificatePhotoFileName");

    if (certificatePhotoPreviewUrl) {
        URL.revokeObjectURL(certificatePhotoPreviewUrl);
        certificatePhotoPreviewUrl = null;
    }

    if (input) {
        input.value = "";
    }

    if (image) {
        image.removeAttribute("src");
    }

    if (fileName) {
        fileName.textContent = "";
    }

    if (preview) {
        preview.hidden = true;
    }
}


function exportDashboardReport() {

    if (dashboardAchievements.length === 0) {
        showDashboardMessage(
            "There are no live achievement records to export.",
            "error"
        );
        return;
    }

    const columns = [
        ["Student", "studentName"],
        ["Roll number", "rollNo"],
        ["Department", "department"],
        ["Achievement", "achievementTitle"],
        ["Category", "category"],
        ["Level", "level"],
        ["Position", "position"],
        ["Date", "achievementDate"],
        ["Certificate URL", "certificateURL"]
    ];

    const quote = value =>
        `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csv = [
        columns.map(([label]) => quote(label)).join(","),
        ...dashboardAchievements.map(achievement =>
            columns
                .map(([, key]) => quote(achievement[key]))
                .join(",")
        )
    ].join("\r\n");

    const url = URL.createObjectURL(
        new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" })
    );

    const link = document.createElement("a");
    link.href = url;
    link.download = "achievox-achievements.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showDashboardMessage("Achievement report exported.", "success");
}


/* =========================================================
   INITIALIZE DASHBOARD
   ========================================================= */

async function initializeDashboard() {

    try {

        showDashboardLoading();

        await loadDashboardData();

        updateDashboardCards();

        renderRecentAchievements();

        createDashboardCategoryChart();

        createDashboardLevelChart();

        renderDashboardGrowthChart();

        renderDepartmentPerformance();

        renderTopAchievers();

        updateDashboardDate();

        hideDashboardLoading();

    } catch (error) {

        console.error(
            "Dashboard error:",
            error
        );

        dashboardAchievements = [];
        updateDashboardElement("totalStudents", "—");
        updateDashboardElement("totalAchievements", "—");
        updateDashboardElement("totalCertificates", "—");
        updateDashboardElement("totalCategories", "—");
        renderRecentAchievements();
        renderTopAchievers();
        renderDepartmentPerformance();
        renderDashboardGrowthChart();
        hideDashboardLoading();
        showDashboardError(error);

    }

}


/* =========================================================
   LOAD FIRESTORE DATA
   ========================================================= */

async function loadDashboardData() {

    if (
        typeof firebase === "undefined" ||
        typeof isFirebaseReady !== "function" ||
        !isFirebaseReady()
    ) {

        dashboardAchievements = [];
        showDashboardError(
            new Error("Firebase is not configured."),
            true
        );
        return;

    }


    const db =
        firebase.firestore();


    const snapshot =
        await db
            .collection("achievements")
            .get();


    dashboardAchievements = [];


    snapshot.forEach(
        doc => {

            dashboardAchievements.push({

                id:
                    doc.id,

                ...doc.data()

            });

        }
    );


    /* Newest first */

    dashboardAchievements.sort(
        (a, b) => {

            const dateA =
                getAchievementTimestamp(
                    a
                );

            const dateB =
                getAchievementTimestamp(
                    b
                );


            return dateB - dateA;

        }
    );


    console.log(
        "Dashboard achievements:",
        dashboardAchievements
    );

}


/* =========================================================
   UPDATE DASHBOARD CARDS
   ========================================================= */

function updateDashboardCards() {

    const totalAchievements =
        dashboardAchievements.length;


    const students =
        new Set();


    const categories =
        new Set();


    const departments =
        new Set();


    dashboardAchievements.forEach(
        achievement => {

            if (
                achievement.rollNo
            ) {

                students.add(
                    achievement.rollNo
                );

            } else if (
                achievement.studentName
            ) {

                students.add(
                    achievement.studentName
                );

            }


            if (
                achievement.category
            ) {

                categories.add(
                    achievement.category
                );

            }


            if (
                achievement.department
            ) {

                departments.add(
                    achievement.department
                );

            }

        }
    );


    updateDashboardElement(
        "totalAchievements",
        totalAchievements
    );


    updateDashboardElement(
        "achievementCount",
        totalAchievements
    );


    updateDashboardElement(
        "totalStudents",
        students.size
    );


    updateDashboardElement(
        "studentCount",
        students.size
    );


    updateDashboardElement(
        "totalCategories",
        categories.size
    );


    updateDashboardElement(
        "categoryCount",
        categories.size
    );


    updateDashboardElement(
        "totalDepartments",
        departments.size
    );


    updateDashboardElement(
        "departmentCount",
        departments.size
    );


    /* Certificates */

    const certificates =
        dashboardAchievements.filter(
            achievement =>
                achievement.certificateURL
        ).length;


    updateDashboardElement(
        "totalCertificates",
        certificates
    );

    updateDashboardElement(
        "totalCategories",
        categories.size
    );


    updateDashboardElement(
        "certificateCount",
        certificates
    );

}


/* =========================================================
   RECENT ACHIEVEMENTS
   ========================================================= */

function renderRecentAchievements(searchTerm = "") {

    const container =
        document.getElementById(
            "recentAchievements"
        );


    const tableBody =
        document.getElementById(
            "recentAchievementTableBody"
        );


    const normalizedSearch = searchTerm.toLocaleLowerCase();
    const filteredAchievements = dashboardAchievements.filter(achievement => {
        if (!normalizedSearch) {
            return true;
        }

        return [
            achievement.studentName,
            achievement.rollNo,
            achievement.department,
            achievement.achievementTitle,
            achievement.category,
            achievement.level,
            achievement.certificateId
        ].some(value =>
            String(value || "")
                .toLocaleLowerCase()
                .includes(normalizedSearch)
        );
    });

    const data = filteredAchievements.slice(0, 5);


    /* ---------- Container Style ---------- */

    if (container) {

        if (data.length === 0) {

            container.innerHTML = `
                <div class="dashboard-data-empty">
                    ${normalizedSearch
                        ? "No matching achievement records were found."
                        : "No achievement records are available yet."}
                </div>
            `;

        } else {

            container.innerHTML =
                data.map(
                    (achievement, index) =>
                        createAchievementCard(
                            achievement,
                            index
                        )
                ).join("");

        }

    }


    /* ---------- Table Style ---------- */

    if (tableBody) {

        if (data.length === 0) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="7">
                        No achievements found.
                    </td>
                </tr>
            `;

            return;

        }


        tableBody.innerHTML =
            data.map(
                (achievement, index) => {

                    return `
                        <tr>

                            <td>
                                ${index + 1}
                            </td>

                            <td>
                                <strong>
                                    ${escapeDashboardHTML(
                                        achievement.studentName ||
                                        "-"
                                    )}
                                </strong>
                            </td>

                            <td>
                                ${escapeDashboardHTML(
                                    achievement.rollNo ||
                                    "-"
                                )}
                            </td>

                            <td>
                                ${escapeDashboardHTML(
                                    achievement.achievementTitle ||
                                    "-"
                                )}
                            </td>

                            <td>
                                <span class="dashboard-badge">
                                    ${escapeDashboardHTML(
                                        achievement.category ||
                                        "-"
                                    )}
                                </span>
                            </td>

                            <td>
                                ${escapeDashboardHTML(
                                    achievement.level ||
                                    "-"
                                )}
                            </td>

                            <td>
                                ${formatAchievementDate(
                                    achievement.achievementDate
                                )}
                            </td>

                        </tr>
                    `;

                }
            ).join("");

    }

}


/* =========================================================
   ACHIEVEMENT CARD
   ========================================================= */

function createAchievementCard(
    achievement,
    index
) {

    return `

        <div class="recent-achievement-card">

            <div class="recent-rank">
                ${index + 1}
            </div>

            <div class="recent-achievement-info">

                <h4>
                    ${escapeDashboardHTML(
                        achievement.studentName ||
                        "Unknown Student"
                    )}
                </h4>

                <p>
                    ${escapeDashboardHTML(
                        achievement.achievementTitle ||
                        "Achievement"
                    )}
                </p>

                <span>
                    ${escapeDashboardHTML(
                        achievement.category ||
                        "Other"
                    )}
                </span>

            </div>

            <div class="recent-achievement-level">

                ${escapeDashboardHTML(
                    achievement.level ||
                    "-"
                )}

            </div>

        </div>

    `;

}


function renderTopAchievers() {

    const container =
        document.getElementById("topAchieversList");

    if (!container) {
        return;
    }

    const studentTotals = new Map();

    dashboardAchievements.forEach(achievement => {
        const key = achievement.rollNo || achievement.studentName;

        if (!key) {
            return;
        }

        const student = studentTotals.get(key) || {
            name: achievement.studentName || key,
            rollNo: achievement.rollNo || "",
            department: achievement.department || "",
            count: 0
        };

        student.count += 1;

        if (!student.department && achievement.department) {
            student.department = achievement.department;
        }

        studentTotals.set(key, student);
    });

    const leaders = [...studentTotals.values()]
        .sort((first, second) => second.count - first.count)
        .slice(0, 4);

    if (leaders.length === 0) {
        container.innerHTML = `
            <div class="dashboard-data-empty">
                Student rankings will appear when live records are available.
            </div>
        `;
        return;
    }

    container.innerHTML = leaders.map((student, index) => {
        const initials = student.name
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map(part => part.charAt(0))
            .join("")
            .toUpperCase();

        const department = student.department
            ? `${escapeDashboardHTML(student.department)} · `
            : "";

        return `
            <div class="rank-item">
                <span class="rank ${index === 0 ? "first" : ""}">${index + 1}</span>
                <div class="rank-avatar">${escapeDashboardHTML(initials || "—")}</div>
                <div class="rank-info">
                    <strong>${escapeDashboardHTML(student.name)}</strong>
                    <small>${department}${student.count} achievements</small>
                </div>
                <b>${student.count}</b>
            </div>
        `;
    }).join("");
}


function renderDepartmentPerformance() {

    const container =
        document.getElementById("departmentPerformance");

    if (!container) {
        return;
    }

    const departmentTotals = new Map();

    dashboardAchievements.forEach(achievement => {
        const department = achievement.department?.trim();

        if (department) {
            departmentTotals.set(
                department,
                (departmentTotals.get(department) || 0) + 1
            );
        }
    });

    const departments = [...departmentTotals.entries()]
        .sort((first, second) => second[1] - first[1])
        .slice(0, 5);

    if (departments.length === 0) {
        container.innerHTML = `
            <div class="dashboard-data-empty">
                Department totals will appear when live records are available.
            </div>
        `;
        return;
    }

    const maximum = departments[0][1];

    container.innerHTML = departments.map(([name, total]) => `
        <div class="department">
            <div>
                <span>${escapeDashboardHTML(name)}</span>
                <b>${total.toLocaleString()}</b>
            </div>
            <div class="progress">
                <i style="width:${Math.round((total / maximum) * 100)}%"></i>
            </div>
        </div>
    `).join("");
}


function renderDashboardGrowthChart() {

    const canvas =
        document.getElementById("dashboardGrowthChart");

    const emptyState =
        document.getElementById("dashboardGrowthEmpty");

    if (!canvas || typeof Chart === "undefined") {
        return;
    }

    const now = new Date();
    const months = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(now.getFullYear(), now.getMonth() - 6 + index, 1);
        return {
            date,
            key: `${date.getFullYear()}-${date.getMonth()}`,
            label: date.toLocaleDateString("en", { month: "short" }),
            count: 0
        };
    });

    const monthCounts = new Map(months.map(month => [month.key, month]));

    dashboardAchievements.forEach(achievement => {
        const timestamp = getAchievementTimestamp(achievement);

        if (!timestamp) {
            return;
        }

        const date = new Date(timestamp);
        const month = monthCounts.get(`${date.getFullYear()}-${date.getMonth()}`);

        if (month) {
            month.count += 1;
        }
    });

    if (dashboardGrowthChart) {
        dashboardGrowthChart.destroy();
    }

    if (emptyState) {
        emptyState.hidden = dashboardAchievements.length > 0;
    }

    dashboardGrowthChart = new Chart(canvas.getContext("2d"), {
        type: "line",
        data: {
            labels: months.map(month => month.label),
            datasets: [{
                label: "Achievements",
                data: months.map(month => month.count),
                borderColor: "#d5bb7b",
                backgroundColor: "rgba(213, 187, 123, 0.12)",
                fill: true,
                tension: 0.38,
                pointRadius: 3,
                pointHoverRadius: 5,
                pointBackgroundColor: "#ead7a1",
                pointBorderColor: "#191b17",
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { color: "#77786f", font: { size: 10 } },
                    border: { display: false }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: "#77786f",
                        precision: 0,
                        font: { size: 10 }
                    },
                    grid: { color: "rgba(226, 213, 178, 0.08)" },
                    border: { display: false }
                }
            }
        }
    });
}


/* =========================================================
   CATEGORY CHART
   ========================================================= */

function createDashboardCategoryChart() {

    const canvas =
        document.getElementById(
            "categoryChart"
        );


    if (!canvas) {
        return;
    }


    if (
        typeof Chart ===
        "undefined"
    ) {

        console.error(
            "Chart.js is not loaded."
        );

        return;

    }


    const categoryCounts = {};


    dashboardAchievements.forEach(
        achievement => {

            const category =
                achievement.category ||
                "Other";


            categoryCounts[category] =
                (
                    categoryCounts[category] ||
                    0
                ) + 1;

        }
    );


    const labels =
        Object.keys(
            categoryCounts
        );


    const values =
        Object.values(
            categoryCounts
        );


    if (dashboardCategoryChart) {

        dashboardCategoryChart.destroy();

    }


    dashboardCategoryChart =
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

                    cutout:
                        "68%",

                    plugins: {

                        legend: {

                            position:
                                "bottom",

                            labels: {

                                color:
                                    "#dbeafe",

                                padding: 12,

                                usePointStyle:
                                    true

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

function createDashboardLevelChart() {

    const canvas =
        document.getElementById(
            "levelChart"
        );


    if (!canvas) {
        return;
    }


    if (
        typeof Chart ===
        "undefined"
    ) {
        return;
    }


    const levelCounts = {};


    dashboardAchievements.forEach(
        achievement => {

            const level =
                achievement.level ||
                "Other";


            levelCounts[level] =
                (
                    levelCounts[level] ||
                    0
                ) + 1;

        }
    );


    const labels =
        Object.keys(
            levelCounts
        );


    const values =
        Object.values(
            levelCounts
        );


    if (dashboardLevelChart) {

        dashboardLevelChart.destroy();

    }


    dashboardLevelChart =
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
                                "#3b82f6",

                            borderRadius:
                                8,

                            borderSkipped:
                                false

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

                                display:
                                    false

                            }

                        },

                        y: {

                            beginAtZero:
                                true,

                            ticks: {

                                color:
                                    "#cbd5e1",

                                precision:
                                    0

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
   DATE
   ========================================================= */

function updateDashboardDate() {

    const dateElement =
        document.getElementById(
            "dashboardDate"
        );


    if (!dateElement) {
        return;
    }


    const today =
        new Date();


    dateElement.textContent =
        today.toLocaleDateString(
            "en-IN",
            {

                weekday:
                    "long",

                day:
                    "numeric",

                month:
                    "long",

                year:
                    "numeric"

            }
        );

}


/* =========================================================
   REFRESH DASHBOARD
   ========================================================= */

async function refreshDashboard() {

    try {

        showDashboardLoading();


        await loadDashboardData();


        updateDashboardCards();

        renderRecentAchievements();

        createDashboardCategoryChart();

        createDashboardLevelChart();

        updateDashboardDate();


        hideDashboardLoading();


        showDashboardMessage(
            "Dashboard refreshed successfully.",
            "success"
        );


    } catch (error) {

        console.error(
            "Dashboard refresh error:",
            error
        );


        showDashboardMessage(
            "Unable to refresh dashboard.",
            "error"
        );


        hideDashboardLoading();

    }

}


/* =========================================================
   VIEW ALL ACHIEVEMENTS
   ========================================================= */

function viewAllAchievements() {

    window.location.href =
        "achievement.html";

}


/* =========================================================
   OPEN ANALYSIS
   ========================================================= */

function openAnalysis() {

    window.location.href =
        "analysis.html";

}


/* =========================================================
   GET TIMESTAMP
   ========================================================= */

function getAchievementTimestamp(
    achievement
) {

    if (
        achievement.createdAt &&
        typeof achievement.createdAt.toDate ===
            "function"
    ) {

        return achievement
            .createdAt
            .toDate()
            .getTime();

    }


    if (
        achievement.achievementDate
    ) {

        const date =
            new Date(
                achievement.achievementDate
            );


        if (!isNaN(date.getTime())) {

            return date.getTime();

        }

    }


    return 0;

}


/* =========================================================
   FORMAT DATE
   ========================================================= */

function formatAchievementDate(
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

        return "-";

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
   UPDATE ELEMENT
   ========================================================= */

function updateDashboardElement(
    id,
    value
) {

    const element =
        document.getElementById(
            id
        );


    if (element) {

        element.textContent =
            value;

    }

}


/* =========================================================
   LOADING
   ========================================================= */

function showDashboardLoading() {

    const loader =
        document.getElementById(
            "dashboardLoader"
        );


    if (loader) {

        loader.style.display =
            "flex";

    }

}


function hideDashboardLoading() {

    const loader =
        document.getElementById(
            "dashboardLoader"
        );


    if (loader) {

        loader.style.display =
            "none";

    }

}


/* =========================================================
   ERROR
   ========================================================= */

function showDashboardError(error, suppressConsole = false) {

    const loader =
        document.getElementById(
            "dashboardLoader"
        );

    const accessDenied =
        error && error.code === "permission-denied";

    const noticeText = accessDenied
        ? "Firebase is connected, but Firestore rules denied access. Check the project rules and sign-in requirements."
        : "Live achievement records could not be loaded. Check your Firebase setup and connection, then retry.";

    const message =
        document.getElementById("dashboardDataNotice") ||
        document.createElement("div");

    message.id = "dashboardDataNotice";
    message.className = "dashboard-data-notice";
    message.setAttribute("role", "status");
    message.innerHTML = `
        <span class="notice-mark" aria-hidden="true">i</span>
        <span>
            <strong>Achievement data is unavailable.</strong>
            ${noticeText}
        </span>
        <button type="button" onclick="initializeDashboard()">Retry</button>
    `;

    const hero = document.querySelector(".hero");

    if (hero && !message.parentElement) {
        hero.insertAdjacentElement("afterend", message);
    }

    if (loader) {

        loader.innerHTML = `

            <div class="dashboard-error">

                <div class="error-icon">
                    ⚠️
                </div>

                <h3>
                    Dashboard Unavailable
                </h3>

                <p>
                    ${noticeText}
                </p>

                <button
                    onclick="initializeDashboard()">
                    Retry
                </button>

            </div>

        `;

        loader.style.display =
            "flex";

    }

    if (error && !suppressConsole) {
        console.error("Dashboard data could not be loaded:", error);
    }

}


/* =========================================================
   MESSAGE
   ========================================================= */

function showDashboardMessage(
    message,
    type = "success"
) {

    let messageBox =
        document.getElementById(
            "dashboardMessage"
        );


    if (!messageBox) {

        messageBox =
            document.createElement(
                "div"
            );

        messageBox.id =
            "dashboardMessage";

        messageBox.className =
            "dashboard-message";


        document.body.appendChild(
            messageBox
        );

    }


    messageBox.textContent =
        message;


    messageBox.className =
        `dashboard-message ${type} show`;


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
   ESCAPE HTML
   ========================================================= */

function escapeDashboardHTML(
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
   GLOBAL FUNCTIONS
   ========================================================= */

window.initializeDashboard =
    initializeDashboard;

window.loadDashboardData =
    loadDashboardData;

window.refreshDashboard =
    refreshDashboard;

window.viewAllAchievements =
    viewAllAchievements;

window.openAnalysis =
    openAnalysis;