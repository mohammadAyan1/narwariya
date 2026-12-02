import express from "express";

import requiredAuth from "../middlewares/auth.js";
import { authorization } from "../middlewares/authorization.js";

import {
    createGoogleFormLink,
    getAllGoogleFormLinks,
    updateGoogleFormLink,
    deleteGoogleFormLink,
    getAllGoogleFormLinksForAdmin,
    getGoogleFormLinkByIdForAdmin
} from "../controllers/googleLink.controller.js";

const googleLinkRoutes = express.Router();

// Create - Admin only
googleLinkRoutes.post(
    "/",
    requiredAuth,
    authorization,
    createGoogleFormLink
);


// get all link for user how purchase course
googleLinkRoutes.get(
    "/",
    requiredAuth,
    getAllGoogleFormLinks
);



// Get all - Logged-in users for admin
googleLinkRoutes.get(
    "/admin/all",
    requiredAuth,
    authorization,
    getAllGoogleFormLinksForAdmin
);

// Get by ID - Logged-in users for admin
googleLinkRoutes.get(
    "/:id",
    requiredAuth,
    authorization,
    getGoogleFormLinkByIdForAdmin
);

// Update - Admin only
googleLinkRoutes.put(
    "/:id",
    requiredAuth,
    authorization,
    updateGoogleFormLink
);

// Delete - Admin only
googleLinkRoutes.delete(
    "/:id",
    requiredAuth,
    authorization,
    deleteGoogleFormLink
);

export default googleLinkRoutes;