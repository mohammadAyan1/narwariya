import express from "express";

import requiredAuth from "../middlewares/auth.js";
import { authorization } from "../middlewares/authorization.js";

import {
    submitAnswers,
    getMyAnswerHistory,
    getDailyAnswerSummary,
    getUserAnswerDetails
} from "../controllers/answer.controllers.js";

const answerRoutes = express.Router();

// User: Submit answers
answerRoutes.post(
    "/submit",
    requiredAuth,
    submitAnswers
);

// User: Get own answer history
answerRoutes.get(
    "/my-history",
    requiredAuth,
    getMyAnswerHistory
);

// Admin: Date-wise performance of all users
answerRoutes.get(
    "/admin/daily-summary",
    requiredAuth,
    authorization,
    getDailyAnswerSummary
);

// Admin: Specific user's question-wise details
answerRoutes.get(
    "/admin/user/:user_id",
    requiredAuth,
    authorization,
    getUserAnswerDetails
);

export default answerRoutes;