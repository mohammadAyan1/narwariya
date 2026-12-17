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
    logoutUser,
    updateUserJoiningDate,
    assignUserShiftStages,
    employeeLogin,
    adminLoginAsUser,
    adminChangePassword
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


// employee login

authRoutes.post(
    "/employee-login",
    employeeLogin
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



// ADMIN LOGIN ASS A USER
authRoutes.post(
    "/login-as-user",
    requiredAuth,
    authorization,
    adminLoginAsUser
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



// ADMIN Change own password
authRoutes.put(
    "/admin/change-password",
    requiredAuth,
    authorization,
    adminChangePassword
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


// Assign shift and stages
authRoutes.put(
    "/assign-shift-stages",
    requiredAuth,
    authorization,
    assignUserShiftStages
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
authRoutes.get("/get-all", requiredAuth, authorization, getAllUsers);




// Update user joining date
authRoutes.patch(
    "/update-joining-date/:user_id",
    requiredAuth,
    authorization,
    updateUserJoiningDate
);



export default authRoutes;