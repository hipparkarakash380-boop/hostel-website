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

          const API_BASE_URL =
    ["localhost", "127.0.0.1"].includes(window.location.hostname)
        ? "http://localhost:7000"
        : "https://hostel-website-m9qe.onrender.com";

const response = await fetch(
    `${API_BASE_URL}/api/admin/login`,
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