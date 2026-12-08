import express from "express";

import requiredAuth from "../middlewares/auth.js";

import { authorization } from "../middlewares/authorization.js";

import {

    createBulkQueries,

    getAllQueries,

    getQueryById,

    updateQuery,

    deleteQuery,

    bulkDeleteQueries,

    assignQuery,

    bulkAssignQueries,

    unassignQuery,

    getMyAssignedQueries,

    updateMyQueryStatus,

    completeQuery,

    reworkQuery,

    getQueryStatusHistory

} from "../controllers/query.controller.js";


const queryRoutes = express.Router();



// ========================================
// ADMIN GET QUERY HISTORY
// ========================================
queryRoutes.get(
    "/status-history",
    requiredAuth,
    authorization,
    getQueryStatusHistory
);



// ========================================
// USER ROUTES
// ========================================
// Get own assigned queries
queryRoutes.get(
    "/my-queries",
    requiredAuth,
    getMyAssignedQueries
);


// Update own query status
queryRoutes.patch(
    "/my-queries/:id/status",
    requiredAuth,
    updateMyQueryStatus
);


// ========================================
// ADMIN ROUTES
// ========================================

// Bulk create queries (Excel import)
queryRoutes.post(
    "/bulk-create",
    requiredAuth,
    authorization,
    createBulkQueries
);


// Get all queries with filters
queryRoutes.get(
    "/",
    requiredAuth,
    authorization,
    getAllQueries
);


// Bulk assign / reassign
queryRoutes.patch(
    "/bulk-assign",
    requiredAuth,
    authorization,
    bulkAssignQueries
);


// Bulk delete
queryRoutes.delete(
    "/bulk-delete",
    requiredAuth,
    authorization,
    bulkDeleteQueries
);


// Single assign / reassign
queryRoutes.patch(
    "/:id/assign",
    requiredAuth,
    authorization,
    assignQuery
);


// Unassign
queryRoutes.patch(
    "/:id/unassign",
    requiredAuth,
    authorization,
    unassignQuery
);


// Admin complete
queryRoutes.patch(
    "/:id/complete",
    requiredAuth,
    authorization,
    completeQuery
);


// Admin rework
queryRoutes.patch(
    "/:id/rework",
    requiredAuth,
    authorization,
    reworkQuery
);


// Get by ID
queryRoutes.get(
    "/:id",
    requiredAuth,
    authorization,
    getQueryById
);


// Update query
queryRoutes.put(
    "/:id",
    requiredAuth,
    authorization,
    updateQuery
);


// Delete query
queryRoutes.delete(
    "/:id",
    requiredAuth,
    authorization,
    deleteQuery
);





export default queryRoutes;