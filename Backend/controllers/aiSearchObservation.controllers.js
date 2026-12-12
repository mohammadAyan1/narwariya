import db from "../configs/db.js";
import fs from "fs";
import path from "path";

// ==========================================
// HELPER: FIND OBSERVATION BY ID
// ==========================================

const findObservationById = async (id) => {
    const [rows] = await db.query(
        `SELECT * FROM ai_search_observations WHERE id = ?`,
        [id]
    );

    return rows[0] || null;
};


// ==========================================
// 1. CREATE OBSERVATION
// USER + ADMIN
// ==========================================

// export const createObservation = async (req, res) => {
//     try {
//         const {
//             user_id,
//             query_id,

//             exact_search_query,
//             response_language,
//             observation_date,
//             observation_time,
//             search_session,
//             ai_answer_format,

//             recommendations_provided,
//             ai_answer_summary,

//             cited_sources,
//             factual_accuracy_check,
//             source_verification_notes,
//             competitor_other_brand_mentions,
//             additional_observations,
//             evidence_screenshot_url,

//             observation_confirmed
//         } = req.body;

//         // Required fields validation
//         if (
//             !query_id ||
//             !exact_search_query ||
//             !response_language ||
//             !observation_date ||
//             !observation_time ||
//             !ai_answer_summary
//         ) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Please provide all required fields."
//             });
//         }

//         // Admin can select user_id.
//         // Normal user can only create for himself.
//         const isAdmin = req.user.role === "ADMIN";

//         const finalUserId = isAdmin
//             ? (user_id || req.user.id)
//             : req.user.id;

//         // Check whether query exists
//         const [queryRows] = await db.query(
//             "SELECT id FROM `query` WHERE id = ?",
//             [query_id]
//         );

//         if (queryRows.length === 0) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Query not found."
//             });
//         }

//         // Check whether user exists
//         const [userRows] = await db.query(
//             "SELECT id FROM users WHERE id = ?",
//             [finalUserId]
//         );

//         if (userRows.length === 0) {
//             return res.status(404).json({
//                 success: false,
//                 message: "User not found."
//             });
//         }

//         // Prevent duplicate observation for same user and query
//         const [existing] = await db.query(
//             `SELECT id
//              FROM ai_search_observations
//              WHERE user_id = ? AND query_id = ?`,
//             [finalUserId, query_id]
//         );

//         if (existing.length > 0) {
//             return res.status(409).json({
//                 success: false,
//                 message: "Observation already submitted for this query."
//             });
//         }

//         const sql = `
//             INSERT INTO ai_search_observations (
//                 user_id,
//                 query_id,
//                 exact_search_query,
//                 response_language,
//                 observation_date,
//                 observation_time,
//                 search_session,
//                 ai_answer_format,
//                 recommendations_provided,
//                 ai_answer_summary,
//                 cited_sources,
//                 factual_accuracy_check,
//                 source_verification_notes,
//                 competitor_other_brand_mentions,
//                 additional_observations,
//                 evidence_screenshot_url,
//                 observation_confirmed
//             )
//             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
//         `;

//         const values = [
//             finalUserId,
//             query_id,
//             exact_search_query,
//             response_language,
//             observation_date,
//             observation_time,
//             search_session || null,
//             ai_answer_format || null,
//             recommendations_provided ?? false,
//             ai_answer_summary,
//             cited_sources || "NOT_CHECKED",
//             factual_accuracy_check || "NOT_CHECKED",
//             source_verification_notes || null,
//             competitor_other_brand_mentions || null,
//             additional_observations || null,
//             evidence_screenshot_url || null,
//             observation_confirmed ?? false
//         ];

//         const [result] = await db.query(sql, values);

//         const observation = await findObservationById(result.insertId);

//         return res.status(201).json({
//             success: true,
//             message: "Observation created successfully.",
//             data: observation
//         });

//     } catch (error) {
//         console.error("Create Observation Error:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Internal server error.",
//             error: error.message
//         });
//     }
// };




// ========================================
// HELPER: DELETE UPLOADED FILES
// ========================================

const deleteUploadedFiles = (files = []) => {

    files.forEach((file) => {

        if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
        }

    });

};


// ========================================
// CREATE OBSERVATION
// ========================================
export const createObservation = async (req, res) => {

    const uploadedFiles = req.files || [];

    try {

        const {
            user_id,
            query_id,

            exact_search_query,
            response_language,
            observation_date,
            observation_time,
            search_session,
            ai_answer_format,

            recommendations_provided,
            ai_answer_summary,

            cited_sources,
            factual_accuracy_check,
            source_verification_notes,
            competitor_other_brand_mentions,
            additional_observations,

            observation_confirmed

        } = req.body;


        // ========================================
        // REQUIRED VALIDATION
        // ========================================

        if (
            !query_id ||
            !exact_search_query ||
            !response_language ||
            !observation_date ||
            !observation_time ||
            !ai_answer_summary
        ) {

            deleteUploadedFiles(uploadedFiles);

            return res.status(400).json({

                success: false,

                message: "Please provide all required fields."

            });

        }


        // ========================================
        // USER ID VALIDATION
        // ========================================

        const isAdmin = req.user.role === "ADMIN";

        const finalUserId = isAdmin
            ? (user_id || req.user.id)
            : req.user.id;


        // ========================================
        // CHECK QUERY EXISTS
        // ========================================

        const [queryRows] = await db.query(

            "SELECT id FROM `query` WHERE id = ?",

            [query_id]

        );


        if (queryRows.length === 0) {

            deleteUploadedFiles(uploadedFiles);

            return res.status(404).json({

                success: false,

                message: "Query not found."

            });

        }


        // ========================================
        // CHECK USER EXISTS
        // ========================================

        const [userRows] = await db.query(

            "SELECT id FROM users WHERE id = ?",

            [finalUserId]

        );


        if (userRows.length === 0) {

            deleteUploadedFiles(uploadedFiles);

            return res.status(404).json({

                success: false,

                message: "User not found."

            });

        }


        // ========================================
        // CHECK DUPLICATE OBSERVATION
        // ========================================

        const [existing] = await db.query(

            `SELECT id
             FROM ai_search_observations
             WHERE user_id = ?
    AND query_id = ? `,

            [finalUserId, query_id]

        );


        if (existing.length > 0) {

            deleteUploadedFiles(uploadedFiles);

            return res.status(409).json({

                success: false,

                message: "Observation already submitted for this query."

            });

        }


        // ========================================
        // IMAGE URLS
        // ========================================

        const imageUrls = uploadedFiles.map((file) => {

            return `/ uploads / observations / ${file.filename} `;

        });


        // ========================================
        // CONVERT BOOLEAN VALUES
        // ========================================

        const toBoolean = (value) => {

            if (typeof value === "boolean") {
                return value;
            }

            return value === "true" || value === "1";

        };


        // ========================================
        // INSERT OBSERVATION
        // ========================================

        const sql = `

            INSERT INTO ai_search_observations(

        user_id,
        query_id,

        exact_search_query,
        response_language,

        observation_date,
        observation_time,

        search_session,
        ai_answer_format,

        recommendations_provided,
        ai_answer_summary,

        cited_sources,
        factual_accuracy_check,

        source_verification_notes,

        competitor_other_brand_mentions,

        additional_observations,

        evidence_screenshot_urls,

        observation_confirmed

    )

VALUES(

                ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?, ?, ?

)

    `;


        const values = [

            finalUserId,
            query_id,

            exact_search_query,
            response_language,

            observation_date,
            observation_time,

            search_session || null,
            ai_answer_format || null,

            toBoolean(recommendations_provided),

            ai_answer_summary,

            cited_sources || "NOT_CHECKED",

            factual_accuracy_check || "NOT_CHECKED",

            source_verification_notes || null,

            competitor_other_brand_mentions || null,

            additional_observations || null,

            imageUrls.length > 0
                ? JSON.stringify(imageUrls)
                : null,

            toBoolean(observation_confirmed)

        ];


        const [result] = await db.query(sql, values);


        // ========================================
        // FETCH CREATED OBSERVATION
        // ========================================

        const observation = await findObservationById(
            result.insertId
        );


        // ========================================
        // SUCCESS RESPONSE
        // ========================================

        return res.status(201).json({

            success: true,

            message: "Observation created successfully.",

            data: {

                ...observation,

                evidence_screenshot_urls: imageUrls

            }

        });


    } catch (error) {

        console.error(
            "Create Observation Error:",
            error
        );


        // Delete uploaded files if DB operation fails
        deleteUploadedFiles(uploadedFiles);


        return res.status(500).json({

            success: false,

            message: "Internal server error.",

            error: error.message

        });

    }

};


// ==========================================
// 2. GET MY OBSERVATIONS
// USER + ADMIN
// ==========================================
export const getMyObservations = async (req, res) => {
    try {
        const userId = req.user.id;

        const [rows] = await db.query(
            `
SELECT
a.*,
    u.name AS user_name
            FROM ai_search_observations a
            LEFT JOIN users u ON u.id = a.user_id
            WHERE a.user_id = ?
    ORDER BY a.created_at DESC
        `,
            [userId]
        );

        return res.status(200).json({
            success: true,
            message: "Your observations fetched successfully.",
            total: rows.length,
            data: rows
        });

    } catch (error) {
        console.error("Get My Observations Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error.",
            error: error.message
        });
    }
};


// ==========================================
// 3. GET ALL OBSERVATIONS
// ADMIN ONLY
// ==========================================

export const getAllObservations = async (req, res) => {
    try {
        const [rows] = await db.query(
            `
SELECT
a.*,
    u.name AS user_name
            FROM ai_search_observations a
            LEFT JOIN users u ON u.id = a.user_id
            ORDER BY a.created_at DESC
            `
        );

        return res.status(200).json({
            success: true,
            message: "All observations fetched successfully.",
            total: rows.length,
            data: rows
        });

    } catch (error) {
        console.error("Get All Observations Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error.",
            error: error.message
        });
    }
};


// ==========================================
// 4. GET OBSERVATION BY ID
// USER + ADMIN
// ==========================================

export const getObservationById = async (req, res) => {
    try {
        const { id } = req.params;

        const observation = await findObservationById(id);

        if (!observation) {
            return res.status(404).json({
                success: false,
                message: "Observation not found."
            });
        }

        // User can only see own observation
        if (
            req.user.role !== "ADMIN" &&
            observation.user_id !== req.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to access this observation."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Observation fetched successfully.",
            data: observation
        });

    } catch (error) {
        console.error("Get Observation By ID Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error.",
            error: error.message
        });
    }
};


// ==========================================
// 5. UPDATE OBSERVATION
// ADMIN ONLY
// ==========================================

export const updateObservation = async (req, res) => {
    try {
        const { id } = req.params;

        const existing = await findObservationById(id);

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Observation not found."
            });
        }

        const allowedFields = [
            "user_id",
            "query_id",
            "exact_search_query",
            "response_language",
            "observation_date",
            "observation_time",
            "search_session",
            "ai_answer_format",
            "recommendations_provided",
            "ai_answer_summary",
            "cited_sources",
            "factual_accuracy_check",
            "source_verification_notes",
            "competitor_other_brand_mentions",
            "additional_observations",
            "evidence_screenshot_url",
            "observation_confirmed"
        ];

        const updates = [];
        const values = [];

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates.push(`\`${field}\` = ?`);
                values.push(req.body[field]);
            }
        }

        if (updates.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update."
            });
        }

        // Validate new user_id if provided
        if (req.body.user_id !== undefined) {
            const [userRows] = await db.query(
                "SELECT id FROM users WHERE id = ?",
                [req.body.user_id]
            );

            if (userRows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "New user not found."
                });
            }
        }

        // Validate new query_id if provided
        if (req.body.query_id !== undefined) {
            const [queryRows] = await db.query(
                "SELECT id FROM `query` WHERE id = ?",
                [req.body.query_id]
            );

            if (queryRows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "New query not found."
                });
            }
        }

        // Check duplicate user_id + query_id combination
        const newUserId = req.body.user_id ?? existing.user_id;
        const newQueryId = req.body.query_id ?? existing.query_id;

        const [duplicate] = await db.query(
            `
            SELECT id
            FROM ai_search_observations
            WHERE user_id = ?
            AND query_id = ?
            AND id != ?
            `,
            [newUserId, newQueryId, id]
        );

        if (duplicate.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Another observation already exists for this user and query."
            });
        }

        values.push(id);

        await db.query(
            `
            UPDATE ai_search_observations
            SET ${updates.join(", ")}
            WHERE id = ?
            `,
            values
        );

        const updatedObservation = await findObservationById(id);

        return res.status(200).json({
            success: true,
            message: "Observation updated successfully.",
            data: updatedObservation
        });

    } catch (error) {
        console.error("Update Observation Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error.",
            error: error.message
        });
    }
};


// ==========================================
// 6. DELETE OBSERVATION
// ADMIN ONLY
// ==========================================

export const deleteObservation = async (req, res) => {
    try {
        const { id } = req.params;

        const existing = await findObservationById(id);

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Observation not found."
            });
        }

        await db.query(
            "DELETE FROM ai_search_observations WHERE id = ?",
            [id]
        );

        return res.status(200).json({
            success: true,
            message: "Observation deleted successfully."
        });

    } catch (error) {
        console.error("Delete Observation Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error.",
            error: error.message
        });
    }
};