import express from "express";

import requiredAuth from "../middlewares/auth.js";
import { authorization } from "../middlewares/authorization.js";

import {
    toggleMeetLinkAttendance,
    getAllMeetLinkAttendance,
    getMyMeetLinkAttendance,
    deleteMeetLinkAttendance
} from "../controllers/meetLinkAttendance.controllers.js";

const router = express.Router();


// USER: Toggle IN / OUT
router.post(
    "/toggle",
    requiredAuth,
    toggleMeetLinkAttendance
);


// USER: Get own history
router.get(
    "/my-history",
    requiredAuth,
    getMyMeetLinkAttendance
);


// ADMIN: Get all history
router.get(
    "/all",
    requiredAuth,
    authorization,
    getAllMeetLinkAttendance
);


// ADMIN: Delete history
router.delete(
    "/:id",
    requiredAuth,
    authorization,
    deleteMeetLinkAttendance
);

export default router;