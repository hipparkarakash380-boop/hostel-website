const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
require("dotenv").config();
const db = require("./config/db");
const adminRoutes = require("./routes/adminRoutes");
const authMiddleware = require("./middleware/authMiddleware");
const studentAuthMiddleware =
    require("./middleware/studentAuthMiddleware");
const roomRoutes = require("./routes/roomRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const complaintRoutes =
    require("./routes/complaintRoutes");
const studentDocumentRoutes =
    require("./routes/studentDocumentRoutes");
    const adminDocumentRoutes =
    require("./routes/adminDocumentRoutes");
    const noticeRoutes =
    require("./routes/noticeRoutes");
console.log("ROOM ROUTES LOADED:", typeof roomRoutes);

const app = express();
app.set("trust proxy", 1);

const PORT = process.env.PORT || 7000;

console.log("=== HOSTEL BACKEND STARTING ===");
console.log("PORT:", PORT);
console.log("SERVER FILE:", __filename);

// Security
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate limiting

const limiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    max: 500,

    standardHeaders: true,

    legacyHeaders: false

});

app.use(limiter);
app.use((req, res, next) => {
    console.log("REQUEST RECEIVED:", req.method, req.url);
    next();
});

// Test API
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Dr. Babasaheb Ambedkar Government Boys Hostel Backend is running!"
    });
});

// TEMPORARY CLOUDINARY DIAGNOSTIC
app.get("/api/admin/cloudinary-check", authMiddleware, (req, res) => {
    const secret = process.env.CLOUDINARY_API_SECRET;

    if (!secret) {
        return res.status(500).json({
            success: false,
            message: "Cloudinary secret missing"
        });
    }

    const fingerprint = crypto
        .createHash("sha256")
        .update(secret)
        .digest("hex");

    res.json({
        success: true,
        fingerprint
    });
});

// Admin routes
app.use("/api/admin", adminRoutes);

app.use("/api/rooms", roomRoutes);
app.use("/api/applications", applicationRoutes);
app.use(
    "/api/complaints",
    complaintRoutes
);

app.use(
    "/api/notices",
    noticeRoutes
);
app.use(
    "/api/admin/documents",
    adminDocumentRoutes
);
app.use(
    "/api/student/documents",
    studentDocumentRoutes
);

console.log("ROOM ROUTE REGISTERED");
console.log("APP ROUTER:", typeof app.router);
console.log("APP ROUTER DETAILS:", app.router?.stack?.map(layer => ({
    name: layer.name,
    path: layer.route?.path,
    regexp: layer.regexp?.toString(),
    keys: layer.keys
})));
console.log("ROOM ROUTE STACK:", roomRoutes.stack?.map(r => r.route?.path));
app.get("/api/applications", authMiddleware, async (req, res) => {
    try {
        const [applications] = await db.execute(
            "SELECT * FROM applications ORDER BY id DESC"
        );

        res.json({
            success: true,
            applications: applications
        });

    } catch (error) {
        console.error("Get applications error:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});


app.get("/api/complaints", authMiddleware, async (req, res) => {
    try {
        const [complaints] = await db.execute(
            "SELECT * FROM complaints ORDER BY id DESC"
        );

        res.json({
            success: true,
            complaints: complaints
        });

    } catch (error) {
        console.error("Get complaints error:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

/* =========================================
   STUDENT LOGIN
   POST /api/student/login
========================================= */

app.post("/api/student/login", async (req, res) => {

    try {

        const {
            username,
            password
        } = req.body;

        // Check username and password
        if (!username || !password) {

            return res.status(400).json({
                success: false,
                message: "Username and password are required."
            });

        }

        // Find student
        const [students] = await db.execute(
            `
            SELECT
                id,
                username,
                password_hash,
                full_name,
                mobile,
                course,
                year,
                room_number,
                admission_date,
                status
            FROM students
            WHERE username = ?
            LIMIT 1
            `,
            [username]
        );

        // Student not found
        if (students.length === 0) {

            return res.status(401).json({
                success: false,
                message: "Invalid username or password."
            });

        }

        const student = students[0];

        // Check account status
        if (student.status !== "active") {

            return res.status(403).json({
                success: false,
                message: "Your student account is not active."
            });

        }

        // Compare password
        const passwordMatch =
            await bcrypt.compare(
                password,
                student.password_hash
            );

        if (!passwordMatch) {

            return res.status(401).json({
                success: false,
                message: "Invalid username or password."
            });

        }

        // Create JWT token
        const token = jwt.sign(
            {
                id: student.id,
                studentId: student.id,
                username: student.username
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "2h"
            }
        );

        // Successful login
        res.status(200).json({

            success: true,

            message: "Student login successful.",

            token: token,

            student: {
                id: student.id,
                studentId: student.id,
                username: student.username,
                full_name: student.full_name,
                mobile: student.mobile,
                course: student.course,
                year: student.year,
                room_number: student.room_number,
                admission_date: student.admission_date,
                status: student.status
            }

        });

    } catch (error) {

        console.error(
            "Student login error:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Server error"
        });

    }

});

/* =========================
   STUDENT ROUTES
========================= */

// Get all students
app.get("/api/students", authMiddleware, async (req, res) => {
    try {
        const [students] = await db.execute(
            "SELECT * FROM students ORDER BY id DESC"
        );

        res.json({
            success: true,
            students: students
        });

    } catch (error) {
        console.error("Get students error:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

console.log("STUDENT BY ID ROUTE LOADED");


app.get("/api/students/:id", authMiddleware, async (req, res) => {
    try {

        const studentId = req.params.id;

        const [students] = await db.execute(
            "SELECT * FROM students WHERE id = ? LIMIT 1",
            [studentId]
        );

        if (students.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        res.json({
            success: true,
            student: students[0]
        });

    } catch (error) {

        console.error("Get student error:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

// Add new student

    // Add new student
app.post("/api/students", authMiddleware, async (req, res) => {
    try {

        const {
            full_name,
            mobile,
            course,
            year,
            room_number,
            admission_date
        } = req.body;

        if (!full_name) {
            return res.status(400).json({
                success: false,
                message: "Student name is required"
            });
        }

        const [result] = await db.execute(
            `INSERT INTO students
            (full_name, mobile, course, year, room_number, admission_date)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                full_name,
                mobile || null,
                course || null,
                year || null,
                room_number || null,
                admission_date || null
            ]
        );

        res.status(201).json({
            success: true,
            message: "Student added successfully",
            studentId: result.insertId
        });

    } catch (error) {

        console.error("Add student error:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

app.get("/api/complaints", authMiddleware, async (req, res) => {
    try {
        const [complaints] = await db.execute(
            "SELECT * FROM complaints ORDER BY id DESC"
        );

        res.json({
            success: true,
            complaints: complaints
        });

    } catch (error) {
        console.error("Get complaints error:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

app.put("/api/students/:id", authMiddleware, async (req, res) => {
    try {

        const studentId = req.params.id;

        const {
            full_name,
            mobile,
            course,
            year,
            room_number,
            admission_date
        } = req.body;

        if (!full_name) {
            return res.status(400).json({
                success: false,
                message: "Student name is required"
            });
        }

        if (room_number) {

    const [rooms] = await db.execute(
        "SELECT capacity FROM rooms WHERE room_number = ? LIMIT 1",
        [room_number]
    );

    if (rooms.length === 0) {
        return res.status(400).json({
            success: false,
            message: "Selected room does not exist"
        });
    }

    const capacity = rooms[0].capacity;

    const [students] = await db.execute(
        `SELECT COUNT(*) AS occupied
         FROM students
         WHERE room_number = ?
         AND id != ?`,
        [room_number, studentId]
    );

    const occupied = students[0].occupied;

    if (occupied >= capacity) {
        return res.status(400).json({
            success: false,
            message: "Selected room is full"
        });
    }
}

        if (room_number) {

    const [rooms] = await db.execute(
        "SELECT capacity FROM rooms WHERE room_number = ? LIMIT 1",
        [room_number]
    );

    if (rooms.length === 0) {
        return res.status(400).json({
            success: false,
            message: "Selected room does not exist"
        });
    }

    const capacity = rooms[0].capacity;

    const [students] = await db.execute(
        "SELECT COUNT(*) AS occupied FROM students WHERE room_number = ?",
        [room_number]
    );

    const occupied = students[0].occupied;

    if (occupied >= capacity) {
        return res.status(400).json({
            success: false,
            message: "Selected room is full"
        });
    }
}

        const [result] = await db.execute(
            `UPDATE students
             SET full_name = ?,
                 mobile = ?,
                 course = ?,
                 year = ?,
                 room_number = ?,
                 admission_date = ?
             WHERE id = ?`,
            [
                full_name,
                mobile || null,
                course || null,
                year || null,
                room_number || null,
                admission_date || null,
                studentId
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        res.json({
            success: true,
            message: "Student updated successfully"
        });

    } catch (error) {

        console.error("Update student error:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

// Delete Student API

app.delete("/api/students/:id", authMiddleware, async (req, res) => {
    try {

        const studentId = req.params.id;

        const [result] = await db.execute(
            "DELETE FROM students WHERE id = ?",
            [studentId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        res.json({
            success: true,
            message: "Student deleted successfully"
        });

    } catch (error) {

        console.error("Delete student error:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

/* =========================================
   STUDENT PROFILE
   GET /api/student/profile
========================================= */

app.get(
    "/api/student/profile",
    studentAuthMiddleware,
    async (req, res) => {

        try {

            const studentId =
                req.student.studentId;

            const [students] =
                await db.execute(
                    `
                    SELECT
                        id,
                        username,
                        full_name,
                        mobile,
                        email,
                        course,
                        year,
                        room_number,
                        admission_date,
                        status,
                        created_at
                    FROM students
                    WHERE id = ?
                    LIMIT 1
                    `,
                    [studentId]
                );

            if (students.length === 0) {

                return res.status(404).json({
                    success: false,
                    message: "Student profile not found."
                });
            }

            const student =
                students[0];

            res.status(200).json({

                success: true,

                message:
                    "Student profile loaded successfully.",

                student: {

                    id:
                        student.id,

                    studentId:
                        student.id,

                    username:
                        student.username,

                    full_name:
                        student.full_name,

                    mobile:
                        student.mobile,

                    course:
                        student.course,

                    year:
                        student.year,

                    room_number:
                        student.room_number,

                    admission_date:
                        student.admission_date,

                    status:
                        student.status,

                    created_at:
                        student.created_at
                }
            });

        } catch (error) {

            console.error(
                "Student profile error:",
                error
            );

            res.status(500).json({

                success: false,

                message:
                    "Server error while loading student profile."
            });
        }
    }
);

/* =========================
   START SERVER
========================= */

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
