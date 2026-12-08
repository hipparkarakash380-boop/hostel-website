const express = require("express");
const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const bcrypt = require("bcrypt");
const {
    sendAdmissionEmail,
    sendTestEmail
} = require("../services/emailService");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const router = express.Router();


// =========================================
// GENERATE UNIQUE APPLICATION CODE
// 6 DIGITS + # + $ + & = 9 CHARACTERS
// =========================================

async function generateApplicationCode() {

    let applicationCode;
    let exists = true;

    while (exists) {

        const digits =
            String(
                Math.floor(
                    Math.random() * 1000000
                )
            ).padStart(6, "0");

        // Insert symbols at random positions
        let code = digits;

        const positions = [
            Math.floor(Math.random() * 7),
            Math.floor(Math.random() * 8),
            Math.floor(Math.random() * 9)
        ];

        code =
            code.slice(0, positions[0]) +
            "#" +
            code.slice(positions[0]);

        code =
            code.slice(0, positions[1]) +
            "$" +
            code.slice(positions[1]);

        code =
            code.slice(0, positions[2]) +
            "&" +
            code.slice(positions[2]);

        applicationCode = code;

        const [rows] = await db.execute(
            `
            SELECT id
            FROM applications
            WHERE application_code = ?
            LIMIT 1
            `,
            [applicationCode]
        );

        exists = rows.length > 0;
    }

    return applicationCode;
}


// DOCUMENT UPLOAD CONFIGURATION

const uploadDirectory = path.join(
    __dirname,
    "../../uploads"
);

if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, {
        recursive: true
    });
}

const storage = multer.diskStorage({

    destination: function (req, file, cb) {
        cb(null, uploadDirectory);
    },

    filename: function (req, file, cb) {

        const uniqueName =
            `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname).toLowerCase()}`;

        cb(null, uniqueName);
    }

});

const allowedMimeTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png"
];

const upload = multer({

    storage: storage,

    limits: {
        fileSize: 5 * 1024 * 1024
    },

    fileFilter: function (req, file, cb) {

        if (allowedMimeTypes.includes(file.mimetype)) {

            cb(null, true);

        } else {

            cb(
                new Error(
                    "Only PDF, JPG, JPEG and PNG files are allowed."
                )
            );

        }

    }

});


// =========================================
// GET ALL APPLICATIONS
// =========================================

router.get("/", authMiddleware, async (req, res) => {
    try {
        const [applications] = await db.execute(`
           SELECT
    id,
    application_code,
    student_name,
                mobile,
                 email,
                course,
                year,
                college_name,
                application_type,
                status,
                application_date,
                created_at
            FROM applications
            ORDER BY application_date DESC, id DESC
        `);

        res.json({
            success: true,
            applications: applications
        });

    } catch (error) {
        console.error(
            "Get applications error:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Applications load करता आल्या नाहीत."
        });
    }
});

// =========================================
// GET ALL APPLICATIONS
// =========================================

router.get("/", authMiddleware, async (req, res) => {

    try {

        const [applications] = await db.execute(`
            SELECT
                id,
                student_name,
                mobile,
                email,
                course,
                year,
                college_name,
                application_type,
                status,
                application_date,
                created_at
            FROM applications
            ORDER BY application_date DESC, id DESC
        `);

        res.json({
            success: true,
            applications: applications
        });

    } catch (error) {

        console.error(
            "Get applications error:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Applications load करता आल्या नाहीत."
        });

    }

});

// =========================================
// CREATE APPLICATION
// =========================================

router.post("/", async (req, res) => {

    try {

        const {
            student_name,
            father_name,
            mother_name,
            mobile,
            email,
            date_of_birth,
            gender,
            address,
            district,
            caste_category,
            annual_income,
            course,
            year,
            college_name,
            admission_year,
            application_type,
            application_date
        } = req.body;


        // =========================================
        // REQUIRED FIELD VALIDATION
        // =========================================

        if (
            !student_name ||
            !father_name ||
            !mother_name ||
            !mobile ||
            !date_of_birth ||
            !gender ||
            !address ||
            !district ||
            !caste_category ||
            annual_income === undefined ||
            annual_income === null ||
            annual_income === "" ||
            !course ||
            !year ||
            !college_name ||
            !admission_year ||
            !application_type ||
            !application_date
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Please fill all required application fields."

            });

        }


        // =========================================
        // MOBILE VALIDATION
        // =========================================

        if (!/^[0-9]{10}$/.test(mobile)) {

            return res.status(400).json({

                success: false,

                message:
                    "Please enter a valid 10 digit mobile number."

            });

        }

        
       
        // =========================================
        // DUPLICATE APPLICATION CHECK - OPTION A
        // =========================================

        const [existingApplications] = await db.execute(
            `
                SELECT id
                FROM applications
                 
                WHERE LOWER(
                    TRIM(
                        REGEXP_REPLACE(
                            student_name,
                            '[[:space:]]+',
                            ' '
                        )
                    )
                ) = LOWER(
                    TRIM(
                        REGEXP_REPLACE(
                            ?,
                            '[[:space:]]+',
                            ' '
                        )
                    )
                )
                   OR mobile = ?

                LIMIT 1
            `,
            [
                student_name,
                mobile
            ]
        );

        if (existingApplications.length > 0) {
            return res.status(409).json({
                success: false,
                message:
                    "Student name or mobile number already exists. Duplicate admission is not allowed."
            });
        }


// =========================================
// STATUS
// =========================================

const finalStatus = "Pending";

const applicationCode =
    await generateApplicationCode();


// =========================================
// INSERT APPLICATION
// =========================================

const [result] = await db.execute(

    `
    INSERT INTO applications
    (
        application_code,
        student_name,
        father_name,
        mother_name,
        mobile,
        email,
        date_of_birth,
        gender,
        address,
        district,
        caste_category,
        annual_income,
        course,
        year,
        college_name,
        admission_year,
        application_type,
        status,
        application_date
    )
    VALUES
    (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?, ?, ?
    )
    `,

    [
        applicationCode,
        student_name,
        father_name,
        mother_name,
        mobile,
        email || null,
        date_of_birth,
        gender,
        address,
        district,
        caste_category,
        annual_income,
        course,
        year,
        college_name,
        admission_year,
        application_type,
        finalStatus,
        application_date
    ]

);
       
        // =========================================
        // SUCCESS RESPONSE
        // =========================================

        res.status(201).json({

            success: true,

            message:
                "Application successfully added.",

            application: {

                id: result.insertId,

                student_name,

                  application_code: applicationCode,


                father_name,

                mother_name,

                mobile,

                email: email || null,

                date_of_birth,

                gender,

                address,

                district,

                caste_category,

                annual_income,

                course,

                year,

                college_name,

                admission_year,

                application_type,

                status: finalStatus,

                application_date

            }

        });


    } catch (error) {

        console.error(
            "Create application error:",
            error
        );


        res.status(500).json({

            success: false,

            message:
                "Application add करता आली नाही."

        });

    }

});

// =========================================
// UPDATE APPLICATION STATUS
// =========================================

router.put("/:id/status", authMiddleware, async (req, res) => {

    try {

        const applicationId = req.params.id;

        const { status } = req.body;


        const allowedStatuses = [
            "Pending",
            "Under Review",
            "Approved",
            "Rejected"
        ];


        if (!allowedStatuses.includes(status)) {

            return res.status(400).json({
                success: false,
                message: "Invalid application status."
            });

        }


        const [result] = await db.execute(
            `
            UPDATE applications
            SET status = ?
            WHERE id = ?
            `,
            [
                status,
                applicationId
            ]
        );


        if (result.affectedRows === 0) {

            return res.status(404).json({
                success: false,
                message: "Application सापडली नाही."
            });

        }


        res.json({

            success: true,

            message: "Application status successfully updated.",

            status: status

        });

    } catch (error) {

        console.error("Update application status error:", error);

        res.status(500).json({
            success: false,
            message: "Application status update करता आला नाही."
        });

    }

});


// =========================================
// DELETE APPLICATION
// =========================================

router.delete("/:id", authMiddleware, async (req, res) => {

    try {

        const applicationId = req.params.id;


        const [result] = await db.execute(
            `
            DELETE FROM applications
            WHERE id = ?
            `,
            [applicationId]
        );


        if (result.affectedRows === 0) {

            return res.status(404).json({
                success: false,
                message: "Application सापडली नाही."
            });

        }


        res.json({

            success: true,

            message: "Application successfully deleted."

        });

    } catch (error) {

        console.error("Delete application error:", error);

        res.status(500).json({
            success: false,
            message: "Application delete करता आली नाही."
        });

    }

});

// UPLOAD APPLICATION DOCUMENT

router.post(
    "/:id/documents",
    authMiddleware,
    upload.single("document"),
    async (req, res) => {

        try {

            const applicationId = req.params.id;
            const documentType = req.body.document_type;

            if (!documentType) {

                if (req.file) {
                    fs.unlinkSync(req.file.path);
                }

                return res.status(400).json({
                    success: false,
                    message: "Document type is required."
                });
            }

            if (!req.file) {

                return res.status(400).json({
                    success: false,
                    message: "Please select a document."
                });
            }

            const [applications] = await db.execute(
                `
                SELECT id
                FROM applications
                WHERE id = ?
                LIMIT 1
                `,
                [applicationId]
            );

            if (applications.length === 0) {

                fs.unlinkSync(req.file.path);

                return res.status(404).json({
                    success: false,
                    message: "Application not found."
                });
            }

            const [result] = await db.execute(
                `
                INSERT INTO application_documents
                (
                    application_id,
                    document_type,
                    file_name,
                    file_path
                )
                VALUES (?, ?, ?, ?)
                `,
                [
                    applicationId,
                    documentType,
                    req.file.originalname,
                    req.file.filename
                ]
            );

            res.status(201).json({
                success: true,
                message: "Document uploaded successfully.",
                document: {
                    id: result.insertId,
                    application_id: applicationId,
                    document_type: documentType,
                    file_name: req.file.originalname,
                    file_path: req.file.filename
                }
            });

        } catch (error) {

            console.error(
                "Document upload error:",
                error
            );

            if (req.file && fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }

            res.status(500).json({
                success: false,
                message: "Document upload failed."
            });

        }

    }
);

/* =========================================================
   GET ADMITTED STUDENTS
   GET /api/applications/admitted-students
========================================================= */

router.get(
    "/admitted-students",
    authMiddleware,
    async (req, res) => {

        try {

            const [students] =
                await db.execute(
                    `
                    SELECT
                        s.id,
                        s.username,
                        s.full_name,
                        s.mobile,
                        s.course,
                        s.year,
                        s.room_number,
                        s.admission_date,
                        s.status,

                        a.id AS application_id,
                        a.admitted_at

                    FROM students s

                    INNER JOIN applications a
                        ON a.admitted_student_id = s.id

                    WHERE a.status = 'Admitted'

                    ORDER BY
                        a.admitted_at DESC,
                        s.id DESC
                    `
                );


            return res.status(200).json({

                success: true,

                students: students

            });

        } catch (error) {

            console.error(
                "Get admitted students error:",
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    "Unable to load admitted students."

            });

        }

    }
);

// =========================================================
// GET SINGLE APPLICATION
// =========================================================

router.get(
    "/:id",
    authMiddleware,
    async (req, res) => {

        try {

            const applicationId =
                req.params.id;


            const [applications] =
                await db.execute(
                    `
                    SELECT
                        id,
                        application_code,
                        student_name,
                        father_name,
                        mother_name,
                        mobile,
                        email,
                        date_of_birth,
                        gender,
                        address,
                        district,
                        caste_category,
                        annual_income,
                        course,
                        year,
                        college_name,
                        admission_year,
                        application_type,
                        status,
                        application_date,
                        created_at
                    FROM applications
                    WHERE id = ?
                    LIMIT 1
                    `,
                    [applicationId]
                );


            if (applications.length === 0) {

                return res.status(404).json({
                    success: false,
                    message: "Application सापडली नाही."
                });

            }


            res.json({
                success: true,
                application: applications[0]
            });


        } catch (error) {

            console.error(
                "Get application error:",
                error
            );


            res.status(500).json({
                success: false,
                message:
                    "Application load करता आली नाही."
            });

        }

    }
);

// GET APPLICATION DOCUMENTS

router.get(
    "/:id/documents",
    authMiddleware,
    async (req, res) => {

        try {

            const applicationId = req.params.id;

            const [documents] = await db.execute(
                `
                SELECT
                    id,
                    application_id,
                    document_type,
                    file_name,
                    file_path,
                    uploaded_at
                FROM application_documents
                WHERE application_id = ?
                ORDER BY uploaded_at DESC
                `,
                [applicationId]
            );

            res.json({
                success: true,
                documents: documents
            });

        } catch (error) {

            console.error(
                "Get application documents error:",
                error
            );

            res.status(500).json({
                success: false,
                message: "Documents fetch failed."
            });

        }

    }
);

// VIEW APPLICATION DOCUMENT

router.get(
    "/documents/view/:fileName",
    authMiddleware,
    (req, res) => {

        try {

            const fileName = req.params.fileName;

            // Prevent path traversal
            if (
                fileName.includes("..") ||
                fileName.includes("/") ||
                fileName.includes("\\")
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid file name."
                });
            }

            const filePath = path.join(
                __dirname,
                "../../uploads",
                fileName
            );

            if (!fs.existsSync(filePath)) {
                return res.status(404).json({
                    success: false,
                    message: "Document not found."
                });
            }

            res.sendFile(filePath);

        } catch (error) {

            console.error(
                "Document view error:",
                error
            );

            res.status(500).json({
                success: false,
                message: "Document view failed."
            });

        }

    }
);

/* =========================================================
   ADMIT APPROVED STUDENT
   POST /api/applications/:id/admit
========================================================= */

router.post(
    "/:id/admit",
    authMiddleware,
    async (req, res) => {

        const connection =
            await db.getConnection();

        try {

            const applicationId =
                req.params.id;

            const {
                room_number,
                admission_date
            } = req.body;

            if (!room_number) {

                return res.status(400).json({
                    success: false,
                    message: "Please select a room."
                });

            }

            if (!admission_date) {

                return res.status(400).json({
                    success: false,
                    message: "Admission date is required."
                });

            }

            await connection.beginTransaction();

            /* =========================================
               1. GET APPLICATION
            ========================================= */

            const [applications] =
                await connection.execute(
                    `
                    SELECT
    id,
    application_code,
    student_name,
    mobile,
    email,
    course,
    year,
    status,
    admitted_student_id
FROM applications
                    WHERE id = ?
                    LIMIT 1
                    `,
                    [applicationId]
                );

            if (applications.length === 0) {

                await connection.rollback();

                return res.status(404).json({
                    success: false,
                    message: "Application not found."
                });

            }

            const application =
                applications[0];

            /* =========================================
               2. CHECK ALREADY ADMITTED
            ========================================= */

            if (
                application.admitted_student_id
            ) {

                await connection.rollback();

                return res.status(400).json({
                    success: false,
                    message:
                        "This application is already admitted."
                });

            }

            /* =========================================
               3. APPLICATION MUST BE APPROVED
            ========================================= */

            if (
                application.status !==
                "Approved"
            ) {

                await connection.rollback();

                return res.status(400).json({
                    success: false,
                    message:
                        "Only an Approved application can be admitted."
                });

            }

            /* =========================================
               4. CHECK ROOM
            ========================================= */

            const [rooms] =
                await connection.execute(
                    `
                    SELECT
                        id,
                        room_number,
                        capacity
                    FROM rooms
                    WHERE room_number = ?
                    LIMIT 1
                    `,
                    [room_number]
                );

            if (rooms.length === 0) {

                await connection.rollback();

                return res.status(404).json({
                    success: false,
                    message:
                        "Selected room not found."
                });

            }

            const room =
                rooms[0];

            /* =========================================
               5. COUNT CURRENT OCCUPANCY
            ========================================= */

            const [occupancy] =
                await connection.execute(
                    `
                    SELECT COUNT(*) AS occupied
                    FROM students
                    WHERE room_number = ?
                    `,
                    [room_number]
                );

            const occupied =
                Number(
                    occupancy[0].occupied
                );

            if (
                occupied >=
                Number(room.capacity)
            ) {

                await connection.rollback();

                return res.status(400).json({
                    success: false,
                    message:
                        "Selected room is full."
                });

            }

           
/* =========================================
   6. CREATE UNIQUE USERNAME
========================================= */

const username =
    application.application_code;

if (!username) {
    await connection.rollback();

    return res.status(400).json({
        success: false,
        message: "Application code is missing."
    });
}

const [existingUsername] =
    await connection.execute(
        `
        SELECT id
        FROM students
        WHERE username = ?
        LIMIT 1
        `,
        [username]
    );

if (existingUsername.length > 0) {
    await connection.rollback();

    return res.status(409).json({
        success: false,
        message: "Student username already exists."
    });
}

/* =========================================
   7. GENERATE TEMPORARY PASSWORD
========================================= */

const temporaryPassword =
    `Student@${application.application_code}`;

const passwordHash =
    await bcrypt.hash(
        temporaryPassword,
        12
    );


/* =========================================
   8. CREATE STUDENT
========================================= */

const [studentResult] =
    await connection.execute(
        `
        INSERT INTO students
        (
            username,
            password_hash,
            status,
            full_name,
            mobile,
            email,
            course,
            year,
            room_number,
            admission_date
        )
        VALUES
        (?, ?, 'active', ?, ?, ?, ?, ?, ?, ?)
        `,
        [
            username,
            passwordHash,
            application.student_name,
            application.mobile || null,
            application.email || null,
            application.course || null,
            application.year || null,
            room_number,
            admission_date
        ]
    );

            const studentId =
                studentResult.insertId;

            /* =========================================
               9. LINK APPLICATION TO STUDENT
            ========================================= */

            await connection.execute(
                `
                UPDATE applications
                SET
                    status = 'Admitted',
                    admitted_student_id = ?,
                    admitted_at = NOW()
                WHERE id = ?
                `,
                [
                    studentId,
                    applicationId
                ]
            );

            /* =========================================
               10. COMMIT
            ========================================= */

            await connection.commit();

            /* =========================================
   11. SEND ADMISSION EMAIL
========================================= */

let emailNotification = {
    success: false,
    message: "Student email address not available."
};

console.log("ADMISSION EMAIL CHECK:", application.email ? "EMAIL FOUND" : "EMAIL MISSING");

if (application.email) {

   emailNotification = await sendAdmissionEmail({
    email: application.email,
    student_name: application.student_name,
    application_code: application.application_code,
    room_number: room_number,
    admission_date: admission_date,
    username: username,
    temporaryPassword: temporaryPassword
});
}

            /* =========================================
               11. RESPONSE
            ========================================= */

            return res.status(201).json({
                success: true,
                message:
                    "Student admitted successfully.",
                student: {
                    id: studentId,
                    username: username,
                    temporaryPassword:
                        temporaryPassword,
                    full_name:
                        application.student_name,
                    room_number:
                        room_number,
                    admission_date:
                        admission_date
                },
                emailNotification: emailNotification
            });

        } catch (error) {

            await connection.rollback();

            console.error(
                "Admit student error:",
                error
            );

            return res.status(500).json({
                success: false,
                message:
                    "Student admission failed."
            });

        } finally {

            connection.release();

        }

    }
);

// =========================================
// TEST ADMISSION EMAIL
// =========================================

router.post("/test-email", authMiddleware, async (req, res) => {
    try {
        const result = await sendTestEmail(
            process.env.EMAIL_USER
        );

        return res.status(result.success ? 200 : 500).json(result);

    } catch (error) {
        console.error("Test email route error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Test email failed."
        });
    }
});

// =========================================
// RESEND ADMISSION EMAIL
// =========================================

router.post("/:id/resend-admission-email", authMiddleware, async (req, res) => {
    try {

        const applicationId = req.params.id;

        const [rows] = await db.execute(
            `
            SELECT
                a.application_code,
                a.student_name,
                a.email,
                a.status,
                s.username,
                s.room_number,
                s.admission_date
            FROM applications a
            INNER JOIN students s
                ON s.id = a.admitted_student_id
            WHERE a.id = ?
            LIMIT 1
            `,
            [applicationId]
        );

        if (!rows.length) {
            return res.status(404).json({
                success: false,
                message: "Admitted student not found."
            });
        }

        const student = rows[0];

        if (student.status !== "Admitted") {
            return res.status(400).json({
                success: false,
                message: "Student is not admitted."
            });
        }

        if (!student.email) {
            return res.status(400).json({
                success: false,
                message: "Student email address not available."
            });
        }

        const result = await sendAdmissionEmail({
            email: student.email,
            student_name: student.student_name,
            application_code: student.application_code,
            username: student.username,
            room_number: student.room_number,
            admission_date: student.admission_date
        });

        return res.status(result.success ? 200 : 500).json(result);

    } catch (error) {

        console.error("Resend admission email error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Admission email could not be resent."
        });

    }
});


module.exports = router;