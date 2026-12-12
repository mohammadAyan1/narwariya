import express from "express";

import {
    createVideoLink,
    getAllVideoLink,
    updateVideoLink,
    deleteVideoLink,
    getAllVideoLinkForUser
} from "../controllers/video_link.controllers.js";

import requiredAuth from "../middlewares/auth.js";
import { authorization } from "../middlewares/authorization.js";
import courseUpload from "../middlewares/courseUploadMiddleware.js";

const videoLInkRoutes = express.Router();


// ========================================
// CREATE VIDEO LINK (ADMIN)
// ========================================
videoLInkRoutes.post(
    "/",
    requiredAuth,
    authorization,
    courseUpload,
    createVideoLink
);



// get all video link whic is active and also it has match the batch with user batch that assign
videoLInkRoutes.get(
    "/for-user",
    requiredAuth,
    getAllVideoLinkForUser
);


// ========================================
// GET ALL VIDEO LINKS (LOGIN USER)
// ========================================
videoLInkRoutes.get(
    "/",
    requiredAuth,
    authorization,
    getAllVideoLink
);




// ========================================
// UPDATE VIDEO LINK (ADMIN)
// ========================================
videoLInkRoutes.put(
    "/:id",
    requiredAuth,
    authorization,
    courseUpload,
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