const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const db = require("../config/db");
const studentAuthMiddleware =
    require("../middleware/studentAuthMiddleware");

const router = express.Router();

/* =========================================
   UPLOAD DIRECTORY
========================================= */

const uploadRoot =
    path.join(
        __dirname,
        "../../uploads/student-documents"
    );

if (!fs.existsSync(uploadRoot)) {
    fs.mkdirSync(
        uploadRoot,
        {
            recursive: true
        }
    );
}

/* =========================================
   ALLOWED FILE TYPES
========================================= */

const allowedMimeTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png"
];

const allowedExtensions = [
    ".pdf",
    ".jpg",
    ".jpeg",
    ".png"
];

/* =========================================
   MULTER STORAGE
========================================= */

const storage =
    multer.diskStorage({

        destination: function (
            req,
            file,
            cb
        ) {

            const studentId =
                req.student.studentId;

            const studentFolder =
                path.join(
                    uploadRoot,
                    String(studentId)
                );

            if (
                !fs.existsSync(
                    studentFolder
                )
            ) {

                fs.mkdirSync(
                    studentFolder,
                    {
                        recursive: true
                    }
                );
            }

            cb(
                null,
                studentFolder
            );
        },

        filename: function (
            req,
            file,
            cb
        ) {

            const extension =
                path.extname(
                    file.originalname
                ).toLowerCase();

            const randomName =
                crypto
                    .randomBytes(16)
                    .toString("hex");

            const filename =
                `${Date.now()}-${randomName}${extension}`;

            cb(
                null,
                filename
            );
        }
    });

/* =========================================
   FILE FILTER
========================================= */

const fileFilter =
    function (
        req,
        file,
        cb
    ) {

        const extension =
            path.extname(
                file.originalname
            ).toLowerCase();

        const mimeTypeAllowed =
            allowedMimeTypes.includes(
                file.mimetype
            );

        const extensionAllowed =
            allowedExtensions.includes(
                extension
            );

        if (
            !mimeTypeAllowed ||
            !extensionAllowed
        ) {

            return cb(
                new Error(
                    "Only PDF, JPG, JPEG and PNG files are allowed."
                )
            );
        }

        cb(
            null,
            true
        );
    };

/* =========================================
   MULTER CONFIG
   Maximum file size = 5 MB
========================================= */

const upload =
    multer({

        storage,

        fileFilter,

        limits: {
            fileSize:
                5 * 1024 * 1024,

            files: 1
        }
    });

/* =========================================
   GET MY DOCUMENTS
   GET /api/student/documents
========================================= */

router.get(
    "/",
    studentAuthMiddleware,
    async function (
        req,
        res
    ) {

        try {

            const studentId =
                req.student.studentId;

                
const requiredDocuments = [
    "Aadhaar Card",
    "Caste Certificate",
    "Domicile Certificate",
    "Bonafide Certificate",
    "Income Certificate",
    "Admission Proof",
    "Previous Year Marksheet",
    "College ID Card",
    "Bank Passbook",
    "Passport Size Photograph",
    "Hostel Admission Form",
    "Leaving / Transfer Certificate",
    "Caste Validity Certificate",
    "Non-Creamy Layer Certificate",
    "Disability Certificate",
    "Other Supporting Document"
];

for (const documentType of requiredDocuments) {
    await db.execute(
        `
        INSERT INTO student_documents
            (student_id, document_type, status)
        SELECT ?, ?, 'Pending'
        WHERE NOT EXISTS (
            SELECT 1
            FROM student_documents
            WHERE student_id = ?
              AND (
                  document_type = ?
                  OR (
                      ? = 'College ID Card'
                      AND document_type = 'College ID'
                  )
              )
        )
        `,
        [
            studentId,
            documentType,
            studentId,
            documentType,
            documentType
        ]
    );
}


            const [documents] =
                await db.execute(
                    `
                    SELECT
                        id,
                        student_id,
                        document_type,
                        file_name,
                        status,
                        admin_remark,
                        uploaded_at,
                        verified_at,
                        created_at,
                        updated_at
                    FROM student_documents
                    WHERE student_id = ?
                    ORDER BY id ASC
                    `,
                    [studentId]
                );

            return res.status(200).json({

                success: true,

                message:
                    "Student documents loaded successfully.",

                documents

            });

        } catch (error) {

            console.error(
                "Student documents fetch error:",
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    "Server error while loading documents."
            });
        }
    }
);

/* =========================================
   UPLOAD DOCUMENT
   POST /api/student/documents/:documentId/upload
========================================= */

router.post(
    "/:documentId/upload",
    studentAuthMiddleware,
    upload.single("document"),
    async function (
        req,
        res
    ) {

        let uploadedFilePath = null;

        try {

            const studentId =
                req.student.studentId;

            const documentId =
                Number(
                    req.params.documentId
                );

            /* ---------------------------------
               VALIDATE DOCUMENT ID
            --------------------------------- */

            if (
                !Number.isInteger(
                    documentId
                ) ||
                documentId <= 0
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Invalid document ID."
                });
            }

            /* ---------------------------------
               CHECK FILE
            --------------------------------- */

            if (!req.file) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Please select a document file."
                });
            }

            uploadedFilePath =
                req.file.path;

            /* ---------------------------------
               IMPORTANT:
               CHECK OWNERSHIP
            --------------------------------- */

            const [documents] =
                await db.execute(
                    `
                    SELECT
                        id,
                        student_id,
                        document_type,
                        file_name,
                        file_path,
                        status
                    FROM student_documents
                    WHERE id = ?
                      AND student_id = ?
                    LIMIT 1
                    `,
                    [
                        documentId,
                        studentId
                    ]
                );

            if (
                documents.length === 0
            ) {

                if (
                    uploadedFilePath &&
                    fs.existsSync(
                        uploadedFilePath
                    )
                ) {

                    fs.unlinkSync(
                        uploadedFilePath
                    );
                }

                return res.status(404).json({

                    success: false,

                    message:
                        "Document not found or access denied."
                });
            }

            const document =
                documents[0];

            /* ---------------------------------
               PREVENT RE-UPLOAD AFTER APPROVAL
            --------------------------------- */

            if (
                document.status ===
                "Approved"
            ) {

                if (
                    uploadedFilePath &&
                    fs.existsSync(
                        uploadedFilePath
                    )
                ) {

                    fs.unlinkSync(
                        uploadedFilePath
                    );
                }

                return res.status(400).json({

                    success: false,

                    message:
                        "This document has already been approved and cannot be replaced."
                });
            }

            /* ---------------------------------
               DELETE OLD FILE
               IF EXISTS
            --------------------------------- */

            if (
                document.file_path
            ) {

                const oldFilePath =
                    path.resolve(
                        uploadRoot,
                        document.file_path
                    );

                const safeRoot =
                    path.resolve(
                        uploadRoot
                    );

                if (
                    oldFilePath.startsWith(
                        safeRoot
                    ) &&
                    fs.existsSync(
                        oldFilePath
                    )
                ) {

                    fs.unlinkSync(
                        oldFilePath
                    );
                }
            }

            /* ---------------------------------
               DATABASE RELATIVE PATH
            --------------------------------- */

            const filename =
                path.basename(
                    req.file.filename
                );

            const relativePath =
                path.join(
                    String(studentId),
                    filename
                ).replace(
                    /\\/g,
                    "/"
                );

            /* ---------------------------------
               UPDATE DOCUMENT RECORD
            --------------------------------- */

            await db.execute(
                `
                UPDATE student_documents
                SET
                    file_name = ?,
                    file_path = ?,
                    status = 'Uploaded',
                    admin_remark = NULL,
                    uploaded_at = NOW(),
                    verified_at = NULL
                WHERE id = ?
                  AND student_id = ?
                `,
                [
                    req.file.originalname,
                    relativePath,
                    documentId,
                    studentId
                ]
            );

            return res.status(200).json({

                success: true,

                message:
                    "Document uploaded successfully.",

                document: {

                    id:
                        documentId,

                    document_type:
                        document.document_type,

                    file_name:
                        req.file.originalname,

                    status:
                        "Uploaded",

                    uploaded_at:
                        new Date()
                }
            });

        } catch (error) {

            console.error(
                "Student document upload error:",
                error
            );

            /* ---------------------------------
               DELETE FILE IF DATABASE FAILED
            --------------------------------- */

            if (
                uploadedFilePath &&
                fs.existsSync(
                    uploadedFilePath
                )
            ) {

                try {

                    fs.unlinkSync(
                        uploadedFilePath
                    );

                } catch (
                    deleteError
                ) {

                    console.error(
                        "Uploaded file cleanup error:",
                        deleteError
                    );
                }
            }

            return res.status(500).json({

                success: false,

                message:
                    "Server error while uploading document."
            });
        }
    }
);

/* =========================================
   VIEW / DOWNLOAD OWN DOCUMENT
   GET /api/student/documents/:documentId/file
========================================= */

router.get(
    "/:documentId/file",
    studentAuthMiddleware,
    async function (
        req,
        res
    ) {

        try {

            const studentId =
                req.student.studentId;

            const documentId =
                Number(
                    req.params.documentId
                );

            if (
                !Number.isInteger(
                    documentId
                ) ||
                documentId <= 0
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Invalid document ID."
                });
            }

            /* ---------------------------------
               OWNERSHIP CHECK
            --------------------------------- */

            const [documents] =
                await db.execute(
                    `
                    SELECT
                        id,
                        file_name,
                        file_path
                    FROM student_documents
                    WHERE id = ?
                      AND student_id = ?
                    LIMIT 1
                    `,
                    [
                        documentId,
                        studentId
                    ]
                );

            if (
                documents.length === 0
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Document not found or access denied."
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
                        "No file has been uploaded for this document."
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

            /* ---------------------------------
               PATH TRAVERSAL PROTECTION
            --------------------------------- */

            if (
                !filePath.startsWith(
                    safeRoot
                )
            ) {

                return res.status(403).json({

                    success: false,

                    message:
                        "Invalid document path."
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
                "Student document file error:",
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

/* =========================================
   MULTER ERROR HANDLER
========================================= */

router.use(
    function (
        error,
        req,
        res,
        next
    ) {

        if (
            error instanceof
            multer.MulterError
        ) {

            if (
                error.code ===
                "LIMIT_FILE_SIZE"
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "File size must not exceed 5 MB."
                });
            }

            return res.status(400).json({

                success: false,

                message:
                    "Document upload error."
            });
        }

        if (
            error &&
            error.message
        ) {

            return res.status(400).json({

                success: false,

                message:
                    error.message
            });
        }

        next(error);
    }
);

module.exports =
    router;