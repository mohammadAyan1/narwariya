// import db from "../configs/db.js";
// import fs from "fs";
// import path from "path";

// // ==========================================
// // HELPER: FIND OBSERVATION BY ID
// // ==========================================

// const findObservationById = async (id) => {
//     const [rows] = await db.query(
//         `SELECT * FROM ai_search_observations WHERE id = ?`,
//         [id]
//     );

//     return rows[0] || null;
// };


// // ==========================================
// // 1. CREATE OBSERVATION
// // USER + ADMIN
// // ==========================================

// // export const createObservation = async (req, res) => {
// //     try {
// //         const {
// //             user_id,
// //             query_id,

// //             exact_search_query,
// //             response_language,
// //             observation_date,
// //             observation_time,
// //             search_session,
// //             ai_answer_format,

// //             recommendations_provided,
// //             ai_answer_summary,

// //             cited_sources,
// //             factual_accuracy_check,
// //             source_verification_notes,
// //             competitor_other_brand_mentions,
// //             additional_observations,
// //             evidence_screenshot_url,

// //             observation_confirmed
// //         } = req.body;

// //         // Required fields validation
// //         if (
// //             !query_id ||
// //             !exact_search_query ||
// //             !response_language ||
// //             !observation_date ||
// //             !observation_time ||
// //             !ai_answer_summary
// //         ) {
// //             return res.status(400).json({
// //                 success: false,
// //                 message: "Please provide all required fields."
// //             });
// //         }

// //         // Admin can select user_id.
// //         // Normal user can only create for himself.
// //         const isAdmin = req.user.role === "ADMIN";

// //         const finalUserId = isAdmin
// //             ? (user_id || req.user.id)
// //             : req.user.id;

// //         // Check whether query exists
// //         const [queryRows] = await db.query(
// //             "SELECT id FROM `query` WHERE id = ?",
// //             [query_id]
// //         );

// //         if (queryRows.length === 0) {
// //             return res.status(404).json({
// //                 success: false,
// //                 message: "Query not found."
// //             });
// //         }

// //         // Check whether user exists
// //         const [userRows] = await db.query(
// //             "SELECT id FROM users WHERE id = ?",
// //             [finalUserId]
// //         );

// //         if (userRows.length === 0) {
// //             return res.status(404).json({
// //                 success: false,
// //                 message: "User not found."
// //             });
// //         }

// //         // Prevent duplicate observation for same user and query
// //         const [existing] = await db.query(
// //             `SELECT id
// //              FROM ai_search_observations
// //              WHERE user_id = ? AND query_id = ?`,
// //             [finalUserId, query_id]
// //         );

// //         if (existing.length > 0) {
// //             return res.status(409).json({
// //                 success: false,
// //                 message: "Observation already submitted for this query."
// //             });
// //         }

// //         const sql = `
// //             INSERT INTO ai_search_observations (
// //                 user_id,
// //                 query_id,
// //                 exact_search_query,
// //                 response_language,
// //                 observation_date,
// //                 observation_time,
// //                 search_session,
// //                 ai_answer_format,
// //                 recommendations_provided,
// //                 ai_answer_summary,
// //                 cited_sources,
// //                 factual_accuracy_check,
// //                 source_verification_notes,
// //                 competitor_other_brand_mentions,
// //                 additional_observations,
// //                 evidence_screenshot_url,
// //                 observation_confirmed
// //             )
// //             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
// //         `;

// //         const values = [
// //             finalUserId,
// //             query_id,
// //             exact_search_query,
// //             response_language,
// //             observation_date,
// //             observation_time,
// //             search_session || null,
// //             ai_answer_format || null,
// //             recommendations_provided ?? false,
// //             ai_answer_summary,
// //             cited_sources || "NOT_CHECKED",
// //             factual_accuracy_check || "NOT_CHECKED",
// //             source_verification_notes || null,
// //             competitor_other_brand_mentions || null,
// //             additional_observations || null,
// //             evidence_screenshot_url || null,
// //             observation_confirmed ?? false
// //         ];

// //         const [result] = await db.query(sql, values);

// //         const observation = await findObservationById(result.insertId);

// //         return res.status(201).json({
// //             success: true,
// //             message: "Observation created successfully.",
// //             data: observation
// //         });

// //     } catch (error) {
// //         console.error("Create Observation Error:", error);

// //         return res.status(500).json({
// //             success: false,
// //             message: "Internal server error.",
// //             error: error.message
// //         });
// //     }
// // };




// // ========================================
// // HELPER: DELETE UPLOADED FILES
// // ========================================

// const deleteUploadedFiles = (files = []) => {

//     files.forEach((file) => {

//         if (fs.existsSync(file.path)) {
//             fs.unlinkSync(file.path);
//         }

//     });

// };


// // ========================================
// // CREATE OBSERVATION
// // ========================================
// export const createObservation = async (req, res) => {

//     const uploadedFiles = req.files || [];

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

//             observation_confirmed

//         } = req.body;


//         // ========================================
//         // REQUIRED VALIDATION
//         // ========================================

//         if (
//             !query_id ||
//             !exact_search_query ||
//             !response_language ||
//             !observation_date ||
//             !observation_time ||
//             !ai_answer_summary
//         ) {

//             deleteUploadedFiles(uploadedFiles);

//             return res.status(400).json({

//                 success: false,

//                 message: "Please provide all required fields."

//             });

//         }


//         // ========================================
//         // USER ID VALIDATION
//         // ========================================

//         const isAdmin = req.user.role === "ADMIN";

//         const finalUserId = isAdmin
//             ? (user_id || req.user.id)
//             : req.user.id;


//         // ========================================
//         // CHECK QUERY EXISTS
//         // ========================================

//         const [queryRows] = await db.query(

//             "SELECT id FROM `query` WHERE id = ?",

//             [query_id]

//         );


//         if (queryRows.length === 0) {

//             deleteUploadedFiles(uploadedFiles);

//             return res.status(404).json({

//                 success: false,

//                 message: "Query not found."

//             });

//         }


//         // ========================================
//         // CHECK USER EXISTS
//         // ========================================

//         const [userRows] = await db.query(

//             "SELECT id FROM users WHERE id = ?",

//             [finalUserId]

//         );


//         if (userRows.length === 0) {

//             deleteUploadedFiles(uploadedFiles);

//             return res.status(404).json({

//                 success: false,

//                 message: "User not found."

//             });

//         }


//         // ========================================
//         // CHECK DUPLICATE OBSERVATION
//         // ========================================

//         const [existing] = await db.query(

//             `SELECT id
//              FROM ai_search_observations
//              WHERE user_id = ?
//     AND query_id = ? `,

//             [finalUserId, query_id]

//         );


//         if (existing.length > 0) {

//             deleteUploadedFiles(uploadedFiles);

//             return res.status(409).json({

//                 success: false,

//                 message: "Observation already submitted for this query."

//             });

//         }


//         // ========================================
//         // IMAGE URLS
//         // ========================================

//         const imageUrls = uploadedFiles.map((file) => {

//             return `/ uploads / observations / ${file.filename} `;

//         });


//         // ========================================
//         // CONVERT BOOLEAN VALUES
//         // ========================================

//         const toBoolean = (value) => {

//             if (typeof value === "boolean") {
//                 return value;
//             }

//             return value === "true" || value === "1";

//         };


//         // ========================================
//         // INSERT OBSERVATION
//         // ========================================

//         const sql = `

//             INSERT INTO ai_search_observations(

//         user_id,
//         query_id,

//         exact_search_query,
//         response_language,

//         observation_date,
//         observation_time,

//         search_session,
//         ai_answer_format,

//         recommendations_provided,
//         ai_answer_summary,

//         cited_sources,
//         factual_accuracy_check,

//         source_verification_notes,

//         competitor_other_brand_mentions,

//         additional_observations,

//         evidence_screenshot_urls,

//         observation_confirmed

//     )

// VALUES(

//                 ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
//                 ?, ?, ?, ?, ?, ?, ?

// )

//     `;


//         const values = [

//             finalUserId,
//             query_id,

//             exact_search_query,
//             response_language,

//             observation_date,
//             observation_time,

//             search_session || null,
//             ai_answer_format || null,

//             toBoolean(recommendations_provided),

//             ai_answer_summary,

//             cited_sources || "NOT_CHECKED",

//             factual_accuracy_check || "NOT_CHECKED",

//             source_verification_notes || null,

//             competitor_other_brand_mentions || null,

//             additional_observations || null,

//             imageUrls.length > 0
//                 ? JSON.stringify(imageUrls)
//                 : null,

//             toBoolean(observation_confirmed)

//         ];


//         const [result] = await db.query(sql, values);


//         // ========================================
//         // FETCH CREATED OBSERVATION
//         // ========================================

//         const observation = await findObservationById(
//             result.insertId
//         );


//         // ========================================
//         // SUCCESS RESPONSE
//         // ========================================

//         return res.status(201).json({

//             success: true,

//             message: "Observation created successfully.",

//             data: {

//                 ...observation,

//                 evidence_screenshot_urls: imageUrls

//             }

//         });


//     } catch (error) {

//         console.error(
//             "Create Observation Error:",
//             error
//         );


//         // Delete uploaded files if DB operation fails
//         deleteUploadedFiles(uploadedFiles);


//         return res.status(500).json({

//             success: false,

//             message: "Internal server error.",

//             error: error.message

//         });

//     }

// };


// // ==========================================
// // 2. GET MY OBSERVATIONS
// // USER + ADMIN
// // ==========================================
// export const getMyObservations = async (req, res) => {
//     try {
//         const userId = req.user.id;

//         const [rows] = await db.query(
//             `
// SELECT
// a.*,
//     u.name AS user_name
//             FROM ai_search_observations a
//             LEFT JOIN users u ON u.id = a.user_id
//             WHERE a.user_id = ?
//     ORDER BY a.created_at DESC
//         `,
//             [userId]
//         );

//         return res.status(200).json({
//             success: true,
//             message: "Your observations fetched successfully.",
//             total: rows.length,
//             data: rows
//         });

//     } catch (error) {
//         console.error("Get My Observations Error:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Internal server error.",
//             error: error.message
//         });
//     }
// };


// // ==========================================
// // 3. GET ALL OBSERVATIONS
// // ADMIN ONLY
// // ==========================================

// export const getAllObservations = async (req, res) => {
//     try {
//         const [rows] = await db.query(
//             `
// SELECT
// a.*,
//     u.name AS user_name
//             FROM ai_search_observations a
//             LEFT JOIN users u ON u.id = a.user_id
//             ORDER BY a.created_at DESC
//             `
//         );

//         return res.status(200).json({
//             success: true,
//             message: "All observations fetched successfully.",
//             total: rows.length,
//             data: rows
//         });

//     } catch (error) {
//         console.error("Get All Observations Error:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Internal server error.",
//             error: error.message
//         });
//     }
// };


// // ==========================================
// // 4. GET OBSERVATION BY ID
// // USER + ADMIN
// // ==========================================

// export const getObservationById = async (req, res) => {
//     try {
//         const { id } = req.params;

//         const observation = await findObservationById(id);

//         if (!observation) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Observation not found."
//             });
//         }

//         // User can only see own observation
//         if (
//             req.user.role !== "ADMIN" &&
//             observation.user_id !== req.user.id
//         ) {
//             return res.status(403).json({
//                 success: false,
//                 message: "You are not allowed to access this observation."
//             });
//         }

//         return res.status(200).json({
//             success: true,
//             message: "Observation fetched successfully.",
//             data: observation
//         });

//     } catch (error) {
//         console.error("Get Observation By ID Error:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Internal server error.",
//             error: error.message
//         });
//     }
// };


// // ==========================================
// // 5. UPDATE OBSERVATION
// // ADMIN ONLY
// // ==========================================

// export const updateObservation = async (req, res) => {
//     try {
//         const { id } = req.params;

//         const existing = await findObservationById(id);

//         if (!existing) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Observation not found."
//             });
//         }

//         const allowedFields = [
//             "user_id",
//             "query_id",
//             "exact_search_query",
//             "response_language",
//             "observation_date",
//             "observation_time",
//             "search_session",
//             "ai_answer_format",
//             "recommendations_provided",
//             "ai_answer_summary",
//             "cited_sources",
//             "factual_accuracy_check",
//             "source_verification_notes",
//             "competitor_other_brand_mentions",
//             "additional_observations",
//             "evidence_screenshot_url",
//             "observation_confirmed"
//         ];

//         const updates = [];
//         const values = [];

//         for (const field of allowedFields) {
//             if (req.body[field] !== undefined) {
//                 updates.push(`\`${field}\` = ?`);
//                 values.push(req.body[field]);
//             }
//         }

//         if (updates.length === 0) {
//             return res.status(400).json({
//                 success: false,
//                 message: "No valid fields provided for update."
//             });
//         }

//         // Validate new user_id if provided
//         if (req.body.user_id !== undefined) {
//             const [userRows] = await db.query(
//                 "SELECT id FROM users WHERE id = ?",
//                 [req.body.user_id]
//             );

//             if (userRows.length === 0) {
//                 return res.status(404).json({
//                     success: false,
//                     message: "New user not found."
//                 });
//             }
//         }

//         // Validate new query_id if provided
//         if (req.body.query_id !== undefined) {
//             const [queryRows] = await db.query(
//                 "SELECT id FROM `query` WHERE id = ?",
//                 [req.body.query_id]
//             );

//             if (queryRows.length === 0) {
//                 return res.status(404).json({
//                     success: false,
//                     message: "New query not found."
//                 });
//             }
//         }

//         // Check duplicate user_id + query_id combination
//         const newUserId = req.body.user_id ?? existing.user_id;
//         const newQueryId = req.body.query_id ?? existing.query_id;

//         const [duplicate] = await db.query(
//             `
//             SELECT id
//             FROM ai_search_observations
//             WHERE user_id = ?
//             AND query_id = ?
//             AND id != ?
//             `,
//             [newUserId, newQueryId, id]
//         );

//         if (duplicate.length > 0) {
//             return res.status(409).json({
//                 success: false,
//                 message: "Another observation already exists for this user and query."
//             });
//         }

//         values.push(id);

//         await db.query(
//             `
//             UPDATE ai_search_observations
//             SET ${updates.join(", ")}
//             WHERE id = ?
//             `,
//             values
//         );

//         const updatedObservation = await findObservationById(id);

//         return res.status(200).json({
//             success: true,
//             message: "Observation updated successfully.",
//             data: updatedObservation
//         });

//     } catch (error) {
//         console.error("Update Observation Error:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Internal server error.",
//             error: error.message
//         });
//     }
// };


// // ==========================================
// // 6. DELETE OBSERVATION
// // ADMIN ONLY
// // ==========================================

// export const deleteObservation = async (req, res) => {
//     try {
//         const { id } = req.params;

//         const existing = await findObservationById(id);

//         if (!existing) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Observation not found."
//             });
//         }

//         await db.query(
//             "DELETE FROM ai_search_observations WHERE id = ?",
//             [id]
//         );

//         return res.status(200).json({
//             success: true,
//             message: "Observation deleted successfully."
//         });

//     } catch (error) {
//         console.error("Delete Observation Error:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Internal server error.",
//             error: error.message
//         });
//     }
// };



import db from "../configs/db.js";


// ========================================
// HELPERS
// ========================================

const isValidId = (id) => {

    return Number.isInteger(Number(id)) &&
        Number(id) > 0;

};


const toBoolean = (value) => {

    if (typeof value === "boolean") {
        return value;
    }

    return value === "true" || value === "1";

};


const parseArray = (value) => {

    if (Array.isArray(value)) {
        return value;
    }

    if (typeof value === "string") {

        try {
            const parsed = JSON.parse(value);

            return Array.isArray(parsed) ? parsed : [];

        } catch {
            return [];
        }

    }

    return [];

};


// ========================================
// GET COMPLETE OBSERVATION
// ========================================

const findObservationById = async (id) => {

    const [observations] = await db.query(
        `
        SELECT
            o.*,
            u.name AS user_name

        FROM ai_observation_runs o

        LEFT JOIN users u
            ON u.id = o.user_id

        WHERE o.id = ?
        `,
        [id]
    );

    if (!observations.length) {
        return null;
    }

    const observation = observations[0];


    // FETCH PLATFORM RESPONSES

    const [platforms] = await db.query(
        `
        SELECT *
        FROM ai_observation_platform_responses

        WHERE observation_id = ?

        ORDER BY id ASC
        `,
        [id]
    );


    // FETCH RECOMMENDATIONS

    for (const platform of platforms) {

        const [recommendations] = await db.query(
            `
            SELECT *

            FROM ai_observation_recommendations

            WHERE platform_response_id = ?

            ORDER BY display_order ASC
            `,
            [platform.id]
        );

        platform.recommendations = recommendations;

    }


    observation.platform_responses = platforms;

    return observation;

};


// ========================================
// VALIDATE PLATFORM DATA
// ========================================

const validatePlatformData = (platforms) => {

    if (!Array.isArray(platforms) || platforms.length !== 2) {

        return "Exactly two AI platform responses are required.";

    }

    const names = platforms.map(
        p => String(p.platform_name || "").trim().toLowerCase()
    );

    if (!names[0] || !names[1] || names[0] === names[1]) {

        return "Two different AI platforms are required.";

    }

    for (const platform of platforms) {

        if (!platform.ai_answer_summary?.trim()) {

            return `AI answer summary is required for ${platform.platform_name}.`;

        }

        const recommendations = platform.recommendations_provided
            ? platform.recommendations || []
            : [];

        if (recommendations.length > 5) {

            return "Maximum 5 recommendations are allowed per AI platform.";

        }

        for (const item of recommendations) {

            if (!item.recommendation_name?.trim()) {

                return "Recommendation name is required.";

            }

        }

    }

    return null;

};


// ========================================
// INSERT PLATFORM RESPONSES
// ========================================

const insertPlatformResponses = async (
    connection,
    observationId,
    platforms
) => {

    for (const platform of platforms) {

        const [result] = await connection.execute(
            `
            INSERT INTO ai_observation_platform_responses
            (
                observation_id,
                platform_name,
                recommendations_provided,
                ai_answer_summary
            )

            VALUES (?, ?, ?, ?)
            `,
            [
                observationId,
                platform.platform_name.trim(),
                toBoolean(platform.recommendations_provided),
                platform.ai_answer_summary.trim()
            ]
        );


        const responseId = result.insertId;


        const recommendations = platform.recommendations_provided
            ? platform.recommendations || []
            : [];


        for (let i = 0; i < recommendations.length; i++) {

            const item = recommendations[i];

            await connection.execute(
                `
                INSERT INTO ai_observation_recommendations
                (
                    platform_response_id,
                    recommendation_name,
                    display_order,
                    recommendation_reason,
                    cited_website_url
                )

                VALUES (?, ?, ?, ?, ?)
                `,
                [
                    responseId,
                    item.recommendation_name,
                    item.display_order || i + 1,
                    item.recommendation_reason || null,
                    item.cited_website_url || null
                ]
            );

        }

    }

};


// ========================================
// 1. CREATE OBSERVATION
// USER + ADMIN
// ========================================

export const createObservation = async (req, res) => {

    let connection;

    const { id: user_id } = req.user

    try {

        const {


            query_id,

            employee_id,
            assignment_id,

            ai_platform_1,
            ai_platform_2,

            exact_search_query,
            response_language,
            observation_date,
            observation_time,
            search_session,
            ai_answer_format,

            platform_responses,

            system_suggested_action,
            candidate_final_action,
            comparison_outcome,

            research_reference_number,
            nature_of_research,
            search_objective,
            industry_sector,
            subject_of_analysis,
            primary_ai_platform,
            secondary_ai_platform,
            research_question,

            observation_confirmed,

            common_products,

            platform_1_unique_products,

            platform_2_unique_products


        } = req.body;


        // REQUIRED VALIDATION

        if (
            !employee_id ||
            !assignment_id ||
            !ai_platform_1 ||
            !ai_platform_2 ||
            !exact_search_query ||
            !response_language ||
            !observation_date ||
            !observation_time ||
            !research_question
        ) {

            return res.status(400).json({

                success: false,

                message: "Please provide all required fields."

            });

        }


        // PLATFORM DATA

        const platforms = parseArray(platform_responses);


        const platformError = validatePlatformData(platforms);

        if (platformError) {

            return res.status(400).json({

                success: false,

                message: platformError

            });

        }


        // CHECK ASSIGNED PLATFORMS

        const platformNames = platforms.map(
            p => p.platform_name.trim().toLowerCase()
        );

        if (
            platformNames[0] !== ai_platform_1.trim().toLowerCase() ||
            platformNames[1] !== ai_platform_2.trim().toLowerCase()
        ) {

            return res.status(400).json({

                success: false,

                message: "Platform responses must match assigned AI platforms."

            });

        }


        // USER VALIDATION

        const finalUserId = req.user.role === "ADMIN"
            ? (user_id || req.user.id)
            : req.user.id;


        connection = await db.getConnection();

        await connection.beginTransaction();


        // CHECK USER

        const [users] = await connection.execute(
            "SELECT id FROM users WHERE id = ?",
            [finalUserId]
        );

        if (!users.length) {

            await connection.rollback();

            return res.status(404).json({

                success: false,
                message: "User not found."

            });

        }


        // CHECK QUERY IF PROVIDED

        if (query_id) {

            const [queries] = await connection.execute(
                "SELECT id FROM `query` WHERE id = ?",
                [query_id]
            );

            if (!queries.length) {

                await connection.rollback();

                return res.status(404).json({

                    success: false,
                    message: "Query not found."

                });

            }

        }


        // PREVENT DUPLICATE

        const [existing] = await connection.execute(
            `
            SELECT id

            FROM ai_observation_runs

            WHERE user_id = ?
            AND assignment_id = ?
            `,
            [
                finalUserId,
                assignment_id
            ]
        );


        if (existing.length) {

            await connection.rollback();

            return res.status(409).json({

                success: false,

                message: "Observation already submitted for this assignment.",

                observation_id: existing[0].id

            });

        }


        // INSERT MAIN OBSERVATION

        const [result] = await connection.execute(
            `
            INSERT INTO ai_observation_runs
            (

                user_id,
                query_id,

                employee_id,
                assignment_id,

                ai_platform_1,
                ai_platform_2,

                exact_search_query,
                response_language,
                observation_date,
                observation_time,
                search_session,
                ai_answer_format,

                system_suggested_action,
                candidate_final_action,
                comparison_outcome,

                research_reference_number,
                nature_of_research,
                search_objective,
                industry_sector,
                subject_of_analysis,
                primary_ai_platform,
                secondary_ai_platform,
                research_question,

                observation_confirmed,
                common_products,
                platform_1_unique_products,
                platform_2_unique_products

            )

            VALUES (
                ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?, ?,
                ?, ?, ?,
                ?, ?, ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?
            )
            `,
            [

                finalUserId,
                query_id || null,

                employee_id,
                assignment_id,

                ai_platform_1,
                ai_platform_2,

                exact_search_query,
                response_language,
                observation_date,
                observation_time,
                search_session || null,
                ai_answer_format || null,

                system_suggested_action || null,
                candidate_final_action || null,
                comparison_outcome || null,

                research_reference_number || null,
                nature_of_research || null,
                search_objective || null,
                industry_sector || null,
                subject_of_analysis || null,
                primary_ai_platform || ai_platform_1,
                secondary_ai_platform || ai_platform_2,
                research_question,

                toBoolean(observation_confirmed),
                common_products || null,

                platform_1_unique_products || null,

                platform_2_unique_products || null

            ]
        );


        const observationId = result.insertId;


        // INSERT CHATGPT + GEMINI DATA

        await insertPlatformResponses(
            connection,
            observationId,
            platforms
        );


        await connection.commit();


        const observation = await findObservationById(
            observationId
        );


        return res.status(201).json({

            success: true,

            message: "Observation created successfully.",

            data: observation

        });


    } catch (error) {

        if (connection) {
            await connection.rollback();
        }

        console.error("Create Observation Error:", error);


        return res.status(500).json({

            success: false,

            message: "Internal server error.",

            error: error.message

        });

    } finally {

        if (connection) {
            connection.release();
        }

    }

};


// ========================================
// 2. GET MY OBSERVATIONS
// USER + ADMIN
// ========================================

export const getMyObservations = async (req, res) => {

    try {

        const [rows] = await db.query(
            `
            SELECT

                o.*,

                u.name AS user_name

            FROM ai_observation_runs o

            LEFT JOIN users u
                ON u.id = o.user_id

            WHERE o.user_id = ?

            ORDER BY o.created_at DESC
            `,
            [req.user.id]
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


// ========================================
// 3. GET ALL OBSERVATIONS
// ADMIN ONLY
// ========================================

export const getAllObservations = async (req, res) => {

    try {

        const [rows] = await db.query(
            `
            SELECT

                o.*,

                u.name AS user_name

            FROM ai_observation_runs o

            LEFT JOIN users u
                ON u.id = o.user_id

            ORDER BY o.created_at DESC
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


// ========================================
// 4. GET OBSERVATION BY ID
// USER + ADMIN
// ========================================

export const getObservationById = async (req, res) => {

    try {

        const { id } = req.params;


        if (!isValidId(id)) {

            return res.status(400).json({

                success: false,
                message: "Invalid observation ID."

            });

        }


        const observation = await findObservationById(id);


        if (!observation) {

            return res.status(404).json({

                success: false,
                message: "Observation not found."

            });

        }


        if (
            req.user.role !== "ADMIN" &&
            Number(observation.user_id) !== Number(req.user.id)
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

        console.error("Get Observation Error:", error);

        return res.status(500).json({

            success: false,

            message: "Internal server error.",

            error: error.message

        });

    }

};


// ========================================
// 5. UPDATE OBSERVATION
// ADMIN ONLY
// ========================================

export const updateObservation = async (req, res) => {

    let connection;

    try {

        const { id } = req.params;


        if (!isValidId(id)) {

            return res.status(400).json({

                success: false,
                message: "Invalid observation ID."

            });

        }


        const existing = await findObservationById(id);


        if (!existing) {

            return res.status(404).json({

                success: false,
                message: "Observation not found."

            });

        }


        const allowedFields = [

            "employee_id",
            "assignment_id",

            "ai_platform_1",
            "ai_platform_2",

            "exact_search_query",
            "response_language",
            "observation_date",
            "observation_time",
            "search_session",
            "ai_answer_format",

            "system_suggested_action",
            "candidate_final_action",
            "comparison_outcome",

            "research_reference_number",
            "nature_of_research",
            "search_objective",
            "industry_sector",
            "subject_of_analysis",
            "primary_ai_platform",
            "secondary_ai_platform",
            "research_question",
            "common_products",
            "platform_1_unique_products",
            "platform_2_unique_products",
            "observation_confirmed"

        ];


        const updates = [];
        const values = [];


        for (const field of allowedFields) {

            if (req.body[field] !== undefined) {

                updates.push(`\`${field}\` = ?`);

                values.push(
                    field === "observation_confirmed"
                        ? toBoolean(req.body[field])
                        : req.body[field]
                );

            }

        }


        connection = await db.getConnection();

        await connection.beginTransaction();


        if (updates.length > 0) {

            values.push(id);

            await connection.execute(
                `
                UPDATE ai_observation_runs

                SET ${updates.join(", ")}

                WHERE id = ?
                `,
                values
            );

        }


        // UPDATE PLATFORM RESPONSES IF PROVIDED

        if (req.body.platform_responses !== undefined) {

            const platforms = parseArray(req.body.platform_responses);

            const platformError = validatePlatformData(platforms);

            if (platformError) {

                await connection.rollback();

                return res.status(400).json({

                    success: false,
                    message: platformError

                });

            }


            // DELETE OLD PLATFORM DATA
            // Recommendations automatically delete through FK cascade

            await connection.execute(
                `
                DELETE FROM ai_observation_platform_responses

                WHERE observation_id = ?
                `,
                [id]
            );


            await insertPlatformResponses(
                connection,
                id,
                platforms
            );

        }


        await connection.commit();


        const updated = await findObservationById(id);


        return res.status(200).json({

            success: true,

            message: "Observation updated successfully.",

            data: updated

        });


    } catch (error) {

        if (connection) {
            await connection.rollback();
        }

        console.error("Update Observation Error:", error);

        return res.status(500).json({

            success: false,

            message: "Internal server error.",

            error: error.message

        });

    } finally {

        if (connection) {
            connection.release();
        }

    }

};


// ========================================
// 6. DELETE OBSERVATION
// ADMIN ONLY
// ========================================

export const deleteObservation = async (req, res) => {

    try {

        const { id } = req.params;


        if (!isValidId(id)) {

            return res.status(400).json({

                success: false,
                message: "Invalid observation ID."

            });

        }


        const [result] = await db.query(
            `
            DELETE FROM ai_observation_runs

            WHERE id = ?
            `,
            [id]
        );


        if (!result.affectedRows) {

            return res.status(404).json({

                success: false,
                message: "Observation not found."

            });

        }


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