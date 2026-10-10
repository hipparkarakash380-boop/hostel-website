const express = require("express");

const router = express.Router();

const db =
    require("../config/db");

const authMiddleware =
    require("../middleware/authMiddleware");

const studentAuthMiddleware =
    require("../middleware/studentAuthMiddleware");


    /* =========================================================
   GET PUBLISHED NOTICES
   Student
========================================================= */

router.get(
    "/student",
    studentAuthMiddleware,
    async function (req, res) {

        try {

            const [notices] =
                await db.query(
                    `
                    SELECT
                        id,
                        title,
                        message,
                        notice_type,
                        status,
                        audience,
                        created_at,
                        updated_at
                    FROM notices
                    WHERE status = 'Published'
                    AND audience = 'Student'
                    ORDER BY created_at DESC
                    `
                );

            return res.json({
                success: true,
                message:
                    "Student notices loaded successfully.",
                notices: notices
            });

        } catch (error) {

            console.error(
                "GET STUDENT NOTICES ERROR:",
                error
            );

            return res.status(500).json({
                success: false,
                message:
                    "Unable to load student notices."
            });

        }

    }
);


/* =========================================================
   GET PUBLIC NOTICES
   Public website - no login required
========================================================= */

router.get(
    "/public",
    async function (req, res) {
        try {
            const [notices] = await db.query(
                `
                SELECT
                    id,
                    title,
                    message,
                    notice_type,
                    status,
                    audience,
                    created_at,
                    updated_at
                FROM notices
                WHERE status = 'Published'
                AND audience = 'Public'
                ORDER BY created_at DESC
                `
            );

            return res.json({
                success: true,
                notices: notices
            });

        } catch (error) {
            console.error(
                "GET PUBLIC NOTICES ERROR:",
                error
            );

            return res.status(500).json({
                success: false,
                message: "Unable to load public notices."
            });
        }
    }
);


/* =========================================================
   GET ALL NOTICES
   Admin
========================================================= */

router.get(
    "/",
    authMiddleware,
    async function (req, res) {

        try {

            const [notices] =
                await db.query(
                    `
                    SELECT
                        id,
                        title,
                        message,
                        notice_type,
                        status,
                        audience,
                        created_at,
                        updated_at
                    FROM notices
                    ORDER BY created_at DESC
                    `
                );

            return res.json({
                success: true,
                notices: notices
            });

        } catch (error) {

            console.error(
                "GET NOTICES ERROR:",
                error
            );

            return res.status(500).json({
                success: false,
                message:
                    "Unable to load notices."
            });

        }

    }
);


/* =========================================================
   CREATE NOTICE
   Admin
========================================================= */

router.post(
    "/",
    authMiddleware,
    async function (req, res) {

        try {

          
            const {
    title,
    message,
    notice_type,
    status,
    audience
} = req.body;


            if (
                !title ||
                !String(title).trim()
            ) {

                return res.status(400).json({
                    success: false,
                    message:
                        "Notice title is required."
                });

            }


            if (
                !message ||
                !String(message).trim()
            ) {

                return res.status(400).json({
                    success: false,
                    message:
                        "Notice message is required."
                });

            }


            const finalType =
                notice_type &&
                String(notice_type).trim()
                    ? String(notice_type).trim()
                    : "General";


            const finalStatus =
                status &&
                String(status).trim()
                    ? String(status).trim()
                    : "Published";

                    const finalAudience =
    audience === "Student"
        ? "Student"
        : "Public";

            const [result] =
                await db.query(
                    `
                 INSERT INTO notices
(
    title,
    message,
    notice_type,
    status,
    audience
)
VALUES (?, ?, ?, ?, ?)
                    `,
                   [
    String(title).trim(),
    String(message).trim(),
    finalType,
    finalStatus,
    finalAudience
]
                );


            return res.status(201).json({
                success: true,
                message:
                    "Notice created successfully.",
                noticeId: result.insertId
            });

        } catch (error) {

            console.error(
                "CREATE NOTICE ERROR:",
                error
            );

            return res.status(500).json({
                success: false,
                message:
                    "Unable to create notice."
            });

        }

    }
);


/* =========================================================
   UPDATE NOTICE
   Admin
========================================================= */

router.put(
    "/:id",
    authMiddleware,
    async function (req, res) {

        try {

            const noticeId =
                req.params.id;

           const {
    title,
    message,
    notice_type,
    status,
    audience
} = req.body;


            if (
                !title ||
                !String(title).trim()
            ) {

                return res.status(400).json({
                    success: false,
                    message:
                        "Notice title is required."
                });

            }


            if (
                !message ||
                !String(message).trim()
            ) {

                return res.status(400).json({
                    success: false,
                    message:
                        "Notice message is required."
                });

            }


            const [result] =
                await db.query(
                    `
                   
UPDATE notices
SET
    title = ?,
    message = ?,
    notice_type = ?,
    status = ?,
    audience = ?
WHERE id = ?

                    `,
                   [
    String(title).trim(),
    String(message).trim(),
    notice_type || "General",
    status || "Published",
    audience === "Student" ? "Student" : "Public",
    noticeId
]
                );


            if (
                result.affectedRows === 0
            ) {

                return res.status(404).json({
                    success: false,
                    message:
                        "Notice not found."
                });

            }


            return res.json({
                success: true,
                message:
                    "Notice updated successfully."
            });

        } catch (error) {

            console.error(
                "UPDATE NOTICE ERROR:",
                error
            );

            return res.status(500).json({
                success: false,
                message:
                    "Unable to update notice."
            });

        }

    }
);


/* =========================================================
   DELETE NOTICE
   Admin
========================================================= */

router.delete(
    "/:id",
    authMiddleware,
    async function (req, res) {

        try {

            const noticeId =
                req.params.id;


            const [result] =
                await db.query(
                    `
                    DELETE FROM notices
                    WHERE id = ?
                    `,
                    [noticeId]
                );


            if (
                result.affectedRows === 0
            ) {

                return res.status(404).json({
                    success: false,
                    message:
                        "Notice not found."
                });

            }


            return res.json({
                success: true,
                message:
                    "Notice deleted successfully."
            });

        } catch (error) {

            console.error(
                "DELETE NOTICE ERROR:",
                error
            );

            return res.status(500).json({
                success: false,
                message:
                    "Unable to delete notice."
            });

        }

    }
);


module.exports = router;