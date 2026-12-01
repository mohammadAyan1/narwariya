import express from "express";

import requiredAuth from "../middlewares/auth.js";
import { authorization } from "../middlewares/authorization.js";

import {
    createMeetLink,
    getAllMeetLinks,
    getMeetLinkById,
    updateMeetLink,
    deleteMeetLink
} from "../controllers/meet_link.controllers.js";

const meetLinkRoutes = express.Router();

// Create - Admin only
meetLinkRoutes.post(
    "/",
    requiredAuth,
    authorization,
    createMeetLink
);

// Get all - Logged-in users
meetLinkRoutes.get(
    "/",
    requiredAuth,
    getAllMeetLinks
);

// Get by ID - Logged-in users
meetLinkRoutes.get(
    "/:id",
    requiredAuth,
    getMeetLinkById
);

// Update - Admin only
meetLinkRoutes.put(
    "/:id",
    requiredAuth,
    authorization,
    updateMeetLink
);

// Delete - Admin only
meetLinkRoutes.delete(
    "/:id",
    requiredAuth,
    authorization,
    deleteMeetLink
);

export default meetLinkRoutes;