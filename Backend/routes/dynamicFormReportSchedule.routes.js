import express from "express";

import requiredAuth from "../middlewares/auth.js";

import { authorization } from "../middlewares/authorization.js";
import { getAllDynamicFormReportSchedules, getDynamicFormReportSchedule, setDynamicFormReportSchedule } from "../controllers/dynamicFormReportSchedule.controllers.js";

// import { setDynamicFormReportSchedule, getDynamicFormReportSchedule, getAllDynamicFormReportSchedules } from "../controllers/dynamicFormReportSchedule.controllers.js";


const router = express.Router();


// ========================================
// ADMIN SET REPORT SCHEDULE
// ========================================

router.post(
    "/",
    requiredAuth,
    authorization,
    setDynamicFormReportSchedule
);


// ========================================
// ADMIN GET ALL REPORT SCHEDULES
// ========================================

router.get(
    "/",
    requiredAuth,
    authorization,
    getAllDynamicFormReportSchedules
);


// ========================================
// ADMIN GET SCHEDULE BY FORM ID
// ========================================

router.get(
    "/:form_id",
    requiredAuth,
    authorization,
    getDynamicFormReportSchedule
);


export default router;