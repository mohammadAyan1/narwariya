import express from "express";

import requiredAuth from "../middlewares/auth.js";
import { authorization } from "../middlewares/authorization.js";

import {
    toggleVideoLinkAttendance,
    getAllVideoLinkAttendance,
    getMyVideoLinkAttendance,
    deleteVideoLinkAttendance
} from "../controllers/videoLinkAttendance.controllers.js";

const router = express.Router();


// USER: Toggle IN / OUT
router.post(
    "/toggle",
    requiredAuth,
    toggleVideoLinkAttendance
);


// USER: Get own history
router.get(
    "/my-history",
    requiredAuth,
    getMyVideoLinkAttendance
);


// ADMIN: Get all history
router.get(
    "/all",
    requiredAuth,
    authorization,
    getAllVideoLinkAttendance
);


// ADMIN: Delete history
router.delete(
    "/:id",
    requiredAuth,
    authorization,
    deleteVideoLinkAttendance
);

export default router;