import express from "express";

import requiredAuth from "../middlewares/auth.js";
import { authorization } from "../middlewares/authorization.js";

import {

    // USER
    createDoubt,
    getMyDoubts,
    getMyDoubtById,
    updateMyDoubt,
    deleteMyDoubt,

    // ADMIN DOUBT
    getAllDoubts,
    adminUpdateDoubt,
    adminDeleteDoubt,

    // ADMIN ANSWER
    createDoubtAnswer,
    updateDoubtAnswer,
    deleteDoubtAnswer,

    // ADMIN SLOT
    createDoubtSlot,
    getAllDoubtSlots,
    getDoubtSlotById,
    updateDoubtSlot,
    deleteDoubtSlot,
    toggleDoubtSlot

} from "../controllers/doubt.controller.js";


const router = express.Router();


// ========================================
// USER ROUTES
// ========================================

router.post(
    "/create",
    requiredAuth,
    createDoubt
);

router.get(
    "/my",
    requiredAuth,
    getMyDoubts
);

router.get(
    "/my/:id",
    requiredAuth,
    getMyDoubtById
);

router.put(
    "/my/:id",
    requiredAuth,
    updateMyDoubt
);

router.delete(
    "/my/:id",
    requiredAuth,
    deleteMyDoubt
);


// ========================================
// ADMIN DOUBT ROUTES
// ========================================

router.get(
    "/admin/all",
    requiredAuth,
    authorization,
    getAllDoubts
);

router.put(
    "/admin/update/:id",
    requiredAuth,
    authorization,
    adminUpdateDoubt
);

router.delete(
    "/admin/delete/:id",
    requiredAuth,
    authorization,
    adminDeleteDoubt
);


// ========================================
// ADMIN ANSWER ROUTES
// ========================================

router.post(
    "/admin/answer/create",
    requiredAuth,
    authorization,
    createDoubtAnswer
);

router.put(
    "/admin/answer/update/:id",
    requiredAuth,
    authorization,
    updateDoubtAnswer
);

router.delete(
    "/admin/answer/delete/:id",
    requiredAuth,
    authorization,
    deleteDoubtAnswer
);


// ========================================
// ADMIN SLOT ROUTES
// ========================================

router.post(
    "/admin/slot/create",
    requiredAuth,
    authorization,
    createDoubtSlot
);

router.get(
    "/admin/slot/all",
    requiredAuth,
    authorization,
    getAllDoubtSlots
);

router.get(
    "/admin/slot/:id",
    requiredAuth,
    authorization,
    getDoubtSlotById
);

router.put(
    "/admin/slot/update/:id",
    requiredAuth,
    authorization,
    updateDoubtSlot
);

router.delete(
    "/admin/slot/delete/:id",
    requiredAuth,
    authorization,
    deleteDoubtSlot
);

router.patch(
    "/admin/slot/toggle/:id",
    requiredAuth,
    authorization,
    toggleDoubtSlot
);


export default router;