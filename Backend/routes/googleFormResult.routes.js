import express from "express";

import requiredAuth from "../middlewares/auth.js";
import { authorization } from "../middlewares/authorization.js";

import {
    getUsersForGoogleResult,
    createGoogleFormResult,
    getAllGoogleFormResults,
    getGoogleFormResultById,
    updateGoogleFormResult,
    deleteGoogleFormResult,
    getMyGoogleFormResults
} from "../controllers/googleFormResult.controller.js";

const googleFormResultRoutes = express.Router();


// ========================================
// USER ROUTES
// ========================================

// User can see own results
googleFormResultRoutes.get(
    "/my-results",
    requiredAuth,
    getMyGoogleFormResults
);


// ========================================
// ADMIN ROUTES
// ========================================

// Get users for dropdown
googleFormResultRoutes.get(
    "/users",
    requiredAuth,
    authorization,
    getUsersForGoogleResult
);

// Create result
googleFormResultRoutes.post(
    "/",
    requiredAuth,
    authorization,
    createGoogleFormResult
);

// Get all results
googleFormResultRoutes.get(
    "/",
    requiredAuth,
    authorization,
    getAllGoogleFormResults
);

// Get result by ID
googleFormResultRoutes.get(
    "/:id",
    requiredAuth,
    authorization,
    getGoogleFormResultById
);

// Update result
googleFormResultRoutes.put(
    "/:id",
    requiredAuth,
    authorization,
    updateGoogleFormResult
);

// Delete result
googleFormResultRoutes.delete(
    "/:id",
    requiredAuth,
    authorization,
    deleteGoogleFormResult
);

export default googleFormResultRoutes;