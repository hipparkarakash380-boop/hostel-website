const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const router = express.Router();

/* =========================================
   STUDENT LOGIN
   POST /api/student/login
========================================= */

router.post("/login", async (req, res) => {

    try {

      const username =
    typeof req.body.username === "string"
        ? req.body.username.trim()
        : "";

const password =
    typeof req.body.password === "string"
        ? req.body.password
        : "";

        // Validate input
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
                email,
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

        // Check student status
        if (student.status !== "active") {

            return res.status(403).json({
                success: false,
                message: "Your student account is not active."
            });

        }

        // Check password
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

        // Create student JWT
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

        // Send response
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
                email: student.email,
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
/* Get all students */
router.get("/", authMiddleware, async (req, res) => {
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

/* Get single student */

router.get("/:id", authMiddleware, async (req, res) => {
    try {

        const studentId = req.params.id;

        const [students] = await db.execute(
            `
            SELECT
                id,
                full_name,
                mobile,
                course,
                year,
                room_number,
                admission_date,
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
                message: "Student सापडला नाही."
            });
        }

        res.json({
            success: true,
            student: students[0]
        });

    } catch (error) {

        console.error(
            "Get single student error:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Student load करता आला नाही."
        });
    }
});
/* Add new student */
router.post("/", authMiddleware, async (req, res) => {
    try {

        const {
            full_name,
            mobile,
            course,
            year,
            room_number,
            admission_date
        } = req.body;

        // Required field validation
        if (!full_name) {
            return res.status(400).json({
                success: false,
                message: "Student name is required"
            });
        }

        // Room required
        if (!room_number) {
            return res.status(400).json({
                success: false,
                message: "Please select a room"
            });
        }

        // Check room
        const [rooms] = await db.execute(
            `
            SELECT id, room_number, capacity, occupied
            FROM rooms
            WHERE room_number = ?
            LIMIT 1
            `,
            [room_number]
        );

        if (rooms.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Selected room not found"
            });
        }

        const room = rooms[0];

        // Check room capacity
        if (room.occupied >= room.capacity) {
            return res.status(400).json({
                success: false,
                message: "Selected room is full"
            });
        }

        // Add student
        const [result] = await db.execute(
            `
            INSERT INTO students
            (
                full_name,
                mobile,
                course,
                year,
                room_number,
                admission_date
            )
            VALUES (?, ?, ?, ?, ?, ?)
            `,
            [
                full_name,
                mobile || null,
                course || null,
                year || null,
                room_number,
                admission_date || null
            ]
        );

        // Increase room occupied count
        await db.execute(
            `
            UPDATE rooms
            SET occupied = occupied + 1
            WHERE id = ?
            `,
            [room.id]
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

/* =========================================
   DELETE STUDENT
========================================= */

router.delete("/:id", authMiddleware, async (req, res) => {
    try {

        const studentId = req.params.id;

        const [result] = await db.execute(
            `
            DELETE FROM students
            WHERE id = ?
            `,
            [studentId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Student सापडला नाही."
            });
        }

        res.json({
            success: true,
            message: "Student successfully deleted."
        });

    } catch (error) {

        console.error(
            "Delete student error:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Student delete करता आला नाही."
        });
    }
});


module.exports = router;