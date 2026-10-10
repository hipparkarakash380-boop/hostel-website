const express = require("express");
const path = require("path");
const fs = require("fs");

const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();


// =========================================================
// ADMIN — GET ALL STUDENT DOCUMENTS
// GET /api/admin/student-documents
// =========================================================

router.get(
    "/",
    authMiddleware,
    async function (req, res) {

        try {

            const [documents] =
                await db.query(`
                    SELECT
                        sd.id,
                        sd.student_id,
                        sd.document_type,
                        sd.file_name,
                        sd.file_path,
                        sd.status,
                        sd.admin_remark,
                        sd.uploaded_at,
                        sd.verified_at,
                        sd.created_at,
                        sd.updated_at,

                        s.full_name,
                        s.username,
                        s.mobile,
                        s.course,
                        s.year,
                        s.room_number

                    FROM student_documents sd

                    LEFT JOIN students s
                        ON s.id = sd.student_id

                    ORDER BY sd.id DESC
                `);

            return res.json({
                success: true,
                documents
            });

        } catch (error) {

            console.error(
                "ADMIN DOCUMENTS LOAD ERROR:",
                error
            );

            return res.status(500).json({
                success: false,
                message:
                    "Unable to load student documents."
            });
        }
    }
);


module.exports = router;