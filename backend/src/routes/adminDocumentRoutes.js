const express = require("express");
const path = require("path");
const fs = require("fs");

const db = require("../config/db");
const authMiddleware =
    require("../middleware/authMiddleware");

const router = express.Router();

const uploadRoot =
    path.resolve(
        __dirname,
        "../../uploads/student-documents"
    );


/* =========================================
   GET ALL STUDENT DOCUMENTS
========================================= */

router.get(
    "/",
    authMiddleware,
    async function (req, res) {

        try {

            const [documents] =
                await db.execute(
                    `
                    SELECT
                        sd.id,
                        sd.student_id,
                        sd.document_type,
                        sd.file_name,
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

                    INNER JOIN students s
                        ON s.id = sd.student_id

                    ORDER BY
                        sd.student_id ASC,
                        sd.id ASC
                    `
                );


            return res.status(200).json({

                success: true,

                message:
                    "Student documents loaded successfully.",

                documents

            });

        } catch (error) {

            console.error(
                "Admin documents fetch error:",
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    "Server error while loading student documents."

            });
        }
    }
);


/* =========================================
   UPDATE DOCUMENT STATUS
========================================= */

router.put(
    "/:documentId/status",
    authMiddleware,
    async function (req, res) {

        try {

            const documentId =
                Number(
                    req.params.documentId
                );

            const {
                status,
                admin_remark
            } = req.body;


            if (
                !Number.isInteger(documentId) ||
                documentId <= 0
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Invalid document ID."

                });
            }


            const allowedStatuses = [
                "Pending",
                "Uploaded",
                "Under Review",
                "Approved",
                "Rejected"
            ];


            if (
                !allowedStatuses.includes(
                    status
                )
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Invalid document status."

                });
            }


            const [documents] =
                await db.execute(
                    `
                    SELECT
                        id,
                        student_id,
                        document_type,
                        file_name
                    FROM student_documents
                    WHERE id = ?
                    LIMIT 1
                    `,
                    [documentId]
                );


            if (
                documents.length === 0
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Document not found."

                });
            }


            await db.execute(
                `
                UPDATE student_documents

                SET
                    status = ?,
                    admin_remark = ?,
                    verified_at =
                        CASE
                            WHEN ? IN (
                                'Approved',
                                'Rejected'
                            )
                            THEN NOW()
                            ELSE NULL
                        END

                WHERE id = ?
                `,
                [
                    status,
                    admin_remark || null,
                    status,
                    documentId
                ]
            );


            return res.status(200).json({

                success: true,

                message:
                    "Document status updated successfully."

            });

        } catch (error) {

            console.error(
                "Admin document status error:",
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    "Server error while updating document."

            });
        }
    }
);


/* =========================================
   VIEW STUDENT DOCUMENT
========================================= */

router.get(
    "/:documentId/file",
    authMiddleware,
    async function (req, res) {

        try {

            const documentId =
                Number(
                    req.params.documentId
                );


            if (
                !Number.isInteger(documentId) ||
                documentId <= 0
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Invalid document ID."

                });
            }


            const [documents] =
                await db.execute(
                    `
                    SELECT
                        id,
                        student_id,
                        file_name,
                        file_path
                    FROM student_documents
                    WHERE id = ?
                    LIMIT 1
                    `,
                    [documentId]
                );


            if (
                documents.length === 0
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Document not found."

                });
            }


            const document =
                documents[0];


            if (
                !document.file_path
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "No document has been uploaded."

                });
            }


            const safeRoot =
                path.resolve(
                    uploadRoot
                );


            const filePath =
                path.resolve(
                    uploadRoot,
                    document.file_path
                );


          
const relativeFilePath =
    path.relative(
        safeRoot,
        filePath
    );

if (
    relativeFilePath.startsWith("..") ||
    path.isAbsolute(relativeFilePath)
) {
    return res.status(403).json({
        success: false,
        message: "Invalid document path."
    });
}

            if (
                !fs.existsSync(
                    filePath
                )
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Document file not found."

                });
            }


            return res.sendFile(
                filePath
            );

        } catch (error) {

            console.error(
                "Admin document file error:",
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    "Server error while opening document."

            });
        }
    }
);


module.exports =
    router;