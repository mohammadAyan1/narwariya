// import express from "express";

// import requiredAuth from "../middlewares/auth.js";
// import { authorization } from "../middlewares/authorization.js";
// import observationUpload from "../middlewares/observationUpload.js";
// import {
//     createObservation,
//     getMyObservations,
//     getAllObservations,
//     getObservationById,
//     updateObservation,
//     deleteObservation
// } from "../controllers/aiSearchObservation.controllers.js";

// const router = express.Router();


// // ==========================================
// // USER + ADMIN ROUTES
// // ==========================================

// // Create observation
// router.post(
//     "/create",
//     requiredAuth,
//     observationUpload.array("images", 10),
//     createObservation
// );

// // Get logged-in user's observations
// router.get(
//     "/my-observations",
//     requiredAuth,
//     getMyObservations
// );

// // Get observation by ID
// router.get(
//     "/:id",
//     requiredAuth,
//     getObservationById
// );


// // ==========================================
// // ADMIN ONLY ROUTES
// // ==========================================

// // Get all observations
// router.get(
//     "/admin/all",
//     requiredAuth,
//     authorization,
//     getAllObservations
// );

// // Update observation
// router.put(
//     "/admin/update/:id",
//     requiredAuth,
//     authorization,
//     updateObservation
// );

// // Delete observation
// router.delete(
//     "/admin/delete/:id",
//     requiredAuth,
//     authorization,
//     deleteObservation
// );

// export default router;



import express from "express";

import requiredAuth from "../middlewares/auth.js";

import { authorization } from "../middlewares/authorization.js";

import {

    createObservation,

    getMyObservations,

    getAllObservations,

    getObservationById,

    updateObservation,

    deleteObservation

} from "../controllers/aiSearchObservation.controllers.js";


const router = express.Router();


// ========================================
// USER + ADMIN ROUTES
// ========================================


// CREATE OBSERVATION

router.post(
    "/create",
    requiredAuth,
    createObservation
);


// GET MY OBSERVATIONS

router.get(
    "/my-observations",
    requiredAuth,
    getMyObservations
);


// GET OBSERVATION BY ID

router.get(
    "/:id",
    requiredAuth,
    getObservationById
);


// ========================================
// ADMIN ONLY ROUTES
// ========================================


// GET ALL OBSERVATIONS

router.get(
    "/admin/all",
    requiredAuth,
    authorization,
    getAllObservations
);


// UPDATE OBSERVATION

router.put(
    "/admin/update/:id",
    requiredAuth,
    authorization,
    updateObservation
);


// DELETE OBSERVATION

router.delete(
    "/admin/delete/:id",
    requiredAuth,
    authorization,
    deleteObservation
);


export default router;