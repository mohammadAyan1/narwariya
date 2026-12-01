import express from "express";

import {
    createVideoLink,
    getAllVideoLink,
    updateVideoLink,
    deleteVideoLink
} from "../controllers/video_link.controllers.js";

import requiredAuth from "../middlewares/auth.js";
import { authorization } from "../middlewares/authorization.js";

const videoLInkRoutes = express.Router();


// ========================================
// CREATE VIDEO LINK (ADMIN)
// ========================================

videoLInkRoutes.post(
    "/",
    requiredAuth,
    authorization,
    createVideoLink
);


// ========================================
// GET ALL VIDEO LINKS (LOGIN USER)
// ========================================

videoLInkRoutes.get(
    "/",
    requiredAuth,
    getAllVideoLink
);


// ========================================
// UPDATE VIDEO LINK (ADMIN)
// ========================================

videoLInkRoutes.put(
    "/:id",
    requiredAuth,
    authorization,
    updateVideoLink
);


// ========================================
// DELETE VIDEO LINK (ADMIN)
// ========================================

videoLInkRoutes.delete(
    "/:id",
    requiredAuth,
    authorization,
    deleteVideoLink
);

export default videoLInkRoutes;