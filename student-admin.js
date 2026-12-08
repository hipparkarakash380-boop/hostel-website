
document.addEventListener("DOMContentLoaded", function () {

    console.log("STUDENT ADMIN JS STARTED");


    /* =====================================================
       CONFIG
    ===================================================== */

   const API_BASE_URL =
    ["localhost", "127.0.0.1"].includes(window.location.hostname)
        ? "http://localhost:7000"
        : "https://hostel-website-m9qe.onrender.com";

    /* =====================================================
       GET ELEMENTS
    ===================================================== */

    const sidebar =
        document.getElementById("studentAdminSidebar");

    const overlay =
        document.getElementById("studentAdminOverlay");

    const mobileMenu =
        document.getElementById("studentMobileMenu");

    const pageTitle =
        document.getElementById("studentPageTitle");

    const currentDate =
        document.getElementById("studentCurrentDate");


    /* =====================================================
       GET STUDENT TOKEN
    ===================================================== */

    const studentToken =
        localStorage.getItem("studentToken");


    /* =====================================================
       AUTH CHECK
    ===================================================== */

    if (!studentToken) {

        console.warn(
            "NO STUDENT TOKEN FOUND"
        );

        window.location.href =
            "student-login.html";

        return;
    }


    /* =====================================================
       STUDENT DATA
    ===================================================== */

    let studentData = null;


    try {

        const savedStudent =
            localStorage.getItem("student");

        if (savedStudent) {

            studentData =
                JSON.parse(savedStudent);
        }

    } catch (error) {

        console.error(
            "STUDENT DATA PARSE ERROR:",
            error
        );

        studentData = null;
    }


    /* =====================================================
       HELPERS
    ===================================================== */

    function safeValue(value) {

        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {

            return "—";
        }

        return String(value);
    }


    function getStudentInitial(name) {

        if (!name) {
            return "S";
        }

        return name
            .trim()
            .charAt(0)
            .toUpperCase();
    }


    function formatDate(dateValue) {

        if (!dateValue) {
            return "—";
        }

        const date =
            new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return safeValue(dateValue);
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


    /* =====================================================
       DISPLAY STUDENT DATA
    ===================================================== */

    function displayStudentData(student) {

        if (!student) {
            return;
        }


        const fullName =
            safeValue(student.full_name);

        const username =
            safeValue(student.username);

        const studentId =
            safeValue(
                student.studentId ||
                student.id ||
                student.username
            );

        const mobile =
            safeValue(student.mobile);

        const course =
            safeValue(student.course);

        const year =
            safeValue(student.year);

        const room =
            student.room_number
                ? student.room_number
                : "Not Assigned";

        const admissionDate =
            formatDate(
                student.admission_date
            );

        const initial =
            getStudentInitial(
                student.full_name
            );


        /* ---------------------------------------------
           SIDEBAR
        --------------------------------------------- */

        const sidebarName =
            document.getElementById(
                "sidebarStudentName"
            );

        const sidebarId =
            document.getElementById(
                "sidebarStudentId"
            );

        const sidebarAvatar =
            document.getElementById(
                "sidebarStudentAvatar"
            );


        if (sidebarName) {
            sidebarName.textContent =
                fullName;
        }


        if (sidebarId) {
            sidebarId.textContent =
                "ID: " + studentId;
        }


        if (sidebarAvatar) {
            sidebarAvatar.textContent =
                initial;
        }


        /* ---------------------------------------------
           HEADER
        --------------------------------------------- */

        const headerName =
            document.getElementById(
                "headerStudentName"
            );

        const headerAvatar =
            document.getElementById(
                "headerStudentAvatar"
            );


        if (headerName) {
            headerName.textContent =
                fullName;
        }


        if (headerAvatar) {
            headerAvatar.textContent =
                initial;
        }


        /* ---------------------------------------------
           WELCOME
        --------------------------------------------- */

        const welcomeName =
            document.getElementById(
                "welcomeStudentName"
            );


        if (welcomeName) {
            welcomeName.textContent =
                fullName;
        }


        /* ---------------------------------------------
           PROFILE
        --------------------------------------------- */

        const profileAvatar =
            document.getElementById(
                "profileStudentAvatar"
            );

        const profileName =
            document.getElementById(
                "profileStudentName"
            );

        const profileUsername =
            document.getElementById(
                "profileStudentUsername"
            );


        if (profileAvatar) {
            profileAvatar.textContent =
                initial;
        }


        if (profileName) {
            profileName.textContent =
                fullName;
        }


        if (profileUsername) {
            profileUsername.textContent =
                username;
        }


        /* ---------------------------------------------
           PROFILE DETAILS
        --------------------------------------------- */

        const profileFullName =
            document.getElementById(
                "profileFullName"
            );

        const profileUsernameField =
            document.getElementById(
                "profileUsername"
            );

        const profileMobile =
            document.getElementById(
                "profileMobile"
            );

            const profileEmail =
    document.getElementById(
        "profileEmail"
    );

        const profileCourse =
            document.getElementById(
                "profileCourse"
            );

        const profileYear =
            document.getElementById(
                "profileYear"
            );

        const profileAdmissionDate =
            document.getElementById(
                "profileAdmissionDate"
            );


        if (profileFullName) {
            profileFullName.textContent =
                fullName;
        }


        if (profileUsernameField) {
            profileUsernameField.textContent =
                username;
        }


        if (profileMobile) {
            profileMobile.textContent =
                mobile;
        }

        if (profileEmail) {
    profileEmail.textContent =
        student.email || "—";
}


        if (profileCourse) {
            profileCourse.textContent =
                course;
        }


        if (profileYear) {
            profileYear.textContent =
                year;
        }


        if (profileAdmissionDate) {
            profileAdmissionDate.textContent =
                admissionDate;
        }


        /* ---------------------------------------------
           DASHBOARD ROOM
        --------------------------------------------- */

        const dashboardRoom =
            document.getElementById(
                "dashboardRoomNumber"
            );


        if (dashboardRoom) {
            dashboardRoom.textContent =
                room;
        }


        /* ---------------------------------------------
           ROOM SECTION
        --------------------------------------------- */

        const roomDisplay =
            document.getElementById(
                "roomDisplayNumber"
            );

        const roomNumber =
            document.getElementById(
                "roomNumber"
            );

        const roomAdmissionDate =
            document.getElementById(
                "roomAdmissionDate"
            );

        const roomStatus =
            document.getElementById(
                "roomStatus"
            );


        if (roomDisplay) {
            roomDisplay.textContent =
                room === "Not Assigned"
                    ? "—"
                    : room;
        }


        if (roomNumber) {
            roomNumber.textContent =
                room;
        }


        if (roomAdmissionDate) {
            roomAdmissionDate.textContent =
                admissionDate;
        }


        if (roomStatus) {

            if (
                student.room_number &&
                String(student.room_number).trim()
            ) {

                roomStatus.textContent =
                    "Room Allocated";

                roomStatus.style.color =
                    "#059669";

            } else {

                roomStatus.textContent =
                    "Pending Allocation";

                roomStatus.style.color =
                    "#ea580c";
            }
        }
    }


    /* =====================================================
       APPLICATION STATUS
    ===================================================== */

    function displayApplicationStatus(student) {

        const applicationStatus =
            document.getElementById(
                "applicationStatus"
            );

        const dashboardStatus =
            document.getElementById(
                "dashboardApplicationStatus"
            );

        const applicationMessage =
            document.getElementById(
                "applicationStatusMessage"
            );


        /*
           Current students table does not
           have a separate application status
           field, so we use account status.
        */

        const status =
            student &&
            student.status
                ? String(student.status)
                : "pending";


        let displayStatus =
            "Pending";


        if (
            status.toLowerCase() ===
            "active"
        ) {

            displayStatus =
                "Approved";

        } else if (
            status.toLowerCase() ===
            "inactive"
        ) {

            displayStatus =
                "Inactive";
        }


        if (applicationStatus) {
            applicationStatus.textContent =
                displayStatus;
        }


        if (dashboardStatus) {
            dashboardStatus.textContent =
                displayStatus;
        }


        if (applicationMessage) {

            if (displayStatus === "Approved") {

                applicationMessage.textContent =
                    "Your student account is active.";

            } else {

                applicationMessage.textContent =
                    "Your application status will be updated by hostel administration.";
            }
        }
    }


    
function updateApplicationTimeline(student) {

    const submitted =
        document.getElementById("timelineSubmitted");

    const verification =
        document.getElementById("timelineVerification");

    const admission =
        document.getElementById("timelineAdmission");

    const room =
        document.getElementById("timelineRoom");

    function setTimelineStep(element, completed, number) {

        if (!element) return;

        element.classList.toggle("completed", completed);

        const dot =
            element.querySelector(".student-timeline-dot");

        if (dot) {
            dot.textContent = completed ? "✓" : number;
        }
    }

    const isApproved =
        String(student?.status || "").toLowerCase() === "active";

    const hasRoom =
        Boolean(String(student?.room_number || "").trim());

    setTimelineStep(submitted, true, 1);
    setTimelineStep(verification, isApproved, 2);
    setTimelineStep(admission, isApproved, 3);
    setTimelineStep(room, isApproved && hasRoom, 4);
}


    /* =====================================================
       DATE
    ===================================================== */

    function setCurrentDate() {

        if (!currentDate) {
            return;
        }

        const today =
            new Date();

        currentDate.textContent =
            today.toLocaleDateString(
                "en-IN",
                {
                    weekday: "short",
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
                }
            );
    }


    /* =====================================================
       SECTION NAVIGATION
    ===================================================== */

    const sectionMap = {

        dashboard:
            "studentSectionDashboard",

        profile:
            "studentSectionProfile",

        application:
            "studentSectionApplication",

        room:
            "studentSectionRoom",

        documents:
            "studentSectionDocuments",

        notices:
            "studentSectionNotices",

        complaints:
            "studentSectionComplaints"
    };


    const titleMap = {

        dashboard:
            "Dashboard",

        profile:
            "My Profile",

        application:
            "My Application",

        room:
            "Room Details",

        documents:
            "My Documents",

        notices:
            "Hostel Notices",

        complaints:
            "Complaints / Help"
    };


    function showSection(sectionName) {

        console.log("NAV CLICK:", sectionName);

        const sectionId =
            sectionMap[sectionName];

        if (!sectionId) {
            return;
        }


        document
            .querySelectorAll(
                ".student-admin-section"
            )
            .forEach(function (section) {

                section.classList.remove(
                    "active"
                );
            });


        const targetSection =
            document.getElementById(
                sectionId
            );


        if (targetSection) {

            targetSection.classList.add(
                "active"
            );
        }


        document
            .querySelectorAll(
                ".student-admin-nav-item"
            )
            .forEach(function (button) {

                button.classList.remove(
                    "active"
                );

                if (
                    button.dataset.section ===
                    sectionName
                ) {

                    button.classList.add(
                        "active"
                    );
                }
            });


        if (pageTitle) {

            pageTitle.textContent =
                titleMap[sectionName] ||
                "Student Portal";
        }


       
if (sectionName === "notices") {
    loadStudentNotices();
}

if (sectionName === "complaints") {
    loadStudentComplaints();
}


        closeSidebar();


        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });


        console.log(
            "STUDENT SECTION OPENED:",
            sectionName
        );
    }


    /* =====================================================
       SIDEBAR NAVIGATION
    ===================================================== */

    document
        .querySelectorAll(
            ".student-admin-nav-item"
        )
        .forEach(function (button) {

            button.addEventListener(
                "click",
                function () {

                    const sectionName =
                        button.dataset.section;

                    if (!sectionName) {
                        return;
                    }

                    showSection(
                        sectionName
                    );
                }
            );
        });


    /* =====================================================
       QUICK ACTION NAVIGATION
    ===================================================== */

    document
        .querySelectorAll(
            "[data-section]"
        )
        .forEach(function (element) {

            if (
                element.classList.contains(
                    "student-admin-nav-item"
                )
            ) {
                return;
            }


            element.addEventListener(
                "click",
                function () {

                    const sectionName =
                        element.dataset.section;

                    if (!sectionName) {
                        return;
                    }

                    showSection(
                        sectionName
                    );
                }
            );
        });


    /* =====================================================
       MOBILE SIDEBAR
    ===================================================== */

    function openSidebar() {

        if (sidebar) {

            sidebar.classList.add(
                "open"
            );
        }


        if (overlay) {

            overlay.classList.add(
                "active"
            );
        }
    }


    function closeSidebar() {

        if (sidebar) {

            sidebar.classList.remove(
                "open"
            );
        }


        if (overlay) {

            overlay.classList.remove(
                "active"
            );
        }
    }


    if (mobileMenu) {

        mobileMenu.addEventListener(
            "click",
            function () {

                if (
                    sidebar &&
                    sidebar.classList.contains(
                        "open"
                    )
                ) {

                    closeSidebar();

                } else {

                    openSidebar();
                }
            }
        );
    }


    if (overlay) {

        overlay.addEventListener(
            "click",
            function () {

                closeSidebar();
            }
        );
    }


    /* =====================================================
       LOGOUT MODAL
    ===================================================== */

    const logoutButton =
        document.getElementById(
            "studentAdminLogout"
        );

    const logoutModal =
        document.getElementById(
            "studentLogoutModal"
        );

    const cancelLogout =
        document.getElementById(
            "cancelStudentLogout"
        );

    const confirmLogout =
        document.getElementById(
            "confirmStudentLogout"
        );


    function openLogoutModal() {

        if (!logoutModal) {
            return;
        }

        logoutModal.classList.add(
            "active"
        );

        logoutModal.setAttribute(
            "aria-hidden",
            "false"
        );
    }


    function closeLogoutModal() {

        if (!logoutModal) {
            return;
        }

        logoutModal.classList.remove(
            "active"
        );

        logoutModal.setAttribute(
            "aria-hidden",
            "true"
        );
    }


    if (logoutButton) {

        logoutButton.addEventListener(
            "click",
            function () {

                openLogoutModal();
            }
        );
    }


    if (cancelLogout) {

        cancelLogout.addEventListener(
            "click",
            function () {

                closeLogoutModal();
            }
        );
    }


    if (logoutModal) {

        const backdrop =
            logoutModal.querySelector(
                ".student-modal-backdrop"
            );

        if (backdrop) {

            backdrop.addEventListener(
                "click",
                function () {

                    closeLogoutModal();
                }
            );
        }
    }


    if (confirmLogout) {

        confirmLogout.addEventListener(
            "click",
            function () {

                console.log(
                    "STUDENT LOGOUT"
                );


                localStorage.removeItem(
                    "studentToken"
                );

                localStorage.removeItem(
                    "student"
                );


                sessionStorage.removeItem(
                    "studentToken"
                );

                sessionStorage.removeItem(
                    "student"
                );


                window.location.href =
                    "student-login.html";
            }
        );
    }


    /* =====================================================
       ESCAPE KEY
    ===================================================== */

    document.addEventListener(
        "keydown",
        function (event) {

            if (event.key === "Escape") {

                closeSidebar();

                closeLogoutModal();
            }
        }
    );


    /* =====================================================
       CONTACT ADMIN
    ===================================================== */

    const contactAdminButton =
        document.getElementById(
            "contactAdminBtn"
        );


    if (contactAdminButton) {

        contactAdminButton.addEventListener(
            "click",
            function () {

                alert(
                    "Please contact the hostel administration office for assistance."
                );
            }
        );
    }


    /* =====================================================
       SUBMIT COMPLAINT
    ===================================================== */

    const submitComplaintButton =
        document.getElementById(
            "submitComplaintBtn"
        );


    if (submitComplaintButton) {

        submitComplaintButton.addEventListener(
            "click",
            function () {

                alert(
                    "Complaint submission module will be connected with the backend next."
                );
            }
        );
    }


    /* =====================================================
       LOAD STUDENT FROM BACKEND
    ===================================================== */

    async function loadStudentFromBackend() {

    try {

        console.log(
            "LOADING LIVE STUDENT PROFILE..."
        );

        const response =
            await fetch(
                API_BASE_URL +
                "/api/student/profile",
                {
                    method: "GET",

                    headers: {
                        "Authorization":
                            "Bearer " +
                            studentToken,

                        "Content-Type":
                            "application/json"
                    }
                }
            );


        const data =
            await response.json();


        console.log(
            "STUDENT PROFILE API RESPONSE:",
            data
        );


        /* =========================================
           TOKEN INVALID / EXPIRED
        ========================================= */

        if (
            response.status === 401
        ) {

            console.warn(
                "STUDENT TOKEN INVALID OR EXPIRED"
            );

            localStorage.removeItem(
                "studentToken"
            );

            localStorage.removeItem(
                "student"
            );

            window.location.href =
                "student-login.html";

            return;
        }


        /* =========================================
           PROFILE SUCCESS
        ========================================= */

        if (
            response.ok &&
            data.success &&
            data.student
        ) {

            studentData =
                data.student;


            localStorage.setItem(
                "student",
                JSON.stringify(
                    studentData
                )
            );


            displayStudentData(
                studentData
            );


            displayApplicationStatus(
                studentData
            );

            updateApplicationTimeline(studentData);


            console.log(
                "LIVE STUDENT PROFILE LOADED SUCCESSFULLY"
            );

            return;
        }


        console.warn(
            "STUDENT PROFILE LOAD FAILED:",
            data.message
        );


    } catch (error) {

        console.error(
            "STUDENT PROFILE API ERROR:",
            error
        );


        /*
           If API fails, keep using
           previously saved login data.
        */

        if (studentData) {

            displayStudentData(
                studentData
            );


            displayApplicationStatus(
                studentData
            );

            updateApplicationTimeline(studentData);
        }
    }
}

    /* =====================================================
       INITIAL LOAD
    ===================================================== */

    setCurrentDate();


    if (studentData) {

        displayStudentData(
            studentData
        );

        displayApplicationStatus(
            studentData
        );

        updateApplicationTimeline(studentData);

    } else {

        console.warn(
            "NO SAVED STUDENT DATA"
        );
    }


    loadStudentFromBackend();


    console.log(
        "STUDENT ADMIN JS READY"
    );

});

/* =========================================
   STUDENT DOCUMENT MANAGEMENT
========================================= */

const STUDENT_DOCUMENT_API =
    `${["localhost", "127.0.0.1"].includes(window.location.hostname)
        ? "http://localhost:7000"
        : "https://hostel-website-m9qe.onrender.com"}/api/student/documents`;
/* =========================================
   DOCUMENT ICONS
========================================= */

const documentIcons = {

    "Aadhaar Card": "🪪",

    "Caste Certificate": "📜",

    "Domicile Certificate": "🏠",

    "Bonafide Certificate": "📄",

    "Income Certificate": "💰",

    "Admission Proof": "🎓",

    "Previous Year Marksheet": "📊",

    "College ID Card": "🪪",

    "Bank Passbook": "🏦",

    "Passport Size Photograph": "📸",

    "Hostel Admission Form": "📝",

    "Leaving / Transfer Certificate": "📑",

    "Caste Validity Certificate": "✅",

    "Non-Creamy Layer Certificate": "📃",

    "Disability Certificate": "♿",

    "Other Supporting Document": "📁"

};


/* =========================================
   DOCUMENT LOAD
========================================= */

async function loadStudentDocuments() {

    const grid =
        document.getElementById(
            "studentDocumentsGrid"
        );

    const totalCount =
        document.getElementById(
            "documentTotalCount"
        );

    if (!grid) {
        return;
    }

    const token =
        localStorage.getItem(
            "studentToken"
        );

    if (!token) {
        return;
    }

    grid.innerHTML = `
        <div class="student-documents-loading">
            <div class="student-document-loader"></div>
            <strong>Loading Documents...</strong>
            <span>Please wait while your documents are loaded.</span>
        </div>
    `;

    try {

        const response =
            await fetch(
                STUDENT_DOCUMENT_API,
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

        if (
            response.status === 401
        ) {

            localStorage.removeItem(
                "studentToken"
            );

            localStorage.removeItem(
                "student"
            );

            window.location.href =
                "student-login.html";

            return;
        }

        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.message ||
                "Unable to load documents."
            );
        }

        const documents =
            Array.isArray(
                data.documents
            )
                ? data.documents
                : [];

        if (totalCount) {

            totalCount.textContent =
                documents.length;
        }

        /* Update Dashboard Documents Count */

const dashboardDocumentCount =
    document.getElementById(
        "dashboardDocumentCount"
    );

if (dashboardDocumentCount) {
    dashboardDocumentCount.textContent =
        documents.length;
}

        renderStudentDocuments(
            documents
        );

    } catch (error) {

        console.error(
            "Document loading error:",
            error
        );

        grid.innerHTML = `
            <div class="student-documents-error">
                <div class="student-documents-error-icon">
                    ⚠️
                </div>

                <strong>
                    Unable to Load Documents
                </strong>

                <span>
                    ${escapeDocumentHtml(
                        error.message
                    )}
                </span>

                <button
                    type="button"
                    class="student-document-retry-btn"
                    onclick="loadStudentDocuments()"
                >
                    🔄 Retry
                </button>
            </div>
        `;
    }
}


/* =========================================
   RENDER DOCUMENT CARDS
========================================= */

function renderStudentDocuments(
    documents
) {

    const grid =
        document.getElementById(
            "studentDocumentsGrid"
        );

    if (!grid) {
        return;
    }

    if (
        documents.length === 0
    ) {

        grid.innerHTML = `
            <div class="student-documents-error">
                <div class="student-documents-error-icon">
                    📁
                </div>

                <strong>
                    No Documents Found
                </strong>

                <span>
                    No document records are available for your account.
                </span>
            </div>
        `;

        return;
    }

    grid.innerHTML =
        documents
            .map(
                (
                    documentItem,
                    index
                ) => {

                    return createDocumentCard(
                        documentItem,
                        index
                    );
                }
            )
            .join("");
}



/* =========================================
   CREATE DOCUMENT CARD
========================================= */

function createDocumentCard(
    documentItem,
    index
) {

    const documentId =
        Number(
            documentItem.id
        );

    const documentType =
        documentItem.document_type ||
        "Document";

    const status =
        documentItem.status ||
        "Pending";

    const fileName =
        documentItem.file_name ||
        "";

    const adminRemark =
        documentItem.admin_remark ||
        "";

    const icon =
        documentIcons[
            documentType
        ] || "📄";


    let statusClass =
        "pending";

    let statusText =
        "Pending";


    if (
        status === "Uploaded"
    ) {

        statusClass =
            "uploaded";

        statusText =
            "Uploaded";

    } else if (
        status === "Under Review"
    ) {

        statusClass =
            "review";

        statusText =
            "Under Review";

    } else if (
        status === "Approved"
    ) {

        statusClass =
            "approved";

        statusText =
            "Approved";

    } else if (
        status === "Rejected"
    ) {

        statusClass =
            "rejected";

        statusText =
            "Rejected";
    }


    const safeDocumentType =
        escapeDocumentHtml(
            documentType
        );

    const safeFileName =
        escapeDocumentHtml(
            fileName
        );

    const safeRemark =
        escapeDocumentHtml(
            adminRemark
        );


    const approved =
        status === "Approved";


    const uploaded =
        Boolean(
            fileName
        );


    return `
        <article
            class="student-document-card ${statusClass}"
            data-document-id="${documentId}"
        >

            <div class="student-document-card-top">

                <div class="student-document-icon">
                    ${icon}
                </div>

                <span class="student-document-number">
                    ${String(
                        index + 1
                    ).padStart(2, "0")}
                </span>

            </div>


            <div class="student-document-card-content">

                <h3>
                    ${safeDocumentType}
                </h3>

                <p>
                    ${uploaded
                        ? safeFileName
                        : "Document not uploaded yet."
                    }
                </p>


                <div class="
                    student-document-status
                    ${statusClass}
                ">

                    <span class="
                        student-document-status-dot
                    "></span>

                    ${statusText}

                </div>


                ${
                    adminRemark
                        ? `
                            <div class="
                                student-document-remark
                            ">
                                <strong>
                                    Admin Remark
                                </strong>

                                <span>
                                    ${safeRemark}
                                </span>
                            </div>
                        `
                        : ""
                }


                <div class="
                    student-document-actions
                ">

                    ${
                        uploaded
                            ? `
                                <button
                                    type="button"
                                    class="
                                        student-document-view-btn
                                    "
                                    data-action="view-document"
                                    data-id="${documentId}"
                                >
                                    👁️ View
                                </button>
                            `
                            : ""
                    }

              
                    ${
    approved
        ? `
            <span class="
                student-document-locked
            ">
                🔒 Approved
            </span>
        `
        : `
            <button
                type="button"
                class="student-document-upload-btn"
                data-action="upload-document"
                data-id="${documentId}"
            >
                📤
                ${
                    uploaded
                        ? "Replace"
                        : "Upload"
                }
            </button>
        `
}


                </div>

            </div>

        </article>
    `;
}


/* =========================================
   UPLOAD DOCUMENT
========================================= */

async function uploadStudentDocument(
    documentId,
    file
) {

    const token =
        localStorage.getItem(
            "studentToken"
        );

    if (!token) {
        return;
    }


    /* -----------------------------------------
       FILE SIZE
    ----------------------------------------- */

    const maxFileSize =
        5 * 1024 * 1024;

    if (
        file.size >
        maxFileSize
    ) {

        showStudentDocumentMessage(
            "File size must not exceed 5 MB.",
            "error"
        );

        return;
    }


    /* -----------------------------------------
       FILE TYPE
    ----------------------------------------- */

    const allowedTypes = [
        "application/pdf",
        "image/jpeg",
        "image/png"
    ];

    if (
        !allowedTypes.includes(
            file.type
        )
    ) {

        showStudentDocumentMessage(
            "Only PDF, JPG, JPEG and PNG files are allowed.",
            "error"
        );

        return;
    }


    const extension =
        file.name
            .split(".")
            .pop()
            .toLowerCase();

    const allowedExtensions = [
        "pdf",
        "jpg",
        "jpeg",
        "png"
    ];

    if (
        !allowedExtensions.includes(
            extension
        )
    ) {

        showStudentDocumentMessage(
            "Invalid file extension.",
            "error"
        );

        return;
    }


    const card =
        document.querySelector(
            `.student-document-card[data-document-id="${documentId}"]`
        );


    if (card) {

        card.classList.add(
            "uploading"
        );

        const uploadButton =
            card.querySelector(
                ".student-document-upload-btn"
            );

        if (uploadButton) {

            uploadButton.innerHTML =
                `
                    <span class="student-upload-spinner"></span>
                    Uploading...
                `;

            uploadButton.style.pointerEvents =
                "none";
        }
    }


    const formData =
        new FormData();

    formData.append(
        "document",
        file
    );


    try {

        const response =
            await fetch(
                `${STUDENT_DOCUMENT_API}/${documentId}/upload`,
                {
                    method: "POST",

                    headers: {
                        "Authorization":
                            `Bearer ${token}`
                    },

                    body:
                        formData
                }
            );


        const data =
            await response.json();


        if (
            response.status === 401
        ) {

            localStorage.removeItem(
                "studentToken"
            );

            localStorage.removeItem(
                "student"
            );

            window.location.href =
                "student-login.html";

            return;
        }


        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.message ||
                "Document upload failed."
            );
        }


        showStudentDocumentMessage(
            "Document uploaded successfully.",
            "success"
        );


        await loadStudentDocuments();


    } catch (error) {

        console.error(
            "Document upload error:",
            error
        );


        showStudentDocumentMessage(
            error.message ||
            "Document upload failed.",
            "error"
        );


        await loadStudentDocuments();

    } finally {

        if (card) {

            card.classList.remove(
                "uploading"
            );
        }
    }
}

/* =========================================
   UPLOAD / REPLACE DOCUMENT
========================================= */

document.addEventListener(
    "click",
    function (event) {

        const button =
            event.target.closest(
                '[data-action="upload-document"]'
            );

        if (!button) {
            return;
        }

        const documentId =
            button.dataset.id;

        if (!documentId) {
            return;
        }

        /* Create hidden file input */

        const fileInput =
            document.createElement("input");

        fileInput.type =
            "file";

        fileInput.accept =
            ".pdf,.jpg,.jpeg,.png";

        fileInput.style.display =
            "none";


        /* File selected */

        fileInput.addEventListener(
            "change",
            async function () {

                const file =
                    fileInput.files &&
                    fileInput.files[0];

                if (!file) {
                    return;
                }

                await uploadStudentDocument(
                    documentId,
                    file
                );

                fileInput.remove();
            }
        );


        document.body.appendChild(
            fileInput
        );


        /* Open file picker */

        fileInput.click();
    }
);

/* =========================================
   VIEW DOCUMENT
========================================= */

document.addEventListener(
    "click",
    async function (event) {

        const button =
            event.target.closest(
                '[data-action="view-document"]'
            );

        if (!button) {
            return;
        }

        const documentId =
            button.dataset.id;

        if (!documentId) {
            return;
        }

        await viewStudentDocument(
            documentId
        );
    }
);


/* =========================================
   VIEW OWN DOCUMENT
========================================= */

async function viewStudentDocument(
    documentId
) {

    const token =
        localStorage.getItem(
            "studentToken"
        );

    if (!token) {
        return;
    }


    const button =
        document.querySelector(
            `[data-action="view-document"][data-id="${documentId}"]`
        );


    if (button) {

        button.disabled =
            true;

        button.innerHTML =
            `
                <span class="student-upload-spinner"></span>
                Opening...
            `;
    }


    try {

        const response =
            await fetch(
                `${STUDENT_DOCUMENT_API}/${documentId}/file`,
                {
                    method: "GET",

                    headers: {
                        "Authorization":
                            `Bearer ${token}`
                    }
                }
            );


        if (
            response.status === 401
        ) {

            localStorage.removeItem(
                "studentToken"
            );

            localStorage.removeItem(
                "student"
            );

            window.location.href =
                "student-login.html";

            return;
        }


        if (!response.ok) {

            let errorMessage =
                "Unable to open document.";

            try {

                const errorData =
                    await response.json();

                errorMessage =
                    errorData.message ||
                    errorMessage;

            } catch (
                ignored
            ) {}

            throw new Error(
                errorMessage
            );
        }


        const blob =
            await response.blob();


        const fileUrl =
            URL.createObjectURL(
                blob
            );


        window.open(
            fileUrl,
            "_blank"
        );


        setTimeout(
            function () {

                URL.revokeObjectURL(
                    fileUrl
                );

            },
            60000
        );


    } catch (error) {

        console.error(
            "Document view error:",
            error
        );


        showStudentDocumentMessage(
            error.message ||
            "Unable to open document.",
            "error"
        );

    } finally {

        if (button) {

            button.disabled =
                false;

            button.innerHTML =
                "👁️ View";
        }
    }
}


/* =========================================
   MESSAGE
========================================= */

function showStudentDocumentMessage(
    message,
    type
) {

    let box =
        document.getElementById(
            "studentDocumentToast"
        );


    if (!box) {

        box =
            document.createElement(
                "div"
            );

        box.id =
            "studentDocumentToast";

        box.className =
            "student-document-toast";

        document.body.appendChild(
            box
        );
    }


    box.className =
        `student-document-toast ${type}`;


    box.innerHTML =
        `
            <span>
                ${
                    type === "success"
                        ? "✓"
                        : "⚠"
                }
            </span>

            <strong>
                ${escapeDocumentHtml(
                    message
                )}
            </strong>
        `;


    requestAnimationFrame(
        function () {

            box.classList.add(
                "show"
            );
        }
    );


    setTimeout(
        function () {

            box.classList.remove(
                "show"
            );

        },
        3500
    );
}


/* =========================================
   HTML ESCAPE
========================================= */

function escapeDocumentHtml(
    value
) {

    const div =
        document.createElement(
            "div"
        );

    div.textContent =
        value == null
            ? ""
            : String(value);

    return div.innerHTML;
}


/* =========================================
   LOAD DOCUMENTS WHEN PAGE IS READY
========================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        loadStudentDocuments();

    }
);


/* =========================================================
   LOAD STUDENT COMPLAINTS
========================================================= */

async function loadStudentComplaints() {

    console.log("LOADING STUDENT COMPLAINTS...");

    const token =
        localStorage.getItem("studentToken");

    if (!token) {
        console.warn(
            "Student token not found."
        );
        return;
    }

    try {

        const response =
            await fetch(
              
               `${["localhost", "127.0.0.1"].includes(window.location.hostname)
    ? "http://localhost:7000"
    : "https://hostel-website-m9qe.onrender.com"}/api/complaints/student`,
                {
                    method: "GET",
                    headers: {
                        Authorization:
                            "Bearer " + token
                    }
                }
            );

        const data =
            await response.json();

        console.log(
            "STUDENT COMPLAINTS RESPONSE:",
            data
        );

        if (!response.ok || !data.success) {
            throw new Error(
                data.message ||
                "Unable to load complaints."
            );
        }

        const complaints =
            Array.isArray(data.complaints)
                ? data.complaints
                : [];

        const list =
            document.getElementById(
                "studentComplaintsList"
            );

        if (!list) {
            return;
        }

        if (!complaints.length) {

            list.innerHTML = `
                <div class="student-empty-complaints">
                    No complaints submitted yet.
                </div>
            `;

            return;
        }

        list.innerHTML =
            complaints.map(function (complaint) {

                return `
                    <div class="student-complaint-item">

                        <div>
                            <h4>
                                ${complaint.subject || "Complaint"}
                            </h4>

                            <p>
                                ${complaint.description || ""}
                            </p>

                            <small>
                                ${complaint.complaint_date || ""}
                            </small>
                        </div>

                        <span class="status-badge">
                            ${complaint.status || "Pending"}
                        </span>

                    </div>
                `;

            }).join("");

    } catch (error) {

        console.error(
            "LOAD STUDENT COMPLAINTS ERROR:",
            error
        );

    }
}

/* =========================================================
   COMPLAINT PROBLEM OPTIONS
========================================================= */

const complaintProblemOptions = {

    "Room / Bed Problem": [
        "Bed is damaged",
        "Mattress is damaged",
        "Room door problem",
        "Window problem",
        "Room lock problem"
    ],

    "Fan / Electricity Problem": [
        "Fan is not working",
        "Fan speed is very low",
        "Light is not working",
        "Switch / Socket is damaged",
        "Power supply problem"
    ],

    "Light Problem": [
        "Room light is not working",
        "Tube light is damaged",
        "Switch is not working",
        "Corridor light problem"
    ],

    "Water Supply Problem": [
        "Water is not coming",
        "Water pressure is low",
        "Water leakage",
        "Tap is damaged",
        "Water supply timing problem"
    ],

    "Washroom / Toilet Problem": [
        "Toilet is not clean",
        "Washroom water problem",
        "Tap is damaged",
        "Flush is not working",
        "Washroom leakage"
    ],

    "Room Cleaning Problem": [
        "Room is not cleaned",
        "Floor cleaning required",
        "Dustbin is not cleaned",
        "Room cleaning is delayed"
    ],

    "Garbage / Cleanliness Problem": [
        "Garbage is not collected",
        "Dustbin is full",
        "Hostel area is not clean",
        "Bad smell problem"
    ],

    "Food / Mess Problem": [
        "Food quality problem",
        "Food is not served on time",
        "Food quantity problem",
        "Mess cleanliness problem",
        "Menu related problem"
    ],

    "Drinking Water Problem": [
        "Drinking water is not available",
        "Water purifier problem",
        "Water quality problem",
        "Drinking water tap problem"
    ],

    "Furniture / Maintenance Problem": [
        "Table is damaged",
        "Chair is damaged",
        "Cupboard problem",
        "Furniture repair required",
        "Other maintenance problem"
    ],

    "Security Problem": [
        "Security concern",
        "Main gate problem",
        "CCTV problem",
        "Unauthorized entry concern"
    ],

    "Wi-Fi / Internet Problem": [
        "Wi-Fi is not working",
        "Internet speed is very slow",
        "Wi-Fi signal is weak",
        "Connection keeps disconnecting"
    ],

    "Hostel Building Problem": [
        "Wall damage",
        "Ceiling problem",
        "Roof leakage",
        "Floor damage",
        "Building maintenance required"
    ],

    "Study Room / Library Problem": [
        "Study room is not clean",
        "Study room light problem",
        "Study room fan problem",
        "Library facility problem"
    ],

    "Admission / Document Problem": [
        "Admission related problem",
        "Document verification problem",
        "Document submission problem",
        "Certificate related problem"
    ],

    "Fees / Payment Problem": [
        "Fee payment problem",
        "Payment receipt problem",
        "Fee related query",
        "Refund related problem"
    ],

    "Staff / Administration Problem": [
        "Administration related problem",
        "Staff assistance required",
        "Information required",
        "Office timing problem"
    ],

    "Other / General Complaint": [
        "General hostel problem",
        "Suggestion for hostel",
        "Other issue"
    ]
};

/* =========================================================
   FILL COMPLAINT PROBLEM DROPDOWN
========================================================= */

function updateComplaintProblemOptions() {

    const subject =
        document.getElementById(
            "studentComplaintSubject"
        );

    const description =
        document.getElementById(
            "studentComplaintDescription"
        );

    if (!subject || !description) {
        console.warn(
            "Complaint dropdown elements not found."
        );
        return;
    }

    const selectedCategory =
        subject.value;

    const problems =
        complaintProblemOptions[
            selectedCategory
        ] || [];

    description.innerHTML = `
        <option value="">
            -- Select Problem --
        </option>
    `;

    problems.forEach(function (problem) {

        const option =
            document.createElement("option");

        option.value = problem;
        option.textContent = problem;

        description.appendChild(option);
    });

    console.log(
        "DROPDOWN UPDATED:",
        selectedCategory,
        problems
    );
}



/* =========================================================
   STUDENT COMPLAINT SUBMISSION
========================================================= */

document.addEventListener(
    "submit",
    async function (event) {

        const form =
            event.target.closest(
                "#studentComplaintForm"
            );

        if (!form) {
            return;
        }

        event.preventDefault();

        const subjectInput =
            document.getElementById(
                "studentComplaintSubject"
            );

        const descriptionInput =
            document.getElementById(
                "studentComplaintDescription"
            );

        const submitButton =
            document.getElementById(
                "studentComplaintSubmitBtn"
            );

        const messageBox =
            document.getElementById(
                "studentComplaintMessage"
            );


        const subject =
            subjectInput?.value.trim() || "";

        const description =
            descriptionInput?.value.trim() || "";


        if (!description) {

            if (messageBox) {

                messageBox.hidden = false;

                messageBox.className =
                    "student-complaint-message error";

                messageBox.textContent =
                    "Please enter complaint description.";

            }

            return;
        }


        const token =
            localStorage.getItem(
                "studentToken"
            );


        if (!token) {

            if (messageBox) {

                messageBox.hidden = false;

                messageBox.className =
                    "student-complaint-message error";

                messageBox.textContent =
                    "Student session expired. Please login again.";

            }

            return;
        }


        if (submitButton) {

            submitButton.disabled = true;

            submitButton.textContent =
                "⏳ Submitting...";

        }


        try {

            /*
             * Get logged-in student information.
             */

            const studentResponse =
                await fetch(
                  `${["localhost", "127.0.0.1"].includes(window.location.hostname)
    ? "http://localhost:7000"
    : "https://hostel-website-m9qe.onrender.com"}/api/student/profile`,
                    {
                        method: "GET",

                        headers: {
                            Authorization:
                                "Bearer " + token
                        }
                    }
                );


            const studentData =
                await studentResponse.json();


            if (
                !studentResponse.ok ||
                !studentData.success
            ) {

                throw new Error(
                    studentData.message ||
                    "Unable to get student information."
                );

            }


            const student =
                studentData.student ||
                studentData.data ||
                {};


            const studentName =
                student.full_name ||
                student.name ||
                "";


            if (!studentName) {

                throw new Error(
                    "Student name could not be found."
                );

            }


            /*
             * Submit complaint.
             */

            const response =
                await fetch(
                  `${["localhost", "127.0.0.1"].includes(window.location.hostname)
    ? "http://localhost:7000"
    : "https://hostel-website-m9qe.onrender.com"}/api/complaints`,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json",

                            Authorization:
                                "Bearer " + token
                        },

                        body: JSON.stringify({

                            student_name:
                                studentName,

                            subject:
                                subject,

                            description:
                                description

                        })
                    }
                );


            const data =
                await response.json();


            if (!response.ok || !data.success) {

                throw new Error(
                    data.message ||
                    "Unable to submit complaint."
                );

            }


            form.reset();


            if (messageBox) {

                messageBox.hidden = false;

                messageBox.className =
                    "student-complaint-message success";

                messageBox.textContent =
                    "✅ Complaint submitted successfully.";

            }


            loadStudentComplaints();


        } catch (error) {

            console.error(
                "STUDENT COMPLAINT ERROR:",
                error
            );


            if (messageBox) {

                messageBox.hidden = false;

                messageBox.className =
                    "student-complaint-message error";

                messageBox.textContent =
                    error.message ||
                    "Unable to submit complaint.";

            }

        } finally {

            if (submitButton) {

                submitButton.disabled = false;

                submitButton.textContent =
                    "📩 Submit Complaint";

            }

        }

    }
);

document.addEventListener("click", function (event) {

    const statusButton =
        event.target.closest(".complaint-status-btn");

    if (!statusButton) {
        return;
    }

    const complaintId =
        statusButton.dataset.id;

    console.log(
        "COMPLAINT STATUS BUTTON CLICKED:",
        complaintId
    );

});

/* =========================================================
   LOAD STUDENT NOTICES
========================================================= */

async function loadStudentNotices() {

    const container =
        document.getElementById(
            "studentNoticesList"
        );

    if (!container) {
        console.error(
            "❌ studentNoticesList not found"
        );
        return;
    }

    const token =
        localStorage.getItem(
            "studentToken"
        );

    if (!token) {
        console.error(
            "❌ Student token not found"
        );
        return;
    }

    try {

        const response =
            await fetch(
              `${["localhost", "127.0.0.1"].includes(window.location.hostname)
    ? "http://localhost:7000"
    : "https://hostel-website-m9qe.onrender.com"}/api/notices/student`,
                {
                    method: "GET",
                    headers: {
                        Authorization:
                            "Bearer " + token
                    }
                }
            );

        const data =
            await response.json();

        console.log(
            "🔥 STUDENT NOTICES:",
            data
        );

        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.message ||
                "Unable to load notices."
            );

        }

        const notices =
            Array.isArray(data.notices)
                ? data.notices
                : [];

                /* =========================================
   UPDATE DASHBOARD NOTICE COUNT
========================================= */

const dashboardNoticeCount =
    document.getElementById(
        "dashboardNoticeCount"
    );

if (dashboardNoticeCount) {
    dashboardNoticeCount.textContent =
        notices.length;
}


/* =========================================
   UPDATE DASHBOARD LATEST NOTICES
========================================= */

const dashboardNoticeList =
    document.getElementById(
        "dashboardNoticeList"
    );

if (dashboardNoticeList) {

    if (notices.length === 0) {

        dashboardNoticeList.innerHTML = `
            <div class="student-empty-state">

                <div>📢</div>

                <strong>No new notices</strong>

                <span>
                    New hostel notices will appear here.
                </span>

            </div>
        `;

    } else {

        dashboardNoticeList.innerHTML =
            notices.slice(0, 3).map(function (notice) {

                return `
                    <div class="student-notice-card">

                        <div class="student-notice-card-top">

                            <span class="student-notice-type">
                                ${escapeDocumentHtml(
                                    notice.notice_type || "General"
                                )}
                            </span>

                            <span class="student-notice-date">
                                ${notice.created_at
                                    ? new Date(
                                        notice.created_at
                                      ).toLocaleDateString("en-IN")
                                    : ""}
                            </span>

                        </div>

                        <h3>
                            ${escapeDocumentHtml(
                                notice.title || ""
                            )}
                        </h3>

                        <p>
                            ${escapeDocumentHtml(
                                notice.message || ""
                            )}
                        </p>

                    </div>
                `;

            }).join("");
    }
}

                const noticeBadge =
    document.getElementById(
        "noticeBadge"
    );

if (noticeBadge) {

    noticeBadge.textContent =
        notices.length;

}


        if (notices.length === 0) {

            container.innerHTML = `
                <div class="student-empty-state large">

                    <div>
                        📢
                    </div>

                    <strong>
                        No notices available
                    </strong>

                    <span>
                        Important hostel announcements
                        will appear here.
                    </span>

                </div>
            `;

            return;
        }

        container.innerHTML =
            notices.map(
                function (notice) {

                    return `
                        <div class="student-notice-card">

                            <div class="student-notice-card-top">

                                <span class="student-notice-type">
                                    ${notice.notice_type || "General"}
                                </span>

                                <span class="student-notice-date">
                                    ${new Date(
                                        notice.created_at
                                    ).toLocaleDateString(
                                        "en-IN"
                                    )}
                                </span>

                            </div>

                            <h3>
                                ${notice.title || ""}
                            </h3>

                            <p>
                                ${notice.message || ""}
                            </p>

                        </div>
                    `;

                }
            ).join("");

    } catch (error) {

        console.error(
            "❌ STUDENT NOTICES ERROR:",
            error
        );

        container.innerHTML = `
            <div class="student-empty-state large">

                <div>
                    ⚠️
                </div>

                <strong>
                    Unable to load notices
                </strong>

                <span>
                    Please try again later.
                </span>

            </div>
        `;

    }
}

/* =========================================
   SELECT FILE
========================================= */

document.addEventListener(
    "change",
    function (event) {

        const input =
            event.target.closest(
                "#studentDocumentModalFile"
            );

        if (!input) {
            return;
        }

        const file =
            input.files &&
            input.files[0];

        const selectedFileBox =
            document.getElementById(
                "studentDocumentSelectedFile"
            );

        const confirmButton =
            document.getElementById(
                "confirmStudentDocumentUpload"
            );

        if (!file) {

            selectedStudentDocumentFile =
                null;

            if (selectedFileBox) {
                selectedFileBox.textContent =
                    "No file selected";
            }

            if (confirmButton) {
                confirmButton.disabled =
                    true;
            }

            return;
        }

        selectedStudentDocumentFile =
            file;

        if (selectedFileBox) {
            selectedFileBox.textContent =
                `📄 ${file.name}`;
        }

        if (confirmButton) {
            confirmButton.disabled =
                false;
        }
    }
);


/* =========================================
   CONFIRM UPLOAD
========================================= */

document.addEventListener(
    "click",
    async function (event) {

        const confirmButton =
            event.target.closest(
                "#confirmStudentDocumentUpload"
            );

        if (!confirmButton) {
            return;
        }

        if (
            !selectedStudentDocumentId ||
            !selectedStudentDocumentFile
        ) {
            return;
        }

        confirmButton.disabled =
            true;

        confirmButton.innerHTML =
            `
                <span class="student-upload-spinner"></span>
                Uploading...
            `;

        try {

            await uploadStudentDocument(
                selectedStudentDocumentId,
                selectedStudentDocumentFile
            );

            closeStudentDocumentUploadModal();

        } catch (error) {

            console.error(
                "Modal upload error:",
                error
            );

            confirmButton.disabled =
                false;

            confirmButton.innerHTML =
                "📤 Upload Document";
        }
    }
);


/* =========================================
   CLOSE MODAL
========================================= */

function closeStudentDocumentUploadModal() {

    const modal =
        document.getElementById(
            "studentDocumentUploadModal"
        );

    if (!modal) {
        return;
    }

    modal.classList.remove(
        "active"
    );

    modal.setAttribute(
        "aria-hidden",
        "true"
    );

    selectedStudentDocumentId =
        null;

    selectedStudentDocumentFile =
        null;

    const fileInput =
        document.getElementById(
            "studentDocumentModalFile"
        );

    const selectedFileBox =
        document.getElementById(
            "studentDocumentSelectedFile"
        );

    const confirmButton =
        document.getElementById(
            "confirmStudentDocumentUpload"
        );

    if (fileInput) {
        fileInput.value = "";
    }

    if (selectedFileBox) {
        selectedFileBox.textContent =
            "No file selected";
    }

    if (confirmButton) {
        confirmButton.disabled =
            true;

        confirmButton.innerHTML =
            "📤 Upload Document";
    }
}


/* =========================================
   CLOSE BUTTON
========================================= */

document.addEventListener(
    "click",
    function (event) {

        if (
            event.target.closest(
                "#closeStudentDocumentUpload"
            ) ||
            event.target.closest(
                "#cancelStudentDocumentUpload"
            ) ||
            event.target.closest(
                "#studentDocumentUploadBackdrop"
            )
        ) {
            closeStudentDocumentUploadModal();
        }
    }
);

/* =========================================
   CUSTOM DOCUMENT UPLOAD MODAL
========================================= */

let selectedStudentDocumentId = null;
let selectedStudentDocumentFile = null;


/* =========================================
   OPEN MODAL
========================================= */

document.addEventListener(
    "click",
    function (event) {

        const uploadButton =
            event.target.closest(
                ".student-document-upload-btn"
            );

        if (!uploadButton) {
            return;
        }

        event.preventDefault();

        selectedStudentDocumentId =
            uploadButton.dataset.id;

        if (!selectedStudentDocumentId) {
            return;
        }

        selectedStudentDocumentFile = null;

        const modal =
            document.getElementById(
                "studentDocumentUploadModal"
            );

        const fileInput =
            document.getElementById(
                "studentDocumentModalFile"
            );

        const selectedFile =
            document.getElementById(
                "studentDocumentSelectedFile"
            );

        const confirmButton =
            document.getElementById(
                "confirmStudentDocumentUpload"
            );

        if (!modal) {
            return;
        }

        if (fileInput) {
            fileInput.value = "";
        }

        if (selectedFile) {
            selectedFile.textContent =
                "No file selected";
        }

        if (confirmButton) {
            confirmButton.disabled = true;

            confirmButton.innerHTML =
                "📤 Upload Document";
        }

        modal.classList.add("active");

        modal.setAttribute(
            "aria-hidden",
            "false"
        );
    }
);


/* =========================================
   FILE SELECTED
========================================= */

document.addEventListener(
    "change",
    function (event) {

        const input =
            event.target.closest(
                "#studentDocumentModalFile"
            );

        if (!input) {
            return;
        }

        const file =
            input.files &&
            input.files[0];

        const selectedFile =
            document.getElementById(
                "studentDocumentSelectedFile"
            );

        const confirmButton =
            document.getElementById(
                "confirmStudentDocumentUpload"
            );

        if (!file) {
            selectedStudentDocumentFile =
                null;

            if (selectedFile) {
                selectedFile.textContent =
                    "No file selected";
            }

            if (confirmButton) {
                confirmButton.disabled = true;
            }

            return;
        }

        
        const allowedTypes = [
            "application/pdf",
            "image/jpeg",
            "image/png"
        ];

        const allowedExtensions =
            /\.(pdf|jpe?g|png)$/i;

        if (
            !allowedTypes.includes(file.type) ||
            !allowedExtensions.test(file.name) ||
            file.size > 5 * 1024 * 1024
        ) {
            selectedStudentDocumentFile = null;
            input.value = "";

            if (selectedFileBox) {
                selectedFileBox.textContent =
                    "❌ Invalid file. Use PDF, JPG or PNG up to 5 MB.";
            }

            if (confirmButton) {
                confirmButton.disabled = true;
            }

            return;
        }


        selectedStudentDocumentFile =
            file;

        if (selectedFile) {
            selectedFile.textContent =
                `📄 ${file.name}`;
        }

        if (confirmButton) {
            confirmButton.disabled = false;
        }
    }
);


/* =========================================
   CONFIRM UPLOAD
========================================= */

document.addEventListener(
    "click",
    async function (event) {

        const confirmButton =
            event.target.closest(
                "#confirmStudentDocumentUpload"
            );

        if (!confirmButton) {
            return;
        }

        if (
            !selectedStudentDocumentId ||
            !selectedStudentDocumentFile
        ) {
            return;
        }

        const documentId =
            selectedStudentDocumentId;

        const file =
            selectedStudentDocumentFile;

        confirmButton.disabled = true;

        confirmButton.innerHTML =
            `
                <span class="student-upload-spinner"></span>
                Uploading...
            `;

        try {

            await uploadStudentDocument(
                documentId,
                file
            );

            closeStudentDocumentUploadModal();

        } catch (error) {

            console.error(
                "Modal upload error:",
                error
            );

            confirmButton.disabled = false;

            confirmButton.innerHTML =
                "📤 Upload Document";
        }
    }
);


/* =========================================
   CLOSE MODAL
========================================= */

function closeStudentDocumentUploadModal() {

    const modal =
        document.getElementById(
            "studentDocumentUploadModal"
        );

    if (!modal) {
        return;
    }

    modal.classList.remove("active");

    modal.setAttribute(
        "aria-hidden",
        "true"
    );

    selectedStudentDocumentId = null;

    selectedStudentDocumentFile = null;

    const fileInput =
        document.getElementById(
            "studentDocumentModalFile"
        );

    const selectedFile =
        document.getElementById(
            "studentDocumentSelectedFile"
        );

    const confirmButton =
        document.getElementById(
            "confirmStudentDocumentUpload"
        );

    if (fileInput) {
        fileInput.value = "";
    }

    if (selectedFile) {
        selectedFile.textContent =
            "No file selected";
    }

    if (confirmButton) {
        confirmButton.disabled = true;

        confirmButton.innerHTML =
            "📤 Upload Document";
    }
}


/* =========================================
   CLOSE MODAL EVENTS
========================================= */

document.addEventListener(
    "click",
    function (event) {

        const closeButton =
            event.target.closest(
                "#closeStudentDocumentUpload"
            );

        const cancelButton =
            event.target.closest(
                "#cancelStudentDocumentUpload"
            );

        const backdrop =
            event.target.closest(
                "#studentDocumentUploadBackdrop"
            );

        if (
            closeButton ||
            cancelButton ||
            backdrop
        ) {
            closeStudentDocumentUploadModal();
        }
    }
);

/* =========================================
   DRAG & DROP DOCUMENT FILE
========================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const dropZone =
            document.getElementById(
                "studentDocumentDropZone"
            );

        const fileInput =
            document.getElementById(
                "studentDocumentModalFile"
            );

        if (
            !dropZone ||
            !fileInput
        ) {
            return;
        }


        /* -----------------------------------------
           CLICK TO CHOOSE FILE
        ----------------------------------------- */

        dropZone.addEventListener(
            "click",
            function () {

                fileInput.click();
            }
        );


        /* -----------------------------------------
           DRAG OVER
        ----------------------------------------- */

        dropZone.addEventListener(
            "dragover",
            function (event) {

                event.preventDefault();

                dropZone.classList.add(
                    "drag-over"
                );
            }
        );


        /* -----------------------------------------
           DRAG LEAVE
        ----------------------------------------- */

        dropZone.addEventListener(
            "dragleave",
            function () {

                dropZone.classList.remove(
                    "drag-over"
                );
            }
        );


        /* -----------------------------------------
           DROP FILE
        ----------------------------------------- */

        dropZone.addEventListener(
            "drop",
            function (event) {

                event.preventDefault();

                dropZone.classList.remove(
                    "drag-over"
                );

                const files =
                    event.dataTransfer.files;

                if (
                    !files ||
                    !files.length
                ) {
                    return;
                }

                fileInput.files =
                    files;

                fileInput.dispatchEvent(
                    new Event(
                        "change",
                        {
                            bubbles: true
                        }
                    )
                );
            }
        );

    }
);