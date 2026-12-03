import express from "express";

import requiredAuth from "../middlewares/auth.js";
import { authorization } from "../middlewares/authorization.js";

import {
    createShift,
    getAllShifts,
    getShiftById,
    updateShift,
    deleteShift
} from "../controllers/shift.controllers.js";

const router = express.Router();


// ADMIN ROUTES

router.post(
    "/create",
    requiredAuth,
    authorization,
    createShift
);

router.get(
    "/all",
    requiredAuth,
    authorization,
    getAllShifts
);

router.get(
    "/:id",
    requiredAuth,
    authorization,
    getShiftById
);

router.put(
    "/update/:id",
    requiredAuth,
    authorization,
    updateShift
);

router.delete(
    "/delete/:id",
    requiredAuth,
    authorization,
    deleteShift
);

export default router;