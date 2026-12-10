import jwt from "jsonwebtoken";
import db from "../configs/db.js";

export const requiredAuth = async (req, res, next) => {
    try {
        // =====================================
        // 1. Get token from cookie
        // =====================================

        let token = req.cookies?.token;

        // =====================================
        // 2. If cookie token is missing,
        //    check Authorization header
        // =====================================

        if (!token) {
            const authHeader = req.headers.authorization;

            if (
                authHeader &&
                authHeader.startsWith("Bearer ")
            ) {
                // token = authHeader.split(" ")[1];
                token = authHeader.substring(7).trim();

            }
        }

        // =====================================
        // 3. Check token existence
        // =====================================

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication required. Please login."
            });
        }

        // =====================================
        // 4. Check JWT secret
        // =====================================

        if (!process.env.JWT_SECRET) {


            return res.status(500).json({
                success: false,
                message: "Server configuration error."
            });
        }

        // =====================================
        // 5. Verify JWT token
        // =====================================

        let decoded;

        try {
            decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );
        } catch (error) {
            if (
                error.name === "TokenExpiredError" ||
                error.name === "JsonWebTokenError" ||
                error.name === "NotBeforeError"
            ) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid or expired token. Please login again."
                });
            }

            throw error;
        }

        // =====================================
        // 6. Validate decoded user ID
        // =====================================

        if (!decoded.id) {
            return res.status(401).json({
                success: false,
                message: "Invalid authentication token."
            });
        }

        // =====================================
        // 7. Check user in database
        // =====================================

        const [users] = await db.execute(
            `SELECT id, name, email, phone, 
    image_url, otp_verify, role, is_deactive, token, shift_id, stages_id, batch_id, joining_date
             FROM users
             WHERE id = ?
    LIMIT 1`,
            [decoded.id]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: "User account not found."
            });
        }

        const user = users[0];

        // =====================================
        // 8. Check account deactivation
        // =====================================

        if (Number(user.is_deactive) === 1) {
            return res.status(403).json({
                success: false,
                message: "Your account has been deactivated."
            });
        }

        // =====================================
        // 9. Check phone verification
        // =====================================


        if (Number(user.otp_verify) !== 1) {
            return res.status(403).json({
                success: false,
                message: "Please verify your phone number first."
            });
        }



        // =====================================
        // 10. Check token is equal
        // =====================================
        // Check token in database

        if (user.role == "USER") {

            if (!user.token || user.token !== token) {
                return res.status(401).json({
                    success: false,
                    message: "Session expired or invalid. Please login again."
                });
            }
        }
        // =====================================
        // 11. Attach user to request
        // =====================================

        req.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            image_url: user.image_url,
            otp_verify: Number(user.otp_verify),
            role: user.role,
            batch_id: user.batch_id,
            joining_date: user.joining_date,
            stages_id: user.stages_id,
            shift_id: user.shift_id
        };

        // =====================================
        // 11. Continue to controller
        // =====================================

        return next();

    } catch (error) {


        return res.status(500).json({
            success: false,
            message: "Internal server error during authentication.",
            err: error
        });
    }
};

export default requiredAuth;
