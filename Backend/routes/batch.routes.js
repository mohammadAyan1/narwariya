// import express from "express";

// import requiredAuth from "../middlewares/auth.js";
// import { authorization } from "../middlewares/authorization.js";

// import {
//     createBatch,
//     getAllBatches,
//     getBatchById,
//     updateBatch,
//     deleteBatch,
//     toggleBatchStatus
// } from "../controllers/batch.controller.js";

// const router = express.Router();

// router.post("/create", requiredAuth, authorization, createBatch);

// router.get("/all", requiredAuth, authorization, getAllBatches);

// router.get("/:id", requiredAuth, authorization, getBatchById);

// router.put("/update/:id", requiredAuth, authorization, updateBatch);

// router.delete("/delete/:id", requiredAuth, authorization, deleteBatch);

// router.patch("/toggle/:id", requiredAuth, authorization, toggleBatchStatus);

// export default router;


import express from "express";

import requiredAuth from "../middlewares/auth.js";
import { authorization } from "../middlewares/authorization.js";

import {
    createBatch,
    getAllBatches,
    getBatchById,
    updateBatch,
    deleteBatch,
    toggleBatchStatus,

    assignBatchToUser,
    bulkAssignBatch,
    getUsersByBatch,
    removeUserFromBatch

} from "../controllers/batch.controllers.js";

const router = express.Router();


// BATCH CRUD

router.post(
    "/",
    requiredAuth,
    authorization,
    createBatch
);

router.get(
    "/",
    requiredAuth,
    authorization,
    getAllBatches
);

router.get(
    "/:id",
    requiredAuth,
    authorization,
    getBatchById
);

router.put(
    "/:id",
    requiredAuth,
    authorization,
    updateBatch
);

router.delete(
    "/:id",
    requiredAuth,
    authorization,
    deleteBatch
);

router.patch(
    "/toggle/:id",
    requiredAuth,
    authorization,
    toggleBatchStatus
);


// BATCH ASSIGNMENT

router.post(
    "/assign-user",
    requiredAuth,
    authorization,
    assignBatchToUser
);

router.post(
    "/bulk-assign",
    requiredAuth,
    authorization,
    bulkAssignBatch
);

router.get(
    "/users/:batch_id",
    requiredAuth,
    authorization,
    getUsersByBatch
);

router.delete(
    "/remove-user/:user_id",
    requiredAuth,
    authorization,
    removeUserFromBatch
);


export default router;