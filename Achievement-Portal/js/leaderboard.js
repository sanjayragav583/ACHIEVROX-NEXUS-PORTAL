/* =========================================================
   ACHIEVOX NEXUS
   Achievement Intelligence Command Center
   LEADERBOARD.JS
   Student Achievement Leaderboard
   Firebase Firestore
   ========================================================= */


/* =========================================================
   GLOBAL DATA
   ========================================================= */

let leaderboardData = [];

let currentLeaderboardData = [];

let leaderboardSortMode = "achievements";


/* =========================================================
   DOM READY
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        initializeLeaderboard();

    }
);


/* =========================================================
   INITIALIZE
   ========================================================= */

async function initializeLeaderboard() {

    try {

        showLeaderboardLoading();

        await loadLeaderboardData();

        buildLeaderboard();

        renderLeaderboard();

        renderTopStudents();

        updateLeaderboardStats();

        hideLeaderboardLoading();

    } catch (error) {

        console.error(
            "Leaderboard initialization error:",
            error
        );

        showLeaderboardError();

    }

}


/* =========================================================
   LOAD FIRESTORE DATA
   ========================================================= */

async function loadLeaderboardData() {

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


    const achievements = [];


    snapshot.forEach(
        doc => {

            achievements.push({

                id:
                    doc.id,

                ...doc.data()

            });

        }
    );


    leaderboardData =
        aggregateStudentAchievements(
            achievements
        );


    currentLeaderboardData =
        [...leaderboardData];


    console.log(
        "Leaderboard:",
        leaderboardData
    );

}


/* =========================================================
   AGGREGATE STUDENTS
   ========================================================= */

function aggregateStudentAchievements(
    achievements
) {

    const students = {};


    achievements.forEach(
        achievement => {

            const rollNo =
                String(
                    achievement.rollNo ||
                    ""
                ).trim();


            const studentName =
                String(
                    achievement.studentName ||
                    "Unknown Student"
                ).trim();


            /*
             * Use Roll No as primary identifier.
             * If Roll No is missing, use student name.
             */

            const key =
                rollNo ||
                studentName
                    .toLowerCase();


            if (!students[key]) {

                students[key] = {

                    studentName:
                        studentName,

                    rollNo:
                        rollNo || "-",

                    department:
                        achievement.department ||
                        "-",

                    achievements:
                        0,

                    certificates:
                        0,

                    categories:
                        new Set(),

                    levels:
                        new Set(),

                    positions:
                        [],

                    achievementList:
                        []

                };

            }


            const student =
                students[key];


            student.achievements++;


            if (
                achievement.certificateURL
            ) {

                student.certificates++;

            }


            if (
                achievement.category
            ) {

                student.categories.add(
                    achievement.category
                );

            }


            if (
                achievement.level
            ) {

                student.levels.add(
                    achievement.level
                );

            }


            if (
                achievement.position
            ) {

                student.positions.push(
                    achievement.position
                );

            }


            student.achievementList.push(
                achievement
            );

        }
    );


    return Object.values(
        students
    )
    .map(
        student => {

            return {

                ...student,

                categories:
                    student.categories.size,

                levels:
                    student.levels.size,

                score:
                    calculateStudentScore(
                        student
                    )

            };

        }
    )
    .sort(
        (a, b) =>
            b.score - a.score
    );

}


/* =========================================================
   CALCULATE SCORE
   ========================================================= */

function calculateStudentScore(
    student
) {

    /*
     * Basic scoring system:
     *
     * Achievement = 10 points
     * Certificate = 2 points
     * Category    = 3 points
     * Level       = 5 points
     *
     * Position bonus:
     * 1st = +10
     * 2nd = +7
     * 3rd = +5
     */

    let score =
        student.achievements *
        10;


    score +=
        student.certificates *
        2;


    score +=
        student.categories *
        3;


    score +=
        student.levels *
        5;


    student.positions.forEach(
        position => {

            const normalized =
                String(
                    position
                )
                .toLowerCase()
                .trim();


            if (
                normalized.includes(
                    "1"
                ) ||
                normalized.includes(
                    "first"
                ) ||
                normalized.includes(
                    "winner"
                ) ||
                normalized.includes(
                    "gold"
                )
            ) {

                score += 10;

            } else if (
                normalized.includes(
                    "2"
                ) ||
                normalized.includes(
                    "second"
                ) ||
                normalized.includes(
                    "silver"
                )
            ) {

                score += 7;

            } else if (
                normalized.includes(
                    "3"
                ) ||
                normalized.includes(
                    "third"
                ) ||
                normalized.includes(
                    "bronze"
                )
            ) {

                score += 5;

            }

        }
    );


    return score;

}


/* =========================================================
   RENDER LEADERBOARD
   ========================================================= */

function renderLeaderboard() {

    const tableBody =
        document.getElementById(
            "leaderboardTableBody"
        );


    if (!tableBody) {
        return;
    }


    if (
        currentLeaderboardData.length ===
        0
    ) {

        tableBody.innerHTML = `

            <tr>

                <td
                    colspan="8"
                    class="empty-leaderboard">

                    🏆 No leaderboard data available.

                </td>

            </tr>

        `;

        return;

    }


    tableBody.innerHTML =
        currentLeaderboardData
            .map(
                (student, index) => {

                    const rank =
                        index + 1;


                    return `

                        <tr>

                            <td>

                                ${getRankHTML(
                                    rank
                                )}

                            </td>


                            <td>

                                <div
                                    class="leaderboard-student">

                                    <div
                                        class="student-avatar">

                                        ${getInitials(
                                            student.studentName
                                        )}

                                    </div>

                                    <div>

                                        <strong>

                                            ${escapeLeaderboardHTML(
                                                student.studentName
                                            )}

                                        </strong>

                                        <small>

                                            ${escapeLeaderboardHTML(
                                                student.rollNo
                                            )}

                                        </small>

                                    </div>

                                </div>

                            </td>


                            <td>

                                ${escapeLeaderboardHTML(
                                    student.department
                                )}

                            </td>


                            <td>

                                <span
                                    class="achievement-count-badge">

                                    ${student.achievements}

                                </span>

                            </td>


                            <td>

                                ${student.certificates}

                            </td>


                            <td>

                                ${student.categories}

                            </td>


                            <td>

                                <strong
                                    class="leaderboard-score">

                                    ${student.score}

                                </strong>

                            </td>


                            <td>

                                <span
                                    class="rank-status rank-${getRankClass(
                                        rank
                                    )}">

                                    ${getRankLabel(
                                        rank
                                    )}

                                </span>

                            </td>

                        </tr>

                    `;

                }
            )
            .join("");

}


/* =========================================================
   TOP STUDENTS / PODIUM
   ========================================================= */

function renderTopStudents() {

    const topStudents =
        leaderboardData.slice(
            0,
            3
        );


    const podium =
        document.getElementById(
            "leaderboardPodium"
        );


    if (!podium) {
        return;
    }


    if (
        topStudents.length ===
        0
    ) {

        podium.innerHTML = `

            <div class="empty-podium">

                🏆

                <p>
                    No students available.
                </p>

            </div>

        `;

        return;

    }


    const positions = [

        1,
        0,
        2

    ];


    podium.innerHTML =
        positions
            .map(
                position => {

                    const student =
                        topStudents[position];


                    if (!student) {

                        return "";

                    }


                    const rank =
                        position + 1;


                    return `

                        <div
                            class="podium-item rank-${rank}">

                            <div
                                class="podium-avatar">

                                ${getInitials(
                                    student.studentName
                                )}

                            </div>


                            <div
                                class="podium-rank">

                                ${getRankIcon(
                                    rank
                                )}

                            </div>


                            <h3>

                                ${escapeLeaderboardHTML(
                                    student.studentName
                                )}

                            </h3>


                            <p>

                                ${escapeLeaderboardHTML(
                                    student.department
                                )}

                            </p>


                            <div
                                class="podium-score">

                                ${student.score}
                                <span>
                                    points
                                </span>

                            </div>


                            <div
                                class="podium-achievements">

                                ${student.achievements}
                                Achievements

                            </div>

                        </div>

                    `;

                }
            )
            .join("");

}


/* =========================================================
   SEARCH
   ========================================================= */

function searchLeaderboard(
    query
) {

    const searchInput =
        document.getElementById(
            "leaderboardSearch"
        );


    if (
        query === undefined &&
        searchInput
    ) {

        query =
            searchInput.value;

    }


    query =
        String(
            query || ""
        )
        .toLowerCase()
        .trim();


    if (!query) {

        currentLeaderboardData =
            [...leaderboardData];

        renderLeaderboard();

        return;

    }


    currentLeaderboardData =
        leaderboardData.filter(
            student => {

                const searchableText = `

                    ${student.studentName}

                    ${student.rollNo}

                    ${student.department}

                `.toLowerCase();


                return searchableText
                    .includes(
                        query
                    );

            }
        );


    renderLeaderboard();

}


/* =========================================================
   SORT LEADERBOARD
   ========================================================= */

function sortLeaderboard(
    mode = "achievements"
) {

    leaderboardSortMode =
        mode;


    currentLeaderboardData.sort(
        (a, b) => {

            switch (mode) {

                case "score":

                    return (
                        b.score -
                        a.score
                    );


                case "achievements":

                    return (
                        b.achievements -
                        a.achievements
                    );


                case "certificates":

                    return (
                        b.certificates -
                        a.certificates
                    );


                case "name":

                    return a.studentName
                        .localeCompare(
                            b.studentName
                        );


                default:

                    return (
                        b.score -
                        a.score
                    );

            }

        }
    );


    renderLeaderboard();

}


/* =========================================================
   STATS
   ========================================================= */

function updateLeaderboardStats() {

    const totalStudents =
        leaderboardData.length;


    const totalAchievements =
        leaderboardData.reduce(
            (total, student) =>
                total +
                student.achievements,
            0
        );


    const totalCertificates =
        leaderboardData.reduce(
            (total, student) =>
                total +
                student.certificates,
            0
        );


    const highestScore =
        leaderboardData.length
            ? leaderboardData[0].score
            : 0;


    updateLeaderboardElement(
        "leaderboardStudents",
        totalStudents
    );


    updateLeaderboardElement(
        "leaderboardAchievements",
        totalAchievements
    );


    updateLeaderboardElement(
        "leaderboardCertificates",
        totalCertificates
    );


    updateLeaderboardElement(
        "highestScore",
        highestScore
    );

}


/* =========================================================
   RANK HTML
   ========================================================= */

function getRankHTML(
    rank
) {

    if (rank === 1) {

        return `
            <span class="rank-number gold">
                🥇
            </span>
        `;

    }


    if (rank === 2) {

        return `
            <span class="rank-number silver">
                🥈
            </span>
        `;

    }


    if (rank === 3) {

        return `
            <span class="rank-number bronze">
                🥉
            </span>
        `;

    }


    return `

        <span class="rank-number">

            #${rank}

        </span>

    `;

}


/* =========================================================
   RANK ICON
   ========================================================= */

function getRankIcon(
    rank
) {

    if (rank === 1) {

        return "🥇";

    }


    if (rank === 2) {

        return "🥈";

    }


    if (rank === 3) {

        return "🥉";

    }


    return `#${rank}`;

}


/* =========================================================
   RANK LABEL
   ========================================================= */

function getRankLabel(
    rank
) {

    if (rank === 1) {

        return "Champion";

    }


    if (rank === 2) {

        return "Runner Up";

    }


    if (rank === 3) {

        return "Top 3";

    }


    if (rank <= 10) {

        return "Top 10";

    }


    return "Ranked";

}


/* =========================================================
   RANK CLASS
   ========================================================= */

function getRankClass(
    rank
) {

    if (rank === 1) {

        return "first";

    }


    if (rank === 2) {

        return "second";

    }


    if (rank === 3) {

        return "third";

    }


    return "normal";

}


/* =========================================================
   INITIALS
   ========================================================= */

function getInitials(
    name
) {

    if (!name) {
        return "A";
    }


    const words =
        String(name)
            .trim()
            .split(/\s+/);


    if (words.length === 1) {

        return words[0]
            .substring(0, 2)
            .toUpperCase();

    }


    return (
        words[0][0] +
        words[words.length - 1][0]
    ).toUpperCase();

}


/* =========================================================
   UPDATE ELEMENT
   ========================================================= */

function updateLeaderboardElement(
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
   REFRESH
   ========================================================= */

async function refreshLeaderboard() {

    try {

        showLeaderboardLoading();


        await loadLeaderboardData();


        buildLeaderboard();

        renderLeaderboard();

        renderTopStudents();

        updateLeaderboardStats();


        hideLeaderboardLoading();


        showLeaderboardMessage(
            "Leaderboard refreshed successfully.",
            "success"
        );


    } catch (error) {

        console.error(
            "Leaderboard refresh error:",
            error
        );


        hideLeaderboardLoading();


        showLeaderboardMessage(
            "Unable to refresh leaderboard.",
            "error"
        );

    }

}


/* =========================================================
   BUILD LEADERBOARD
   ========================================================= */

function buildLeaderboard() {

    leaderboardData =
        [...leaderboardData]
            .sort(
                (a, b) =>
                    b.score - a.score
            );


    currentLeaderboardData =
        [...leaderboardData];

}


/* =========================================================
   LOADING
   ========================================================= */

function showLeaderboardLoading() {

    const loader =
        document.getElementById(
            "leaderboardLoader"
        );


    if (loader) {

        loader.style.display =
            "flex";

    }

}


function hideLeaderboardLoading() {

    const loader =
        document.getElementById(
            "leaderboardLoader"
        );


    if (loader) {

        loader.style.display =
            "none";

    }

}


/* =========================================================
   ERROR
   ========================================================= */

function showLeaderboardError() {

    const loader =
        document.getElementById(
            "leaderboardLoader"
        );


    if (loader) {

        loader.innerHTML = `

            <div class="leaderboard-error">

                <div>
                    ⚠️
                </div>

                <h3>
                    Leaderboard Unavailable
                </h3>

                <p>
                    Unable to load student achievements.
                </p>

                <button
                    onclick="initializeLeaderboard()">

                    Retry

                </button>

            </div>

        `;


        loader.style.display =
            "flex";

    }

}


/* =========================================================
   MESSAGE
   ========================================================= */

function showLeaderboardMessage(
    message,
    type = "success"
) {

    let box =
        document.getElementById(
            "leaderboardMessage"
        );


    if (!box) {

        box =
            document.createElement(
                "div"
            );


        box.id =
            "leaderboardMessage";


        box.className =
            "leaderboard-message";


        document.body.appendChild(
            box
        );

    }


    box.textContent =
        message;


    box.className =
        `leaderboard-message ${type} show`;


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
   ESCAPE HTML
   ========================================================= */

function escapeLeaderboardHTML(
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
   SEARCH EVENT
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        const searchInput =
            document.getElementById(
                "leaderboardSearch"
            );


        if (searchInput) {

            searchInput.addEventListener(
                "input",
                () => {

                    searchLeaderboard(
                        searchInput.value
                    );

                }
            );

        }


        const sortSelect =
            document.getElementById(
                "leaderboardSort"
            );


        if (sortSelect) {

            sortSelect.addEventListener(
                "change",
                () => {

                    sortLeaderboard(
                        sortSelect.value
                    );

                }
            );

        }

    }
);


/* =========================================================
   GLOBAL FUNCTIONS
   ========================================================= */

window.initializeLeaderboard =
    initializeLeaderboard;

window.loadLeaderboardData =
    loadLeaderboardData;

window.searchLeaderboard =
    searchLeaderboard;

window.sortLeaderboard =
    sortLeaderboard;

window.refreshLeaderboard =
    refreshLeaderboard;

window.renderLeaderboard =
    renderLeaderboard;

window.renderTopStudents =
    renderTopStudents;