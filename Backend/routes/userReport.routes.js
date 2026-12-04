import express from "express";

import {
    getMyDailyReport,
    getAdminDailyReport,
    getAdmin30DaysReport
} from "../controllers/userReport.controllers.js";

import requiredAuth from "../middlewares/auth.js";

import { authorization } from "../middlewares/authorization.js";

const router = express.Router();


// ========================================
// USER DAILY REPORT
// ========================================

router.get(
    "/my-daily-report",
    requiredAuth,
    getMyDailyReport
);


// ========================================
// ADMIN DAILY REPORT
// ========================================

router.get(
    "/admin-daily-report",
    requiredAuth,
    authorization,
    getAdminDailyReport
);


// ========================================
// ADMIN LAST 30 DAYS REPORT
// ========================================

router.get(
    "/admin-30-days-report",
    requiredAuth,
    authorization,
    getAdmin30DaysReport
);


export default router;