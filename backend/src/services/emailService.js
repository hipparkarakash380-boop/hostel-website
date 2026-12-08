
const nodemailer = require("nodemailer");

async function sendAdmissionEmail(student) {
    try {
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_APP_PASSWORD
            }
        });

        const loginDetails = student.temporaryPassword
    ? `
        <p><strong>Student Login Details:</strong></p>
        <p>Username: ${student.username}</p>
        <p>Temporary Password: ${student.temporaryPassword}</p>
        <p style="color: #dc2626;">
            Please change your password after your first login.
        </p>
    `
    : `
        <p><strong>Student Username:</strong> ${student.username}</p>
        <p>Please use your existing password to log in.</p>
    `;

        const mailOptions = {
            from: `"Hostel Administration" <${process.env.EMAIL_USER}>`,
            to: student.email,
            subject: "Hostel Admission Confirmed",
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h2 style="color: #2563eb;">Hostel Admission Confirmed!</h2>
                    <p>Dear <strong>${student.student_name}</strong>,</p>
                    <p>Congratulations! Your hostel admission has been successfully confirmed.</p>
                    <p><strong>Admission Details:</strong></p>
                    <p>Application Code: ${student.application_code}</p>
                    <p>Room Number: ${student.room_number}</p>
                    <p>Admission Date: ${student.admission_date}</p>


${loginDetails}
</div>
            `
        };

        await transporter.sendMail(mailOptions);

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

async function sendTestEmail(receiverEmail) {
    try {
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_APP_PASSWORD
            }
        });

        await transporter.sendMail({
            from: `"Hostel Administration" <${process.env.EMAIL_USER}>`,
            to: receiverEmail,
            subject: "Hostel Website - Email Test",
            text: "Congratulations! Your Hostel Website email notification system is working successfully."
        });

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

module.exports = {
    sendAdmissionEmail,
    sendTestEmail
};
