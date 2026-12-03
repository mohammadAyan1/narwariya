import express from "express";

import {
    createPurchaseCourse,
    getAllPurchaseCourses,
    getPurchaseCourseByUser,
    updatePurchaseCourse,
    deletePurchaseCourse,
    updateCoursePurchaseStatus
} from "../controllers/coursePurchase.controllers.js";

import requiredAuth from "../middlewares/auth.js";
import { authorization } from "../middlewares/authorization.js";


const coursePurchase = express.Router();


// ========================================
// USER ROUTES
// ========================================

// Get logged-in user's purchased courses
coursePurchase.get(
    "/my-courses",
    requiredAuth,
    getPurchaseCourseByUser
);


// ========================================
// ADMIN ROUTES
// ========================================

// Assign course to user
coursePurchase.post(
    "/",
    requiredAuth,
    createPurchaseCourse
);

// Get all purchased courses
coursePurchase.get(
    "/all",
    requiredAuth,
    authorization,
    getAllPurchaseCourses
);

// Get specific user's purchased courses
coursePurchase.get(
    "/user/:user_id",
    requiredAuth,
    authorization,
    getPurchaseCourseByUser
);

// Update purchase
coursePurchase.put(
    "/:id",
    requiredAuth,
    authorization,
    updatePurchaseCourse
);

// Delete purchase
coursePurchase.delete(
    "/:id",
    requiredAuth,
    authorization,
    deletePurchaseCourse
);


// Approve / Reject course purchase
coursePurchase.patch(
    "/update-status/:id",
    requiredAuth,
    authorization,
    updateCoursePurchaseStatus
);

export default coursePurchase;