/* =========================================================
   DR. BABASAHEB AMBEDKAR GOVERNMENT BOYS HOSTEL
   PREMIUM ADMIN DASHBOARD
   BACKEND CONNECTED JAVASCRIPT
   ========================================================= */

"use strict";

/* =========================================================
   CONFIGURATION
   ========================================================= */

const API_BASE_URL =
    ["localhost", "127.0.0.1"].includes(window.location.hostname)
        ? "http://localhost:7000"
        : "https://hostel-website-m9qe.onrender.com";
        
const state = {
    currentSection: "dashboard",
    loading: false,
    cache: {
        students: [],
        applications: [],
        rooms: [],
        complaints: []
    }
};


/* =========================================================
   DOM HELPERS
   ========================================================= */

const $ = (selector, parent = document) =>
    parent.querySelector(selector);

const $$ = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];


/* =========================================================
   DOM READY
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    initializeDashboard();

});


/* =========================================================
   INITIALIZE
   ========================================================= */
function initializeDashboard() {

    console.log(
        "INITIALIZE DASHBOARD CALLED"
    );

       setupNavigation();
    setupMobileSidebar();
    setupButtons();
    setupChangePassword();
    setupModals();
    setupForms();
    setupApplicationActions();
    setupStudentActions();
    setupRoomActions();
    setCurrentDate();

    protectDashboard();

}

/* =========================================================
   AUTHENTICATION
   ========================================================= */

function getAdminToken() {

    return (
        localStorage.getItem("adminToken") ||
        sessionStorage.getItem("adminToken") ||
        ""
    );

}


function protectDashboard() {

    const token = getAdminToken();

    if (!token) {

        redirectToLogin();

        return;

    }

    verifyAdminToken();

}
async function verifyAdminToken() {

    try {

        const result = await apiRequest(
            "/api/admin/verify",
            {
                method: "GET"
            },
            false
        );

        console.log("ADMIN VERIFIED:", result);

console.log(
    "🔥 VERIFY ADMIN → OPENING DASHBOARD"
);

showSection("dashboard");

await loadDashboard();
        
        console.log("DASHBOARD LOADED SUCCESSFULLY");

        // Hide page loader
        const pageLoader = document.getElementById("pageLoader");

        if (pageLoader) {
            pageLoader.style.display = "none";
        }

        // Show dashboard application
        const adminApp = document.getElementById("adminApp");

        if (adminApp) {
            adminApp.style.visibility = "visible";
            adminApp.style.opacity = "1";
        }

    } catch (error) {

        console.error(
            "Admin verification failed:",
            error
        );

        const pageLoader = document.getElementById("pageLoader");

        if (pageLoader) {
            pageLoader.style.display = "none";
        }

        clearAdminToken();

        redirectToLogin();
    }
}

 

/* =========================================================
   LOGIN REDIRECT
   ========================================================= */

function redirectToLogin() {

    if (
        window.location.pathname.endsWith(
            "admin-login.html"
        )
    ) {
        return;
    }

    window.location.href = "admin.html";

}


function clearAdminToken() {

    localStorage.removeItem("adminToken");
    sessionStorage.removeItem("adminToken");

}


/* =========================================================
   NAVIGATION
   ========================================================= */
function setupNavigation() {

    const navItems = document.querySelectorAll(
        "[data-section]"
    );

    navItems.forEach(function (item) {

        item.addEventListener("click", function (event) {

            event.preventDefault();

            const sectionName =
                item.getAttribute("data-section");

            if (!sectionName) {
                return;
            }

            console.log(
                "SECTION CLICKED:",
                sectionName
            );

            showSection(sectionName);

            // Mobile वर sidebar बंद
            const sidebar =
                document.getElementById("adminSidebar");

            const overlay =
                document.getElementById("sidebarOverlay");

            if (sidebar) {
                sidebar.classList.remove("open");
            }

            if (overlay) {
                overlay.classList.remove("active");
            }
        });
    });
}


/* =========================================================
   LOAD HOSTEL REPORTS
========================================================= */

async function loadReports() {

    console.log(
        "📊 REPORTS LOAD START"
    );

    try {

        const [
            studentsResponse,
            applicationsResponse,
            roomsResponse
        ] = await Promise.all([

            apiRequest(
                "/api/students"
            ),

            apiRequest(
                "/api/applications"
            ),

            apiRequest(
                "/api/rooms"
            )

        ]);


        /* =================================================
           GET DATA
        ================================================= */

        const students =
            Array.isArray(
                studentsResponse?.students
            )
                ? studentsResponse.students
                : [];


        const applications =
            Array.isArray(
                applicationsResponse?.applications
            )
                ? applicationsResponse.applications
                : [];


        const rooms =
            Array.isArray(
                roomsResponse?.rooms
            )
                ? roomsResponse.rooms
                : [];


        console.log(
            "📊 REPORT STUDENTS:",
            students
        );

        console.log(
            "📊 REPORT APPLICATIONS:",
            applications
        );

        console.log(
            "📊 REPORT ROOMS:",
            rooms
        );


        /* =================================================
           STUDENT COUNT
        ================================================= */

        const studentCount =
            students.length;


        const studentCountElement =
            document.getElementById(
                "reportStudentCount"
            );


        if (studentCountElement) {

            studentCountElement.textContent =
                studentCount;

        }


        /* =================================================
           APPLICATION COUNT
        ================================================= */

        const applicationCount =
            applications.length;


        const applicationCountElement =
            document.getElementById(
                "reportApplicationCount"
            );


        if (applicationCountElement) {

            applicationCountElement.textContent =
                applicationCount;

        }


        /* =================================================
           ROOM COUNT
        ================================================= */

        const roomCount =
            rooms.length;


        const roomCountElement =
            document.getElementById(
                "reportRoomCount"
            );


        if (roomCountElement) {

            roomCountElement.textContent =
                roomCount;

        }


        /* =================================================
           AVAILABLE BEDS
        ================================================= */

        let availableBeds = 0;


        rooms.forEach(
            function (room) {

                const capacity =
                    Number(
                        room.capacity ||
                        room.total_capacity ||
                        room.beds ||
                        room.total_beds ||
                        0
                    );


                const occupied =
                    Number(
                        room.occupied ||
                        room.occupied_beds ||
                        room.occupiedBeds ||
                        0
                    );


                availableBeds +=
                    Math.max(
                        capacity - occupied,
                        0
                    );

            }
        );


        const availableBedsElement =
            document.getElementById(
                "reportAvailableBeds"
            );


        if (availableBedsElement) {

            availableBedsElement.textContent =
                availableBeds;

        }


        /* =================================================
           APPLICATION STATUS COUNTS
        ================================================= */

        let pending = 0;
let underReview = 0;
let approved = 0;
let rejected = 0;
let admitted = 0;

        applications.forEach(
            function (application) {

                const status =
                    String(
                        application.status ||
                        ""
                    )
                    .trim()
                    .toLowerCase();


                if (
                    status === "pending"
                ) {

                    pending++;

                }


                else if (
                    status === "under review"
                ) {

                    underReview++;

                }


                else if (
                    status === "approved"
                ) {

                    approved++;

                }


                else if (
                    status === "rejected"
                ) {

                    rejected++;

                }

                else if (
    status === "admitted"
) {

    admitted++;

}

            }
        );


        /* =================================================
           UPDATE STATUS CARDS
        ================================================= */

        const pendingElement =
            document.getElementById(
                "reportPendingApplications"
            );


        if (pendingElement) {

            pendingElement.textContent =
                pending;

        }


        const reviewElement =
            document.getElementById(
                "reportReviewApplications"
            );


        if (reviewElement) {

            reviewElement.textContent =
                underReview;

        }


        const approvedElement =
            document.getElementById(
                "reportApprovedApplications"
            );


        if (approvedElement) {

            approvedElement.textContent =
                approved;

        }


        const rejectedElement =
            document.getElementById(
                "reportRejectedApplications"
            );


        if (rejectedElement) {

            rejectedElement.textContent =
                rejected;

        }

        const admittedElement =
    document.getElementById(
        "reportAdmittedApplications"
    );


if (admittedElement) {

    admittedElement.textContent =
        admitted;

}


     console.log(
    "📊 REPORTS LOAD COMPLETE",
    {
        studentCount,
        applicationCount,
        roomCount,
        availableBeds,
        pending,
        underReview,
        approved,
        rejected,
        admitted
    }
);

    } catch (error) {

        console.error(
            "❌ REPORTS LOAD ERROR:",
            error
        );

    }

}

function showSection(sectionName) {

    console.log(
        "🔥 SHOW SECTION CALLED:",
        sectionName
    );

    console.trace(
        "🔥 WHO CALLED SHOW SECTION?"
    );

    console.log(
        "OPENING SECTION:",
        sectionName
    );
    
    // =====================================================
    // SECTION ID MAP
    // =====================================================
const sectionMap = {
    dashboard: "sectionDashboard",
    applications: "sectionApplications",
    students: "sectionStudents",
    rooms: "sectionRooms",
    complaints: "sectionComplaints",
    notices: "sectionNotices",
    reports: "sectionReports",
    settings: "sectionSettings",
    "student-documents": "sectionStudentDocuments"
};

    // =====================================================
    // CLOSE ALL SECTIONS
    // =====================================================

    document.querySelectorAll(
        ".dashboard-section, .admin-section"
    ).forEach(function (section) {

        section.classList.remove("active");

    });


    // =====================================================
    // FIND SELECTED SECTION
    // =====================================================

    const sectionId = sectionMap[sectionName];

    if (!sectionId) {

        console.error(
            "Unknown section:",
            sectionName
        );

        return;
    }


    const targetSection =
        document.getElementById(sectionId);


    if (!targetSection) {

        console.error(
            "SECTION NOT FOUND:",
            sectionId
        );

        return;
    }


    // =====================================================
    // OPEN SELECTED SECTION
    // =====================================================

    targetSection.classList.add("active");


    // =====================================================
    // UPDATE SIDEBAR ACTIVE BUTTON
    // =====================================================

    document.querySelectorAll(
        ".sidebar-nav-item"
    ).forEach(function (item) {

        item.classList.remove("active");

    });


    const activeNav =
        document.querySelector(
            `[data-section="${sectionName}"]`
        );


    if (activeNav) {
        activeNav.classList.add("active");
    }


    // =====================================================
    // SAVE CURRENT SECTION
    // =====================================================

    state.currentSection = sectionName;


    // =====================================================
    // LOAD SECTION DATA
    // =====================================================

    if (sectionName === "dashboard") {

        loadDashboard();

    }


    if (sectionName === "students") {

        loadStudents();

    }


    if (sectionName === "applications") {

        loadApplications();

    }


    if (sectionName === "rooms") {

        loadRooms();

    }


    if (sectionName === "complaints") {

        loadComplaints();

    }


    // Notices
    if (sectionName === "notices") {

        if (typeof loadNotices === "function") {
            loadNotices();
        }

    }


    // Reports
if (sectionName === "reports") {

    if (typeof loadReports === "function") {
        loadReports();
    }

}


// Student Documents
if (sectionName === "student-documents") {

    if (
        typeof loadAdminStudentDocuments ===
        "function"
    ) {
        loadAdminStudentDocuments();
    }

}

    console.log(
        "SECTION OPENED:",
        sectionId
    );
}
  
document.addEventListener("click", function (event) {

    const targetButton =
        event.target.closest("[data-section-target]");

    if (!targetButton) {
        return;
    }

    event.preventDefault();

    const sectionName =
        targetButton.getAttribute("data-section-target");

    if (!sectionName) {
        return;
    }

    console.log(
        "QUICK ACTION:",
        sectionName
    );

    showSection(sectionName);
});
  
   
/* =========================================================
   ACTIVE NAVIGATION
   ========================================================= */

function updateActiveNavigation(
    sectionName
) {

    $$("[data-section-target]")
        .forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.sectionTarget ===
                sectionName
            );

        });

}


/* =========================================================
   PAGE TITLE
   ========================================================= */

function updatePageTitle(
    sectionName
) {

    const pageTitle =
        $("#pageTitle");

    if (!pageTitle) {
        return;
    }


    const titles = {

        dashboard:
            "Dashboard Overview",

        applications:
            "Applications",

        students:
            "Admitted Students",

        rooms:
            "Rooms & Beds",

        complaints:
            "Complaints",

        notices:
            "Notices",

              reports:
            "Reports",

        settings:
            "Account Settings"
    };


    pageTitle.textContent =
        titles[sectionName] ||
        "Hostel Administration";

}


/* =========================================================
   MOBILE SIDEBAR
   ========================================================= */

function setupMobileSidebar() {

    const sidebar = $("#adminSidebar");
    const toggle = $("#sidebarToggle");
    const overlay = $("#sidebarOverlay");

    if (toggle) {

        toggle.addEventListener("click", event => {

            event.preventDefault();

            if (!sidebar) {
                return;
            }

            sidebar.classList.toggle("open");

            document.body.classList.toggle(
                "sidebar-open",
                sidebar.classList.contains("open")
            );

        });

    }

    if (overlay) {

        overlay.addEventListener(
            "click",
            closeMobileSidebar
        );

    }

    // Mobile: sidebar chya baher click kelyavar close
    document.addEventListener("click", event => {

        if (
            !sidebar ||
            !sidebar.classList.contains("open")
        ) {
            return;
        }

        if (
            !sidebar.contains(event.target) &&
            toggle &&
            !toggle.contains(event.target)
        ) {
            closeMobileSidebar();
        }

    });

}


function closeMobileSidebar() {

    const sidebar = $("#adminSidebar");

    if (sidebar) {
        sidebar.classList.remove("open");
    }

    document.body.classList.remove("sidebar-open");

}


/* =========================================================
   ADMIN CHANGE PASSWORD
========================================================= */

function setupChangePassword() {

    const passwordForm =
        document.getElementById("changePasswordForm");

    if (
        !passwordForm ||
        passwordForm.dataset.ready === "true"
    ) {
        return;
    }

    passwordForm.dataset.ready = "true";

    passwordForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            const currentPassword =
                document.getElementById("currentPassword").value;

            const newPassword =
                document.getElementById("newPassword").value;

            const confirmPassword =
                document.getElementById("confirmPassword").value;

            const message =
                document.getElementById("passwordChangeMessage");

            const button =
                document.getElementById("changePasswordBtn");

            if (newPassword.length < 8) {
                message.textContent =
                    "New password must be at least 8 characters.";

                return;
            }

            if (newPassword !== confirmPassword) {
                message.textContent =
                    "New passwords do not match.";

                return;
            }

            button.disabled = true;
            button.textContent = "Updating...";

            message.textContent = "";

            try {

               const result = await apiRequest(
    "/api/admin/change-password",
    {
        method: "POST",
        body: JSON.stringify({
            currentPassword,
            newPassword,
            confirmPassword
        })
    },
    false
);

                message.textContent =
                    result.message || "Password changed successfully.";

                passwordForm.reset();

            } catch (error) {

                message.textContent =
                    error.message || "Unable to change password.";

            } finally {

                button.disabled = false;
                button.textContent = "🔒 Update Password";

            }

        }
    );

}


/* =========================================================
   BUTTONS
   ========================================================= */

function setupButtons() {

    const logoutButton =
        $("#logoutBtn");

    if (logoutButton) {

        logoutButton.addEventListener(
            "click",
            handleLogout
        );

    }


    const refreshButton =
        $("#refreshDashboard");

    if (refreshButton) {

        refreshButton.addEventListener(
            "click",
            async event => {

                event.preventDefault();

                await loadSectionData(
                    state.currentSection,
                    true
                );

            }
        );

    }

}


function handleLogout(event) {

    if (event) {
        event.preventDefault();
    }

    clearAdminToken();

    window.location.href =
        "admin.html";

}

    
/* =========================================================
   API REQUEST
========================================================= */

async function apiRequest(
    endpoint,
    options = {},
    redirectOn401 = true
) {

    console.log(
        "API REQUEST START:",
        endpoint
    );


    const token =
        getAdminToken();


    const headers = {
        ...(options.headers || {})
    };


    /*
       Add JSON content type only when
       body is not FormData.
    */

    if (
        options.body &&
        !(options.body instanceof FormData)
    ) {

        headers["Content-Type"] =
            "application/json";

    }


    if (token) {

        headers.Authorization =
            `Bearer ${token}`;

    }


    console.log(
        "API REQUEST URL:",
        `${API_BASE_URL}${endpoint}`
    );

    console.log(
        "API REQUEST HEADERS:",
        headers
    );


    let response;

    try {

        console.log(
            "FETCH START"
        );


        response =
            await fetch(
                `${API_BASE_URL}${endpoint}`,
                {
                    ...options,
                    headers
                }
            );


        console.log(
            "FETCH RESPONSE RECEIVED:",
            response.status
        );

    } catch (error) {

        console.error(
            "FETCH ERROR:",
            error
        );

        throw new Error(
            "Backend server is not reachable."
        );

    }


    let data = null;

    try {

        console.log(
            "RESPONSE JSON PARSING START"
        );


        data =
            await response.json();


        console.log(
            "RESPONSE JSON PARSED:",
            data
        );

    } catch (error) {

        console.warn(
            "RESPONSE JSON PARSE FAILED:",
            error
        );

        data = null;

    }


    console.log(
        "API RESPONSE STATUS:",
        response.status
    );


    if (
        response.status === 401 ||
        response.status === 403
    ) {

        console.warn(
            "AUTH ERROR:",
            response.status
        );


        if (redirectOn401) {

            clearAdminToken();

            redirectToLogin();

        }


        throw new Error(
            data?.message ||
            "Authentication expired."
        );

    }


    if (!response.ok) {

        throw new Error(
            data?.message ||
            `Request failed (${response.status})`
        );

    }


    console.log(
        "API REQUEST SUCCESS:",
        endpoint
    );


    return data;

}

/* =========================================================
   LOAD SECTION DATA
   ========================================================= */

async function loadSectionData(
    sectionName,
    forceRefresh = false
) {

    if (state.loading && !forceRefresh) {
        return;
    }


    state.loading = true;


    try {

        switch (sectionName) {

            case "dashboard":

                await loadDashboard();

                break;


            case "applications":

                await loadApplications();

                break;


            case "students":

                await loadStudents();

                break;


            case "rooms":

                await loadRooms();

                break;


            case "complaints":

                await loadComplaints();

                break;

        }

    } finally {

        state.loading = false;

    }

}

/* =========================================================
   DASHBOARD
========================================================= */

async function loadDashboard() {

    /*
       Dashboard statistics are built
       from the APIs that already exist.
    */

    try {

        const results =
            await Promise.allSettled([

                apiRequest(
                    "/api/students"
                ),

                apiRequest(
                    "/api/applications"
                ),

                apiRequest(
                    "/api/rooms"
                ),

                apiRequest(
                    "/api/complaints"
                )

            ]);


        const students =
            getArrayFromResult(
                results[0],
                "students"
            );


        const applications =
            getArrayFromResult(
                results[1],
                "applications"
            );


        const rooms =
            getArrayFromResult(
                results[2],
                "rooms"
            );


        const complaints =
            getArrayFromResult(
                results[3],
                "complaints"
            );


        state.cache.students =
            students;


        state.cache.applications =
            applications;


        state.cache.rooms =
            rooms;


        state.cache.complaints =
            complaints;


        updateDashboardCounts(
            students,
            applications,
            rooms,
            complaints
        );


        renderRecentApplications(
            applications
        );


    } catch (error) {

        console.warn(
            "Dashboard load error:",
            error.message
        );

    }

}


/* =========================================================
   RESULT ARRAY HELPER
   ========================================================= */

function getArrayFromResult(
    result,
    property
) {

    if (
        !result ||
        result.status !== "fulfilled"
    ) {

        return [];

    }


    const data =
        result.value;


    if (Array.isArray(data)) {

        return data;

    }


    if (
        data &&
        Array.isArray(data[property])
    ) {

        return data[property];

    }


    return [];

}


/* =========================================================
   DASHBOARD COUNTS
   ========================================================= */

function updateDashboardCounts(
    students,
    applications,
    rooms,
    complaints
) {

    const totalRooms =
        rooms.length;


    let availableBeds = 0;


    rooms.forEach(room => {

        const available =
            Number(room.available);


        if (Number.isFinite(available)) {

            availableBeds +=
                Math.max(0, available);

        }

    });


    setText(
        "#dashboardStudentCount",
        students.length
    );


    setText(
        "#dashboardApplicationCount",
        applications.length
    );


    setText(
        "#dashboardRoomCount",
        totalRooms
    );


    setText(
        "#dashboardAvailableBeds",
        availableBeds
    );


    setText(
        "#dashboardComplaintCount",
        complaints.length
    );

}


/* =========================================================
   RECENT APPLICATIONS
   ========================================================= */

function renderRecentApplications(
    applications
) {

    const body =
        $("#dashboardRecentApplicationsBody");

    if (!body) {
        return;
    }


    if (!applications.length) {

        body.innerHTML = `
            <tr>
                <td
                    colspan="5"
                    class="empty-table"
                >
                    No recent applications
                </td>
            </tr>
        `;

        return;

    }


    body.innerHTML =
        applications
            .slice(0, 10)
            .map(application => {

               
                const id =
    application.application_code ??
    application.id ??
    application.applicationId ??
    "-";

    const internalId = application.id;
    
                const student =
                    application.student_name ??
                    application.studentName ??
                    "-";

                const type =
                    application.application_type ??
                    application.applicationType ??
                    "-";

                const status =
                    application.status ??
                    "-";

                const date =
                    application.application_date ??
                    application.applicationDate ??
                    application.created_at ??
                    "-";


                return `
                    <tr>

                        <td>
                            ${escapeHTML(id)}
                        </td>

                        <td>
                            ${escapeHTML(student)}
                        </td>

                        <td>
                            ${escapeHTML(type)}
                        </td>

                        <td>
                            <span class="status-badge ${statusClass(status)}">
                                ${escapeHTML(status)}
                            </span>
                        </td>

                        <td>
                            ${escapeHTML(formatDate(date))}
                        </td>

                    </tr>
                `;

            })
            .join("");

}

/* =========================================================
   APPLICATIONS
========================================================= */

async function loadApplications() {

    try {

        const data =
            await apiRequest(
                "/api/applications"
            );


        const applications =
            Array.isArray(data)
                ? data
                : data?.applications || [];


        console.log(
            "APPLICATION API DATA:",
            applications
        );


        state.cache.applications =
            applications;

            const sidebarApplicationCount =
    document.getElementById(
        "sidebarApplicationCount"
    );

if (sidebarApplicationCount) {
    sidebarApplicationCount.textContent =
        applications.length;
}


        /* =====================================================
           APPLICATION STATUS COUNTS
        ===================================================== */

        const totalCount =
            applications.length;


        const pendingCount =
            applications.filter(
                application =>
                    String(
                        application.status ||
                        "Pending"
                    ).trim() ===
                    "Pending"
            ).length;


        const reviewCount =
            applications.filter(
                application =>
                    String(
                        application.status ||
                        ""
                    ).trim() ===
                    "Under Review"
            ).length;


        const approvedCount =
            applications.filter(
                application =>
                    String(
                        application.status ||
                        ""
                    ).trim() ===
                    "Approved"
            ).length;


        const rejectedCount =
            applications.filter(
                application =>
                    String(
                        application.status ||
                        ""
                    ).trim() ===
                    "Rejected"
            ).length;


        /* =====================================================
           UPDATE SUMMARY
        ===================================================== */

        setText(
            "#applicationTotalCount",
            totalCount
        );


        setText(
            "#applicationPendingCount",
            pendingCount
        );


        setText(
            "#applicationReviewCount",
            reviewCount
        );


        setText(
            "#applicationApprovedCount",
            approvedCount
        );


        setText(
            "#applicationRejectedCount",
            rejectedCount
        );


        /* =====================================================
           RENDER APPLICATION TABLE
        ===================================================== */

                  setupApplicationSearch();

        const searchInput =
            document.getElementById("applicationSearch");

        const statusFilter =
            document.getElementById("applicationStatusFilter");

        if (
            searchInput &&
            (
                searchInput.value.trim() ||
                statusFilter?.value
            )
        ) {
            searchInput.dispatchEvent(
                new Event("input")
            );
        } else {
            renderApplications(applications);
        }


    } catch (error) {

        console.error(
            "Applications load error:",
            error
        );


        renderApplicationsError(
            error.message ||
            "Applications load failed."
        );

    }

}


/* APPLICATION SEARCH */

function setupApplicationSearch() {
    const searchInput = document.getElementById("applicationSearch");
    const statusFilter = document.getElementById("applicationStatusFilter");

    if (!searchInput || searchInput.dataset.searchReady === "true") {
        return;
    }

    searchInput.dataset.searchReady = "true";

    function filterApplications() {
        const searchText = searchInput.value.trim().toLowerCase();
        const selectedStatus = statusFilter?.value || "";

        const applications = state.cache.applications || [];

        const filteredApplications = applications.filter(application => {
            const searchableText = [
                application.application_code,
                application.id,
                application.student_name,
                application.mobile,
                application.course,
                application.application_type,
                application.status
            ].join(" ").toLowerCase();

            const matchesSearch = searchableText.includes(searchText);
            const matchesStatus = !selectedStatus ||
                application.status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        renderApplications(filteredApplications);
    }

    searchInput.addEventListener("input", filterApplications);
    statusFilter?.addEventListener("change", filterApplications);
}


/* =========================================================
   RENDER
========================================================= */

function renderApplications(
    applications
) {

    const body =
        $("#applicationsTableBody");


    if (!body) {
        return;
    }


    if (!applications.length) {

        body.innerHTML = `
            <tr>
                <td
                    colspan="100%"
                    class="empty-table"
                >
                    No applications found
                </td>
            </tr>
        `;

        return;

    }


    body.innerHTML =
        applications
            .map(
                application => {

                const internalId = application.id;

const displayId =
    application.application_code ||
    application.id ||
    "-";

                    const name =
                        application.student_name ||
                        "-";


                    const type =
                        application.application_type ||
                        "-";


                    const status =
                        application.status ||
                        "Pending";


                    const date =
                        application.application_date ||
                        application.created_at ||
                        "-";


                    return `
                        <tr>

                          <td>
    ${escapeHTML(displayId)}
</td>

                            <td>
                                ${escapeHTML(name)}
                            </td>

                            <td>
                                ${escapeHTML(
                                    application.mobile ||
                                    "-"
                                )}
                            </td>

                            <td>
                                ${escapeHTML(
                                    application.course ||
                                    "-"
                                )}
                            </td>

                            <td>
                                ${escapeHTML(type)}
                            </td>

                            <td>
                                <span
                                    class="status-badge ${statusClass(status)}"
                                >
                                    ${escapeHTML(status)}
                                </span>
                            </td>

                            <td>
                                ${escapeHTML(
                                    formatDate(date)
                                )}
                            </td>


                           <td>

    <div class="table-actions">

        <button
            type="button"
            class="application-view-btn"
        data-id="${escapeAttribute(internalId)}"
        >
            View
        </button>

        <button
            type="button"
            class="application-status-btn"
        data-id="${escapeAttribute(internalId)}"
        >
            Status
        </button>

        ${
            application.status === "Approved"
                ? `
                    <button
                        type="button"
                        class="application-admit-btn"
                        data-id="${application.id}"
                    >
                        🎓 Admit Student
                    </button>
                `
                : ""
        }

        <button
            type="button"
            class="application-delete-btn"
          data-id="${escapeAttribute(internalId)}"
        >
            Delete
        </button>

    </div>

</td>

                        </tr>
                    `;

                }
            )
            .join("");

}


function renderApplicationsError(
    message
) {

    const body =
        $("#applicationsTableBody");

    if (!body) {
        return;
    }


    body.innerHTML = `
        <tr>
            <td
                colspan="100%"
                class="empty-table"
            >
                ${escapeHTML(message)}
            </td>
        </tr>
    `;

}


/* =========================================================
   VIEW APPLICATION
   ========================================================= */

async function viewApplication(
    applicationId
) {

    if (!applicationId) {
        return;
    }


    try {
        console.log(
    "VIEW API CALL START:",
    applicationId
);

console.log("BEFORE API REQUEST");

        const data =
            await apiRequest(
                `/api/applications/${encodeURIComponent(applicationId)}`
            );
console.log(
    "VIEW API RESPONSE:",
    data
);

        const application =
            data?.application;


        if (!application) {
            throw new Error(
                "Application details not found."
            );
        }


        fillApplicationDetails(
            application
        );


        openFirstExistingModal([
            "applicationDetailsModal",
            "applicationViewModal"
        ]);


    } catch (error) {

        console.error(
            "View application:",
            error
        );

    }

}
/* =========================================================
   FILL APPLICATION DETAILS
========================================================= */

function fillApplicationDetails(
    application
) {

    if (!application) {
        return;
    }


    const mappings = {

        detailApplicationId:
            application.id,

        detailApplicationStatus:
            application.status,

        detailApplicationType:
            application.application_type,

        detailApplicationDate:
            application.application_date,

        detailStudentName:
            application.student_name,

        detailFatherName:
            application.father_name,

        detailMotherName:
            application.mother_name,

        detailMobile:
            application.mobile,

        detailEmail:
            application.email,

        detailDateOfBirth:
            application.date_of_birth,

        detailGender:
            application.gender,

        detailAddress:
            application.address,

        detailDistrict:
            application.district,

        detailCasteCategory:
            application.caste_category,

        detailAnnualIncome:
            application.annual_income,

        detailCourse:
            application.course,

        detailYear:
            application.year,

        detailCollegeName:
            application.college_name,

        detailAdmissionYear:
            application.admission_year

    };


    Object.entries(
        mappings
    ).forEach(
        function ([id, value]) {

            const element =
                document.getElementById(id);


            if (!element) {

                console.warn(
                    "Application detail element not found:",
                    id
                );

                return;

            }


            element.textContent =
                value !== null &&
                value !== undefined &&
                String(value).trim() !== ""
                    ? value
                    : "—";

        }
    );

}



/* =========================================================
   APPLICATION ACTIONS
========================================================= */
function setupApplicationActions() {

    if (window.applicationActionsHandler) {
        document.removeEventListener(
            "click",
            window.applicationActionsHandler
        );
    }

 window.applicationActionsHandler =
    async function (event) {

        console.log(
            "APPLICATION ACTION CLICK:",
            event.target
        );
        
        console.log(
    "🔥 NEW APPLICATION HANDLER RUNNING"
);


        const viewButton =
            event.target.closest(
                ".application-view-btn"
            );

        if (viewButton) {

            console.log(
                "VIEW BUTTON CLICKED:",
                viewButton.dataset.id
            );

            await viewApplication(
                viewButton.dataset.id
            );

            return;
        }

         const documentViewButton =
    event.target.closest(
        ".admin-document-view-btn"
    );

if (documentViewButton) {

    event.preventDefault();
    event.stopPropagation();

    console.log(
        "🔥 DOCUMENT VIEW CLICKED:",
        documentViewButton.dataset.id
    );

    openAdminDocumentFile(
        documentViewButton.dataset.id
    );

    return;
}

            const deleteButton =
                event.target.closest(
                    ".application-delete-btn"
                );

            if (deleteButton) {

                prepareApplicationDelete(
                    deleteButton.dataset.id
                );

                return;
            }

        const statusButton =
    event.target.closest(
        ".application-status-btn"
    );

if (statusButton) {

    console.log(
        "STATUS BUTTON CLICKED:",
        statusButton.dataset.id
    );

    await changeApplicationStatus(
        statusButton.dataset.id
    );

}

        };

    document.addEventListener(
        "click",
        window.applicationActionsHandler
    );

    const cancelDelete =
        $("#cancelApplicationDelete");

    if (cancelDelete) {

        cancelDelete.addEventListener(
            "click",
            () => {

                closeModal(
                    "applicationDeleteModal"
                );

            }
        );

    }


    const confirmDelete =
        $("#confirmApplicationDelete");

    if (confirmDelete) {

        confirmDelete.addEventListener(
            "click",
            deleteApplication
        );

    }

}

/* =========================================================
   COMPLAINT STATUS BUTTON
========================================================= */

document.addEventListener(
    "click",
    async function (event) {

        const button =
            event.target.closest(
                ".complaint-status-btn"
            );

        if (!button) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        const complaintId =
            button.dataset.id;

        console.log(
            "🔥 COMPLAINT STATUS ONLY:",
            complaintId
        );

        try {

            await changeComplaintStatus(
                complaintId
            );

        } catch (error) {

            console.error(
                "COMPLAINT STATUS ERROR:",
                error
            );

        }

    },
    true
);

  document.addEventListener(
    "click",
    function (event) {

        const closeButton =
            event.target.closest(
                "[data-close-application-status]"
            );

        if (!closeButton) {
            return;
        }

        const modal =
            document.getElementById(
                "applicationStatusReviewModal"
            );

        if (modal) {

            modal.classList.remove(
                "active"
            );

            setTimeout(
                function () {

                    modal.remove();

                },
                220
            );

        }

    }
);

/* =========================================================
   PREPARE DELETE
   ========================================================= */

function prepareApplicationDelete(
    applicationId
) {

    const hiddenInput =
        $("#deleteApplicationId");

    if (hiddenInput) {

        hiddenInput.value =
            applicationId;

    }


    openModal(
        "applicationDeleteModal"
    );

}


/* =========================================================
   DELETE APPLICATION
   ========================================================= */

async function deleteApplication() {

    const input =
        $("#deleteApplicationId");


    const applicationId =
        input?.value;


    if (!applicationId) {
        return;
    }


    try {

        await apiRequest(
            `/api/applications/${encodeURIComponent(applicationId)}`,
            {
                method: "DELETE"
            }
        );


        closeModal(
            "applicationDeleteModal"
        );


        await loadApplications();

        await loadDashboard();


    } catch (error) {

        console.error(
            "Delete application:",
            error
        );

    }

}

/* =========================================================
   APPLICATION STATUS MANAGEMENT
========================================================= */

let activeApplicationStatusId = null;


/* =========================================================
   OPEN STATUS MODAL
========================================================= */

function changeApplicationStatus(
    applicationId
) {

    if (!applicationId) {
        return;
    }


    const application =
        state.cache.applications.find(
            item =>
                String(item.id) ===
                String(applicationId)
        );


    if (!application) {

        console.error(
            "Application not found:",
            applicationId
        );

        return;

    }


    activeApplicationStatusId =
        applicationId;


    const modal =
        document.getElementById(
            "applicationStatusModal"
        );


    const idElement =
        document.getElementById(
            "statusApplicationId"
        );


    const statusSelect =
        document.getElementById(
            "applicationStatusSelect"
        );


    const remarkSelect =
        document.getElementById(
            "applicationStatusRemark"
        );


    const customRemark =
        document.getElementById(
            "applicationStatusCustomRemark"
        );


    const message =
        document.getElementById(
            "applicationStatusMessage"
        );


    if (!modal) {

        console.error(
            "Application status modal not found."
        );

        return;

    }


    /* =====================================================
       APPLICATION ID
    ===================================================== */

    if (idElement) {

        idElement.textContent =
            application.id;

    }


    /* =====================================================
       APPLICATION STATUS
    ===================================================== */

    const currentStatus =
        application.status ||
        "Pending";


    if (statusSelect) {

        statusSelect.value =
            currentStatus;

    }


    /* =====================================================
       APPLICATION REMARK OPTIONS
    ===================================================== */

    updateApplicationStatusRemarkOptions(
        currentStatus,
        application.admin_remark || ""
    );


    /* =====================================================
       CUSTOM REMARK RESET
    ===================================================== */

    if (customRemark) {

        customRemark.style.display =
            "none";

    }


    /* =====================================================
       MESSAGE RESET
    ===================================================== */

    if (message) {

        message.hidden = true;

        message.textContent = "";

    }


    /* =====================================================
       OPEN MODAL
    ===================================================== */

    modal.hidden = false;

    modal.style.display = "flex";

    document.body.classList.add(
        "modal-open"
    );


    console.log(
        "APPLICATION STATUS MODAL OPENED:",
        applicationId
    );

}

/* =========================================================
   CLOSE STATUS MODAL
========================================================= */

function closeApplicationStatusModal() {

    const modal =
        document.getElementById(
            "applicationStatusModal"
        );


    if (!modal) {
        return;
    }


    modal.hidden = true;


    document.body.classList.remove(
        "modal-open"
    );


    activeApplicationStatusId =
        null;

}


/* =========================================================
   SAVE APPLICATION STATUS
========================================================= */

async function saveApplicationStatus() {

   console.log("=== SAVE STATUS START ===");
    console.log(
        "ACTIVE APPLICATION ID:",
        activeApplicationStatusId
    );

    
    if (!activeApplicationStatusId) {
        return;
    }


    const statusSelect =
        document.getElementById(
            "applicationStatusSelect"
        );


    const remarkSelect =
        document.getElementById(
            "applicationStatusRemark"
        );


    const customRemark =
        document.getElementById(
            "applicationStatusCustomRemark"
        );


    const saveButton =
        document.getElementById(
            "saveApplicationStatusBtn"
        );


    const status =
        statusSelect?.value;


    /* =====================================================
       GET SELECTED REMARK
    ===================================================== */

    let remark = "";


    if (
        remarkSelect?.value ===
        "Other"
    ) {

        remark =
            customRemark?.value.trim() ||
            "";

    } else {

        remark =
            remarkSelect?.value.trim() ||
            "";

    }


    /* =====================================================
       VALIDATE STATUS
    ===================================================== */

    if (!status) {
        return;
    }


    try {

        /* =================================================
           BUTTON LOADING
        ================================================= */

        if (saveButton) {

            saveButton.disabled = true;

            saveButton.textContent =
                "Saving...";

        }


        /* =================================================
           UPDATE APPLICATION
        ================================================= */

        await apiRequest(
            `/api/applications/${encodeURIComponent(
                activeApplicationStatusId
            )}/status`,
            {
                method: "PUT",

                body: JSON.stringify({
                    status: status,
                    admin_remark: remark
                })
            }
        );


        /* =================================================
           CLOSE MODAL
        ================================================= */

        closeApplicationStatusModal();


        /* =================================================
           REFRESH DATA
        ================================================= */

        await loadApplications();

        await loadDashboard();


        /* =================================================
           SUCCESS MESSAGE
        ================================================= */

        showApplicationStatusToast(
            "Application status updated successfully.",
            "success"
        );


    } catch (error) {

        console.error(
            "Application status:",
            error
        );


        showApplicationStatusToast(
            error.message ||
            "Unable to update application status.",
            "error"
        );


    } finally {

        /* ================================================
           RESET BUTTON
        ================================================ */

        if (saveButton) {

            saveButton.disabled = false;

            saveButton.textContent =
                "✓ Save Status";

        }

    }

}

/* =========================================================
   STATUS MODAL EVENTS
========================================================= */

document.addEventListener(
    "click",
    function (event) {

        const closeButton =
            event.target.closest(
                "[data-close-status-modal]"
            );


        if (closeButton) {

            event.preventDefault();

            closeApplicationStatusModal();

            return;

        }


        if (
            event.target.id ===
            "saveApplicationStatusBtn"
        ) {

            event.preventDefault();

            saveApplicationStatus();

        }

    }
);


/* =========================================================
   STATUS TOAST
========================================================= */

function showApplicationStatusToast(
    message,
    type = "success"
) {

    let toast =
        document.getElementById(
            "applicationStatusToast"
        );


    if (!toast) {

        toast =
            document.createElement(
                "div"
            );

        toast.id =
            "applicationStatusToast";

        toast.style.position =
            "fixed";

        toast.style.right =
            "24px";

        toast.style.bottom =
            "24px";

        toast.style.zIndex =
            "9999999";

        toast.style.padding =
            "14px 18px";

        toast.style.borderRadius =
            "12px";

        toast.style.fontSize =
            "13px";

        toast.style.fontWeight =
            "800";

        toast.style.boxShadow =
            "0 12px 30px rgba(0,0,0,.20)";

        document.body.appendChild(
            toast
        );

    }


    toast.textContent =
        message;


    toast.style.background =
        type === "error"
            ? "#fee2e2"
            : "#dcfce7";


    toast.style.color =
        type === "error"
            ? "#b91c1c"
            : "#166534";


    clearTimeout(
        toast._timer
    );


    toast._timer =
        setTimeout(
            function () {

                toast.remove();

            },
            3000
        );

}

/* =========================================================
   CREATE APPLICATION STATUS MODAL
========================================================= */

function createApplicationStatusModal(
    application
) {

    const existingModal =
        document.getElementById(
            "applicationStatusReviewModal"
        );


    if (existingModal) {

        existingModal.remove();

    }


    const currentStatus =
        application.status ||
        "Pending";


    const modal =
        document.createElement("div");


    modal.id =
        "applicationStatusReviewModal";


    modal.className =
        "application-status-review-modal";


    modal.innerHTML = `

        <div
            class="application-status-review-backdrop"
            data-close-application-status
        ></div>


        <div
            class="application-status-review-dialog"
            role="dialog"
            aria-modal="true"
        >

            <div
                class="application-status-review-header"
            >

                <div>

                    <span
                        class="application-status-review-eyebrow"
                    >
                        APPLICATION REVIEW
                    </span>

                    <h3>
                        Update Application Status
                    </h3>

                    <p>
                        Review the application and update
                        its current status.
                    </p>

                </div>


                <button
                    type="button"
                    class="application-status-review-close"
                    data-close-application-status
                    aria-label="Close"
                >
                    ×
                </button>

            </div>


            <div
                class="application-status-review-student"
            >

                <div
                    class="application-status-review-avatar"
                >
                    ${
                        getApplicationInitial(
                            application.student_name
                        )
                    }
                </div>


                <div>

                    <strong>
                        ${
                            escapeApplicationStatusText(
                                application.student_name ||
                                "Student"
                            )
                        }
                    </strong>

                    <span>
                        Application #${
                            application.id
                        }
                    </span>

                </div>

            </div>


            <div
                class="application-status-review-body"
            >

                <div
                    class="application-status-field"
                >

                    <label
                        for="applicationReviewStatus"
                    >
                        Application Status
                    </label>


                    <select
                        id="applicationReviewStatus"
                        class="application-status-review-select"
                    >

                        <option
                            value="Pending"
                        >
                            ⏳ Pending
                        </option>

                        <option
                            value="Under Review"
                        >
                            🔎 Under Review
                        </option>

                        <option
                            value="Approved"
                        >
                            ✅ Approved
                        </option>

                        <option
                            value="Rejected"
                        >
                            ❌ Rejected
                        </option>

                    </select>

                </div>


                <div
                    class="application-status-current"
                >

                    <span>
                        Current Status
                    </span>

                    <strong>
                        ${
                            escapeApplicationStatusText(
                                currentStatus
                            )
                        }
                    </strong>

                </div>

            </div>


            <div
                class="application-status-review-footer"
            >

                <button
                    type="button"
                    class="application-status-cancel-btn"
                    data-close-application-status
                >
                    Cancel
                </button>


                <button
                    type="button"
                    class="application-status-save-btn"
                    id="saveApplicationStatusBtn"
                    data-application-id="${application.id}"
                >
                    ✓ Save Status
                </button>

            </div>

        </div>
    `;


    document.body.appendChild(
        modal
    );


    const statusSelect =
        document.getElementById(
            "applicationReviewStatus"
        );


    if (statusSelect) {

        statusSelect.value =
            currentStatus;

    }


    requestAnimationFrame(
        function () {

            modal.classList.add(
                "active"
            );

        }
    );

}


/* =========================================================
   APPLICATION STATUS HELPERS
========================================================= */

function getApplicationInitial(
    name
) {

    const value =
        String(
            name || ""
        ).trim();


    if (!value) {
        return "S";
    }


    return value
        .charAt(0)
        .toUpperCase();

}


function escapeApplicationStatusText(
    value
) {

    return String(
        value ?? ""
    )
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
   ADD APPLICATION
   ========================================================= */

function setupApplicationForm() {

    const form =
        $("#addApplicationForm");

    if (!form) {
        return;
    }


    if (
        form.dataset.jsBound === "true"
    ) {
        return;
    }


    form.dataset.jsBound = "true";


    form.addEventListener(
        "submit",
        async event => {

            event.preventDefault();

            await submitApplication(
                form
            );

        }
    );

}


async function submitApplication(
    form
) {

    const payload = {

        student_name:
            getFormValue(
                form,
                [
                    "student_name",
                    "studentName",
                    "applicationStudentName"
                ]
            ),

        father_name:
            getFormValue(
                form,
                [
                    "father_name",
                    "fatherName",
                    "applicationFatherName"
                ]
            ),

        mother_name:
            getFormValue(
                form,
                [
                    "mother_name",
                    "motherName",
                    "applicationMotherName"
                ]
            ),

        mobile:
            getFormValue(
                form,
                [
                    "mobile",
                    "studentMobile",
                    "applicationMobile"
                ]
            ),

        email:
            getFormValue(
                form,
                [
                    "email",
                    "applicationEmail"
                ]
            ),

        date_of_birth:
            getFormValue(
                form,
                [
                    "date_of_birth",
                    "dateOfBirth",
                    "applicationDateOfBirth"
                ]
            ),

        gender:
            getFormValue(
                form,
                [
                    "gender",
                    "applicationGender"
                ]
            ),

        address:
            getFormValue(
                form,
                [
                    "address",
                    "applicationAddress"
                ]
            ),

        district:
            getFormValue(
                form,
                [
                    "district",
                    "applicationDistrict"
                ]
            ),

        caste_category:
            getFormValue(
                form,
                [
                    "caste_category",
                    "applicationCasteCategory"
                ]
            ),

        annual_income:
            getFormValue(
                form,
                [
                    "annual_income",
                    "annualIncome",
                    "applicationAnnualIncome"
                ]
            ),

        course:
            getFormValue(
                form,
                [
                    "course",
                    "applicationCourse"
                ]
            ),

        year:
            getFormValue(
                form,
                [
                    "year",
                    "applicationYear"
                ]
            ),

        college_name:
            getFormValue(
                form,
                [
                    "college_name",
                    "collegeName",
                    "applicationCollegeName"
                ]
            ),

        admission_year:
            getFormValue(
                form,
                [
                    "admission_year",
                    "admissionYear",
                    "applicationAdmissionYear"
                ]
            ),

        application_type:
            getFormValue(
                form,
                [
                    "application_type",
                    "applicationType"
                ]
            ),

        application_date:
            getFormValue(
                form,
                [
                    "application_date",
                    "applicationDate"
                ]
            )

    };


    const requiredFields = [
        "student_name",
        "father_name",
        "mother_name",
        "mobile",
        "date_of_birth",
        "gender",
        "address",
        "district",
        "caste_category",
        "annual_income",
        "course",
        "year",
        "college_name",
        "admission_year",
        "application_type",
        "application_date"
    ];


    const missing =
        requiredFields.find(
            field =>
                payload[field] === "" ||
                payload[field] === null ||
                payload[field] === undefined
        );


    if (missing) {

        window.alert(
            "Please fill all required application fields."
        );

        return;

    }


    try {

        await apiRequest(
            "/api/applications",
            {
                method: "POST",
                body: JSON.stringify(payload)
            }
        );


        form.reset();

        await loadApplications();

        await loadDashboard();


    } catch (error) {

        console.error(
            "Add application:",
            error
        );

    }

}


/* =========================================================
   STUDENTS
   ========================================================= */

async function loadStudents() {

    try {

        const data =
            await apiRequest(
                "/api/students"
            );


        const students =
            Array.isArray(data)
                ? data
                : data?.students || [];


        state.cache.students =
            students;

            const sidebarStudentCount =
    document.getElementById(
        "sidebarStudentCount"
    );

if (sidebarStudentCount) {
    sidebarStudentCount.textContent =
        students.length;
}

/* =========================================================
   UPDATE TOTAL STUDENTS COUNT
========================================================= */

const studentTotalCount =
    document.getElementById(
        "studentTotalCount"
    );

if (studentTotalCount) {
    studentTotalCount.textContent =
        students.length;
}

/* =========================================================
   UPDATE OCCUPIED ROOMS COUNT
========================================================= */

const studentOccupiedRoomCount =
    document.getElementById(
        "studentOccupiedRoomCount"
    );

if (studentOccupiedRoomCount) {

    const occupiedRooms =
        new Set(
            students
                .map(
                    student =>
                        String(
                            student.room_number || ""
                        ).trim()
                )
                .filter(
                    room => room !== ""
                )
        );

    studentOccupiedRoomCount.textContent =
        occupiedRooms.size;
}


        setupStudentSearch();

        const searchInput =
            document.getElementById("studentSearch");

        if (searchInput && searchInput.value.trim()) {
            searchInput.dispatchEvent(
                new Event("input")
            );
        } else {
            renderStudents(students);
        }


    } catch (error) {

        console.warn(
            "Students load:",
            error.message
        );

        renderStudentsError(
            error.message
        );

    }

}


/* =========================================================
   STUDENT SEARCH
========================================================= */

function setupStudentSearch() {
    const searchInput = document.getElementById("studentSearch");

    if (!searchInput || searchInput.dataset.searchReady === "true") {
        return;
    }

    searchInput.dataset.searchReady = "true";

    searchInput.addEventListener("input", function () {
        const searchText = this.value.trim().toLowerCase();

        const students = state.cache.students || [];

        const filteredStudents = students.filter(student => {
            const searchableText = [
                student.id,
                student.full_name,
                student.mobile,
                student.course,
                student.year,
                student.room_number
            ].join(" ").toLowerCase();

            return searchableText.includes(searchText);
        });

        renderStudents(filteredStudents);
    });
}


function renderStudents(
    students
) {

    const body =
        $("#studentsTableBody");


    if (!body) {
        return;
    }


    if (!students.length) {

        body.innerHTML = `
            <tr>
                <td
                    colspan="100%"
                    class="empty-table"
                >
                    No students found
                </td>
            </tr>
        `;

        return;

    }


    body.innerHTML =
        students
            .map(student => {

                const id =
                    student.id;

                const name =
                    student.full_name ||
                    "-";

                const mobile =
                    student.mobile ||
                    "-";

                const course =
                    student.course ||
                    "-";

                const year =
                    student.year ||
                    "-";

                const room =
                    student.room_number ||
                    "-";

                const admissionDate =
                    student.admission_date ||
                    "-";


                return `
                                       <tr>

                        <td>
                            ${escapeHTML(name)}
                        </td>

                        <td>
                            ${escapeHTML(mobile)}
                        </td>

                        <td>
                            ${escapeHTML(course)}
                        </td>

                        <td>
                            ${escapeHTML(year)}
                        </td>

                        <td>
                            ${escapeHTML(room)}
                        </td>

                        <td>
                            ${escapeHTML(
                                formatDate(
                                    admissionDate
                                )
                            )}
                        </td>

                        <td>

                            <div class="table-actions">

                                <button
                                    type="button"
                                    class="student-view-btn"
                                    data-id="${escapeAttribute(id)}"
                                >
                                    View
                                </button>

                                <button
                                
                                    class="student-edit-btn"
                                    data-id="${escapeAttribute(id)}"
                                >
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    class="student-delete-btn"
                                    data-id="${escapeAttribute(id)}"
                                >
                                    Delete
                                </button>

                            </div>

                        </td>

                    </tr>
                `;

            })
            .join("");

}


function renderStudentsError(
    message
) {

    const body =
        $("#studentsTableBody");

    if (!body) {
        return;
    }


    body.innerHTML = `
        <tr>
            <td
                colspan="100%"
                class="empty-table"
            >
                ${escapeHTML(message)}
            </td>
        </tr>
    `;

}


/* =========================================================
   STUDENT ACTIONS
   ========================================================= */

function setupStudentActions() {

    document.addEventListener(
        "click",
        async event => {

            const viewButton =
                event.target.closest(
                    ".student-view-btn"
                );

            if (viewButton) {

                await viewStudent(
                    viewButton.dataset.id
                );

                return;

            }


            const deleteButton =
                event.target.closest(
                    ".student-delete-btn"
                );

        if (deleteButton) {

    await deleteStudent(
        deleteButton.dataset.id
    );

    return;
}

            const editButton =
                event.target.closest(
                    ".student-edit-btn"
                );

            if (editButton) {

                await editStudent(
                    editButton.dataset.id
                );

            }

        }
    );


    const addStudentForm =
        $("#addStudentForm");


    if (addStudentForm) {

        addStudentForm.addEventListener(
            "submit",
            async event => {

                event.preventDefault();

                await addStudent(
                    addStudentForm
                );

            }
        );

    }

}


/* =========================================================
   VIEW STUDENT
   ========================================================= */

async function viewStudent(
    studentId
) {

    if (!studentId) {
        return;
    }


    try {

        const data =
            await apiRequest(
                `/api/students/${encodeURIComponent(studentId)}`
            );


        const student =
            data?.student;


        if (!student) {
            return;
        }


        const mappings = {

            studentDetailId:
                student.id,

            studentDetailName:
                student.full_name,

            studentDetailMobile:
                student.mobile,

            studentDetailCourse:
                student.course,

            studentDetailYear:
                student.year,

            studentDetailRoom:
                student.room_number,

            studentDetailAdmissionDate:
                student.admission_date

        };


        Object.entries(mappings)
            .forEach(([id, value]) => {

                const element =
                    document.getElementById(id);

                if (element) {

                    element.textContent =
                        value ?? "-";

                }

            });


        openFirstExistingModal([
            "studentDetailsModal",
            "studentViewModal"
        ]);


    } catch (error) {

        console.error(
            "View student:",
            error
        );

    }

}


/* =========================================================
   ADD STUDENT
   ========================================================= */

async function addStudent(
    form
) {

    const payload = {

        full_name:
            getFormValue(
                form,
                [
                    "full_name",
                    "fullName",
                    "studentName"
                ]
            ),

        mobile:
            getFormValue(
                form,
                [
                    "mobile",
                    "studentMobile"
                ]
            ),

        course:
            getFormValue(
                form,
                [
                    "course",
                    "studentCourse"
                ]
            ),

        year:
            getFormValue(
                form,
                [
                    "year",
                    "studentYear"
                ]
            ),

        room_number:
            getFormValue(
                form,
                [
                    "room_number",
                    "roomNumber",
                    "studentRoom"
                ]
            ),

        admission_date:
            getFormValue(
                form,
                [
                    "admission_date",
                    "admissionDate"
                ]
            )

    };


    if (!payload.full_name) {

        window.alert(
            "Student name is required."
        );

        return;

    }


    if (!payload.room_number) {

        window.alert(
            "Please select a room."
        );

        return;

    }


    try {

        await apiRequest(
            "/api/students",
            {
                method: "POST",
                body: JSON.stringify(payload)
            }
        );


        form.reset();


        await loadStudents();

        await loadRooms();

        await loadDashboard();


    } catch (error) {

        console.error(
            "Add student:",
            error
        );

    }

}


/* =========================================================
   DELETE STUDENT
========================================================= */

async function deleteStudent(
    studentId
) {

    if (!studentId) {
        return;
    }

    const confirmed =
        window.confirm(
            "Delete this student record?\n\nThis action cannot be undone."
        );

    if (!confirmed) {
        return;
    }

    try {

        await apiRequest(
            `/api/students/${encodeURIComponent(studentId)}`,
            {
                method: "DELETE"
            }
        );

        await loadStudents();

        await loadRooms();

        await loadDashboard();

    } catch (error) {

        console.error(
            "Delete student:",
            error
        );

    }
}

/* =========================================================
   EDIT STUDENT
   ========================================================= */

async function editStudent(
    studentId
) {

    if (!studentId) {
        return;
    }


    const student =
        state.cache.students.find(
            item =>
                String(item.id) ===
                String(studentId)
        );


    if (!student) {

        try {

            const data =
                await apiRequest(
                    `/api/students/${encodeURIComponent(studentId)}`
                );

            await openStudentEditPrompt(
                data.student
            );

        } catch (error) {

            console.error(
                "Load student for edit:",
                error
            );

        }

        return;

    }


    await openStudentEditPrompt(
        student
    );

}

/* =========================================================
   PREMIUM STUDENT EDIT MODAL
========================================================= */

async function openStudentEditPrompt(
    student
) {

    if (!student) {
        return;
    }


    console.log(
        "OPEN STUDENT EDIT MODAL:",
        student
    );


    const modal =
        document.getElementById(
            "studentEditModal"
        );


    if (!modal) {

        console.error(
            "Student edit modal not found."
        );

        return;
    }


    /* =====================================================
       GET FORM ELEMENTS
    ===================================================== */

    const studentId =
        document.getElementById(
            "editStudentId"
        );

    const nameInput =
        document.getElementById(
            "editStudentName"
        );

    const mobileInput =
        document.getElementById(
            "editStudentMobile"
        );

    const courseInput =
        document.getElementById(
            "editStudentCourse"
        );

    const yearInput =
        document.getElementById(
            "editStudentYear"
        );

    const roomInput =
        document.getElementById(
            "editStudentRoom"
        );

    const admissionDateInput =
        document.getElementById(
            "editStudentAdmissionDate"
        );

    const message =
        document.getElementById(
            "studentEditMessage"
        );


    /* =====================================================
       FILL STUDENT DATA
    ===================================================== */

    if (studentId) {
        studentId.value =
            student.id || "";
    }


    if (nameInput) {
        nameInput.value =
            student.full_name || "";
    }


    if (mobileInput) {
        mobileInput.value =
            student.mobile || "";
    }


    if (courseInput) {
        courseInput.value =
            student.course || "";
    }


    if (yearInput) {
        yearInput.value =
            student.year || "";
    }


    if (roomInput) {
        roomInput.value =
            student.room_number || "";
    }


    if (admissionDateInput) {

        let admissionDate =
            student.admission_date || "";

        if (admissionDate) {

            admissionDate =
                String(admissionDate)
                    .substring(0, 10);

        }

        admissionDateInput.value =
            admissionDate;
    }


    if (message) {

        message.hidden = true;

        message.textContent = "";

    }


    /* =====================================================
       OPEN MODAL
    ===================================================== */

    modal.hidden = false;

    modal.style.display = "flex";

    document.body.classList.add(
        "modal-open"
    );


    console.log(
        "STUDENT EDIT MODAL OPENED:",
        student.id
    );

}

/* =========================================================
   ROOMS
   ========================================================= */

async function loadRooms() {

    try {

        const data =
            await apiRequest(
                "/api/rooms"
            );


        const rooms =
            Array.isArray(data)
                ? data
                : data?.rooms || [];


        state.cache.rooms =
            rooms;


        renderRooms(
            rooms
        );


        populateRoomSelects(
            rooms
        );


    } catch (error) {

        console.warn(
            "Rooms load:",
            error.message
        );

        renderRoomsError(
            error.message
        );

    }

}


/* =========================================================
   RENDER ROOMS
   ========================================================= */

function renderRooms(
    rooms
) {

    const container =
        $("#roomsContainer") ||
        $("#roomsGrid");

           if (!container) {
        return;
    }

        /* =========================================================
   UPDATE ROOM SUMMARY COUNTS
========================================================= */

const roomTotalCount =
    document.getElementById(
        "roomTotalCount"
    );

const roomCapacityCount =
    document.getElementById(
        "roomCapacityCount"
    );

const roomOccupiedCount =
    document.getElementById(
        "roomOccupiedCount"
    );

const roomAvailableCount =
    document.getElementById(
        "roomAvailableCount"
    );


const totalRooms =
    rooms.length;

const totalCapacity =
    rooms.reduce(
        (total, room) =>
            total +
            Number(room.capacity || 0),
        0
    );

const occupiedBeds =
    rooms.reduce(
        (total, room) =>
            total +
            Number(room.occupied || 0),
        0
    );

const availableBeds =
    rooms.reduce(
        (total, room) =>
            total +
            Number(room.available || 0),
        0
    );


if (roomTotalCount) {
    roomTotalCount.textContent =
        totalRooms;
}

if (roomCapacityCount) {
    roomCapacityCount.textContent =
        totalCapacity;
}

if (roomOccupiedCount) {
    roomOccupiedCount.textContent =
        occupiedBeds;
}

if (roomAvailableCount) {
    roomAvailableCount.textContent =
        availableBeds;
}



    if (!rooms.length) {

        container.innerHTML = `
            <div class="empty-table">
                No rooms found
            </div>
        `;

        return;

    }


    container.innerHTML =
        rooms
            .map(room => {

                

                const available =
                    Number(room.available || 0);

                const capacity =
                    Number(room.capacity || 0);

                const occupied =
                    Number(room.occupied || 0);


                    const occupancyPercentage =
    capacity > 0
        ? Math.round(
            (occupied / capacity) * 100
        )
        : 0;
        
                let status =
                    "Available";

                if (available <= 0) {

                    status =
                        "Full";

                } else if (
                    available <=
                    Math.ceil(capacity * 0.25)
                ) {

                    status =
                        "Limited";

                }


                return `
                    <div
                        class="room-card"
                        data-room-number="${escapeAttribute(
                            room.room_number
                        )}"
                    >

                        <div class="room-card-header">

                            <strong>
                                Room ${escapeHTML(
                                    room.room_number
                                )}
                            </strong>

                            <span class="status-badge ${statusClass(status)}">
                                ${status}
                            </span>

                        </div>

                        <div class="room-card-actions">

                        <button
    type="button"
    class="room-view-students-btn"
    data-room-number="${escapeAttribute(
        room.room_number
    )}"
>
    👨‍🎓 View Students
</button>


                        <button
    type="button"
    class="room-edit-btn"
    data-room-number="${escapeAttribute(
        room.room_number
    )}"
    data-capacity="${capacity}"
>
    ✏️ Edit Room
</button>


    <button
        type="button"
        class="room-delete-btn"
        data-room-number="${escapeAttribute(
            room.room_number
        )}"
    >
        🗑️ Delete Room
    </button>

</div>

                        <div class="room-card-body">

                            <div>
                                <span>Capacity</span>
                                <strong>
                                    ${capacity}
                                </strong>
                            </div>

                            <div>
                                <span>Occupied</span>
                                <strong>
                                    ${occupied}
                                </strong>
                            </div>

                            <div>
                                <span>Available</span>
                                <strong>
                                    ${available}
                                </strong>
                            </div>

                        </div>

                        <div class="room-occupancy-section">

    <div class="room-occupancy-header">

        <span>
            📊 Occupancy
        </span>

        <strong>
            ${occupancyPercentage}%
        </strong>

    </div>

    <div class="room-occupancy-bar">

        <div
            class="room-occupancy-fill"
            style="width: ${occupancyPercentage}%"
        ></div>

    </div>

</div>

                    </div>
                `;

            })
            .join("");

            /* =========================================================
   RENDER ROOM AVAILABILITY TABLE
========================================================= */

const roomsTableBody =
    document.getElementById(
        "roomsTableBody"
    );

if (roomsTableBody) {

    roomsTableBody.innerHTML =
        rooms
            .map(room => {

                const capacity =
                    Number(
                        room.capacity || 0
                    );

                const occupied =
                    Number(
                        room.occupied || 0
                    );

                const available =
                    Number(
                        room.available || 0
                    );

                let status =
                    "Available";

                if (available <= 0) {

                    status = "Full";

                } else if (
                    available <=
                    Math.ceil(
                        capacity * 0.25
                    )
                ) {

                    status = "Limited";
                }

                return `
                    <tr>

                        <td>
                            <strong>
                                Room ${escapeHTML(
                                    room.room_number
                                )}
                            </strong>
                        </td>

                        <td>
                            ${capacity}
                        </td>

                        <td>
                            ${occupied}
                        </td>

                        <td>
                            ${available}
                        </td>

                        <td>
                            <span
                                class="status-badge ${statusClass(
                                    status
                                )}"
                            >
                                ${status}
                            </span>
                        </td>

                    </tr>
                `;

            })
            .join("");
}

}


function renderRoomsError(
    message
) {

    const container =
        $("#roomsContainer") ||
        $("#roomsGrid");


    if (!container) {
        return;
    }


    container.innerHTML = `
        <div class="empty-table">
            ${escapeHTML(message)}
        </div>
    `;

}


/* =========================================================
   ROOM SELECTS
   ========================================================= */

function populateRoomSelects(
    rooms
) {

    const selectors = [
        "#studentRoom",
        "#roomNumber",
        "#studentRoomNumber"
    ];


    selectors.forEach(selector => {

        const select =
            $(selector);

        if (!select) {
            return;
        }


        const currentValue =
            select.value;


        const options =
            rooms
                .filter(
                    room =>
                        Number(room.available || 0) > 0
                )
                .map(room => {

                    return `
                        <option
                            value="${escapeAttribute(
                                room.room_number
                            )}"
                        >
                            Room ${escapeHTML(
                                room.room_number
                            )} — ${escapeHTML(
                                room.available
                            )} beds available
                        </option>
                    `;

                })
                .join("");


        select.innerHTML = `
            <option value="">
                Select Room
            </option>
            ${options}
        `;


        if (currentValue) {

            select.value =
                currentValue;

        }

    });

}


/* =========================================================
   ROOM AVAILABILITY
   ========================================================= */

async function checkRoomAvailability(
    roomNumber
) {

    if (!roomNumber) {
        return null;
    }


    try {

        return await apiRequest(
            `/api/rooms/${encodeURIComponent(roomNumber)}/availability`
        );

    } catch (error) {

        console.error(
            "Room availability:",
            error
        );

        return null;

    }

}


/* =========================================================
   ROOM ACTIONS
   ========================================================= */

function setupRoomActions() {

    document.addEventListener(
        "change",
        async event => {

            const select =
                event.target.closest(
                    "#studentRoom, #roomNumber, #studentRoomNumber"
                );

            if (!select) {
                return;
            }


            const roomNumber =
                select.value;


            if (!roomNumber) {
                return;
            }


            await checkRoomAvailability(
                roomNumber
            );

        }
    );

}


/* =========================================================
   COMPLAINTS
   ========================================================= */

async function loadComplaints() {

    try {

        const data =
            await apiRequest(
                "/api/complaints"
            );


        const complaints =
            Array.isArray(data)
                ? data
                : data?.complaints || [];


        state.cache.complaints =
            complaints;

/* =====================================================
   SIDEBAR COMPLAINT COUNT
===================================================== */

const sidebarComplaintCount =
    document.getElementById(
        "sidebarComplaintCount"
    );

if (sidebarComplaintCount) {

    sidebarComplaintCount.textContent =
        complaints.length;

}

/* =====================================================
   COMPLAINT STATISTICS
===================================================== */

const complaintTotalCount =
    document.getElementById(
        "complaintTotalCount"
    );

const complaintPendingCount =
    document.getElementById(
        "complaintPendingCount"
    );

const complaintResolvedCount =
    document.getElementById(
        "complaintResolvedCount"
    );


const pendingCount =
    complaints.filter(function (complaint) {

        return String(
            complaint.status || ""
        ).trim().toLowerCase() === "pending";

    }).length;


const resolvedCount =
    complaints.filter(function (complaint) {

        return String(
            complaint.status || ""
        ).trim().toLowerCase() === "resolved";

    }).length;


/* TOTAL */

if (complaintTotalCount) {

    complaintTotalCount.textContent =
        complaints.length;

}


/* PENDING */

if (complaintPendingCount) {

    complaintPendingCount.textContent =
        pendingCount;

}


/* RESOLVED */

if (complaintResolvedCount) {

    complaintResolvedCount.textContent =
        resolvedCount;

}

      
        setupComplaintSearch();

        const searchInput =
            document.getElementById("complaintSearch");

        const statusFilter =
            document.getElementById("complaintStatusFilter");

        if (
            searchInput &&
            (
                searchInput.value.trim() ||
                statusFilter?.value
            )
        ) {
            searchInput.dispatchEvent(
                new Event("input")
            );
        } else {
            renderComplaints(complaints);
        }



    } catch (error) {

        console.warn(
            "Complaints load:",
            error.message
        );

        renderComplaintsError(
            error.message
        );

    }

}


/* =========================================================
   COMPLAINT SEARCH
========================================================= */

function setupComplaintSearch() {
    const searchInput =
        document.getElementById("complaintSearch");

    const statusFilter =
        document.getElementById("complaintStatusFilter");

    if (
        !searchInput ||
        searchInput.dataset.searchReady === "true"
    ) {
        return;
    }

    searchInput.dataset.searchReady = "true";

    function filterComplaints() {
        const searchText =
            searchInput.value.trim().toLowerCase();

        const selectedStatus =
            statusFilter?.value || "";

        const complaints =
            state.cache.complaints || [];

        const filteredComplaints =
            complaints.filter(complaint => {
                const searchableText = [
                    complaint.id,
                    complaint.student_name,
                    complaint.subject,
                    complaint.message,
                    complaint.status
                ].join(" ").toLowerCase();

                const matchesSearch =
                    searchableText.includes(searchText);

                const matchesStatus =
                    !selectedStatus ||
                    complaint.status === selectedStatus;

                return matchesSearch && matchesStatus;
            });

        renderComplaints(filteredComplaints);
    }

    searchInput.addEventListener(
        "input",
        filterComplaints
    );

    statusFilter?.addEventListener(
        "change",
        filterComplaints
    );
}


function renderComplaints(
    complaints
) {

    console.log(
    "COMPLAINTS RENDER TEST:",
    complaints
);

    const body =
        $("#complaintsTableBody");

    if (!body) {
        return;
    }

    if (!Array.isArray(complaints)) {
        complaints = [];
    }

    if (!complaints.length) {

        body.innerHTML = `
            <tr>
                <td
                    colspan="6"
                    class="empty-table"
                >
                    No complaints found
                </td>
            </tr>
        `;

        return;
    }

    body.innerHTML =
        complaints
            .map(function (complaint) {

                const id =
                    complaint.id ?? "-";

                const student =
                    complaint.student_name ??
                    complaint.full_name ??
                    complaint.studentName ??
                    "-";

                const subject =
                    complaint.subject ??
                    complaint.title ??
                    complaint.complaint ??
                    "-";

                const status =
                    complaint.status ??
                    "-";

                const date =
                    complaint.created_at ??
                    complaint.date ??
                    "-";

                return `
                    <tr>

                        <td>
                            ${escapeHTML(id)}
                        </td>

                        <td>
                            ${escapeHTML(student)}
                        </td>

                        <td>
                            ${escapeHTML(subject)}
                        </td>

                        <td>
                            <span class="status-badge ${statusClass(status)}">
                                ${escapeHTML(status)}
                            </span>
                        </td>

                        <td>
                            ${escapeHTML(
                                formatDate(date)
                            )}
                        </td>

                        <td>

                            <div class="complaint-actions">

                                <button
                                    type="button"
                                    class="complaint-view-btn"
                                    data-id="${id}"
                                >
                                    👁️ View
                                </button>

                                <button
                                    type="button"
                                    class="complaint-status-btn"
                                    data-id="${id}"
                                >
                                    🔄 Status
                                </button>

                                <button
                                    type="button"
                                    class="complaint-delete-btn"
                                    data-id="${id}"
                                >
                                    🗑️ Delete
                                </button>

                            </div>

                        </td>

                    </tr>
                `;

            })
            .join("");

}


function renderComplaintsError(
    message
) {

    const body =
        $("#complaintsTableBody");

    if (!body) {
        return;
    }


    body.innerHTML = `
        <tr>
            <td
                colspan="100%"
                class="empty-table"
            >
                ${escapeHTML(message)}
            </td>
        </tr>
    `;

}

 /* =========================================================
    REFRESH COMPLAINTS
 ========================================================= */

document.addEventListener(
    "click",
    async function (event) {

        const refreshButton =
            event.target.closest(
                "#refreshComplaintsBtn"
            );

        if (!refreshButton) {
            return;
        }

        event.preventDefault();
        event.stopImmediatePropagation();

        console.log(
            "🔥 COMPLAINT REFRESH BUTTON CLICKED"
        );

        /* Button loading */

        refreshButton.disabled = true;

        const oldText =
            refreshButton.innerHTML;

        refreshButton.innerHTML =
            "⏳ Refreshing...";

        try {

            await loadComplaints();

            console.log(
                "✅ COMPLAINTS REFRESHED SUCCESSFULLY"
            );

        } catch (error) {

            console.error(
                "❌ COMPLAINT REFRESH ERROR:",
                error
            );

            alert(
                error.message ||
                "Unable to refresh complaints."
            );

        } finally {

            refreshButton.disabled = false;

            refreshButton.innerHTML =
                oldText;

        }

    },
    true
);

/* =========================================================
   CHANGE COMPLAINT STATUS
========================================================= */

async function changeComplaintStatus(
    complaintId
) {

    console.log(
        "CHANGE COMPLAINT STATUS FUNCTION START:",
        complaintId
    );

    if (!complaintId) {
        return;
    }

    const complaint =
        state.cache.complaints.find(
            function (item) {

                return String(item.id) ===
                    String(complaintId);

            }
        );

    if (!complaint) {

        console.error(
            "Complaint not found:",
            complaintId
        );

        return;
    }

    const currentStatus =
        complaint.status || "Pending";

    const newStatus =
        currentStatus === "Resolved"
            ? "Pending"
            : "Resolved";


    console.log(
        "CHANGING COMPLAINT STATUS:",
        complaintId,
        currentStatus,
        "→",
        newStatus
    );


    try {

        await apiRequest(
            `/api/complaints/${encodeURIComponent(complaintId)}/status`,
            {
                method: "PUT",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    status: newStatus
                })
            }
        );


        console.log(
            "COMPLAINT STATUS UPDATED:",
            newStatus
        );


        console.log("🔥 BEFORE LOAD COMPLAINTS");

        await loadComplaints();

        console.log("🔥 AFTER LOAD COMPLAINTS");

        await loadDashboard();


    } catch (error) {

        console.error(
            "Change complaint status:",
            error
        );

        alert(
            error.message ||
            "Unable to update complaint status."
        );

    }

}

document.addEventListener(
    "click",
    function (event) {

        const button =
            event.target.closest(
                ".complaint-delete-btn"
            );

        if (!button) {
            return;
        }

        event.preventDefault();

        const complaintId =
            button.dataset.id;

        console.log(
            "🔥 COMPLAINT DELETE CLICK:",
            complaintId
        );

        deleteComplaint(
            complaintId
        );

    },
    true
);

/* =========================================================
   DELETE COMPLAINT
========================================================= */

async function deleteComplaint(complaintId) {

    console.log(
        "DELETE COMPLAINT:",
        complaintId
    );

    if (!complaintId) {
        return;
    }

    const confirmed =
        confirm(
            "Are you sure you want to delete this complaint?"
        );

    if (!confirmed) {
        return;
    }

    try {

        await apiRequest(
            `/api/complaints/${encodeURIComponent(complaintId)}`,
            {
                method: "DELETE"
            }
        );

        console.log(
            "COMPLAINT DELETED:",
            complaintId
        );

        await loadComplaints();

    } catch (error) {

        console.error(
            "DELETE COMPLAINT ERROR:",
            error
        );

        alert(
            error.message ||
            "Unable to delete complaint."
        );

    }

}

/* =========================================================
   FORMS
   ========================================================= */

function setupForms() {

    setupApplicationForm();

    /*
       Student form is handled separately
       in setupStudentActions().
    */

}


/* =========================================================
   MODALS
   ========================================================= */

function setupModals() {

    document.addEventListener(
        "click",
        event => {

            const openButton =
                event.target.closest(
                    "[data-modal-open]"
                );

            if (openButton) {

                openModal(
                    openButton.dataset.modalOpen
                );

                return;

            }


            const closeButton =
                event.target.closest(
                    "[data-modal-close]"
                );

            if (closeButton) {

                closeModal(
                    closeButton.dataset.modalClose
                );

                return;

            }


            if (
                event.target.classList.contains(
                    "admin-modal"
                )
            ) {

                closeModal(
                    event.target.id
                );

            }

        }
    );


    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key !== "Escape"
            ) {
                return;
            }


            $$(".admin-modal.active")
                .forEach(modal => {

                    closeModal(
                        modal.id
                    );

                });

        }
    );

}


/* =========================================================
   OPEN MODAL
   ========================================================= */

function openModal(
    modalId
) {

    if (!modalId) {
        return;
    }


    const modal =
        document.getElementById(
            modalId
        );


    if (!modal) {
        return;
    }


    modal.hidden = false;

    modal.classList.add(
        "active"
    );


    document.body.classList.add(
        "modal-open"
    );

}


/* =========================================================
   CLOSE MODAL
   ========================================================= */

function closeModal(
    modalId
) {

    if (!modalId) {
        return;
    }


    const modal =
        document.getElementById(
            modalId
        );


    if (!modal) {
        return;
    }


    modal.classList.remove(
        "active"
    );

    modal.hidden = true;


    if (
        !$$(".admin-modal.active").length
    ) {

        document.body.classList.remove(
            "modal-open"
        );

    }

}


function openFirstExistingModal(
    ids
) {

    for (
        const id of ids
    ) {

        if (
            document.getElementById(id)
        ) {

            openModal(id);

            return true;

        }

    }


    return false;

}


/* =========================================================
   DATE
   ========================================================= */

function setCurrentDate() {

    const elements =
        $$("[data-current-date]");


    const now =
        new Date();


    const formatted =
        now.toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );


    elements.forEach(element => {

        element.textContent =
            formatted;

    });

}


/* =========================================================
   FORM VALUE HELPER
   ========================================================= */

function getFormValue(
    form,
    possibleNames
) {

    for (
        const name of possibleNames
    ) {

        const element =
            form.querySelector(
                `[name="${name}"]`
            ) ||
            document.getElementById(
                name
            );


        if (element) {

            return String(
                element.value ?? ""
            ).trim();

        }

    }


    return "";

}


/* =========================================================
   TEXT
   ========================================================= */

function setText(
    selector,
    value
) {

    const element =
        $(selector);


    if (!element) {
        return;
    }


    element.textContent =
        value ?? "";

}


/* =========================================================
   DATE FORMAT
   ========================================================= */

function formatDate(
    value
) {

    if (!value) {
        return "-";
    }


    const date =
        new Date(value);


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return String(value);

    }


    return date.toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );

}


/* =========================================================
   STATUS CLASS
   ========================================================= */

function statusClass(
    status
) {

    const value =
        String(
            status || ""
        )
            .toLowerCase()
            .replace(/\s+/g, "-");


    if (
        value.includes("approved") ||
        value.includes("available") ||
        value.includes("resolved")
    ) {

        return "status-success";

    }


    if (
        value.includes("rejected") ||
        value.includes("full") ||
        value.includes("closed")
    ) {

        return "status-danger";

    }


    if (
        value.includes("review") ||
        value.includes("limited") ||
        value.includes("pending")
    ) {

        return "status-warning";

    }


    return "status-neutral";

}


/* =========================================================
   HTML SECURITY
   ========================================================= */

function escapeHTML(
    value
) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";

    }


    return String(value)
        .replaceAll(
            "&",
            "&amp;"
        )
        .replaceAll(
            "<",
            "&lt;"
        )
        .replaceAll(
            ">",
            "&gt;"
        )
        .replaceAll(
            '"',
            "&quot;"
        )
        .replaceAll(
            "'",
            "&#039;"
        );

}


function escapeAttribute(
    value
) {

    return escapeHTML(value);

}


/* =========================================================
   GLOBAL EXPORTS
   ========================================================= */

window.showSection =
    showSection;

window.openModal =
    openModal;

window.closeModal =
    closeModal;

window.apiRequest =
    apiRequest;

window.loadDashboard =
    loadDashboard;

window.loadApplications =
    loadApplications;

window.loadStudents =
    loadStudents;

window.loadRooms =
    loadRooms;

window.loadComplaints =
    loadComplaints;


/* =========================================================
   READY MESSAGE
   ========================================================= */

console.log(
    "%c HOSTEL ADMIN PANEL READY ",
    "background:#07111f;color:#ffffff;padding:8px 14px;border-radius:6px;font-size:14px;font-weight:900;"
);

/* =========================================================
   ADMIN STUDENT DOCUMENTS
   ========================================================= */

const ADMIN_DOCUMENT_API =
    `${window.location.hostname === "localhost"
        ? "http://localhost:7000"
        : "https://hostel-website-m9qe.onrender.com"}/api/admin/documents`;

/* =========================================================
   LOAD ADMIN STUDENT DOCUMENTS
   ========================================================= */

async function loadAdminStudentDocuments() {

    const token =
        localStorage.getItem("adminToken");

    if (!token) {
        console.error(
            "Admin token not found."
        );
        return;
    }


    const tableBody =
        document.getElementById(
            "adminDocumentsTableBody"
        );

    if (tableBody) {

        tableBody.innerHTML = `
            <tr>
                <td
                    colspan="5"
                    class="admin-documents-loading"
                >
                    Loading student documents...
                </td>
            </tr>
        `;

    }


    try {

        const response =
            await fetch(
                ADMIN_DOCUMENT_API,
                {
                    method: "GET",

                    headers: {
                        "Authorization":
                            `Bearer ${token}`
                    }
                }
            );


        const data =
            await response.json();


        /* =========================================
           ADMIN SESSION EXPIRED
        ========================================= */

        if (
            response.status === 401
        ) {

            localStorage.removeItem(
                "adminToken"
            );

            window.location.href =
                "admin.html";

            return;
        }


        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.message ||
                "Unable to load student documents."
            );
        }


       const documents =
    Array.isArray(
        data.documents
    )
        ? data.documents
        : [];


/* =========================================
   STORE DOCUMENTS FOR REVIEW MODAL
========================================= */

window.adminStudentDocuments =
    documents;


/* =========================================
   UPDATE SUMMARY
========================================= */

updateAdminDocumentSummary(
    documents
);


/* =========================================
   RENDER TABLE
========================================= */

renderAdminStudentDocuments(
    documents
);

    } catch (error) {

        console.error(
            "Admin documents loading error:",
            error
        );


        if (tableBody) {

            tableBody.innerHTML = `
                <tr>
                    <td
                        colspan="5"
                        class="admin-documents-error"
                    >
                        ❌
                        ${escapeAdminDocumentHtml(
                            error.message ||
                            "Unable to load documents."
                        )}
                    </td>
                </tr>
            `;

        }

    }

}

/* =========================================================
   ADMIN DOCUMENT STUDENT SEARCH
   ========================================================= */

function setupAdminDocumentStudentSearch() {

    const searchInput =
        document.getElementById(
            "adminDocumentStudentSearch"
        );

    const clearButton =
        document.getElementById(
            "clearAdminDocumentSearchBtn"
        );

    if (!searchInput) {
        return;
    }


    /* =========================================
       SEARCH
    ========================================= */

    searchInput.addEventListener(
        "input",
        function () {

            const searchValue =
                searchInput.value
                    .trim()
                    .toLowerCase();


            const allDocuments =
                Array.isArray(
                    window.adminStudentDocuments
                )
                    ? window.adminStudentDocuments
                    : [];


            /* ================================
               EMPTY SEARCH
            ================================ */

            if (!searchValue) {

                renderAdminStudentDocuments(
                    allDocuments
                );

                if (clearButton) {
                    clearButton.style.display =
                        "none";
                }

                return;
            }


            /* ================================
               FILTER STUDENT
            ================================ */

            const filteredDocuments =
                allDocuments.filter(
                    function (documentItem) {

                        const studentName =
                            String(
                                documentItem.full_name ||
                                ""
                            )
                            .trim()
                            .toLowerCase();


                        const username =
                            String(
                                documentItem.username ||
                                ""
                            )
                            .trim()
                            .toLowerCase();


                    return (
    studentName.startsWith(searchValue) ||
    username.startsWith(searchValue)
);


                    }
                );


            renderAdminStudentDocuments(
                filteredDocuments
            );


            if (clearButton) {
                clearButton.style.display =
                    "flex";
            }

        }
    );


    /* =========================================
       CLEAR SEARCH
    ========================================= */

    if (clearButton) {

        clearButton.style.display =
            "none";


        clearButton.addEventListener(
            "click",
            function () {

                searchInput.value = "";

                clearButton.style.display =
                    "none";

                renderAdminStudentDocuments(
                    Array.isArray(
                        window.adminStudentDocuments
                    )
                        ? window.adminStudentDocuments
                        : []
                );

                searchInput.focus();

            }
        );
    }

}


/* =========================================================
   START DOCUMENT SEARCH
   ========================================================= */

setupAdminDocumentStudentSearch();


/* =========================================================
   DOCUMENT SUMMARY
   ========================================================= */

function updateAdminDocumentSummary(
    documents
) {

    const total =
        documents.length;


    const pending =
        documents.filter(function (item) {

            return (
                item.status === "Pending" ||
                item.status === "Uploaded" ||
                item.status === "Under Review"
            );

        }).length;


    const approved =
        documents.filter(function (item) {

            return (
                item.status === "Approved"
            );

        }).length;


    const rejected =
        documents.filter(function (item) {

            return (
                item.status === "Rejected"
            );

        }).length;


    const totalElement =
        document.getElementById(
            "adminDocumentTotal"
        );


    const pendingElement =
        document.getElementById(
            "adminDocumentPending"
        );


    const approvedElement =
        document.getElementById(
            "adminDocumentApproved"
        );


    const rejectedElement =
        document.getElementById(
            "adminDocumentRejected"
        );


    if (totalElement) {
        totalElement.textContent =
            total;
    }


    if (pendingElement) {
        pendingElement.textContent =
            pending;
    }


    if (approvedElement) {
        approvedElement.textContent =
            approved;
    }


    if (rejectedElement) {
        rejectedElement.textContent =
            rejected;
    }


    const sidebarCount =
        document.getElementById(
            "sidebarDocumentCount"
        );


    if (sidebarCount) {

        sidebarCount.textContent =
            documents.filter(function (item) {

                return (
                    item.status === "Uploaded" ||
                    item.status === "Under Review"
                );

            }).length;

    }

}


/* =========================================================
   RENDER DOCUMENT TABLE
   ========================================================= */

function renderAdminStudentDocuments(
    documents
) {

    const tableBody =
        document.getElementById(
            "adminDocumentsTableBody"
        );


    if (!tableBody) {
        return;
    }


    if (
        documents.length === 0
    ) {

        tableBody.innerHTML = `
            <tr>

                <td
                    colspan="5"
                    class="admin-documents-empty"
                >

                    📂

                    <strong>
                        No Documents Found
                    </strong>

                    <span>
                        No student document records are available.
                    </span>

                </td>

            </tr>
        `;

        return;
    }


    tableBody.innerHTML =
        documents
            .map(function (documentItem) {

                return createAdminDocumentRow(
                    documentItem
                );

            })
            .join("");

}


/* =========================================================
   CREATE DOCUMENT TABLE ROW
   ========================================================= */

function createAdminDocumentRow(
    documentItem
) {

    const documentId =
        Number(
            documentItem.id
        );


    const studentName =
        documentItem.full_name ||
        "Unknown Student";


    const username =
        documentItem.username ||
        `student${documentItem.student_id}`;


    const documentType =
        documentItem.document_type ||
        "Document";


    const fileName =
        documentItem.file_name ||
        "";


    const status =
        documentItem.status ||
        "Pending";


    const safeStudentName =
        escapeAdminDocumentHtml(
            studentName
        );


    const safeUsername =
        escapeAdminDocumentHtml(
            username
        );


    const safeDocumentType =
        escapeAdminDocumentHtml(
            documentType
        );


    const safeFileName =
        escapeAdminDocumentHtml(
            fileName
        );


    const statusClass =
        getAdminDocumentStatusClass(
            status
        );


    const hasFile =
        Boolean(
            fileName
        );


    return `
        <tr
            data-document-id="${documentId}"
        >

            <td>

                <div class="
                    admin-document-student
                ">

                    <div class="
                        admin-document-student-avatar
                    ">
                        🎓
                    </div>

                    <div>

                        <strong>
                            ${safeStudentName}
                        </strong>

                        <span>
                            @${safeUsername}
                        </span>

                    </div>

                </div>

            </td>


            <td>

                <strong>
                    ${safeDocumentType}
                </strong>

                <small>
                    Student ID:
                    ${documentItem.student_id}
                </small>

            </td>


            <td>

                ${
                    hasFile
                        ? `
                            <div class="
                                admin-document-file
                            ">

                                <span>
                                    📄
                                </span>

                                <div>

                                    <strong>
                                        ${safeFileName}
                                    </strong>

                                    <button
                                        type="button"
                                        class="
                                            admin-document-view-btn
                                        "
                                        data-action="
                                            view-admin-document
                                        "
                                        data-id="${documentId}"
                                    >
                                        👁️ View
                                    </button>


                                </div>

                            </div>
                        `
                        : `
                            <span class="
                                admin-document-no-file
                            ">
                                Not Uploaded
                            </span>
                        `
                }

            </td>


            <td>

                <span class="
                    admin-document-status
                    ${statusClass}
                ">

                    ${getAdminDocumentStatusIcon(
                        status
                    )}

                    ${escapeAdminDocumentHtml(
                        status
                    )}

                </span>

            </td>

<td>

    <div class="
        admin-document-actions
    ">

        ${
            hasFile
                ? `
                  <button
    type="button"
    class="admin-document-review-btn"
    data-action="review-admin-document"
    data-id="${documentId}"
>
    🔍 Review
</button>
                `
                : `
                    <span class="
                        admin-document-waiting
                    ">
                        Waiting
                    </span>
                `
        }

    </div>

</td>
           

        </tr>
    `;
}


/* =========================================================
   STATUS CLASS
   ========================================================= */

function getAdminDocumentStatusClass(
    status
) {

    switch (status) {

        case "Approved":
            return "approved";

        case "Rejected":
            return "rejected";

        case "Under Review":
            return "review";

        case "Uploaded":
            return "uploaded";

        default:
            return "pending";

    }

}


/* =========================================================
   STATUS ICON
   ========================================================= */

function getAdminDocumentStatusIcon(
    status
) {

    switch (status) {

        case "Approved":
            return "✅";

        case "Rejected":
            return "❌";

        case "Under Review":
            return "🔍";

        case "Uploaded":
            return "📤";

        default:
            return "⏳";

    }

}


/* =========================================================
   ESCAPE HTML
   ========================================================= */

function escapeAdminDocumentHtml(
    value
) {

    return String(
        value ?? ""
    )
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
   REFRESH DOCUMENTS
   ========================================================= */

document.addEventListener(
    "click",
    function (event) {

        const refreshButton =
            event.target.closest(
                "#refreshAdminDocumentsBtn"
            );

        if (!refreshButton) {
            return;
        }


        event.preventDefault();


        loadAdminStudentDocuments();

    }
);

console.log(
    "REVIEW SYSTEM TEST:",
    typeof openAdminDocumentReview
);

/* =========================================================
   ADMIN STUDENT DOCUMENT REVIEW SYSTEM
========================================================= */

let activeAdminDocumentId = null;


/* =========================================================
   CREATE REVIEW MODAL
========================================================= */

function createAdminDocumentReviewModal() {

    if (
        document.getElementById(
            "adminDocumentReviewModal"
        )
    ) {
        return;
    }

    const modal =
        document.createElement("div");

    modal.id =
        "adminDocumentReviewModal";

    modal.className =
        "admin-document-review-modal";

    modal.innerHTML = `

        <div
            class="admin-document-review-backdrop"
            data-action="close-document-review"
        ></div>


        <div
            class="admin-document-review-dialog"
        >

            <div
                class="admin-document-review-header"
            >

                <div>

                    <span>
                        📂 DOCUMENT REVIEW
                    </span>

                    <h3>
                        Student Document Review
                    </h3>

                </div>


                <button
                    type="button"
                    class="admin-document-review-close"
                    data-action="close-document-review"
                >
                    ×
                </button>

            </div>


            <div
                class="admin-document-review-body"
            >

                <div
                    id="adminDocumentReviewStudent"
                    class="admin-document-review-student"
                >
                    Loading student details...
                </div>


                <div
                    id="adminDocumentReviewInfo"
                    class="admin-document-review-info"
                >
                    Loading document details...
                </div>


                <div
                    class="admin-document-preview-box"
                >

                    <div
                        class="admin-document-preview-header"
                    >

                        <strong>
                            Document Preview
                        </strong>


                        <button
                            type="button"
                            id="reviewOpenFileBtn"
                            class="admin-document-open-file-btn"
                        >
                            ↗ Open File
                        </button>

                    </div>


                    <div
                        id="adminDocumentPreview"
                        class="admin-document-preview"
                    >
                        Loading preview...
                    </div>

                </div>


                <div
                    class="admin-document-review-form"
                >

                    <div
                        class="admin-document-form-group"
                    >

                        <label
                            for="adminDocumentReviewStatus"
                        >
                            Document Status
                        </label>


                        <select
                            id="adminDocumentReviewStatus"
                        >

                            <option value="Uploaded">
                                Uploaded
                            </option>

                            <option value="Under Review">
                                Under Review
                            </option>

                            <option value="Approved">
                                Approved
                            </option>

                            <option value="Rejected">
                                Rejected
                            </option>

                        </select>

                    </div>


                   <div
    class="admin-document-form-group"
>

    <label
        for="adminDocumentReviewRemark"
    >
        Admin Remark
    </label>

    <select
    id="adminDocumentReviewRemark"
    class="admin-document-review-remark-select"
>

    <option value="">
        Select a remark
    </option>

    <option value="Other">
        ✏️ Other / Custom Remark
    </option>

</select>


<textarea
    id="adminDocumentCustomRemark"
    class="admin-document-custom-remark"
    rows="4"
    placeholder="Enter custom remark..."
    style="display:none;"
></textarea>
   
  
</div>

                </div>

            </div>


            <div
                class="admin-document-review-footer"
            >

                <button
                    type="button"
                    class="admin-document-review-cancel"
                    data-action="close-document-review"
                >
                    Cancel
                </button>


                <button
                    type="button"
                    id="adminSaveDocumentReviewBtn"
                    class="admin-document-review-save"
                >
                    ✓ Save Review
                </button>

            </div>

        </div>
    `;


    document.body.appendChild(
        modal
    );
}

/* =========================================================
   OPEN REVIEW
========================================================= */

function openAdminDocumentReview(
    documentId
) {

    const id =
        Number(documentId);

    if (
        !Number.isInteger(id) ||
        id <= 0
    ) {
        return;
    }

    activeAdminDocumentId =
        id;

    createAdminDocumentReviewModal();

    const modal =
        document.getElementById(
            "adminDocumentReviewModal"
        );

    if (!modal) {
        return;
    }

    modal.classList.add("active");

    document.body.classList.add(
        "admin-document-review-open"
    );

    loadAdminDocumentReviewData(
        id
    );
}


/* =========================================================
   LOAD REVIEW DATA
========================================================= */

function loadAdminDocumentReviewData(
    documentId
) {

    const documents =
        Array.isArray(
            window.adminStudentDocuments
        )
            ? window.adminStudentDocuments
            : [];

    const documentItem =
        documents.find(
            function (item) {

                return Number(item.id) ===
                    Number(documentId);

            }
        );

    const studentBox =
        document.getElementById(
            "adminDocumentReviewStudent"
        );

    const infoBox =
        document.getElementById(
            "adminDocumentReviewInfo"
        );

    const statusSelect =
        document.getElementById(
            "adminDocumentReviewStatus"
        );

   
    if (!documentItem) {

        if (studentBox) {
            studentBox.innerHTML =
                "Student information not found.";
        }

        if (infoBox) {
            infoBox.innerHTML =
                "Document information not found.";
        }

        return;
    }


    if (studentBox) {

        studentBox.innerHTML = `
            <div class="admin-review-avatar">
                ${getAdminDocumentInitial(
                    documentItem.full_name
                )}
            </div>

            <div>
                <strong>
                    ${
                        escapeAdminDocumentText(
                            documentItem.full_name ||
                            "Unknown Student"
                        )
                    }
                </strong>

                <span>
                    Username:
                    ${
                        escapeAdminDocumentText(
                            documentItem.username ||
                            "-"
                        )
                    }
                </span>

                <span>
                    Student ID:
                    ${
                        documentItem.student_id ||
                        "-"
                    }
                </span>
            </div>
        `;

    }


    if (infoBox) {

        infoBox.innerHTML = `
            <div>
                <span>
                    Document
                </span>

                <strong>
                    ${
                        escapeAdminDocumentText(
                            documentItem.document_type ||
                            "-"
                        )
                    }
                </strong>
            </div>

            <div>
                <span>
                    File
                </span>

                <strong>
                    ${
                        escapeAdminDocumentText(
                            documentItem.file_name ||
                            "Not uploaded"
                        )
                    }
                </strong>
            </div>

            <div>
                <span>
                    Current Status
                </span>

                <strong>
                    ${
                        escapeAdminDocumentText(
                            documentItem.status ||
                            "Pending"
                        )
                    }
                </strong>
            </div>
        `;

    }


    if (statusSelect) {

        const currentStatus =
            documentItem.status;

        if (
            [
                "Uploaded",
                "Under Review",
                "Approved",
                "Rejected"
            ].includes(currentStatus)
        ) {

            statusSelect.value =
                currentStatus;

        } else {

            statusSelect.value =
                "Uploaded";

        }

    }

/* =========================================
   LOAD STATUS + REMARK
========================================= */

const savedRemark =
    String(
        documentItem.admin_remark || ""
    ).trim();


const selectedStatus =
    statusSelect
        ? statusSelect.value
        : (
            documentItem.status ||
            "Uploaded"
        );


updateAdminDocumentRemarkOptions(
    selectedStatus,
    savedRemark
);
      
loadAdminDocumentPreview(
    documentId
);
    
}


/* =========================================================
   PREVIEW DOCUMENT
========================================================= */

async function loadAdminDocumentPreview(
    documentId
) {

    const preview =
        document.getElementById(
            "adminDocumentPreview"
        );

    if (!preview) {
        return;
    }

    preview.innerHTML =
        `
        <div class="admin-document-preview-loading">
            Loading document...
        </div>
        `;

    const token =
        localStorage.getItem(
            "adminToken"
        );

    if (!token) {

        preview.innerHTML =
            "Admin authentication required.";

        return;
    }

    try {

        const response =
            await fetch(
                `${ADMIN_DOCUMENT_API}/${documentId}/file`,
                {
                    method: "GET",
                    headers: {
                        Authorization:
                            `Bearer ${token}`
                    }
                }
            );

        if (!response.ok) {

            throw new Error(
                "Unable to load document."
            );

        }

        const blob =
            await response.blob();

        const url =
            URL.createObjectURL(
                blob
            );

        if (
            blob.type ===
            "application/pdf"
        ) {

            preview.innerHTML = `
                <iframe
                    src="${url}"
                    title="Document Preview"
                ></iframe>
            `;

        } else if (
            blob.type.startsWith(
                "image/"
            )
        ) {

            preview.innerHTML = `
                <img
                    src="${url}"
                    alt="Student Document"
                >
            `;

        } else {

            preview.innerHTML = `
                <div class="admin-document-preview-empty">
                    Preview is not available.
                </div>
            `;

        }

    } catch (error) {

        console.error(
            "Admin document preview error:",
            error
        );

        preview.innerHTML = `
            <div class="admin-document-preview-empty">
                📄 Unable to preview this document.
            </div>
        `;
    }
}


/* =========================================================
   OPEN FILE
========================================================= */

async function openAdminDocumentFile(
    documentId
) {

    const token =
        localStorage.getItem(
            "adminToken"
        );

    if (!token) {
        return;
    }

    try {

        const response =
            await fetch(
                `${ADMIN_DOCUMENT_API}/${documentId}/file`,
                {
                    method: "GET",
                    headers: {
                        Authorization:
                            `Bearer ${token}`
                    }
                }
            );

        if (!response.ok) {
            throw new Error(
                "Unable to open document."
            );
        }

        const blob =
            await response.blob();

        const url =
            URL.createObjectURL(
                blob
            );

        window.open(
            url,
            "_blank"
        );

    } catch (error) {

        console.error(
            "Admin document open error:",
            error
        );

        showAdminDocumentToast(
            "Unable to open document.",
            "error"
        );
    }
}


/* =========================================================
   CLOSE REVIEW
========================================================= */

function closeAdminDocumentReview() {

    const modal =
        document.getElementById(
            "adminDocumentReviewModal"
        );

    if (modal) {

        modal.classList.remove(
            "active"
        );

        setTimeout(
            function () {

                modal.remove();

            },
            200
        );
    }

    document.body.classList.remove(
        "admin-document-review-open"
    );

    activeAdminDocumentId =
        null;
}


/* =========================================================
   SAVE REVIEW
========================================================= */

async function saveAdminDocumentReview() {

    if (
        !activeAdminDocumentId
    ) {
        return;
    }

    const statusSelect =
        document.getElementById(
            "adminDocumentReviewStatus"
        );

    const remarkInput =
        document.getElementById(
            "adminDocumentReviewRemark"
        );

    const saveButton =
        document.getElementById(
            "adminSaveDocumentReviewBtn"
        );

    if (
        !statusSelect ||
        !remarkInput
    ) {
        return;
    }

    const status =
        statusSelect.value;

    const admin_remark =
        remarkInput.value.trim();


    if (
        status === "Rejected" &&
        !admin_remark
    ) {

        showAdminDocumentToast(
            "Please enter a remark for rejected document.",
            "error"
        );

        remarkInput.focus();

        return;
    }


    const token =
        localStorage.getItem(
            "adminToken"
        );

    if (!token) {
        return;
    }


    if (saveButton) {

        saveButton.disabled =
            true;

        saveButton.textContent =
            "Saving...";

    }


    try {

        const response =
            await fetch(
                `${ADMIN_DOCUMENT_API}/${activeAdminDocumentId}/status`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type":
                            "application/json",

                        Authorization:
                            `Bearer ${token}`
                    },

                    body:
                        JSON.stringify({
                            status,
                            admin_remark
                        })
                }
            );


        const data =
            await response.json();


        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.message ||
                "Unable to save review."
            );

        }


        showAdminDocumentToast(
            "Document review saved successfully.",
            "success"
        );


        closeAdminDocumentReview();


        if (
            typeof loadAdminStudentDocuments ===
            "function"
        ) {

            await loadAdminStudentDocuments();

        }

    } catch (error) {

        console.error(
            "Admin document review save error:",
            error
        );

        showAdminDocumentToast(
            error.message ||
            "Unable to save review.",
            "error"
        );

    } finally {

        if (saveButton) {

            saveButton.disabled =
                false;

            saveButton.textContent =
                "✓ Save Review";

        }

    }
}


/* =========================================================
   TOAST
========================================================= */

function showAdminDocumentToast(
    message,
    type
) {

    let toast =
        document.getElementById(
            "adminDocumentToast"
        );

    if (!toast) {

        toast =
            document.createElement(
                "div"
            );

        toast.id =
            "adminDocumentToast";

        toast.className =
            "admin-document-toast";

        document.body.appendChild(
            toast
        );
    }

    toast.className =
        `admin-document-toast ${type || ""}`;

    toast.textContent =
        message;

    toast.classList.add(
        "show"
    );

    setTimeout(
        function () {

            toast.classList.remove(
                "show"
            );

        },
        3000
    );
}


/* =========================================================
   HELPERS
========================================================= */

function getAdminDocumentInitial(
    name
) {

    if (!name) {
        return "S";
    }

    return String(name)
        .trim()
        .charAt(0)
        .toUpperCase();
}


function escapeAdminDocumentText(
    value
) {

    return String(
        value === undefined ||
        value === null
            ? ""
            : value
    )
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
   REVIEW BUTTON EVENTS
========================================================= */

document.addEventListener(
    "click",
    function (event) {

        const reviewButton =
            event.target.closest(
                '[data-action="review-admin-document"]'
            );

        if (reviewButton) {

            const documentId =
                reviewButton.dataset.id;

            openAdminDocumentReview(
                documentId
            );

            return;
        }

            const viewButton =
    event.target.closest(
        '[data-action="view-admin-document"]'
    );

if (viewButton) {

    console.log(
        "🔥 VIEW HANDLER REACHED"
    );

    const documentId =
        viewButton.dataset.id;

    console.log(
        "🔥 DOCUMENT ID:",
        documentId
    );

    openAdminDocumentFile(
        documentId
    );

    return;
}


        const closeButton =
            event.target.closest(
                '[data-action="close-document-review"]'
            );

        if (closeButton) {

            closeAdminDocumentReview();

            return;
        }


        if (
            event.target.closest(
                "#adminSaveDocumentReviewBtn"
            )
        ) {

            saveAdminDocumentReview();

            return;
        }


        if (
            event.target.closest(
                "#reviewOpenFileBtn"
            )
        ) {

            if (
                activeAdminDocumentId
            ) {

                openAdminDocumentFile(
                    activeAdminDocumentId
                );

            }

        }

    }
);


/* =========================================================
   ESC KEY
========================================================= */

document.addEventListener(
    "keydown",
    function (event) {

        if (
            event.key === "Escape"
        ) {

            const modal =
                document.getElementById(
                    "adminDocumentReviewModal"
                );

            if (modal) {

                closeAdminDocumentReview();

            }

        }

    }
);


/* =========================================================
   REVIEW SYSTEM READY
========================================================= */

console.log(
    "REVIEW SYSTEM LOADED:",
    typeof openAdminDocumentReview
);

/* =========================================================
   FORCE ADMIN DOCUMENT REVIEW CLICK
========================================================= */

document.addEventListener(
    "click",
    function (event) {

        const reviewButton =
            event.target.closest(
                '[data-action="review-admin-document"]'
            );

        if (!reviewButton) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        const documentId =
            reviewButton.getAttribute(
                "data-id"
            );

        console.log(
            "REVIEW BUTTON CLICKED:",
            documentId
        );

        if (!documentId) {
            console.error(
                "Review document ID missing."
            );
            return;
        }

        openAdminDocumentReview(
            Number(documentId)
        );

    },
    true
);

console.log(
    "FORCE REVIEW CLICK LISTENER READY"
);

/* =========================================================
   DYNAMIC ADMIN REMARK OPTIONS
========================================================= */

function updateAdminDocumentRemarkOptions(
    status,
    selectedRemark = ""
) {

    const remarkSelect =
        document.getElementById(
            "adminDocumentReviewRemark"
        );

    const customRemark =
        document.getElementById(
            "adminDocumentCustomRemark"
        );

    if (!remarkSelect) {
        return;
    }


    const remarkGroups = {

        "Uploaded": [
            "Document uploaded successfully."
        ],

        "Under Review": [
            "Document is under verification.",
            "Additional verification required."
        ],

        "Approved": [
            "Document verified successfully.",
            "Document is clear and valid.",
            "Document details verified."
        ],

        "Rejected": [
            "Document is unclear. Please upload a clear copy.",
            "Document details do not match.",
            "Invalid or incomplete document.",
            "Please upload the correct document."
        ]

    };


    const remarks =
        remarkGroups[status] || [];


    remarkSelect.innerHTML = `
        <option value="">
            Select a remark
        </option>
    `;


    remarks.forEach(
        function (remark) {

            const option =
                document.createElement(
                    "option"
                );

            option.value =
                remark;

            option.textContent =
                "✓ " + remark;

            remarkSelect.appendChild(
                option
            );
        }
    );


    const otherOption =
        document.createElement(
            "option"
        );

    otherOption.value =
        "Other";

    otherOption.textContent =
        "✏️ Other / Custom Remark";

    remarkSelect.appendChild(
        otherOption
    );


    const savedRemark =
        String(
            selectedRemark || ""
        ).trim();


    const matchingOption =
        Array.from(
            remarkSelect.options
        ).find(
            function (option) {

                return (
                    option.value ===
                    savedRemark
                );

            }
        );


    if (
        savedRemark &&
        matchingOption
    ) {

        remarkSelect.value =
            savedRemark;

        if (customRemark) {

            customRemark.value =
                "";

            customRemark.style.display =
                "none";
        }

    }

    else if (savedRemark) {

        remarkSelect.value =
            "Other";

        if (customRemark) {

            customRemark.value =
                savedRemark;

            customRemark.style.display =
                "block";
        }

    }

    else {

        remarkSelect.value =
            "";

        if (customRemark) {

            customRemark.value =
                "";

            customRemark.style.display =
                "none";
        }
    }
}

/* =========================================================
   REVIEW STATUS / REMARK CHANGE
========================================================= */

document.addEventListener(
    "change",
    function (event) {

        if (
            event.target.id ===
            "adminDocumentReviewStatus"
        ) {

            updateAdminDocumentRemarkOptions(
                event.target.value,
                ""
            );

            return;
        }


        if (
            event.target.id !==
            "adminDocumentReviewRemark"
        ) {
            return;
        }


        const customRemark =
            document.getElementById(
                "adminDocumentCustomRemark"
            );

        if (!customRemark) {
            return;
        }


        if (
            event.target.value ===
            "Other"
        ) {

            customRemark.style.display =
                "block";

            customRemark.focus();

        }

        else {

            customRemark.style.display =
                "none";

            customRemark.value =
                "";
        }

    }
);

/* =========================================================
   APPLICATION DETAILS MODAL CLOSE
========================================================= */

document.addEventListener(
    "click",
    function (event) {

        const closeButton =
            event.target.closest(
                '[data-close-modal="applicationDetailsModal"]'
            );

        if (!closeButton) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        closeModal(
            "applicationDetailsModal"
        );

    },
    true
);

/* =========================================================
   APPLICATION STATUS MODAL — FORCE CLOSE
========================================================= */

document.addEventListener(
    "click",
    function (event) {

        const cancelButton =
            event.target.closest(
                "[data-close-status-modal]"
            );

        if (!cancelButton) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        const modal =
            document.getElementById(
                "applicationStatusModal"
            );

        if (modal) {
            modal.hidden = true;
            modal.style.display = "none";
        }

        document.body.classList.remove(
            "modal-open"
        );

        activeApplicationStatusId = null;

        console.log(
            "APPLICATION STATUS MODAL CLOSED"
        );
    },
    true
);

/* =========================================================
   APPLICATION STATUS REMARK OPTIONS
========================================================= */

function updateApplicationStatusRemarkOptions(
    status,
    selectedRemark = ""
) {

    const remarkSelect =
        document.getElementById(
            "applicationStatusRemark"
        );

    const customRemark =
        document.getElementById(
            "applicationStatusCustomRemark"
        );

    if (!remarkSelect) {
        return;
    }

    const remarkGroups = {

        "Pending": [
            "Application is pending for review.",
            "Application is awaiting verification.",
            "Required documents are pending."
        ],

        "Under Review": [
            "Application is currently under verification.",
            "Application is under review.",
            "Additional verification is required.",
            "Documents are being reviewed."
        ],

        "Approved": [
            "Application approved successfully.",
            "Application verified and approved.",
            "All required details have been verified.",
            "Student is eligible for hostel admission."
        ],

        "Rejected": [
            "Application rejected.",
            "Required information is incomplete.",
            "Documents are unclear or invalid.",
            "Application details do not match.",
            "Please submit the correct information.",
            "Eligibility requirements are not satisfied."
        ]

    };

    const remarks =
        remarkGroups[status] || [];

    remarkSelect.innerHTML = `
        <option value="">
            Select a remark
        </option>
    `;

    remarks.forEach(
        function (remark) {

            const option =
                document.createElement("option");

            option.value = remark;

            option.textContent =
                "✓ " + remark;

            remarkSelect.appendChild(
                option
            );
        }
    );

    const otherOption =
        document.createElement("option");

    otherOption.value = "Other";

    otherOption.textContent =
        "✏️ Other / Custom Remark";

    remarkSelect.appendChild(
        otherOption
    );

    const savedRemark =
        String(
            selectedRemark || ""
        ).trim();

    const matchingOption =
        Array.from(
            remarkSelect.options
        ).find(
            function (option) {

                return (
                    option.value ===
                    savedRemark
                );

            }
        );

    if (
        savedRemark &&
        matchingOption
    ) {

        remarkSelect.value =
            savedRemark;

        if (customRemark) {

            customRemark.value = "";

            customRemark.style.display =
                "none";
        }

    } else if (savedRemark) {

        remarkSelect.value =
            "Other";

        if (customRemark) {

            customRemark.value =
                savedRemark;

            customRemark.style.display =
                "block";
        }

    } else {

        remarkSelect.value = "";

        if (customRemark) {

            customRemark.value = "";

            customRemark.style.display =
                "none";
        }
    }
}

/* =========================================================
   APPLICATION STATUS REMARK CHANGE
========================================================= */

document.addEventListener(
    "change",
    function (event) {

        if (
            event.target.id ===
            "applicationStatusSelect"
        ) {

            updateApplicationStatusRemarkOptions(
                event.target.value,
                ""
            );

            return;
        }

        if (
            event.target.id !==
            "applicationStatusRemark"
        ) {

            return;
        }

        const customRemark =
            document.getElementById(
                "applicationStatusCustomRemark"
            );

        if (!customRemark) {
            return;
        }

        if (
            event.target.value ===
            "Other"
        ) {

            customRemark.style.display =
                "block";

            customRemark.focus();

        } else {

            customRemark.style.display =
                "none";

            customRemark.value = "";
        }
    }
);

/* =========================================================
   STUDENT DETAILS MODAL CLOSE
========================================================= */

document.addEventListener(
    "click",
    function (event) {

        const closeButton =
            event.target.closest(
                "[data-close-student-details]"
            );

        if (!closeButton) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        const modal =
            document.getElementById(
                "studentDetailsModal"
            );

        if (modal) {

            modal.hidden = true;

            modal.style.display =
                "none";

        }

        console.log(
            "STUDENT DETAILS MODAL CLOSED"
        );

    },
    true
);

/* =========================================================
   STUDENT EDIT MODAL - CLOSE
========================================================= */

document.addEventListener(
    "click",
    function (event) {

        const closeButton =
            event.target.closest(
                "[data-close-student-edit]"
            );

        if (!closeButton) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        const modal =
            document.getElementById(
                "studentEditModal"
            );

        if (modal) {
            modal.hidden = true;
            modal.style.display = "none";
        }

        document.body.classList.remove(
            "modal-open"
        );

        console.log(
            "STUDENT EDIT MODAL CLOSED"
        );
    },
    true
);

/* =========================================================
   SAVE STUDENT EDIT
========================================================= */

document.addEventListener(
    "click",
    async function (event) {

        const saveButton =
            event.target.closest(
                "#saveStudentEditBtn"
            );

        if (!saveButton) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        const studentId =
            document.getElementById(
                "editStudentId"
            )?.value;

        const fullName =
            document.getElementById(
                "editStudentName"
            )?.value.trim();

        const mobile =
            document.getElementById(
                "editStudentMobile"
            )?.value.trim();

        const course =
            document.getElementById(
                "editStudentCourse"
            )?.value.trim();

        const year =
            document.getElementById(
                "editStudentYear"
            )?.value.trim();

        const roomNumber =
            document.getElementById(
                "editStudentRoom"
            )?.value.trim();

        const admissionDate =
            document.getElementById(
                "editStudentAdmissionDate"
            )?.value;

        if (!studentId) {
            console.error(
                "Student ID missing."
            );
            return;
        }

        if (!fullName) {
            alert("Please enter student name.");
            return;
        }

        if (!mobile) {
            alert("Please enter mobile number.");
            return;
        }

        if (!course) {
            alert("Please enter course.");
            return;
        }

        if (!year) {
            alert("Please enter year.");
            return;
        }

        if (!roomNumber) {
            alert("Please enter room number.");
            return;
        }

        if (!admissionDate) {
            alert("Please select admission date.");
            return;
        }

        try {

            saveButton.disabled = true;
            saveButton.textContent =
                "Saving...";

            console.log(
                "SAVE STUDENT:",
                {
                    studentId,
                    fullName,
                    mobile,
                    course,
                    year,
                    roomNumber,
                    admissionDate
                }
            );

            await apiRequest(
                `/api/students/${encodeURIComponent(studentId)}`,
                {
                    method: "PUT",

                    body: JSON.stringify({
                        full_name:
                            fullName,

                        mobile:
                            mobile,

                        course:
                            course,

                        year:
                            year,

                        room_number:
                            roomNumber,

                        admission_date:
                            admissionDate
                    })
                }
            );

            console.log(
                "STUDENT UPDATE SUCCESS:",
                studentId
            );

            const modal =
                document.getElementById(
                    "studentEditModal"
                );

            if (modal) {
                modal.hidden = true;
                modal.style.display = "none";
            }

            document.body.classList.remove(
                "modal-open"
            );

            await loadStudents();
            await loadRooms();
            await loadDashboard();

        } catch (error) {

            console.error(
                "SAVE STUDENT ERROR:",
                error
            );

            alert(
                error.message ||
                "Unable to update student."
            );

        } finally {

            saveButton.disabled = false;

            saveButton.textContent =
                "✓ Save Changes";
        }
    },
    true
);

/* =========================================================
   ADMIT STUDENT FORM
========================================================= */

document.addEventListener(
    "submit",
    async function (event) {

        const form =
            event.target.closest(
                "#admitStudentForm"
            );

        if (!form) {
            return;
        }

        event.preventDefault();

        const applicationId =
            document.getElementById(
                "admitApplicationId"
            )?.value;

        const roomNumber =
            document.getElementById(
                "admitStudentRoom"
            )?.value;

        const admissionDate =
            document.getElementById(
                "admitAdmissionDate"
            )?.value;

        const message =
            document.getElementById(
                "admitStudentMessage"
            );

        const submitButton =
            document.getElementById(
                "confirmAdmitStudentBtn"
            );

        if (!applicationId) {

            console.error(
                "Admit application ID missing."
            );

            return;
        }

        if (!roomNumber) {

            if (message) {
                message.textContent =
                    "Please select a room.";
            }

            return;
        }

        if (!admissionDate) {

            if (message) {
                message.textContent =
                    "Please select admission date.";
            }

            return;
        }

        try {

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent =
                    "Admitting...";
            }

            if (message) {
                message.textContent = "";
            }

            console.log(
                "ADMIT STUDENT REQUEST:",
                {
                    applicationId,
                    roomNumber,
                    admissionDate
                }
            );

            const data =
                await apiRequest(
                    `/api/applications/${encodeURIComponent(applicationId)}/admit`,
                    {
                        method: "POST",
                        body: JSON.stringify({
                            room_number:
                                roomNumber,
                            admission_date:
                                admissionDate
                        })
                    }
                );

            console.log(
                "STUDENT ADMISSION SUCCESS:",
                data
            );

            if (message) {
                message.textContent =
                    "Student admitted successfully.";
            }

            alert(
                `Student admitted successfully!\n\nUsername: ${data.student.username}\nTemporary Password: ${data.student.temporaryPassword}`
            );

            const modal =
                document.getElementById(
                    "admitStudentModal"
                );

            if (modal) {
                modal.hidden = true;
                modal.style.display =
                    "none";
            }

            document.body.classList.remove(
                "modal-open"
            );

            await loadApplications();
            await loadStudents();
            await loadRooms();
            await loadDashboard();

        } catch (error) {

            console.error(
                "ADMIT STUDENT ERROR:",
                error
            );

            if (message) {
                message.textContent =
                    error.message ||
                    "Student admission failed.";
            }

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent =
                    "✓ Admit Student";
            }

        }

    }
);

/* =========================================================
   ADMIT STUDENT FORM
   POST /api/applications/:id/admit
========================================================= */

document.addEventListener(
    "submit",
    async function (event) {

        const form =
            event.target.closest(
                "#admitStudentForm"
            );

        if (!form) {
            return;
        }

        event.preventDefault();

        const applicationId =
            document.getElementById(
                "admitApplicationId"
            )?.value;

        const roomNumber =
            document.getElementById(
                "admitStudentRoom"
            )?.value;

        const admissionDate =
            document.getElementById(
                "admitAdmissionDate"
            )?.value;

        const messageElement =
            document.getElementById(
                "admitStudentMessage"
            );

        const submitButton =
            document.getElementById(
                "confirmAdmitStudentBtn"
            );

        if (!applicationId) {
            alert("Application ID missing.");
            return;
        }

        if (!roomNumber) {
            alert("Please select a room.");
            return;
        }

        if (!admissionDate) {
            alert("Please select admission date.");
            return;
        }

        try {

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent =
                    "Admitting...";
            }

            if (messageElement) {
                messageElement.hidden = false;
                messageElement.textContent =
                    "Please wait... Student admission is being processed.";
            }

            console.log(
                "ADMIT STUDENT REQUEST:",
                {
                    applicationId,
                    roomNumber,
                    admissionDate
                }
            );

            const data =
                await apiRequest(
                    `/api/applications/${encodeURIComponent(
                        applicationId
                    )}/admit`,
                    {
                        method: "POST",
                        body: JSON.stringify({
                            room_number:
                                roomNumber,
                            admission_date:
                                admissionDate
                        })
                    }
                );

            console.log(
                "ADMIT STUDENT RESPONSE:",
                data
            );

            if (!data?.success) {
                throw new Error(
                    data?.message ||
                    "Student admission failed."
                );
            }

            if (messageElement) {
                messageElement.textContent =
                    "✓ Student admitted successfully.";
            }

            alert(
                `Student admitted successfully!\n\nUsername: ${data.student.username}\nTemporary Password: ${data.student.temporaryPassword}`
            );

            closeModal(
                "admitStudentModal"
            );

            await loadApplications();
            await loadStudents();
            await loadRooms();
            await loadDashboard();

        } catch (error) {

            console.error(
                "ADMIT STUDENT ERROR:",
                error
            );

            if (messageElement) {
                messageElement.hidden = false;
                messageElement.textContent =
                    error.message ||
                    "Student admission failed.";
            }

            alert(
                error.message ||
                "Student admission failed."
            );

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent =
                    "✓ Admit Student";
            }

        }

    }
);

/* =========================================================
   OPEN ADMIT STUDENT MODAL
========================================================= */

document.addEventListener(
    "click",
    async function (event) {

        const button =
            event.target.closest(
                ".application-admit-btn"
            );

        if (!button) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        const applicationId =
            button.dataset.id;

        if (!applicationId) {
            alert("Application ID missing.");
            return;
        }

        console.log(
            "ADMIT STUDENT BUTTON CLICKED:",
            applicationId
        );

        try {

            const data =
                await apiRequest(
                    `/api/applications/${encodeURIComponent(
                        applicationId
                    )}`
                );

            const application =
                data?.application;

            if (!application) {
                throw new Error(
                    "Application details not found."
                );
            }

            if (
                String(application.status)
                    .toLowerCase() !==
                "approved"
            ) {
                alert(
                    "Only an Approved application can be admitted."
                );
                return;
            }

            const applicationIdInput =
                document.getElementById(
                    "admitApplicationId"
                );

            const studentName =
                document.getElementById(
                    "admitStudentName"
                );

            const applicationNumber =
                document.getElementById(
                    "admitApplicationNumber"
                );

            const mobile =
                document.getElementById(
                    "admitStudentMobile"
                );

            const course =
                document.getElementById(
                    "admitStudentCourse"
                );

            const year =
                document.getElementById(
                    "admitStudentYear"
                );

            const roomSelect =
                document.getElementById(
                    "admitStudentRoom"
                );

            const admissionDate =
                document.getElementById(
                    "admitAdmissionDate"
                );

            if (applicationIdInput) {
                applicationIdInput.value =
                    application.id;
            }

            if (studentName) {
                studentName.textContent =
                    application.student_name || "—";
            }

            if (applicationNumber) {
                applicationNumber.textContent =
                    application.id || "—";
            }

            if (mobile) {
                mobile.textContent =
                    application.mobile || "—";
            }

            if (course) {
                course.textContent =
                    application.course || "—";
            }

            if (year) {
                year.textContent =
                    application.year || "—";
            }

            /* =========================================
               LOAD AVAILABLE ROOMS
            ========================================= */

            if (roomSelect) {

                roomSelect.innerHTML = `
                    <option value="">
                        Loading rooms...
                    </option>
                `;

                const roomData =
                    await apiRequest(
                        "/api/rooms"
                    );

                const rooms =
                    Array.isArray(
                        roomData?.rooms
                    )
                        ? roomData.rooms
                        : [];

                roomSelect.innerHTML = `
                    <option value="">
                        Select Room
                    </option>
                `;

                rooms.forEach(
                    room => {

                        const available =
                            Number(
                                room.available
                            );

                        if (available > 0) {

                            const option =
                                document.createElement(
                                    "option"
                                );

                            option.value =
                                room.room_number;

                            option.textContent =
                                `Room ${room.room_number} — ${available} seat${available === 1 ? "" : "s"} available`;

                            roomSelect.appendChild(
                                option
                            );
                        }
                    }
                );

                if (
                    roomSelect.options.length === 1
                ) {
                    roomSelect.innerHTML = `
                        <option value="">
                            No rooms available
                        </option>
                    `;
                }
            }

            /* =========================================
               DEFAULT ADMISSION DATE
            ========================================= */

            if (admissionDate) {

                const today =
                    new Date();

                const yearValue =
                    today.getFullYear();

                const monthValue =
                    String(
                        today.getMonth() + 1
                    ).padStart(2, "0");

                const dayValue =
                    String(
                        today.getDate()
                    ).padStart(2, "0");

                admissionDate.value =
                    `${yearValue}-${monthValue}-${dayValue}`;
            }

            /* =========================================
               CLEAR MESSAGE
            ========================================= */

            const messageElement =
                document.getElementById(
                    "admitStudentMessage"
                );

            if (messageElement) {
                messageElement.hidden = true;
                messageElement.textContent = "";
            }

            /* =========================================
               OPEN MODAL
            ========================================= */

            const modal =
                document.getElementById(
                    "admitStudentModal"
                );

            if (!modal) {
                alert(
                    "Admit Student modal not found."
                );
                return;
            }

            modal.hidden = false;

            document.body.classList.add(
                "modal-open"
            );

            console.log(
                "ADMIT STUDENT MODAL OPENED:",
                application
            );

        } catch (error) {

            console.error(
                "OPEN ADMIT MODAL ERROR:",
                error
            );

            alert(
                error.message ||
                "Unable to open Admit Student."
            );
        }
    }
);

/* =========================================================
   ADMIT STUDENT MODAL - CLOSE BUTTON
========================================================= */

document.addEventListener(
    "click",
    function (event) {

        const closeButton =
            event.target.closest(
                '#admitStudentModal [data-close-modal="admitStudentModal"]'
            );

        if (!closeButton) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        const modal =
            document.getElementById(
                "admitStudentModal"
            );

        if (modal) {
            modal.hidden = true;
            modal.style.display = "none";
        }

        document.body.classList.remove(
            "modal-open"
        );

        console.log(
            "ADMIT STUDENT MODAL CLOSED"
        );
    },
    true
);

/* =========================================================
   ADD ROOM MODAL
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const addRoomBtn =
            document.getElementById(
                "addRoomBtn"
            );

        const addRoomModal =
            document.getElementById(
                "addRoomModal"
            );

        const closeAddRoomModal =
            document.getElementById(
                "closeAddRoomModal"
            );

        const cancelAddRoomBtn =
            document.getElementById(
                "cancelAddRoomBtn"
            );


        /* =====================================================
           OPEN MODAL
        ===================================================== */

        if (addRoomBtn && addRoomModal) {

            addRoomBtn.addEventListener(
                "click",
                function () {

                    addRoomModal.hidden =
                        false;

                    document.body.classList.add(
                        "modal-open"
                    );

                    const roomNumberInput =
                        document.getElementById(
                            "addRoomNumber"
                        );

                    if (roomNumberInput) {

                        setTimeout(
                            function () {

                                roomNumberInput.focus();

                            },
                            100
                        );

                    }

                }
            );

        }


        /* =====================================================
           CLOSE MODAL FUNCTION
        ===================================================== */

        function closeAddRoom() {

            if (!addRoomModal) {
                return;
            }

            addRoomModal.hidden =
                true;

            document.body.classList.remove(
                "modal-open"
            );

        }


        /* =====================================================
           CLOSE BUTTON
        ===================================================== */

        if (closeAddRoomModal) {

            closeAddRoomModal.addEventListener(
                "click",
                function (event) {

                    event.preventDefault();

                    closeAddRoom();

                }
            );

        }


        /* =====================================================
           CANCEL BUTTON
        ===================================================== */

        if (cancelAddRoomBtn) {

            cancelAddRoomBtn.addEventListener(
                "click",
                function (event) {

                    event.preventDefault();

                    closeAddRoom();

                }
            );

        }


        /* =====================================================
           CLICK OUTSIDE MODAL
        ===================================================== */

        if (addRoomModal) {

            addRoomModal.addEventListener(
                "click",
                function (event) {

                    if (
                        event.target.classList.contains(
                            "admin-modal-overlay"
                        )
                    ) {

                        closeAddRoom();

                    }

                }
            );

        }


        /* =====================================================
           ESC KEY
        ===================================================== */

        document.addEventListener(
            "keydown",
            function (event) {

                if (
                    event.key === "Escape" &&
                    addRoomModal &&
                    !addRoomModal.hidden
                ) {

                    closeAddRoom();

                }

            }
        );

    }
);

/* =========================================================
   ADD ROOM - SAVE TO BACKEND
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const addRoomForm =
            document.getElementById(
                "addRoomForm"
            );

        const addRoomModal =
            document.getElementById(
                "addRoomModal"
            );

        const addRoomMessage =
            document.getElementById(
                "addRoomMessage"
            );

        const saveRoomBtn =
            document.getElementById(
                "saveRoomBtn"
            );


        if (!addRoomForm) {
            return;
        }


        addRoomForm.addEventListener(
            "submit",
            async function (event) {

                event.preventDefault();


                const roomNumber =
                    document
                        .getElementById(
                            "addRoomNumber"
                        )
                        ?.value
                        .trim();


                const capacity =
                    document
                        .getElementById(
                            "addRoomCapacity"
                        )
                        ?.value
                        .trim();


                /* =================================================
                   VALIDATION
                ================================================= */

                if (!roomNumber) {

                    showAddRoomMessage(
                        "Please enter room number.",
                        "error"
                    );

                    return;
                }


                if (!capacity) {

                    showAddRoomMessage(
                        "Please enter room capacity.",
                        "error"
                    );

                    return;
                }


                if (
                    Number(capacity) <= 0 ||
                    !Number.isInteger(
                        Number(capacity)
                    )
                ) {

                    showAddRoomMessage(
                        "Room capacity must be a positive number.",
                        "error"
                    );

                    return;
                }


                /* =================================================
                   DISABLE BUTTON
                ================================================= */

                if (saveRoomBtn) {

                    saveRoomBtn.disabled =
                        true;

                    saveRoomBtn.textContent =
                        "Adding Room...";

                }


                try {

                    /* =============================================
                       API REQUEST
                    ============================================= */

                    const data =
                        await apiRequest(
                            "/api/rooms",
                            {
                                method: "POST",

                                headers: {
                                    "Content-Type":
                                        "application/json"
                                },

                                body: JSON.stringify({
                                    room_number:
                                        roomNumber,

                                    capacity:
                                        Number(
                                            capacity
                                        )
                                })
                            }
                        );


                    console.log(
                        "ADD ROOM RESPONSE:",
                        data
                    );


                    /* =============================================
                       SUCCESS
                    ============================================= */

                    showAddRoomMessage(
                        data.message ||
                            "Room added successfully.",
                        "success"
                    );


                    /* =============================================
                       RESET FORM
                    ============================================= */

                    addRoomForm.reset();


                    /* =============================================
                       RELOAD ROOMS
                    ============================================= */

                    await loadRooms();


                    /* =============================================
                       CLOSE AFTER SUCCESS
                    ============================================= */

                    setTimeout(
                        function () {

                            if (addRoomModal) {

                                addRoomModal.hidden =
                                    true;

                            }

                            document.body.classList.remove(
                                "modal-open"
                            );

                        },
                        900
                    );


                } catch (error) {

                    console.error(
                        "ADD ROOM ERROR:",
                        error
                    );


                    showAddRoomMessage(
                        error.message ||
                            "Unable to add room.",
                        "error"
                    );


                } finally {

                    if (saveRoomBtn) {

                        saveRoomBtn.disabled =
                            false;

                        saveRoomBtn.textContent =
                            "＋ Add Room";

                    }

                }

            }
        );


        /* =========================================================
           SHOW MESSAGE
        ========================================================= */

        function showAddRoomMessage(
            message,
            type
        ) {

            if (!addRoomMessage) {
                return;
            }

            addRoomMessage.textContent =
                message;

            addRoomMessage.className =
                "form-message " + type;

            addRoomMessage.hidden =
                false;

        }

    }
);

/* =========================================================
   DELETE ROOM
========================================================= */

document.addEventListener(
    "click",
    async function (event) {

        const deleteButton =
            event.target.closest(
                ".room-delete-btn"
            );

        if (!deleteButton) {
            return;
        }


        const roomNumber =
            deleteButton.dataset.roomNumber;


        if (!roomNumber) {
            return;
        }


        /* =====================================================
           CONFIRMATION
        ===================================================== */

        const confirmed =
            confirm(
                `Are you sure you want to delete Room ${roomNumber}?`
            );


        if (!confirmed) {
            return;
        }


        /* =====================================================
           DISABLE BUTTON
        ===================================================== */

        deleteButton.disabled =
            true;

        deleteButton.textContent =
            "Deleting...";


        try {

            /* =================================================
               DELETE API
            ================================================= */

            const data =
                await apiRequest(
                    `/api/rooms/${encodeURIComponent(
                        roomNumber
                    )}`,
                    {
                        method: "DELETE"
                    }
                );


            console.log(
                "DELETE ROOM RESPONSE:",
                data
            );


            /* =================================================
               SUCCESS
            ================================================= */

            alert(
                data.message ||
                    `Room ${roomNumber} deleted successfully.`
            );


            /* =================================================
               RELOAD ROOMS
            ================================================= */

            await loadRooms();


        } catch (error) {

            console.error(
                "DELETE ROOM ERROR:",
                error
            );


            alert(
                error.message ||
                    "Unable to delete room."
            );


            deleteButton.disabled =
                false;

            deleteButton.textContent =
                "🗑️ Delete Room";

        }

    }
);

/* =========================================================
   EDIT ROOM MODAL
   OPEN / CLOSE / AUTO-FILL
========================================================= */

document.addEventListener(
    "click",
    function (event) {

        /* =====================================================
           EDIT BUTTON
        ===================================================== */

        const editButton =
            event.target.closest(
                ".room-edit-btn"
            );

        if (editButton) {

            const roomNumber =
                editButton.dataset.roomNumber;

            const capacity =
                editButton.dataset.capacity;


            const editRoomModal =
                document.getElementById(
                    "editRoomModal"
                );

            const oldRoomNumber =
                document.getElementById(
                    "editOldRoomNumber"
                );

            const editRoomNumber =
                document.getElementById(
                    "editRoomNumber"
                );

            const editRoomCapacity =
                document.getElementById(
                    "editRoomCapacity"
                );

            const editRoomMessage =
                document.getElementById(
                    "editRoomMessage"
                );


            if (!editRoomModal) {
                return;
            }


            /* ================================================
               FILL EXISTING DATA
            ================================================= */

            if (oldRoomNumber) {
                oldRoomNumber.value =
                    roomNumber;
            }

            if (editRoomNumber) {
                editRoomNumber.value =
                    roomNumber;
            }

            if (editRoomCapacity) {
                editRoomCapacity.value =
                    capacity;
            }


            /* ================================================
               CLEAR OLD MESSAGE
            ================================================= */

            if (editRoomMessage) {

                editRoomMessage.hidden =
                    true;

                editRoomMessage.textContent =
                    "";

                editRoomMessage.className =
                    "form-message";

            }


            /* ================================================
               OPEN MODAL
            ================================================= */

            editRoomModal.hidden =
                false;

            document.body.classList.add(
                "modal-open"
            );


            /* ================================================
               FOCUS
            ================================================= */

            setTimeout(
                function () {

                    if (editRoomNumber) {
                        editRoomNumber.focus();
                    }

                },
                100
            );

            return;
        }


        /* =====================================================
           CLOSE BUTTON
        ===================================================== */

        const closeButton =
            event.target.closest(
                "#closeEditRoomModal"
            );

        if (closeButton) {

            event.preventDefault();

            closeEditRoomModal();

            return;
        }


        /* =====================================================
           CANCEL BUTTON
        ===================================================== */

        const cancelButton =
            event.target.closest(
                "#cancelEditRoomBtn"
            );

        if (cancelButton) {

            event.preventDefault();

            closeEditRoomModal();

            return;
        }


        /* =====================================================
           CLICK OUTSIDE
        ===================================================== */

        if (
            event.target.classList.contains(
                "admin-modal-overlay"
            ) &&
            event.target.closest(
                "#editRoomModal"
            )
        ) {

            closeEditRoomModal();

        }

    }
);


/* =========================================================
   CLOSE EDIT ROOM MODAL
========================================================= */

function closeEditRoomModal() {

    const editRoomModal =
        document.getElementById(
            "editRoomModal"
        );

    if (!editRoomModal) {
        return;
    }

    editRoomModal.hidden =
        true;

    document.body.classList.remove(
        "modal-open"
    );

}


/* =========================================================
   ESC KEY
========================================================= */

document.addEventListener(
    "keydown",
    function (event) {

        const editRoomModal =
            document.getElementById(
                "editRoomModal"
            );

        if (
            event.key === "Escape" &&
            editRoomModal &&
            !editRoomModal.hidden
        ) {

            closeEditRoomModal();

        }

    }
);

/* =========================================================
   UPDATE ROOM - SAVE TO BACKEND
========================================================= */

document.addEventListener(
    "submit",
    async function (event) {

        const editRoomForm =
            event.target.closest(
                "#editRoomForm"
            );

        if (!editRoomForm) {
            return;
        }


        event.preventDefault();


        /* =====================================================
           GET VALUES
        ===================================================== */

        const oldRoomNumber =
            document.getElementById(
                "editOldRoomNumber"
            )?.value.trim();


        const roomNumber =
            document.getElementById(
                "editRoomNumber"
            )?.value.trim();


        const capacity =
            document.getElementById(
                "editRoomCapacity"
            )?.value.trim();


        const messageElement =
            document.getElementById(
                "editRoomMessage"
            );


        const updateRoomBtn =
            document.getElementById(
                "updateRoomBtn"
            );


        /* =====================================================
           VALIDATION
        ===================================================== */

        if (!roomNumber) {

            showEditRoomMessage(
                "Please enter room number.",
                "error"
            );

            return;
        }


        if (!capacity) {

            showEditRoomMessage(
                "Please enter room capacity.",
                "error"
            );

            return;
        }


        if (
            Number(capacity) <= 0 ||
            !Number.isInteger(
                Number(capacity)
            )
        ) {

            showEditRoomMessage(
                "Room capacity must be a positive number.",
                "error"
            );

            return;
        }


        if (!oldRoomNumber) {

            showEditRoomMessage(
                "Original room number is missing.",
                "error"
            );

            return;
        }


        /* =====================================================
           DISABLE BUTTON
        ===================================================== */

        if (updateRoomBtn) {

            updateRoomBtn.disabled =
                true;

            updateRoomBtn.textContent =
                "Updating...";

        }


        try {

            /* =================================================
               API REQUEST
            ================================================= */

            const data =
                await apiRequest(
                    `/api/rooms/${encodeURIComponent(
                        oldRoomNumber
                    )}`,
                    {
                        method: "PUT",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({
                            room_number:
                                roomNumber,

                            capacity:
                                Number(
                                    capacity
                                )
                        })
                    }
                );


            console.log(
                "UPDATE ROOM RESPONSE:",
                data
            );


            /* =================================================
               SUCCESS MESSAGE
            ================================================= */

            showEditRoomMessage(
                data.message ||
                    "Room updated successfully.",
                "success"
            );


            /* =================================================
               RELOAD ROOMS
            ================================================= */

            await loadRooms();


            /* =================================================
               CLOSE MODAL
            ================================================= */

            setTimeout(
                function () {

                    closeEditRoomModal();

                },
                900
            );


        } catch (error) {

            console.error(
                "UPDATE ROOM ERROR:",
                error
            );


            showEditRoomMessage(
                error.message ||
                    "Unable to update room.",
                "error"
            );


        } finally {

            if (updateRoomBtn) {

                updateRoomBtn.disabled =
                    false;

                updateRoomBtn.textContent =
                    "✓ Update Room";

            }

        }

    }
);


/* =========================================================
   EDIT ROOM MESSAGE
========================================================= */

function showEditRoomMessage(
    message,
    type
) {

    const messageElement =
        document.getElementById(
            "editRoomMessage"
        );

    if (!messageElement) {
        return;
    }


    messageElement.textContent =
        message;

    messageElement.className =
        "form-message " + type;

    messageElement.hidden =
        false;

}

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const roomSearchInput =
            document.getElementById(
                "roomSearchInput"
            );

        const clearRoomSearchBtn =
            document.getElementById(
                "clearRoomSearchBtn"
            );

        if (!roomSearchInput) {
            return;
        }

        roomSearchInput.addEventListener(
            "input",
            function () {

                const searchValue =
                    roomSearchInput.value
                        .trim()
                        .toLowerCase();

                if (clearRoomSearchBtn) {

                    clearRoomSearchBtn.hidden =
                        searchValue === "";

                }

                const rooms =
                    state.cache.rooms || [];

                const filteredRooms =
                    rooms.filter(
                        function (room) {

                            const roomNumber =
                                String(
                                    room.room_number || ""
                                ).toLowerCase();

                            return roomNumber.includes(
                                searchValue
                            );

                        }
                    );

                renderRooms(
                    filteredRooms
                );

            }
        );


        if (clearRoomSearchBtn) {

            clearRoomSearchBtn.addEventListener(
                "click",
                function () {

                    roomSearchInput.value = "";

                    clearRoomSearchBtn.hidden =
                        true;

                    const rooms =
                        state.cache.rooms || [];

                    renderRooms(
                        rooms
                    );

                    roomSearchInput.focus();

                }
            );

        }

    }
);

// =========================================================
// ROOM SEARCH + STATUS FILTER
// =========================================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const roomSearchInput =
            document.getElementById(
                "roomSearchInput"
            );

        const roomStatusFilter =
            document.getElementById(
                "roomStatusFilter"
            );

        const clearRoomSearchBtn =
            document.getElementById(
                "clearRoomSearchBtn"
            );

        if (
            !roomSearchInput ||
            !roomStatusFilter
        ) {
            return;
        }


        function filterRooms() {

            const searchValue =
                roomSearchInput.value
                    .trim()
                    .toLowerCase();

            const selectedStatus =
                roomStatusFilter.value;

            const rooms =
                state.cache.rooms || [];


            const filteredRooms =
                rooms.filter(
                    function (room) {

                        // Room number search
                        const roomNumber =
                            String(
                                room.room_number || ""
                            ).toLowerCase();

                        const matchesSearch =
                            roomNumber.includes(
                                searchValue
                            );


                        // Room status
                        const capacity =
                            Number(
                                room.capacity || 0
                            );

                        const occupied =
                            Number(
                                room.occupied || 0
                            );

                        const available =
                            Number(
                                room.available ??
                                (
                                    capacity -
                                    occupied
                                )
                            );


                        let roomStatus =
                            "available";


                        if (
                            available <= 0
                        ) {

                            roomStatus =
                                "full";

                        } else if (
                            available <=
                            Math.ceil(
                                capacity * 0.25
                            )
                        ) {

                            roomStatus =
                                "limited";

                        }


                        const matchesStatus =
                            selectedStatus ===
                                "all" ||
                            selectedStatus ===
                                roomStatus;


                        return (
                            matchesSearch &&
                            matchesStatus
                        );

                    }
                );


            renderRooms(
                filteredRooms
            );


            if (clearRoomSearchBtn) {

                clearRoomSearchBtn.hidden =
                    searchValue === "";

            }

        }


        roomSearchInput.addEventListener(
            "input",
            filterRooms
        );


        roomStatusFilter.addEventListener(
            "change",
            filterRooms
        );


        if (clearRoomSearchBtn) {

            clearRoomSearchBtn.addEventListener(
                "click",
                function () {

                    roomSearchInput.value = "";

                    roomStatusFilter.value =
                        "all";

                    filterRooms();

                    roomSearchInput.focus();

                }
            );

        }

    }
);

// =========================================================
// VIEW STUDENTS IN ROOM
// =========================================================

document.addEventListener(
    "click",
    async function (event) {

        const viewButton =
            event.target.closest(
                ".room-view-students-btn"
            );

        if (!viewButton) {
            return;
        }

        const roomNumber =
            viewButton.dataset.roomNumber;

        if (!roomNumber) {
            return;
        }

        viewButton.disabled =
            true;

        viewButton.textContent =
            "⏳ Loading...";

        try {

            const data =
                await apiRequest(
                    `/api/rooms/${encodeURIComponent(
                        roomNumber
                    )}/students`
                );

            console.log(
                "ROOM STUDENTS RESPONSE:",
                data
            );

            const students =
                Array.isArray(data)
                    ? data
                    : data?.students || [];

            console.log(
                `Room ${roomNumber} students:`,
                students
            );

            showRoomStudentsModal(
                roomNumber,
                students,
                data?.room
            );

        } catch (error) {

            console.error(
                "ROOM STUDENTS ERROR:",
                error
            );

            alert(
                error.message ||
                "Unable to load room students."
            );

        } finally {

            viewButton.disabled =
                false;

            viewButton.textContent =
                "👨‍🎓 View Students";

        }

    }
);

function showRoomStudentsModal(
    roomNumber,
    students,
    room
) {

    const existingModal =
        document.getElementById(
            "roomStudentsModal"
        );

    if (existingModal) {
        existingModal.remove();
    }


    const modal =
        document.createElement(
            "div"
        );

    modal.id =
        "roomStudentsModal";

    modal.className =
        "admin-modal";

    modal.innerHTML = `

        <div class="admin-modal-overlay"></div>

        <div class="admin-modal-box">

            <div class="admin-modal-header">

                <div>

                    <span class="card-eyebrow">
                        👨‍🎓 ROOM STUDENTS
                    </span>

                    <h3>
                        Room ${escapeHtml(
                            roomNumber
                        )}
                    </h3>

                    <p>
                        ${students.length}
                        student(s) currently staying
                        in this room.
                    </p>

                </div>

                <button
                    type="button"
                    class="modal-close"
                    id="closeRoomStudentsModal"
                >
                    ×
                </button>

            </div>


            <div class="room-students-modal-body">

                ${
                    students.length === 0
                        ? `
                            <div class="room-no-students">
                                <div>
                                    👨‍🎓
                                </div>

                                <h4>
                                    No Students
                                </h4>

                                <p>
                                    No student is currently
                                    assigned to Room
                                    ${escapeHtml(
                                        roomNumber
                                    )}.
                                </p>
                            </div>
                        `
                        : `
                            <div class="room-students-list">

                                ${students.map(
                                    function (student) {

                                        return `

                                            <div
                                                class="room-student-item"
                                            >

                                                <div
                                                    class="room-student-avatar"
                                                >
                                                    👨‍🎓
                                                </div>

                                                <div
                                                    class="room-student-info"
                                                >

                                                    <h4>
                                                        ${escapeHtml(
                                                            student.full_name ||
                                                            "Unknown Student"
                                                        )}
                                                    </h4>

                                                    <p>
                                                        📱 ${
                                                            escapeHtml(
                                                                student.mobile ||
                                                                "N/A"
                                                            )
                                                        }
                                                    </p>

                                                    <p>
                                                        🎓 ${
                                                            escapeHtml(
                                                                student.course ||
                                                                "N/A"
                                                            )
                                                        }
                                                    </p>

                                                    <p>
                                                        📚 Year:
                                                        ${
                                                            escapeHtml(
                                                                student.year ||
                                                                "N/A"
                                                            )
                                                        }
                                                    </p>

                                                </div>

                                                <div
                                                    class="room-student-status"
                                                >
                                                    ${escapeHtml(
                                                        student.status ||
                                                        "active"
                                                    )}
                                                </div>

                                            </div>

                                        `;

                                    }
                                ).join("")}

                            </div>
                        `
                }

            </div>


            <div class="modal-actions">

                <button
                    type="button"
                    id="closeRoomStudentsBtn"
                    class="secondary-button"
                >
                    Close
                </button>

            </div>

        </div>
    `;


  document.body.appendChild(
    modal
);

modal.hidden = false;

modal.style.display =
    "flex";

document.body.classList.add(
    "modal-open"
);

   const closeModal =
    function () {

        modal.style.display =
            "none";

        modal.remove();

        document.body.classList.remove(
            "modal-open"
        );

    };


    document
        .getElementById(
            "closeRoomStudentsModal"
        )
        ?.addEventListener(
            "click",
            closeModal
        );


    document
        .getElementById(
            "closeRoomStudentsBtn"
        )
        ?.addEventListener(
            "click",
            closeModal
        );


    modal
        .querySelector(
            ".admin-modal-overlay"
        )
        ?.addEventListener(
            "click",
            closeModal
        );


    document.addEventListener(
        "keydown",
        function roomStudentsEscape(
            event
        ) {

            if (
                event.key === "Escape"
            ) {

                closeModal();

                document.removeEventListener(
                    "keydown",
                    roomStudentsEscape
                );

            }

        }
    );

}

// =========================================================
// ESCAPE HTML HELPER
// =========================================================

function escapeHtml(value) {

    if (value === null || value === undefined) {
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
   ROOMS REFRESH BUTTON
========================================================= */

document.addEventListener(
    "click",
    async function (event) {

        const refreshButton =
            event.target.closest(
                "#refreshRoomsBtn"
            );

        if (!refreshButton) {
            return;
        }

        refreshButton.disabled = true;

        refreshButton.textContent =
            "⏳ Refreshing...";

        try {

            await loadRooms();

            refreshButton.textContent =
                "✓ Refreshed";

            setTimeout(
                function () {

                    refreshButton.textContent =
                        "↻ Refresh";

                },
                1000
            );

        } catch (error) {

            console.error(
                "REFRESH ROOMS ERROR:",
                error
            );

            refreshButton.textContent =
                "↻ Refresh";

            alert(
                error.message ||
                "Unable to refresh rooms."
            );

        } finally {

            refreshButton.disabled =
                false;

        }

    }
);

/* =========================================================
   COMPLAINT VIEW MODAL
========================================================= */

document.addEventListener(
    "click",
    function (event) {

        const viewButton =
            event.target.closest(
                ".complaint-view-btn"
            );

        if (!viewButton) {
            return;
        }

        const complaintId =
            viewButton.dataset.id;

        if (!complaintId) {
            return;
        }

        const complaints =
            state.cache.complaints || [];

        const complaint =
            complaints.find(
                function (item) {

                    return String(
                        item.id
                    ) === String(
                        complaintId
                    );

                }
            );

        if (!complaint) {

            alert(
                "Complaint details not found."
            );

            return;
        }

        const modal =
            document.getElementById(
                "complaintDetailsModal"
            );

        if (!modal) {
            return;
        }

        const student =
            complaint.student_name ??
            complaint.full_name ??
            complaint.studentName ??
            "-";

        const subject =
            complaint.subject ??
            complaint.title ??
            complaint.complaint ??
            "-";

        const status =
            complaint.status ??
            "-";

        const message =
            complaint.message ??
            complaint.description ??
            complaint.complaint ??
            "-";

        const date =
            complaint.created_at ??
            complaint.date ??
            "-";


        document.getElementById(
            "complaintDetailId"
        ).textContent = complaint.id ?? "-";

        document.getElementById(
            "complaintDetailStudent"
        ).textContent = student;

        document.getElementById(
            "complaintDetailSubject"
        ).textContent = subject;

        document.getElementById(
            "complaintDetailStatus"
        ).textContent = status;

        document.getElementById(
            "complaintDetailMessage"
        ).textContent = message;

        document.getElementById(
            "complaintDetailDate"
        ).textContent = formatDate(date);


        modal.hidden = false;

        document.body.classList.add(
            "modal-open"
        );

    }
);

/* =========================================================
   CLOSE COMPLAINT DETAILS MODAL
========================================================= */

function closeComplaintDetailsModal() {

    const modal =
        document.getElementById(
            "complaintDetailsModal"
        );

    if (!modal) {
        return;
    }

    modal.hidden = true;

    document.body.classList.remove(
        "modal-open"
    );

}


document.addEventListener(
    "click",
    function (event) {

        if (
            event.target.closest(
                "#closeComplaintDetailsModal"
            ) ||
            event.target.closest(
                "#closeComplaintDetailsBtn"
            )
        ) {

            event.preventDefault();

            closeComplaintDetailsModal();

        }


        if (
            event.target.classList.contains(
                "admin-modal-overlay"
            ) &&
            event.target.closest(
                "#complaintDetailsModal"
            )
        ) {

            closeComplaintDetailsModal();

        }

    }
);


document.addEventListener(
    "keydown",
    function (event) {

        if (
            event.key !== "Escape"
        ) {
            return;
        }

        const modal =
            document.getElementById(
                "complaintDetailsModal"
            );

        if (
            modal &&
            !modal.hidden
        ) {

            closeComplaintDetailsModal();

        }

    }
);

/* =========================================================
   NOTICE MODAL OPEN / CLOSE
========================================================= */

document.addEventListener(
    "click",
    function (event) {

        /* =========================
           OPEN MODAL
        ========================= */

        const openButton =
            event.target.closest(
                "#openNoticeModalBtn"
            );

        if (openButton) {

            event.preventDefault();
            event.stopPropagation();

            const modal =
                document.getElementById(
                    "noticeModal"
                );

            if (modal) {

                modal.classList.add(
                    "active"
                );

                console.log(
                    "🔥 NOTICE MODAL OPENED"
                );

            }

            return;
        }


        /* =========================
           CLOSE BUTTON
        ========================= */

        const closeButton =
            event.target.closest(
                "#closeNoticeModalBtn"
            );

        if (closeButton) {

            event.preventDefault();
            event.stopPropagation();

            closeNoticeModal();

            return;
        }


        /* =========================
           CANCEL BUTTON
        ========================= */

        const cancelButton =
            event.target.closest(
                "#cancelNoticeBtn"
            );

        if (cancelButton) {

            event.preventDefault();
            event.stopPropagation();

            closeNoticeModal();

            return;
        }


        /* =========================
           OVERLAY CLICK
        ========================= */

        const overlay =
            event.target.closest(
                ".notice-modal-overlay"
            );

        if (overlay) {

            closeNoticeModal();

        }

    },
    true
);


/* =========================================================
   CLOSE NOTICE MODAL
========================================================= */

function closeNoticeModal() {

    const modal =
        document.getElementById(
            "noticeModal"
        );

    if (!modal) {
        return;
    }

    modal.classList.remove(
        "active"
    );

    console.log(
        "🔥 NOTICE MODAL CLOSED"
    );

}


/* =========================================================
   ESC KEY CLOSE
========================================================= */

document.addEventListener(
    "keydown",
    function (event) {

        if (
            event.key !== "Escape"
        ) {
            return;
        }

        closeNoticeModal();

    }
);

/* =========================================================
   CREATE / PUBLISH NOTICE
========================================================= */

document.addEventListener(
    "submit",
    async function (event) {

        const form =
            event.target.closest(
                "#noticeForm"
            );

        if (!form) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        console.log(
            "🔥 NOTICE FORM SUBMIT"
        );

        const titleInput =
            document.getElementById(
                "noticeTitle"
            );

        const typeInput =
            document.getElementById(
                "noticeType"
            );

        const messageInput =
            document.getElementById(
                "noticeMessage"
            );

        const statusInput =
            document.getElementById(
                "noticeStatus"
            );

            const audienceInput =
    document.getElementById(
        "noticeAudience"
    );

        const saveButton =
            document.getElementById(
                "saveNoticeBtn"
            );

        const title =
            titleInput?.value.trim();

        const message =
            messageInput?.value.trim();

        const noticeType =
            typeInput?.value || "General";

        const status =
            statusInput?.value || "Published";

const audience =
    audienceInput?.value || "Public";

        if (!title) {

            alert(
                "Please enter notice title."
            );

            titleInput?.focus();

            return;
        }


        if (!message) {

            alert(
                "Please enter notice message."
            );

            messageInput?.focus();

            return;
        }


        try {

            if (saveButton) {

                saveButton.disabled = true;

                saveButton.innerHTML =
                    "⏳ Publishing...";
            }


            const data =
                await apiRequest(
                    "/api/notices",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                      
body: JSON.stringify({
    title: title,
    message: message,
    notice_type: noticeType,
    status: status,
    audience: audience
})

                    }
                );


            console.log(
                "✅ NOTICE CREATED:",
                data
            );


            alert(
                data.message ||
                "Notice published successfully."
            );


            form.reset();


            const modal =
                document.getElementById(
                    "noticeModal"
                );

            if (modal) {

                modal.classList.remove(
                    "active"
                );
            }


            if (
                typeof loadNotices ===
                "function"
            ) {

                await loadNotices();
            }


        } catch (error) {

            console.error(
                "❌ CREATE NOTICE ERROR:",
                error
            );

            alert(
                error.message ||
                "Unable to publish notice."
            );


        } finally {

            if (saveButton) {

                saveButton.disabled = false;

                saveButton.innerHTML =
                    "📢 Publish Notice";
            }

        }

    },
    true
);

/* =========================================================
   LOAD NOTICES
========================================================= */

async function loadNotices() {

    console.log(
        "🔥 LOADING NOTICES..."
    );

    try {

        const data =
            await apiRequest(
                "/api/notices"
            );

        console.log(
            "✅ NOTICES API RESPONSE:",
            data
        );

        const notices =
            Array.isArray(data)
                ? data
                : data?.notices || [];

                state.cache.notices = notices;

console.log(
    "🔥 NOTICE CACHE:",
    state.cache.notices
);


        renderNotices(
            notices
        );

    } catch (error) {

        console.error(
            "❌ LOAD NOTICES ERROR:",
            error
        );

        const grid =
            document.getElementById(
                "noticesGrid"
            );

        if (grid) {

            grid.innerHTML = `
                <div class="empty-state">

                    <div class="empty-state-icon">
                        ⚠️
                    </div>

                    <h3>
                        Unable to Load Notices
                    </h3>

                    <p>
                        ${escapeHTML(
                            error.message ||
                            "Something went wrong."
                        )}
                    </p>

                </div>
            `;

        }

    }

}


/* =========================================================
   RENDER NOTICES
========================================================= */

function renderNotices(
    notices
) {

    const grid =
        document.getElementById(
            "noticesGrid"
        );

    if (!grid) {
        return;
    }


    if (
        !Array.isArray(notices) ||
        notices.length === 0
    ) {

        grid.innerHTML = `
            <div class="empty-state">

                <div class="empty-state-icon">
                    📢
                </div>

                <h3>
                    No Notices Available
                </h3>

                <p>
                    Create a notice to display announcements here.
                </p>

            </div>
        `;

        return;
    }


    grid.innerHTML =
        notices.map(function (notice) {

            const title =
                notice.title || "Untitled Notice";

            const message =
                notice.message || "";

            const type =
                notice.notice_type ||
                "General";

            const status =
                notice.status ||
                "Published";

            const date =
                notice.created_at ||
                notice.updated_at ||
                "";


            return `
                <div class="notice-card">

                    <div class="notice-card-top">

                        <span class="notice-type">
                            📢
                            ${escapeHTML(type)}
                        </span>

                        <span class="notice-status">
                            ${escapeHTML(status)}
                        </span>

                    </div>


                    <h3 class="notice-card-title">
                        ${escapeHTML(title)}
                    </h3>


                    <p class="notice-card-message">
                        ${escapeHTML(message)}
                    </p>


                    <div class="notice-card-footer">

                        <span>
                            📅
                            ${escapeHTML(
                                formatDate(date)
                            )}
                        </span>

                    </div>

              <div class="notice-card-actions">

    <button
        type="button"
        class="notice-edit-btn"
        data-id="${notice.id}"
    >
        ✏️ Edit
    </button>

    <button
        type="button"
        class="notice-delete-btn"
        data-id="${notice.id}"
    >
        🗑️ Delete
    </button>

</div>
            `;

        }).join("");
}

/* =========================================================
   DELETE NOTICE
========================================================= */

document.addEventListener(
    "click",
    async function (event) {

        const button =
            event.target.closest(
                ".notice-delete-btn"
            );

        if (!button) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        const noticeId =
            button.dataset.id;

        console.log(
            "🔥 NOTICE DELETE CLICK:",
            noticeId
        );

        if (!noticeId) {
            return;
        }


        const confirmed =
            confirm(
                "Are you sure you want to delete this notice?"
            );

        if (!confirmed) {
            return;
        }


        try {

            button.disabled = true;

            button.innerHTML =
                "⏳ Deleting...";


            await apiRequest(
                `/api/notices/${encodeURIComponent(noticeId)}`,
                {
                    method: "DELETE"
                }
            );


            console.log(
                "✅ NOTICE DELETED:",
                noticeId
            );


            await loadNotices();


        } catch (error) {

            console.error(
                "❌ DELETE NOTICE ERROR:",
                error
            );

            alert(
                error.message ||
                "Unable to delete notice."
            );


            button.disabled = false;

            button.innerHTML =
                "🗑️ Delete";
        }

    },
    true
);

/* =========================================================
   OPEN EDIT NOTICE MODAL
========================================================= */

document.addEventListener(
    "click",
    function (event) {

        const button =
            event.target.closest(
                ".notice-edit-btn"
            );

        if (!button) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        const noticeId =
            button.dataset.id;

        console.log(
            "🔥 NOTICE EDIT CLICK:",
            noticeId
        );


        const notice =
            state.cache.notices?.find(
                function (item) {

                    return String(item.id) ===
                        String(noticeId);

                }
            );


        if (!notice) {

            console.error(
                "❌ NOTICE NOT FOUND:",
                noticeId
            );

            alert(
                "Notice data not found."
            );

            return;
        }


        console.log(
            "🔥 NOTICE FOUND:",
            notice
        );


        const idInput =
            document.getElementById(
                "editNoticeId"
            );

        const titleInput =
            document.getElementById(
                "editNoticeTitle"
            );

        const typeInput =
            document.getElementById(
                "editNoticeType"
            );

        const messageInput =
            document.getElementById(
                "editNoticeMessage"
            );

        const statusInput =
            document.getElementById(
                "editNoticeStatus"
            );

            
const audienceInput =
    document.getElementById(
        "editNoticeAudience"
    );


        const modal =
            document.getElementById(
                "editNoticeModal"
            );


        if (idInput) {

            idInput.value =
                notice.id;
        }

        if (titleInput) {

            titleInput.value =
                notice.title || "";
        }

        if (typeInput) {

            typeInput.value =
                notice.notice_type ||
                "General";
        }

        if (messageInput) {

            messageInput.value =
                notice.message || "";
        }

        if (statusInput) {

            statusInput.value =
                notice.status ||
                "Published";
        }

        if (audienceInput) {

    audienceInput.value =
        notice.audience || "Public";
}


        if (modal) {

            modal.classList.add(
                "active"
            );

            console.log(
                "🔥 EDIT NOTICE MODAL OPENED"
            );

        }

    },
    true
);

/* =========================================================
   CLOSE EDIT NOTICE MODAL
========================================================= */

document.addEventListener(
    "click",
    function (event) {

        const closeButton =
            event.target.closest(
                "#closeEditNoticeModalBtn"
            );

        const cancelButton =
            event.target.closest(
                "#cancelEditNoticeBtn"
            );

        const overlay =
            event.target.closest(
                "#editNoticeModal .notice-modal-overlay"
            );


        if (
            !closeButton &&
            !cancelButton &&
            !overlay
        ) {
            return;
        }


        event.preventDefault();
        event.stopPropagation();


        const modal =
            document.getElementById(
                "editNoticeModal"
            );


        if (!modal) {
            return;
        }


        modal.classList.remove(
            "active"
        );


        console.log(
            "🔥 EDIT NOTICE MODAL CLOSED"
        );

    },
    true
);


/* =========================================================
   ESC KEY - CLOSE EDIT NOTICE MODAL
========================================================= */

document.addEventListener(
    "keydown",
    function (event) {

        if (
            event.key !== "Escape"
        ) {
            return;
        }


        const modal =
            document.getElementById(
                "editNoticeModal"
            );


        if (
            modal &&
            modal.classList.contains(
                "active"
            )
        ) {

            modal.classList.remove(
                "active"
            );


            console.log(
                "🔥 EDIT NOTICE MODAL CLOSED BY ESC"
            );

        }

    }
);

/* =========================================================
   UPDATE NOTICE
========================================================= */

document.addEventListener(
    "submit",
    async function (event) {

        const form =
            event.target.closest(
                "#editNoticeForm"
            );

        if (!form) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();


        const idInput =
            document.getElementById(
                "editNoticeId"
            );

        const titleInput =
            document.getElementById(
                "editNoticeTitle"
            );

        const typeInput =
            document.getElementById(
                "editNoticeType"
            );

        const messageInput =
            document.getElementById(
                "editNoticeMessage"
            );

        const statusInput =
            document.getElementById(
                "editNoticeStatus"
            );

            const audienceInput =
    document.getElementById(
        "editNoticeAudience"
    );

        const updateButton =
            document.getElementById(
                "updateNoticeBtn"
            );


        const noticeId =
            idInput?.value;

        const title =
            titleInput?.value.trim();

        const noticeType =
            typeInput?.value ||
            "General";

        const message =
            messageInput?.value.trim();

        const status =
            statusInput?.value ||
            "Published";

            
const audience =
    audienceInput?.value || "Public";



        console.log(
            "🔥 UPDATE NOTICE:",
            noticeId
        );


        if (!noticeId) {

            alert(
                "Notice ID is missing."
            );

            return;
        }


        if (!title) {

            alert(
                "Please enter notice title."
            );

            titleInput?.focus();

            return;
        }


        if (!message) {

            alert(
                "Please enter notice message."
            );

            messageInput?.focus();

            return;
        }


        try {

            if (updateButton) {

                updateButton.disabled = true;

                updateButton.innerHTML =
                    "⏳ Updating...";
            }


            const data =
                await apiRequest(
                    `/api/notices/${encodeURIComponent(noticeId)}`,
                    {
                        method: "PUT",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                       
body: JSON.stringify({
    title: title,
    message: message,
    notice_type: noticeType,
    status: status,
    audience: audience
})

                    }
                );


            console.log(
                "✅ NOTICE UPDATED:",
                data
            );


            alert(
                data.message ||
                "Notice updated successfully."
            );


            const modal =
                document.getElementById(
                    "editNoticeModal"
                );

            if (modal) {

                modal.classList.remove(
                    "active"
                );
            }


            await loadNotices();


        } catch (error) {

            console.error(
                "❌ UPDATE NOTICE ERROR:",
                error
            );

            alert(
                error.message ||
                "Unable to update notice."
            );


        } finally {

            if (updateButton) {

                updateButton.disabled = false;

                updateButton.innerHTML =
                    "✏️ Update Notice";
            }

        }

    },
    true
);