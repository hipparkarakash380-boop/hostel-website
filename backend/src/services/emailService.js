
/* ============================================================
   BREVO EMAIL SERVICE
   HOSTEL MANAGEMENT SYSTEM
============================================================ */

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

/* ============================================================
   SEND EMAIL THROUGH BREVO API
============================================================ */

async function sendBrevoEmail({ to, subject, htmlContent, textContent }) {
    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.BREVO_SENDER_EMAIL;
    const senderName = process.env.BREVO_SENDER_NAME;

    if (!apiKey || !senderEmail || !senderName) {
        throw new Error("Brevo environment variables are missing.");
    }

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
            "accept": "application/json",
            "api-key": apiKey,
            "content-type": "application/json"
        },
        body: JSON.stringify({
            sender: {
                name: senderName,
                email: senderEmail
            },
            to: [{ email: to }],
            subject,
            htmlContent,
            textContent
        })
    });

    const responseText = await response.text();

    let result = {};
    try {
        result = responseText ? JSON.parse(responseText) : {};
    } catch {
        result = {};
    }

    if (!response.ok) {
        throw new Error(
            result.message || `Brevo API error: ${response.status}`
        );
    }

    return result;
}

/* ============================================================
   SEND ADMISSION CONFIRMATION EMAIL
============================================================ */

async function sendAdmissionEmail(student) {
    try {
        if (!student.email) {
            throw new Error("Student email address is missing.");
        }

        const studentName = escapeHtml(student.student_name || "Student");
        const username = escapeHtml(student.username);
        const applicationCode = escapeHtml(student.application_code);
        const roomNumber = escapeHtml(student.room_number);
        const admissionDate = escapeHtml(student.admission_date);

        const loginDetails = student.temporaryPassword
            ? `
                <p><strong>Student Login Details:</strong></p>
                <p>Username: ${username}</p>
                <p>Temporary Password: ${escapeHtml(student.temporaryPassword)}</p>
                <p style="color: #dc2626;">
                    Please change your password after your first login.
                </p>
            `
            : `
                <p><strong>Student Username:</strong> ${username}</p>
                <p>Please use your existing password to log in.</p>
            `;

        const htmlContent = `
            <div style="font-family: Arial, sans-serif; padding: 20px;">

                <h2 style="color: #2563eb;">
                    Hostel Admission Confirmed!
                </h2>

                <p>Dear <strong>${studentName}</strong>,</p>

                <p>
                    Congratulations! Your hostel admission has been
                    successfully confirmed.
                </p>

                <p><strong>Admission Details:</strong></p>

                <p>Application Code: ${applicationCode}</p>
                <p>Room Number: ${roomNumber}</p>
                <p>Admission Date: ${admissionDate}</p>

                ${loginDetails}

            </div>
        `;

        const textContent = `
Hostel Admission Confirmed!

Dear ${student.student_name || "Student"},

Your hostel admission has been successfully confirmed.

Application Code: ${student.application_code}
Room Number: ${student.room_number}
Admission Date: ${student.admission_date}

Username: ${student.username}

Please use your login details to access the Hostel Website.
`;

        const result = await sendBrevoEmail({
            to: student.email,
            subject: "Hostel Admission Confirmed",
            htmlContent,
            textContent
        });

        console.log("Admission email sent through Brevo:", result.messageId);

        return {
            success: true,
            message: "Admission email sent successfully"
        };

    } catch (error) {
        console.error("Admission email error:", error.message);

        return {
            success: false,
            message: "Admission email could not be sent"
        };
    }
}

/* ============================================================
   SEND TEST EMAIL
============================================================ */

async function sendTestEmail(receiverEmail) {
    try {
        if (!receiverEmail) {
            throw new Error("Receiver email is missing.");
        }

        const result = await sendBrevoEmail({
            to: receiverEmail,
            subject: "Hostel Website - Email Test",
            textContent:
                "Congratulations! Your Hostel Website email notification system is working successfully.",
            htmlContent: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h2 style="color: #2563eb;">
                        Hostel Website Email Test
                    </h2>
                    <p>
                        Congratulations! Your Hostel Website email
                        notification system is working successfully.
                    </p>
                </div>
            `
        });

        console.log("Test email sent through Brevo:", result.messageId);

        return {
            success: true,
            message: "Test email sent successfully."
        };

    } catch (error) {
        console.error("Test email error:", error.message);

        return {
            success: false,
            message: "Test email could not be sent."
        };
    }
}

/* ============================================================
   EXPORT EMAIL FUNCTIONS
============================================================ */

module.exports = {
    sendAdmissionEmail,
    sendTestEmail
};
