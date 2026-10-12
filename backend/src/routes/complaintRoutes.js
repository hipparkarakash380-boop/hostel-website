const express = require("express");
const router = express.Router();

const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

const studentAuthMiddleware =
    require("../middleware/studentAuthMiddleware");

/* =========================================================
   GET ALL COMPLAINTS
========================================================= */

router.get(
    "/",
    authMiddleware,
    async (req, res) => {

        try {

            const [rows] = await pool.query(`
                SELECT
                    id,
                    student_name,
                    subject,
                    description,
                    status,
                    complaint_date,
                    created_at
                FROM complaints
                ORDER BY id DESC
            `);

            res.json({
                success: true,
                complaints: rows
            });

        } catch (error) {

            console.error(
                "GET COMPLAINTS ERROR:",
                error
            );

            res.status(500).json({
                success: false,
                message: "Unable to fetch complaints."
            });

        }

    }
);



/* =========================================================
   GET LOGGED-IN STUDENT COMPLAINTS
========================================================= */

router.get(
    "/student",
    studentAuthMiddleware,
    async (req, res) => {
        try {
            const [rows] = await pool.query(
                `
                SELECT
                    id,
                    subject,
                    description,
                    status,
                    complaint_date,
                    created_at
                FROM complaints
                WHERE LOWER(TRIM(student_name)) = (
    SELECT LOWER(TRIM(full_name))
    FROM students
    WHERE id = ?
    LIMIT 1
)
                ORDER BY id DESC
                `,
                [req.student.id]
            );

            res.json({
                success: true,
                complaints: rows
            });

        } catch (error) {
            console.error(
                "GET STUDENT COMPLAINTS ERROR:",
                error
            );

            res.status(500).json({
                success: false,
                message: "Unable to fetch student complaints."
            });
        }
    }
);


/* =========================================================
   CREATE COMPLAINT
========================================================= */

router.post(
    "/",
     studentAuthMiddleware,
    async (req, res) => {

        try {

            const {
                student_name,
                subject,
                description
            } = req.body;


            if (
                !student_name ||
                !description
            ) {

                return res.status(400).json({
                    success: false,
                    message:
                        "Student name and complaint description are required."
                });

            }


            const [result] = await pool.query(
                `
                INSERT INTO complaints
                (
                    student_name,
                    subject,
                    description,
                    status,
                    complaint_date
                )
                VALUES (?, ?, ?, 'Pending', CURDATE())
                `,
                [
                    student_name,
                    subject || null,
                    description
                ]
            );


            res.status(201).json({

                success: true,

                message:
                    "Complaint submitted successfully.",

                complaintId:
                    result.insertId

            });

        } catch (error) {

            console.error(
                "CREATE COMPLAINT ERROR:",
                error
            );

            res.status(500).json({

                success: false,

                message:
                    "Unable to submit complaint."

            });

        }

    }
);


/* =========================================================
   UPDATE COMPLAINT STATUS
========================================================= */

router.put(
    "/:id/status",
    authMiddleware,
    async (req, res) => {

        try {

            const {
                status
            } = req.body;


            const allowedStatuses = [
                "Pending",
                "Resolved"
            ];


            if (
                !allowedStatuses.includes(
                    status
                )
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Invalid complaint status."

                });

            }


            const [result] =
                await pool.query(
                    `
                    UPDATE complaints
                    SET status = ?
                    WHERE id = ?
                    `,
                    [
                        status,
                        req.params.id
                    ]
                );


            if (
                result.affectedRows === 0
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Complaint not found."

                });

            }


            res.json({

                success: true,

                message:
                    "Complaint status updated successfully."

            });

        } catch (error) {

            console.error(
                "UPDATE COMPLAINT STATUS ERROR:",
                error
            );

            res.status(500).json({

                success: false,

                message:
                    "Unable to update complaint status."

            });

        }

    }
);


/* =========================================================
   DELETE COMPLAINT
========================================================= */

router.delete(
    "/:id",
    authMiddleware,
    async (req, res) => {

        try {

            const [result] =
                await pool.query(
                    `
                    DELETE FROM complaints
                    WHERE id = ?
                    `,
                    [
                        req.params.id
                    ]
                );


            if (
                result.affectedRows === 0
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Complaint not found."

                });

            }


            res.json({

                success: true,

                message:
                    "Complaint deleted successfully."

            });

        } catch (error) {

            console.error(
                "DELETE COMPLAINT ERROR:",
                error
            );

            res.status(500).json({

                success: false,

                message:
                    "Unable to delete complaint."

            });

        }

    }
);


module.exports = router;