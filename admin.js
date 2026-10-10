const adminLoginForm = document.getElementById("adminLoginForm");
const loginMessage = document.getElementById("loginMessage");

if (adminLoginForm) {

    adminLoginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const username =
            document.getElementById("adminUsername").value.trim();

        const password =
            document.getElementById("adminPassword").value;

        if (!username || !password) {
            loginMessage.textContent =
                "Username आणि password आवश्यक आहेत.";
            return;
        }

        loginMessage.textContent = "Login होत आहे...";

        try {

            const response = await fetch(
                "http://localhost:7000/api/admin/login",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        username: username,
                        password: password
                    })
                }
            );

            const data = await response.json();

            console.log("LOGIN RESPONSE:", data);

            if (data.success && data.token) {

                /*
                 * जुन्या tokens काढून टाका
                 */
                localStorage.removeItem("adminToken");
                sessionStorage.removeItem("adminToken");

                /*
                 * नवीन token फक्त localStorage मध्ये save
                 */
                localStorage.setItem(
                    "adminToken",
                    data.token
                );

                loginMessage.textContent =
                    "Login successful!";

                /*
                 * Dashboard
                 */
                window.location.href =
                    "admin-dashboard.html";

            } else {

                loginMessage.textContent =
                    data.message ||
                    "Login failed.";

            }

        } catch (error) {

            console.error("Login error:", error);

            loginMessage.textContent =
                "Server शी connection होत नाही.";
        }

    });

}