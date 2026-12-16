import express from "express";

import requiredAuth from "../middlewares/auth.js";

import {
    compareAIObservations
} from "../controllers/aiObservationComparison.controllers.js";


const router = express.Router();


// ========================================
// COMPARE CHATGPT AND GEMINI
// ========================================

router.get(
    "/:id",
    requiredAuth,
    compareAIObservations
);


export default router;