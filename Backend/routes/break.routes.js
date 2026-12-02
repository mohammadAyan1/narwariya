import express from "express";

import requiredAuth from "../middlewares/auth.js";

import {
    startBreak,
    endBreak,
    getMyBreaks,
    getCurrentBreak,
    getAllUsersBreakReport
} from "../controllers/break.controllers.js";
import { authorization } from "../middlewares/authorization.js";


const breakRoutes = express.Router();


// Start Break
breakRoutes.post(
    "/start",
    requiredAuth,
    startBreak
);


// End Break
breakRoutes.post(
    "/end",
    requiredAuth,
    endBreak
);


// Get Current Break
breakRoutes.get(
    "/current",
    requiredAuth,
    getCurrentBreak
);


// Get My Break History
breakRoutes.get(
    "/my-history",
    requiredAuth,
    getMyBreaks
);


// ========================================
// ADMIN - GET ALL USERS BREAK REPORT
// ========================================
breakRoutes.get(
    "/admin/report",
    requiredAuth,
    authorization,
    getAllUsersBreakReport
);

export default breakRoutes;
