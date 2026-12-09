// import express from "express";

// import {
//     createCourse,
//     getAllCourse,
//     updateCourse,
//     deleteCourse
// } from "../controllers/course.controllers.js";

// import requiredAuth from "../middlewares/auth.js";
// import { authorization } from "../middlewares/authorization.js";
// import upload from "../middlewares/uploadMiddleware.js";

// const coursesRoutes = express.Router();


// // ========================================
// // CREATE COURSE
// // ========================================

// coursesRoutes.post(
//     "/",
//     requiredAuth,
//     authorization,
//     upload.array("files", 1),
//     createCourse
// );


// // ========================================
// // GET ALL COURSES
// // ========================================

// coursesRoutes.get(
//     "/",
//     requiredAuth,
//     getAllCourse
// );


// // ========================================
// // UPDATE COURSE
// // ========================================

// coursesRoutes.put(
//     "/:id",
//     requiredAuth,
//     authorization,
//     upload.array("files", 1),
//     updateCourse
// );


// // ========================================
// // DELETE COURSE
// // ========================================

// coursesRoutes.delete(
//     "/:id",
//     requiredAuth,
//     authorization,
//     deleteCourse
// );


// export default coursesRoutes;




import express from "express";

import {
    createCourse,
    getAllCourse,
    updateCourse,
    deleteCourse,
    downloadCoursePdf
} from "../controllers/course.controllers.js";

import requiredAuth from "../middlewares/auth.js";
import { authorization } from "../middlewares/authorization.js";

import courseUpload from "../middlewares/courseUploadMiddleware.js";

const coursesRoutes = express.Router();


// ========================================
// CREATE COURSE
// ========================================

coursesRoutes.post(
    "/",
    requiredAuth,
    authorization,
    courseUpload,
    createCourse
);


// ========================================
// GET ALL COURSES
// ========================================

coursesRoutes.get(
    "/",
    requiredAuth,
    getAllCourse
);


// ========================================
// DOWNLOAD COURSE PDF
// ========================================

coursesRoutes.get(
    "/:id/pdf",
    requiredAuth,
    downloadCoursePdf
);


// ========================================
// UPDATE COURSE
// ========================================

coursesRoutes.put(
    "/:id",
    requiredAuth,
    authorization,
    courseUpload,
    updateCourse
);


// ========================================
// DELETE COURSE
// ========================================

coursesRoutes.delete(
    "/:id",
    requiredAuth,
    authorization,
    deleteCourse
);


export default coursesRoutes;