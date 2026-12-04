import express from "express";

import requiredAuth from "../middlewares/auth.js";

import {
    markAttendance,
    getDailyAttendance,
    getMyAttendance,

    createHoliday,
    getAllHolidays,
    deleteHoliday,

    createAttendanceRequest,
    getMyAttendanceRequests,

    getAllAttendanceRequests,
    updateAttendanceRequestStatus,
    employeeCheckIn

} from "../controllers/attendance.controllers.js";


const router = express.Router();


// ========================================
// ADMIN MIDDLEWARE
// ========================================

const adminOnly = (req, res, next) => {

    if (req.user?.role !== "ADMIN") {
        return res.status(403).json({
            success: false,
            message: "Admin access required."
        });
    }

    next();
};


// ========================================
// EMPLOYEE ATTENDANCE
// ========================================

// Employee - Get own attendance
router.get(
    "/my-attendance",
    requiredAuth,
    getMyAttendance
);


// Admin - Mark attendance
router.post(
    "/mark",
    requiredAuth,
    adminOnly,
    markAttendance
);


// Admin - Get daily attendance
router.get(
    "/daily",
    requiredAuth,
    adminOnly,
    getDailyAttendance
);


// ========================================
// HOLIDAY MANAGEMENT
// ========================================

// Create holiday
router.post(
    "/holidays",
    requiredAuth,
    adminOnly,
    createHoliday
);


// Get holidays
router.get(
    "/holidays",
    requiredAuth,
    getAllHolidays
);


// Delete holiday
router.delete(
    "/holidays/:id",
    requiredAuth,
    adminOnly,
    deleteHoliday
);


// ========================================
// ATTENDANCE REQUESTS
// ========================================

// Employee - Create request
router.post(
    "/request",
    requiredAuth,
    createAttendanceRequest
);


// Employee - Get own requests
router.get(
    "/my-requests",
    requiredAuth,
    getMyAttendanceRequests
);


// Admin - Get all requests
router.get(
    "/requests",
    requiredAuth,
    adminOnly,
    getAllAttendanceRequests
);


// Admin - Approve / Reject
router.patch(
    "/requests/:id/status",
    requiredAuth,
    adminOnly,
    updateAttendanceRequestStatus
);


// Employee present attendance
router.post(
    "/check-in",
    requiredAuth,
    employeeCheckIn
);


export default router;