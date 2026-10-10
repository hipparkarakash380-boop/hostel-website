const jwt = require("jsonwebtoken");

function studentAuthMiddleware(req, res, next) {

    try {

        const authHeader =
            req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({
                success: false,
                message: "Student authentication token is required."
            });
        }

        const parts =
            authHeader.split(" ");

        if (
            parts.length !== 2 ||
            parts[0] !== "Bearer"
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid authorization format."
            });
        }

        const token = parts[1];

        const decoded =
            jwt.verify(
                token,
                process.env.JWT_SECRET
            );

        if (
            !decoded ||
            !decoded.studentId
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid student token."
            });
        }

        req.student = {
            id: decoded.studentId,
            studentId: decoded.studentId,
            username: decoded.username
        };

        next();

    } catch (error) {

        console.error(
            "Student authentication error:",
            error.message
        );

        return res.status(401).json({
            success: false,
            message: "Invalid or expired student token."
        });
    }
}

module.exports =
    studentAuthMiddleware;