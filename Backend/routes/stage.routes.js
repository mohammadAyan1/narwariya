import express from "express";

import requiredAuth from "../middlewares/auth.js";
import { authorization } from "../middlewares/authorization.js";

import {
    createStage,
    getAllStages,
    getStageById,
    updateStage,
    deleteStage
} from "../controllers/stage.controllers.js";

const router = express.Router();


// ADMIN ROUTES

router.post(
    "/create",
    requiredAuth,
    authorization,
    createStage
);

router.get(
    "/all",
    requiredAuth,
    authorization,
    getAllStages
);

router.get(
    "/:id",
    requiredAuth,
    authorization,
    getStageById
);

router.put(
    "/update/:id",
    requiredAuth,
    authorization,
    updateStage
);

router.delete(
    "/delete/:id",
    requiredAuth,
    authorization,
    deleteStage
);

export default router;