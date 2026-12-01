import express from "express";

import {
    createMeetLinkClickLog,
    getMeetLinkClickLog,
    updateMeetLinkClickLog,
    deleteMeetLinkClickLog
} from "../controllers/meetLinkLog.controlles.js";

import requiredAuth from "../middlewares/auth.js";
import { authorization } from "../middlewares/authorization.js";

const meetLogRoutes = express.Router();

// User: Create click log
meetLogRoutes.post(
    "/",
    requiredAuth,
    createMeetLinkClickLog
);

// Admin: Get all click logs
meetLogRoutes.get(
    "/",
    requiredAuth,
    authorization,
    getMeetLinkClickLog
);

// Admin: Update click log
meetLogRoutes.put(
    "/:id",
    requiredAuth,
    authorization,
    updateMeetLinkClickLog
);

// Admin: Delete click log
meetLogRoutes.delete(
    "/:id",
    requiredAuth,
    authorization,
    deleteMeetLinkClickLog
);

export default meetLogRoutes;