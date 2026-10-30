
/* =========================================================
   STUDENT PORTAL
   SIDEBAR + SINGLE SECTION NAVIGATION
   FINAL FIX
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    console.log("STUDENT PORTAL JS STARTED");


    /* =====================================================
       ELEMENTS
    ===================================================== */

    const sidebar =
        document.getElementById("studentSidebar");

    const overlay =
        document.getElementById("studentSidebarOverlay");

    const menuButton =
        document.getElementById("studentMenuButton");


    /* =====================================================
       SECTION LIST
    ===================================================== */

    const sectionIds = [
        "home",
        "about",
        "application",
        "status",
        "notices",
        "complaint",
        "contact"
    ];


    /* =====================================================
       GET SECTION
    ===================================================== */

    function getSection(sectionId) {

        if (!sectionIds.includes(sectionId)) {
            return null;
        }

        return document.getElementById(sectionId);

    }


    /* =====================================================
       CLOSE SIDEBAR
    ===================================================== */

    function closeSidebar() {

        if (sidebar) {

            sidebar.classList.remove(
                "student-sidebar-open"
            );

        }

        if (overlay) {

            overlay.classList.remove(
                "student-overlay-open"
            );

        }

        if (menuButton) {

            menuButton.setAttribute(
                "aria-expanded",
                "false"
            );

            menuButton.textContent = "☰";

        }

    }


    /* =====================================================
       OPEN SIDEBAR
    ===================================================== */

    function openSidebar() {

        if (sidebar) {

            sidebar.classList.add(
                "student-sidebar-open"
            );

        }

        if (overlay) {

            overlay.classList.add(
                "student-overlay-open"
            );

        }

        if (menuButton) {

            menuButton.setAttribute(
                "aria-expanded",
                "true"
            );

            menuButton.textContent = "✕";

        }

    }


    /* =====================================================
       SHOW ONLY ONE SECTION
    ===================================================== */

    function showSection(
        sectionId,
        changeUrl = true
    ) {

        const targetSection =
            getSection(sectionId);

        if (!targetSection) {

            console.warn(
                "Invalid section:",
                sectionId
            );

            return;

        }


        /* -----------------------------------------------
           HIDE ALL SECTIONS
        ------------------------------------------------ */

        sectionIds.forEach(function (id) {

            const section =
                document.getElementById(id);

            if (!section) {
                return;
            }

            section.classList.remove(
                "student-section-active"
            );

            section.classList.add(
                "student-section-hidden"
            );

        });


        /* -----------------------------------------------
           SHOW SELECTED SECTION
        ------------------------------------------------ */

        targetSection.classList.remove(
            "student-section-hidden"
        );

        targetSection.classList.add(
            "student-section-active"
        );


        /* -----------------------------------------------
           SIDEBAR ACTIVE BUTTON
        ------------------------------------------------ */

        document
            .querySelectorAll(
                ".student-sidebar-link"
            )
            .forEach(function (button) {

                button.classList.remove(
                    "active"
                );

                if (
                    button.dataset.section ===
                    sectionId
                ) {

                    button.classList.add(
                        "active"
                    );

                }

            });


        /* -----------------------------------------------
           TOP NAV ACTIVE
        ------------------------------------------------ */

        document
            .querySelectorAll(
                ".student-nav-link"
            )
            .forEach(function (link) {

                link.classList.remove(
                    "active"
                );

                if (
                    link.getAttribute("href") ===
                    "#" + sectionId
                ) {

                    link.classList.add(
                        "active"
                    );

                }

            });


        /* -----------------------------------------------
           URL
        ------------------------------------------------ */

        if (changeUrl) {

            history.pushState(
                {
                    section: sectionId
                },
                "",
                "#" + sectionId
            );

        }


        /* -----------------------------------------------
           CLOSE SIDEBAR
        ------------------------------------------------ */

        closeSidebar();


        /* -----------------------------------------------
           GO TOP
        ------------------------------------------------ */

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });


        console.log(
            "SECTION OPENED:",
            sectionId
        );

    }


    /* =====================================================
       SIDEBAR CLICK
       IMPORTANT: EVENT DELEGATION
    ===================================================== */

    if (sidebar) {

        sidebar.addEventListener(
            "click",
            function (event) {

                const button =
                    event.target.closest(
                        ".student-sidebar-link"
                    );

                if (!button) {
                    return;
                }


                event.preventDefault();
                event.stopPropagation();


                const sectionId =
                    button.dataset.section;


                if (!sectionId) {

                    console.warn(
                        "Sidebar button has no data-section"
                    );

                    return;

                }


                console.log(
                    "SIDEBAR CLICK:",
                    sectionId
                );


                showSection(
                    sectionId,
                    true
                );

            }
        );

    }


    /* =====================================================
       MOBILE MENU BUTTON
    ===================================================== */

    if (menuButton) {

        menuButton.addEventListener(
            "click",
            function (event) {

                event.preventDefault();
                event.stopPropagation();

                if (
                    sidebar &&
                    sidebar.classList.contains(
                        "student-sidebar-open"
                    )
                ) {

                    closeSidebar();

                } else {

                    openSidebar();

                }

            }
        );

    }


    /* =====================================================
       OVERLAY CLICK
    ===================================================== */

    if (overlay) {

        overlay.addEventListener(
            "click",
            function () {

                closeSidebar();

            }
        );

    }


    /* =====================================================
       TOP NAVIGATION
    ===================================================== */

    document
        .querySelectorAll(
            ".student-nav-link"
        )
        .forEach(function (link) {

            link.addEventListener(
                "click",
                function (event) {

                    const href =
                        link.getAttribute("href");

                    if (!href) {
                        return;
                    }

                    const sectionId =
                        href.substring(1);

                    if (
                        !sectionIds.includes(
                            sectionId
                        )
                    ) {
                        return;
                    }

                    event.preventDefault();

                    showSection(
                        sectionId,
                        true
                    );

                }
            );

        });


    /* =====================================================
       INTERNAL LINKS
       HERO / SERVICE CARDS / BUTTONS
    ===================================================== */

    document
        .querySelectorAll(
            'a[href^="#"]'
        )
        .forEach(function (link) {

            if (
                link.classList.contains(
                    "student-nav-link"
                )
            ) {
                return;
            }

            link.addEventListener(
                "click",
                function (event) {

                    const href =
                        link.getAttribute("href");

                    if (!href) {
                        return;
                    }

                    const sectionId =
                        href.substring(1);

                    if (
                        !sectionIds.includes(
                            sectionId
                        )
                    ) {
                        return;
                    }

                    event.preventDefault();

                    showSection(
                        sectionId,
                        true
                    );

                }
            );

        });


    /* =====================================================
       BACK / FORWARD
    ===================================================== */

    window.addEventListener(
        "popstate",
        function () {

            const sectionId =
                window.location.hash
                    .replace("#", "");

            showSection(
                sectionIds.includes(sectionId)
                    ? sectionId
                    : "home",
                false
            );

        }
    );


    /* =====================================================
       INITIAL SECTION
    ===================================================== */

    const initialSection =
        window.location.hash
            .replace("#", "");

    showSection(
        sectionIds.includes(initialSection)
            ? initialSection
            : "home",
        false
    );


    /* =====================================================
       RESIZE
    ===================================================== */

    window.addEventListener(
        "resize",
        function () {

            if (
                window.innerWidth > 1050
            ) {

                closeSidebar();

            }

        }
    );


    console.log(
        "STUDENT SIDEBAR READY"
    );

});


/* =========================================================
   STUDENT LOGOUT
========================================================= */

const studentLogoutBtn =
    document.getElementById("studentLogoutBtn");

if (studentLogoutBtn) {

    studentLogoutBtn.addEventListener("click", function () {

        const confirmLogout = confirm(
            "Are you sure you want to logout?"
        );

        if (!confirmLogout) {
            return;
        }

        localStorage.removeItem("studentToken");
        sessionStorage.removeItem("studentToken");

        localStorage.removeItem("student");
        sessionStorage.removeItem("student");

        window.location.href = "student-login.html";
    });
}


/* =========================================================
   PUBLIC PORTAL LOGOUT
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    const logoutBtn = document.getElementById("studentLogoutBtn");

    if (!logoutBtn) return;

    logoutBtn.addEventListener("click", function () {

        /* Clear student login/session data */
        localStorage.removeItem("studentToken");
        localStorage.removeItem("studentId");
        localStorage.removeItem("studentUser");
        localStorage.removeItem("studentData");

        sessionStorage.removeItem("studentToken");
        sessionStorage.removeItem("studentId");
        sessionStorage.removeItem("studentUser");
        sessionStorage.removeItem("studentData");

        /* Try to close the current page */
        window.open("", "_self");
        window.close();

        /* Fallback: blank screen if browser blocks closing */
        setTimeout(function () {
            document.documentElement.innerHTML = "";
            document.body.innerHTML = "";
            document.body.style.background = "#ffffff";
        }, 150);
    });

});


/* =========================================================
   LOAD PUBLIC HOSTEL NOTICES
========================================================= */

document.addEventListener("DOMContentLoaded", async function () {

    const noticesGrid =
        document.getElementById("publicNoticesGrid");

    if (!noticesGrid) {
        return;
    }

    try {

const response = await fetch(
    `${["localhost", "127.0.0.1"].includes(window.location.hostname)
        ? "http://localhost:7000"
        : "https://hostel-website-m9qe.onrender.com"}/api/notices/public`
);

        if (!response.ok) {
            throw new Error("Failed to fetch public notices");
        }

        const data = await response.json();

        noticesGrid.replaceChildren();

        const notices = data.notices || [];

        if (!data.success || notices.length === 0) {

            const message = document.createElement("p");

            message.textContent =
                "No public notices available at the moment.";

            noticesGrid.appendChild(message);

            return;
        }

        notices.forEach(function (notice) {

            const card = document.createElement("article");
            card.className = "student-notice-card";

            const icon = document.createElement("div");
            icon.className = "notice-card-icon";
            icon.textContent =
                notice.notice_type === "Admission" ? "📅" :
                notice.notice_type === "Hostel Update" ? "🏠" :
                "📢";

            const content = document.createElement("div");

            const type = document.createElement("span");
            type.textContent =
                notice.notice_type || "HOSTEL NOTICE";

            const title = document.createElement("h3");
            title.textContent = notice.title || "Hostel Notice";

            const message = document.createElement("p");
            message.textContent = notice.message || "";

            content.appendChild(type);
            content.appendChild(title);
            content.appendChild(message);

            card.appendChild(icon);
            card.appendChild(content);

            noticesGrid.appendChild(card);

        });

    } catch (error) {

        console.error("PUBLIC NOTICES ERROR:", error);

        noticesGrid.replaceChildren();

        const message = document.createElement("p");

        message.textContent =
            "Unable to load notices. Please try again later.";

        noticesGrid.appendChild(message);

    }

});
