const express = require("express");

const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/test", (req, res) => {
    res.json({
        success: true,
        message: "ROOM ROUTES WORKING"
    });
});


/* Get all rooms */
router.get("/", authMiddleware, async (req, res) => {
    try {

        const [rooms] = await db.execute(`
            SELECT
                r.id,
                r.room_number,
                r.capacity,
                COUNT(s.id) AS occupied,
                (r.capacity - COUNT(s.id)) AS available
            FROM rooms r
            LEFT JOIN students s
                ON r.room_number = s.room_number
            GROUP BY
                r.id,
                r.room_number,
                r.capacity
            ORDER BY r.room_number ASC
        `);

        res.json({
            success: true,
            rooms: rooms
        });

    } catch (error) {

        console.error("Get rooms error:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

/* =========================================================
   ADD NEW ROOM
   POST /api/rooms
========================================================= */

router.post(
    "/",
    authMiddleware,
    async (req, res) => {

        try {

            const {
                room_number,
                capacity
            } = req.body;


            if (!room_number) {

                return res.status(400).json({
                    success: false,
                    message: "Room number is required."
                });

            }


            if (
                capacity === undefined ||
                capacity === null ||
                capacity === ""
            ) {

                return res.status(400).json({
                    success: false,
                    message: "Room capacity is required."
                });

            }


            const roomCapacity =
                Number(capacity);


            if (
                !Number.isInteger(roomCapacity) ||
                roomCapacity <= 0
            ) {

                return res.status(400).json({
                    success: false,
                    message: "Room capacity must be a positive number."
                });

            }


            const [existingRooms] =
                await db.execute(
                    `
                    SELECT id
                    FROM rooms
                    WHERE room_number = ?
                    LIMIT 1
                    `,
                    [room_number]
                );


            if (existingRooms.length > 0) {

                return res.status(409).json({
                    success: false,
                    message: "This room already exists."
                });

            }


            const [result] =
                await db.execute(
                    `
                    INSERT INTO rooms
                    (
                        room_number,
                        capacity,
                        occupied
                    )
                    VALUES (?, ?, 0)
                    `,
                    [
                        room_number,
                        roomCapacity
                    ]
                );


            return res.status(201).json({

                success: true,

                message:
                    "Room added successfully.",

                room: {
                    id: result.insertId,
                    room_number:
                        room_number,
                    capacity:
                        roomCapacity,
                    occupied: 0,
                    available:
                        roomCapacity
                }

            });

        } catch (error) {

            console.error(
                "Add room error:",
                error
            );

            return res.status(500).json({
                success: false,
                message:
                    "Unable to add room."
            });

        }

    }
);

/* =========================================================
   DELETE ROOM
   DELETE /api/rooms/:roomNumber
========================================================= */

router.delete(
    "/:roomNumber",
    authMiddleware,
    async (req, res) => {

        try {

            const roomNumber =
                req.params.roomNumber;


            /* =================================================
               CHECK ROOM
            ================================================= */

            const [rooms] =
                await db.execute(
                    `
                    SELECT
                        id,
                        room_number,
                        capacity
                    FROM rooms
                    WHERE room_number = ?
                    LIMIT 1
                    `,
                    [roomNumber]
                );


            if (rooms.length === 0) {

                return res.status(404).json({
                    success: false,
                    message:
                        "Room not found."
                });

            }


            /* =================================================
               CHECK OCCUPIED BEDS
            ================================================= */

            const [students] =
                await db.execute(
                    `
                    SELECT COUNT(*) AS occupied
                    FROM students
                    WHERE room_number = ?
                    `,
                    [roomNumber]
                );


            const occupied =
                Number(
                    students[0]?.occupied || 0
                );


            /* =================================================
               DO NOT DELETE OCCUPIED ROOM
            ================================================= */

            if (occupied > 0) {

                return res.status(409).json({
                    success: false,
                    message:
                        `Room ${roomNumber} cannot be deleted because ${occupied} student(s) are currently staying in this room.`
                });

            }


            /* =================================================
               DELETE ROOM
            ================================================= */

            await db.execute(
                `
                DELETE FROM rooms
                WHERE room_number = ?
                LIMIT 1
                `,
                [roomNumber]
            );


            return res.json({
                success: true,
                message:
                    `Room ${roomNumber} deleted successfully.`
            });


        } catch (error) {

            console.error(
                "Delete room error:",
                error
            );


            return res.status(500).json({
                success: false,
                message:
                    "Unable to delete room."
            });

        }

    }
);

/* =========================================================
   UPDATE ROOM
   PUT /api/rooms/:roomNumber
========================================================= */

router.put(
    "/:roomNumber",
    authMiddleware,
    async (req, res) => {

        try {

            const oldRoomNumber =
                req.params.roomNumber;

            const {
                room_number,
                capacity
            } = req.body;


            /* =================================================
               VALIDATION
            ================================================= */

            if (!room_number) {

                return res.status(400).json({
                    success: false,
                    message:
                        "Room number is required."
                });

            }


            if (
                capacity === undefined ||
                capacity === null ||
                capacity === ""
            ) {

                return res.status(400).json({
                    success: false,
                    message:
                        "Room capacity is required."
                });

            }


            const roomCapacity =
                Number(capacity);


            if (
                !Number.isInteger(roomCapacity) ||
                roomCapacity <= 0
            ) {

                return res.status(400).json({
                    success: false,
                    message:
                        "Room capacity must be a positive number."
                });

            }


            /* =================================================
               CHECK OLD ROOM
            ================================================= */

            const [oldRooms] =
                await db.execute(
                    `
                    SELECT
                        id,
                        room_number,
                        capacity
                    FROM rooms
                    WHERE room_number = ?
                    LIMIT 1
                    `,
                    [oldRoomNumber]
                );


            if (oldRooms.length === 0) {

                return res.status(404).json({
                    success: false,
                    message:
                        "Room not found."
                });

            }


            const roomId =
                oldRooms[0].id;


            /* =================================================
               CHECK CURRENT OCCUPANCY
            ================================================= */

            const [students] =
                await db.execute(
                    `
                    SELECT COUNT(*) AS occupied
                    FROM students
                    WHERE room_number = ?
                    `,
                    [oldRoomNumber]
                );


            const occupied =
                Number(
                    students[0]?.occupied || 0
                );


            /* =================================================
               CAPACITY CANNOT BE LESS THAN OCCUPIED
            ================================================= */

            if (
                roomCapacity < occupied
            ) {

                return res.status(409).json({
                    success: false,
                    message:
                        `Room already has ${occupied} student(s). Capacity cannot be less than occupied students.`
                });

            }


            /* =================================================
               CHECK DUPLICATE ROOM NUMBER
            ================================================= */

            const [duplicateRooms] =
                await db.execute(
                    `
                    SELECT id
                    FROM rooms
                    WHERE room_number = ?
                    AND id != ?
                    LIMIT 1
                    `,
                    [
                        room_number,
                        roomId
                    ]
                );


            if (
                duplicateRooms.length > 0
            ) {

                return res.status(409).json({
                    success: false,
                    message:
                        "This room number already exists."
                });

            }


            /* =================================================
               UPDATE ROOM
            ================================================= */

            await db.execute(
                `
                UPDATE rooms
                SET
                    room_number = ?,
                    capacity = ?
                WHERE id = ?
                `,
                [
                    room_number,
                    roomCapacity,
                    roomId
                ]
            );


            /* =================================================
               UPDATE STUDENTS ROOM NUMBER
               IF ROOM NUMBER CHANGED
            ================================================= */

            if (
                oldRoomNumber !==
                room_number
            ) {

                await db.execute(
                    `
                    UPDATE students
                    SET room_number = ?
                    WHERE room_number = ?
                    `,
                    [
                        room_number,
                        oldRoomNumber
                    ]
                );

            }


            /* =================================================
               RESPONSE
            ================================================= */

            return res.json({
                success: true,
                message:
                    "Room updated successfully.",
                room: {
                    id: roomId,
                    room_number:
                        room_number,
                    capacity:
                        roomCapacity,
                    occupied:
                        occupied,
                    available:
                        roomCapacity -
                        occupied
                }
            });


        } catch (error) {

            console.error(
                "Update room error:",
                error
            );


            return res.status(500).json({
                success: false,
                message:
                    "Unable to update room."
            });

        }

    }
);

/* =========================================================
   GET STUDENTS IN ROOM
   GET /api/rooms/:roomNumber/students
========================================================= */

router.get(
    "/:roomNumber/students",
    authMiddleware,
    async (req, res) => {

        try {

            const roomNumber =
                req.params.roomNumber;

            const [rooms] =
                await db.execute(
                    `
                    SELECT
                        id,
                        room_number,
                        capacity
                    FROM rooms
                    WHERE room_number = ?
                    LIMIT 1
                    `,
                    [roomNumber]
                );

            if (rooms.length === 0) {

                return res.status(404).json({
                    success: false,
                    message: "Room not found."
                });

            }

            const [students] =
                await db.execute(
                    `
                    SELECT
                        id,
                        username,
                        full_name,
                        mobile,
                        course,
                        year,
                        room_number,
                        admission_date,
                        status
                    FROM students
                    WHERE room_number = ?
                    ORDER BY full_name ASC
                    `,
                    [roomNumber]
                );

            return res.json({
                success: true,

                room: {
                    id: rooms[0].id,
                    room_number:
                        rooms[0].room_number,
                    capacity:
                        rooms[0].capacity
                },

                students: students,

                count: students.length
            });

        } catch (error) {

            console.error(
                "Get room students error:",
                error
            );

            return res.status(500).json({
                success: false,
                message:
                    "Unable to load room students."
            });

        }

    }
);

// Check room availability
router.get("/:roomNumber/availability", authMiddleware, async (req, res) => {
    try {

        const roomNumber = req.params.roomNumber;

        const [rooms] = await db.execute(
            "SELECT capacity FROM rooms WHERE room_number = ? LIMIT 1",
            [roomNumber]
        );

        if (rooms.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Room not found"
            });
        }

        const capacity = rooms[0].capacity;

        const [students] = await db.execute(
            "SELECT COUNT(*) AS occupied FROM students WHERE room_number = ?",
            [roomNumber]
        );

        const occupied = students[0].occupied;
        const available = capacity - occupied;

        res.json({
            success: true,
            room_number: roomNumber,
            capacity: capacity,
            occupied: occupied,
            available: available
        });

    } catch (error) {

        console.error("Room availability error:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});
module.exports = router;