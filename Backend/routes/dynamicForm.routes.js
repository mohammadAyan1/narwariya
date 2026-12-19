
// import express from "express";

// import requiredAuth from "../middlewares/auth.js";

// import {
//     getFormDataByQueryId,
//     getFormDataByQueryIdForAdmin
// } from "../controllers/dynamicForm.controllers.js";

// import {
//     authorization
// } from "../middlewares/authorization.js";

// import dynamicFormUpload from "../middlewares/dynamicFormUpload.js";

// import {

//     createDynamicForm,

//     getAdminForms,

//     getDynamicFormById,

//     getPublishedForms,

//     submitDynamicForm,

//     getFormSubmissions,

//     getSubmissionDetails,

//     downloadFormFile,
//     deleteDynamicForm,
//     updateDynamicForm,
//     getFormVersionHistory

// } from "../controllers/dynamicForm.controllers.js";


// const router = express.Router();


// // ========================================
// // ADMIN ROUTES
// // ========================================


// // 1. CREATE DYNAMIC FORM

// router.post(
//     "/create",
//     requiredAuth,
//     authorization,
//     createDynamicForm
// );


// // 2. ADMIN GET ALL FORMS

// router.get(
//     "/admin/all",
//     requiredAuth,
//     authorization,
//     getAdminForms
// );


// // 3. ADMIN GET FORM DETAILS

// router.get(
//     "/admin/:id",
//     requiredAuth,
//     authorization,
//     getDynamicFormById
// );


// // 4. ADMIN GET FORM SUBMISSIONS

// router.get(
//     "/admin/:id/submissions",
//     requiredAuth,
//     authorization,
//     getFormSubmissions
// );


// // 5. ADMIN GET SINGLE SUBMISSION DETAILS

// router.get(
//     "/admin/submission/:id",
//     requiredAuth,
//     authorization,
//     getSubmissionDetails
// );


// // ========================================
// // USER ROUTES
// // ========================================


// // 6. USER GET PUBLISHED FORMS

// router.get(
//     "/published",
//     requiredAuth,
//     getPublishedForms
// );


// // 7. USER GET FORM DETAILS

// router.get(
//     "/:id",
//     requiredAuth,
//     getDynamicFormById
// );




// router.get(
//     "/admin/:id/versions",
//     requiredAuth,
//     authorization,
//     getFormVersionHistory
// );


// // USER GET QUERY DETAILS WITH FORM DATA

// router.get(
//     "/query/:query_id/details",
//     requiredAuth,
//     getFormDataByQueryId
// );




// router.get(
//     "/admin/query/:query_id/details",
//     requiredAuth,
//     authorization,
//     getFormDataByQueryIdForAdmin
// );



// router.get(
//     "/files/:id/download",
//     requiredAuth,
//     downloadFormFile
// );


// // 8. USER SUBMIT FORM

// router.post(
//     "/:id/submit",
//     requiredAuth,
//     dynamicFormUpload,
//     submitDynamicForm
// );


// // ========================================
// // FILE DOWNLOAD
// // ========================================




// // ========================================
// // ADMIN UPDATE FORM
// // ========================================

// router.put(
//     "/admin/:id",
//     requiredAuth,
//     authorization,
//     updateDynamicForm
// );


// // ========================================
// // ADMIN DELETE FORM
// // ========================================

// router.delete(
//     "/admin/:id",
//     requiredAuth,
//     authorization,
//     deleteDynamicForm
// );




// export default router;






import express from "express";

import requiredAuth from "../middlewares/auth.js";
import { authorization } from "../middlewares/authorization.js";
import dynamicFormUpload from "../middlewares/dynamicFormUpload.js";

import {
    createDynamicForm,
    getAdminForms,
    getDynamicFormById,
    getPublishedForms,
    submitDynamicForm,
    saveDynamicFormDraft,
    getDynamicFormDraft,
    getFormSubmissions,
    getSubmissionDetails,
    downloadFormFile,
    deleteDynamicForm,
    updateDynamicForm,
    getFormVersionHistory,
    getFormDataByQueryId,
    getFormDataByQueryIdForAdmin,
    updateSubmittedFormByAdmin
} from "../controllers/dynamicForm.controllers.js";

const router = express.Router();

// ADMIN
router.post("/create", requiredAuth, authorization, createDynamicForm);
router.get("/admin/all", requiredAuth, authorization, getAdminForms);
router.get("/admin/:id", requiredAuth, authorization, getDynamicFormById);
router.get("/admin/:id/submissions", requiredAuth, authorization, getFormSubmissions);
router.get("/admin/submission/:id", requiredAuth, authorization, getSubmissionDetails);
router.get("/admin/:id/versions", requiredAuth, authorization, getFormVersionHistory);
router.get("/admin/query/:query_id/details", requiredAuth, authorization, getFormDataByQueryIdForAdmin);
router.put("/admin/:id", requiredAuth, authorization, updateDynamicForm);
router.delete("/admin/:id", requiredAuth, authorization, deleteDynamicForm);

// USER
router.get("/published", requiredAuth, getPublishedForms);
router.get("/query/:query_id/details", requiredAuth, getFormDataByQueryId);
router.get("/files/:id/download", requiredAuth, downloadFormFile);

// Draft must be registered before the generic GET /:id route.
router.get("/:id/draft", requiredAuth, getDynamicFormDraft);
router.put("/:id/draft", requiredAuth, dynamicFormUpload, saveDynamicFormDraft);

router.get("/:id", requiredAuth, getDynamicFormById);
router.post("/:id/submit", requiredAuth, dynamicFormUpload, submitDynamicForm);

// ADMIN UPDATE USER SUBMITTED FORM

router.put(
    "/admin/submission/:id",
    requiredAuth,
    authorization,
    updateSubmittedFormByAdmin
);

export default router;
