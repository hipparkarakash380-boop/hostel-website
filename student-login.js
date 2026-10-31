
document.addEventListener("DOMContentLoaded", function () {

    console.log("STUDENT LOGIN JS STARTED");

    /* =========================================
       ELEMENTS
    ========================================= */

    const loginForm =
        document.getElementById("studentLoginForm");

    const usernameInput =
        document.getElementById("studentUsername");

    const passwordInput =
        document.getElementById("studentPassword");

    const passwordToggle =
        document.getElementById("studentPasswordToggle");

    const loginButton =
        document.getElementById("studentLoginBtn");

    const loginMessage =
        document.getElementById("studentLoginMessage");

    const rememberStudent =
        document.getElementById("rememberStudent");

    const forgotPasswordBtn =
        document.getElementById("forgotPasswordBtn");


   /* =========================================
   BACKEND API
========================================= */

const API_BASE_URL =
    ["localhost", "127.0.0.1"].includes(window.location.hostname)
        ? "http://localhost:7000"
        : "https://hostel-website-m9qe.onrender.com";

    /* =========================================
       PASSWORD SHOW / HIDE
    ========================================= */

    if (passwordToggle && passwordInput) {

        passwordToggle.addEventListener(
            "click",
            function () {

                if (passwordInput.type === "password") {

                    passwordInput.type = "text";

                    passwordToggle.textContent = "🙈";

                    passwordToggle.setAttribute(
                        "aria-label",
                        "Hide password"
                    );

                } else {

                    passwordInput.type = "password";

                    passwordToggle.textContent = "👁️";

                    passwordToggle.setAttribute(
                        "aria-label",
                        "Show password"
                    );
                }

            }
        );
    }


    /* =========================================
       MESSAGE
    ========================================= */

    function showMessage(
        message,
        type = "error"
    ) {

        if (!loginMessage) {
            return;
        }

        loginMessage.textContent = message;

        loginMessage.className =
            "student-login-message";

        loginMessage.classList.add(
            "student-message-" + type
        );
    }


    function clearMessage() {

        if (!loginMessage) {
            return;
        }

        loginMessage.textContent = "";

        loginMessage.className =
            "student-login-message";
    }


    /* =========================================
       BUTTON LOADING
    ========================================= */

    function setLoading(isLoading) {

        if (!loginButton) {
            return;
        }

        if (isLoading) {

            loginButton.disabled = true;

            loginButton.innerHTML = `
                <span class="student-login-btn-icon">
                    ⏳
                </span>

                <span>
                    Signing in...
                </span>
            `;

        } else {

            loginButton.disabled = false;

            loginButton.innerHTML = `
                <span class="student-login-btn-icon">
                    🔐
                </span>

                <span>
                    Login to Student Portal
                </span>
            `;
        }
    }


    /* =========================================
       REMEMBER STUDENT ID
    ========================================= */

    if (
        rememberStudent &&
        usernameInput
    ) {

        const savedStudentId =
            localStorage.getItem(
                "rememberedStudentId"
            );

        if (savedStudentId) {

            usernameInput.value =
                savedStudentId;

            rememberStudent.checked = true;
        }
    }


    /* =========================================
       FORGOT PASSWORD
    ========================================= */

    if (forgotPasswordBtn) {

        forgotPasswordBtn.addEventListener(
            "click",
            function (event) {

                event.preventDefault();

                showMessage(
                    "Please contact the hostel administration to reset your password.",
                    "info"
                );
            }
        );
    }


    /* =========================================
       STUDENT LOGIN
    ========================================= */

    if (loginForm) {

        loginForm.addEventListener(
            "submit",
            async function (event) {

                event.preventDefault();

                clearMessage();


                /* ---------------------------------
                   GET VALUES
                --------------------------------- */

                const username =
                    usernameInput
                        ? usernameInput.value.trim()
                        : "";

                const password =
                    passwordInput
                        ? passwordInput.value
                        : "";


                /* ---------------------------------
                   VALIDATION
                --------------------------------- */

                if (!username) {

                    showMessage(
                        "Please enter your Student ID / Username.",
                        "error"
                    );

                    if (usernameInput) {
                        usernameInput.focus();
                    }

                    return;
                }


                if (!password) {

                    showMessage(
                        "Please enter your password.",
                        "error"
                    );

                    if (passwordInput) {
                        passwordInput.focus();
                    }

                    return;
                }


                if (password.length < 6) {

                    showMessage(
                        "Password must contain at least 6 characters.",
                        "error"
                    );

                    if (passwordInput) {
                        passwordInput.focus();
                    }

                    return;
                }


                /* ---------------------------------
                   REMEMBER STUDENT
                --------------------------------- */

                if (
                    rememberStudent &&
                    rememberStudent.checked
                ) {

                    localStorage.setItem(
                        "rememberedStudentId",
                        username
                    );

                } else {

                    localStorage.removeItem(
                        "rememberedStudentId"
                    );
                }


                /* ---------------------------------
                   LOADING
                --------------------------------- */

                setLoading(true);

                showMessage(
                    "Checking your login...",
                    "info"
                );


                try {

                    console.log(
                        "STUDENT LOGIN REQUEST:",
                        username
                    );


                    /* ---------------------------------
                       BACKEND REQUEST
                    --------------------------------- */

                    const response =
                        await fetch(
                            API_BASE_URL +
                            "/api/student/login",
                            {
                                method: "POST",

                                headers: {
                                    "Content-Type":
                                        "application/json"
                                },

                                body: JSON.stringify({
                                    username:
                                        username,

                                    password:
                                        password
                                })
                            }
                        );


                    /* ---------------------------------
                       RESPONSE JSON
                    --------------------------------- */

                    const data =
                        await response.json();


                    console.log(
                        "STUDENT LOGIN RESPONSE:",
                        data
                    );


                    /* ---------------------------------
                       LOGIN SUCCESS
                    --------------------------------- */

                    if (
                        response.ok &&
                        data.success &&
                        data.token
                    ) {

                        /*
                           Save JWT token
                        */

                        localStorage.setItem(
                            "studentToken",
                            data.token
                        );


                        /*
                           Save student information
                        */

                        if (data.student) {

                            localStorage.setItem(
                                "student",
                                JSON.stringify(
                                    data.student
                                )
                            );
                        }


                        showMessage(
                            "Login successful! Redirecting...",
                            "success"
                        );


                        console.log(
                            "STUDENT LOGIN SUCCESS"
                        );


                        /*
                           Small delay so user
                           can see success message
                        */

                        setTimeout(
                            function () {

                                window.location.href =
                                    "student-admin.html";

                            },
                            700
                        );


                        return;
                    }


                    /* ---------------------------------
                       LOGIN FAILED
                    --------------------------------- */

                    const errorMessage =
                        data.message ||
                        "Invalid username or password.";


                    showMessage(
                        errorMessage,
                        "error"
                    );


                    console.warn(
                        "STUDENT LOGIN FAILED:",
                        errorMessage
                    );


                    setLoading(false);


                } catch (error) {

                    console.error(
                        "STUDENT LOGIN ERROR:",
                        error
                    );


                    setLoading(false);


                    showMessage(
                        "Server शी connection होत नाही. Please make sure backend is running on port 7000.",
                        "error"
                    );
                }

            }
        );
    }


    /* =========================================
       ENTER KEY
    ========================================= */

    if (usernameInput) {

        usernameInput.addEventListener(
            "keydown",
            function (event) {

                if (event.key === "Enter") {

                    event.preventDefault();

                    if (passwordInput) {
                        passwordInput.focus();
                    }
                }
            }
        );
    }


    /* =========================================
       CLEAR MESSAGE ON INPUT
    ========================================= */

    if (usernameInput) {

        usernameInput.addEventListener(
            "input",
            function () {

                clearMessage();
            }
        );
    }


    if (passwordInput) {

        passwordInput.addEventListener(
            "input",
            function () {

                clearMessage();
            }
        );
    }


    /* =========================================
       INITIAL BUTTON STATE
    ========================================= */

    setLoading(false);


    console.log(
        "STUDENT LOGIN JS READY"
    );

});

