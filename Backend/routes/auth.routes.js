import express from "express";

import upload from "../middlewares/uploadMiddleware.js";

import {
    login,
    registerUser,
    userLoginLog,
    updateMyProfile,
    changePassword,
    changeUserRole,
    updateUserStatus,
    bulkRegisterUsers,
    getAllUsers,
    logoutUser
} from "../controllers/auth.controllers.js";

import requiredAuth from "../middlewares/auth.js";
import { authorization } from "../middlewares/authorization.js";

const authRoutes = express.Router();


// ========================================
// PUBLIC ROUTES
// ========================================

// Register
authRoutes.post(
    "/register",
    upload.array("files", 1),
    registerUser
);

// bulk user data insert by admin 
authRoutes.post("/bulk-register", requiredAuth, authorization, bulkRegisterUsers);



// logout
authRoutes.post("/logout", requiredAuth, logoutUser);

// Login
authRoutes.post(
    "/login",
    login
);


// ========================================
// USER ROUTES
// ========================================

// Update own profile
authRoutes.put(
    "/update-profile",
    requiredAuth,
    upload.array("files", 1),
    updateMyProfile
);

// Change own password
authRoutes.put(
    "/change-password",
    requiredAuth,
    changePassword
);


// ========================================
// ADMIN ROUTES
// ========================================

// Get all user login history
authRoutes.get(
    "/get-login-log",
    requiredAuth,
    authorization,
    userLoginLog
);

// Change user role
authRoutes.put(
    "/change-role/:id",
    requiredAuth,
    authorization,
    changeUserRole
);

// Activate / Deactivate user
authRoutes.put(
    "/update-user-status/:id",
    requiredAuth,
    authorization,
    updateUserStatus
);



// get all user
authRoutes.get("/get-all", getAllUsers);


export default authRoutes;