import db from "../configs/db.js";

// ========================================
// CONSTANTS
// ========================================

const VALID_STATUSES = [
    "PENDING",
    "ASSIGNED",
    "STARTED",
    "CONTINUE",
    "SUBMITTED",
    "COMPLETED",
    "REWORK"
];

const isValidId = (id) => {
    return Number.isInteger(Number(id)) && Number(id) > 0;
};


// ========================================
// COMMON HELPERS
// ========================================

const findQueryById = async (id) => {

    const [rows] = await db.execute(
        `SELECT * FROM \`query\` WHERE id = ?`,
        [id]
    );

    return rows[0] || null;
};


const checkUserExists = async (userId) => {

    if (userId === null || userId === undefined) {
        return false;
    }

    const [users] = await db.execute(
        `SELECT id FROM users
         WHERE id = ?
         AND role IN ('USER', 'EMPLOYEES')
         AND is_deactive = 0`,
        [userId]
    );

    return users.length > 0;
};


// ========================================
// 1. ADMIN BULK CREATE QUERIES
// ========================================

export const createBulkQueries = async (req, res) => {

    const connection = await db.getConnection();

    try {

        const { queries } = req.body;

        if (!Array.isArray(queries) || queries.length === 0) {

            return res.status(400).json({
                success: false,
                message: "Queries array is required."
            });
        }

        if (queries.length > 1000) {

            return res.status(400).json({
                success: false,
                message: "Maximum 1000 queries allowed per request."
            });
        }

        await connection.beginTransaction();

        const insertedIds = [];

        for (const item of queries) {

            const {
                employee_id,
                assignment_id,
                assigned_category,
                subcategory,
                search_target_region,
                ai_platform,
                query,
                user_id
            } = item;

            if (
                typeof query !== "string" ||
                !query.trim()
            ) {

                throw new Error(
                    "Every query must contain a valid query value."
                );
            }

            let assignedUser = null;

            if (
                user_id !== undefined &&
                user_id !== null &&
                user_id !== ""
            ) {

                if (!isValidId(user_id)) {
                    throw new Error("Invalid user ID.");
                }

                const exists = await checkUserExists(user_id);

                if (!exists) {
                    throw new Error(
                        `Assigned user ${user_id} does not exist or is inactive.`
                    );
                }

                assignedUser = Number(user_id);
            }

            const status = assignedUser
                ? "ASSIGNED"
                : "PENDING";

            const [result] = await connection.execute(
                `INSERT INTO \`query\` (

                    user_id,
                    employee_id,
                    assignment_id,
                    assigned_category,
                    subcategory,
                    search_target_region,
                    ai_platform,
                    query,
                    status

                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    assignedUser,
                    employee_id || null,
                    assignment_id || null,
                    assigned_category || null,
                    subcategory || null,
                    search_target_region || null,
                    ai_platform || null,
                    query.trim(),
                    status
                ]
            );

            insertedIds.push(result.insertId);
        }

        await connection.commit();

        return res.status(201).json({

            success: true,

            message: "Queries imported successfully.",

            total_inserted: insertedIds.length,

            data: {
                inserted_ids: insertedIds
            }

        });

    } catch (error) {

        await connection.rollback();

        console.error("BULK CREATE QUERY ERROR:", error);

        return res.status(400).json({

            success: false,

            message: error.message || "Server error."

        });

    } finally {

        connection.release();

    }
};


// ========================================
// 2. ADMIN GET ALL QUERIES
// STATUS FILTER AVAILABLE
// ========================================

export const getAllQueries = async (req, res) => {

    try {

        const {
            status,
            user_id,
            search,
            page = 1,
            limit = 20
        } = req.query;

        const currentPage = Math.max(1, Number(page) || 1);

        const pageLimit = Math.min(
            100,
            Math.max(1, Number(limit) || 20)
        );

        const offset = (currentPage - 1) * pageLimit;

        let where = [];

        let values = [];

        if (status) {

            if (!VALID_STATUSES.includes(status)) {

                return res.status(400).json({
                    success: false,
                    message: "Invalid status."
                });
            }

            where.push("q.status = ?");
            values.push(status);
        }

        if (user_id !== undefined) {

            if (user_id === "null") {

                where.push("q.user_id IS NULL");

            } else {

                if (!isValidId(user_id)) {

                    return res.status(400).json({
                        success: false,
                        message: "Invalid user ID."
                    });
                }

                where.push("q.user_id = ?");
                values.push(user_id);
            }
        }

        if (search) {

            where.push(`(
                q.query LIKE ?
                OR q.assignment_id LIKE ?
                OR q.employee_id LIKE ?
                OR q.assigned_category LIKE ?
            )`);

            const searchValue = `%${search}%`;

            values.push(
                searchValue,
                searchValue,
                searchValue,
                searchValue
            );
        }

        const whereClause = where.length
            ? `WHERE ${where.join(" AND ")}`
            : "";

        const [countResult] = await db.execute(
            `SELECT COUNT(*) AS total
             FROM \`query\` q
             ${whereClause}`,
            values
        );

        const [rows] = await db.execute(
            `SELECT
                q.*,
                u.name AS assigned_user_name,
                u.email AS assigned_user_email

             FROM \`query\` q

             LEFT JOIN users u
                ON u.id = q.user_id

             ${whereClause}

             ORDER BY q.created_at DESC

             LIMIT ? OFFSET ?`,
            [...values, pageLimit, offset]
        );

        return res.status(200).json({

            success: true,

            total: countResult[0].total,

            page: currentPage,

            limit: pageLimit,

            data: rows

        });

    } catch (error) {

        console.error("GET ALL QUERIES ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });

    }
};


// ========================================
// 3. ADMIN GET QUERY BY ID
// ========================================

export const getQueryById = async (req, res) => {

    try {

        const { id } = req.params;

        if (!isValidId(id)) {

            return res.status(400).json({
                success: false,
                message: "Valid query ID is required."
            });
        }

        const [rows] = await db.execute(
            `SELECT
                q.*,
                u.name AS assigned_user_name,
                u.email AS assigned_user_email

             FROM \`query\` q

             LEFT JOIN users u
                ON u.id = q.user_id

             WHERE q.id = ?`,
            [id]
        );

        if (!rows.length) {

            return res.status(404).json({
                success: false,
                message: "Query not found."
            });
        }

        return res.status(200).json({

            success: true,

            data: rows[0]

        });

    } catch (error) {

        console.error("GET QUERY BY ID ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });

    }
};


// ========================================
// 4. ADMIN UPDATE QUERY
// ========================================

export const updateQuery = async (req, res) => {

    try {

        const { id } = req.params;

        if (!isValidId(id)) {

            return res.status(400).json({
                success: false,
                message: "Valid query ID is required."
            });
        }

        const existing = await findQueryById(id);

        if (!existing) {

            return res.status(404).json({
                success: false,
                message: "Query not found."
            });
        }

        const allowedFields = [
            "employee_id",
            "assignment_id",
            "assigned_category",
            "subcategory",
            "search_target_region",
            "ai_platform",
            "query"
        ];

        const updates = [];
        const values = [];

        for (const field of allowedFields) {

            if (req.body[field] !== undefined) {

                if (
                    field === "query" &&
                    (
                        typeof req.body[field] !== "string" ||
                        !req.body[field].trim()
                    )
                ) {

                    return res.status(400).json({
                        success: false,
                        message: "Query cannot be empty."
                    });
                }

                updates.push(`${field} = ?`);

                values.push(
                    typeof req.body[field] === "string"
                        ? req.body[field].trim()
                        : req.body[field]
                );
            }
        }

        if (req.body.user_id !== undefined) {

            const userId = req.body.user_id;

            if (
                userId !== null &&
                userId !== "" &&
                !isValidId(userId)
            ) {

                return res.status(400).json({
                    success: false,
                    message: "Invalid user ID."
                });
            }

            let assignedUser = null;

            if (userId !== null && userId !== "") {

                const exists = await checkUserExists(userId);

                if (!exists) {

                    return res.status(404).json({
                        success: false,
                        message: "Assigned user not found or inactive."
                    });
                }

                assignedUser = Number(userId);
            }

            updates.push("user_id = ?");
            values.push(assignedUser);

            updates.push("status = ?");
            values.push(
                assignedUser ? "ASSIGNED" : "PENDING"
            );
        }

        if (req.body.status !== undefined) {

            if (!VALID_STATUSES.includes(req.body.status)) {

                return res.status(400).json({
                    success: false,
                    message: "Invalid status."
                });
            }

            // Admin can mark a submitted query completed.
            if (
                req.body.status === "COMPLETED" &&
                existing.status !== "SUBMITTED"
            ) {

                return res.status(400).json({
                    success: false,
                    message: "Only submitted queries can be completed."
                });
            }

            if (
                req.body.status === "PENDING" &&
                existing.user_id !== null
            ) {

                return res.status(400).json({
                    success: false,
                    message: "Unassign the user before setting PENDING."
                });
            }

            if (
                ["ASSIGNED", "STARTED", "CONTINUE", "SUBMITTED", "REWORK"]
                    .includes(req.body.status) &&
                existing.user_id === null
            ) {

                return res.status(400).json({
                    success: false,
                    message: "Assign a user before changing this status."
                });
            }

            updates.push("status = ?");
            values.push(req.body.status);
        }

        if (!updates.length) {

            return res.status(400).json({
                success: false,
                message: "No fields provided for update."
            });
        }

        values.push(id);

        await db.execute(
            `UPDATE \`query\`
             SET ${updates.join(", ")}
             WHERE id = ?`,
            values
        );

        const updatedQuery = await findQueryById(id);

        return res.status(200).json({

            success: true,

            message: "Query updated successfully.",

            data: updatedQuery

        });

    } catch (error) {

        console.error("UPDATE QUERY ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });

    }
};


// ========================================
// 5. ADMIN DELETE SINGLE QUERY
// ========================================

export const deleteQuery = async (req, res) => {

    try {

        const { id } = req.params;

        if (!isValidId(id)) {

            return res.status(400).json({
                success: false,
                message: "Valid query ID is required."
            });
        }

        const [result] = await db.execute(
            `DELETE FROM \`query\`
             WHERE id = ?`,
            [id]
        );

        if (!result.affectedRows) {

            return res.status(404).json({
                success: false,
                message: "Query not found."
            });
        }

        return res.status(200).json({

            success: true,

            message: "Query deleted successfully."

        });

    } catch (error) {

        console.error("DELETE QUERY ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });

    }
};


// ========================================
// 6. ADMIN BULK DELETE
// ========================================

export const bulkDeleteQueries = async (req, res) => {

    try {

        const { ids } = req.body;

        if (!Array.isArray(ids) || ids.length === 0) {

            return res.status(400).json({
                success: false,
                message: "Query IDs array is required."
            });
        }

        if (
            ids.length > 1000 ||
            !ids.every(isValidId)
        ) {

            return res.status(400).json({
                success: false,
                message: "Invalid query IDs."
            });
        }

        const uniqueIds = [...new Set(ids.map(Number))];

        const placeholders = uniqueIds.map(() => "?").join(",");

        const [result] = await db.execute(
            `DELETE FROM \`query\`
             WHERE id IN (${placeholders})`,
            uniqueIds
        );

        return res.status(200).json({

            success: true,

            message: "Queries deleted successfully.",

            requested: uniqueIds.length,

            deleted: result.affectedRows

        });

    } catch (error) {

        console.error("BULK DELETE ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });

    }
};


// ========================================
// 7. ADMIN SINGLE ASSIGN / REASSIGN
// ========================================

export const assignQuery = async (req, res) => {

    try {

        const { id } = req.params;

        const { user_id, employee_id } = req.body;

        if (!isValidId(id)) {

            return res.status(400).json({
                success: false,
                message: "Valid query ID is required."
            });
        }

        if (!isValidId(user_id)) {

            return res.status(400).json({
                success: false,
                message: "Valid user ID is required."
            });
        }

        const exists = await checkUserExists(user_id);

        if (!exists) {

            return res.status(404).json({
                success: false,
                message: "User not found or inactive."
            });
        }

        const [result] = await db.execute(
            `UPDATE \`query\`

             SET
                user_id = ?,
                employee_id = COALESCE(?, employee_id),
                status = 'ASSIGNED'

             WHERE id = ?`,
            [
                Number(user_id),
                employee_id || null,
                id
            ]
        );

        if (!result.affectedRows) {

            return res.status(404).json({
                success: false,
                message: "Query not found."
            });
        }

        return res.status(200).json({

            success: true,

            message: "Query assigned/reassigned successfully.",

            data: await findQueryById(id)

        });

    } catch (error) {

        console.error("ASSIGN QUERY ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });

    }
};


// ========================================
// 8. ADMIN BULK ASSIGN / REASSIGN
// ========================================

export const bulkAssignQueries = async (req, res) => {

    try {

        const { ids, user_id, employee_id } = req.body;

        if (!Array.isArray(ids) || !ids.length) {

            return res.status(400).json({
                success: false,
                message: "Query IDs are required."
            });
        }

        if (
            ids.length > 1000 ||
            !ids.every(isValidId)
        ) {

            return res.status(400).json({
                success: false,
                message: "Invalid query IDs."
            });
        }

        if (!isValidId(user_id)) {

            return res.status(400).json({
                success: false,
                message: "Valid user ID is required."
            });
        }

        const exists = await checkUserExists(user_id);

        if (!exists) {

            return res.status(404).json({
                success: false,
                message: "User not found or inactive."
            });
        }

        const uniqueIds = [...new Set(ids.map(Number))];

        const placeholders = uniqueIds.map(() => "?").join(",");

        const [result] = await db.execute(
            `UPDATE \`query\`

             SET
                user_id = ?,
                employee_id = COALESCE(?, employee_id),
                status = 'ASSIGNED'

             WHERE id IN (${placeholders})`,
            [
                Number(user_id),
                employee_id || null,
                ...uniqueIds
            ]
        );

        return res.status(200).json({

            success: true,

            message: "Queries assigned/reassigned successfully.",

            requested: uniqueIds.length,

            updated: result.affectedRows

        });

    } catch (error) {

        console.error("BULK ASSIGN ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });

    }
};


// ========================================
// 9. ADMIN UNASSIGN QUERY
// ========================================

export const unassignQuery = async (req, res) => {

    try {

        const { id } = req.params;

        if (!isValidId(id)) {

            return res.status(400).json({
                success: false,
                message: "Valid query ID is required."
            });
        }

        const [result] = await db.execute(
            `UPDATE \`query\`

             SET
                user_id = NULL,
                status = 'PENDING'

             WHERE id = ?`,
            [id]
        );

        if (!result.affectedRows) {

            return res.status(404).json({
                success: false,
                message: "Query not found."
            });
        }

        return res.status(200).json({

            success: true,

            message: "Query unassigned successfully."

        });

    } catch (error) {

        console.error("UNASSIGN QUERY ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });

    }
};


// ========================================
// 10. USER GET ASSIGNED QUERIES
// ========================================

export const getMyAssignedQueries = async (req, res) => {

    try {

        const userId = req.user.id;

        const {
            status,
            page = 1,
            limit = 20,
            search
        } = req.query;

        const currentPage = Math.max(1, Number(page) || 1);

        const pageLimit = Math.min(
            100,
            Math.max(1, Number(limit) || 20)
        );

        const offset = (currentPage - 1) * pageLimit;

        let where = [
            "user_id = ?"
        ];

        let values = [userId];

        if (status) {

            if (!VALID_STATUSES.includes(status)) {

                return res.status(400).json({
                    success: false,
                    message: "Invalid status."
                });
            }

            where.push("status = ?");
            values.push(status);
        }

        if (search) {

            where.push("query LIKE ?");
            values.push(`%${search}%`);
        }

        const whereClause = `WHERE ${where.join(" AND ")}`;

        const [countResult] = await db.execute(
            `SELECT COUNT(*) AS total
             FROM \`query\`
             ${whereClause}`,
            values
        );

        const [queries] = await db.execute(
            `SELECT *
             FROM \`query\`
             ${whereClause}
             ORDER BY created_at DESC
             LIMIT ? OFFSET ?`,
            [...values, pageLimit, offset]
        );


        // Change rework status to reject
        const updatedQueries = queries.map((item) => ({
            ...item,
            status: item.status?.toLowerCase() === "rework"
                ? "REJECTED"
                : item.status
        }));


        return res.status(200).json({

            success: true,

            message: "Your assigned queries fetched successfully.",

            total: countResult[0].total,

            page: currentPage,

            limit: pageLimit,

            data: updatedQueries

        });

    } catch (error) {

        console.error("GET MY QUERIES ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });

    }
};


// ========================================
// 11. USER UPDATE QUERY STATUS
// STARTED / CONTINUE ONLY
// ========================================

export const updateMyQueryStatus = async (req, res) => {

    try {

        const userId = req.user.id;

        const { id } = req.params;

        const { status } = req.body;

        if (!isValidId(id)) {

            return res.status(400).json({
                success: false,
                message: "Valid query ID is required."
            });
        }

        const allowedUserStatuses = [
            "STARTED",
            "CONTINUE"
        ];

        if (!allowedUserStatuses.includes(status)) {

            return res.status(400).json({

                success: false,

                message: "User can only change status to STARTED or CONTINUE."

            });
        }

        const [existing] = await db.execute(
            `SELECT id, status
             FROM \`query\`
             WHERE id = ?
             AND user_id = ?`,
            [id, userId]
        );

        if (!existing.length) {

            return res.status(404).json({

                success: false,

                message: "Assigned query not found."

            });
        }

        const currentStatus = existing[0].status;

        // User cannot restart a completed/submitted query.

        if (
            ["SUBMITTED", "COMPLETED"].includes(currentStatus)
        ) {

            return res.status(400).json({

                success: false,

                message: "This query cannot be modified."

            });
        }

        // STARTED is allowed from ASSIGNED or CONTINUE.
        // CONTINUE is allowed from STARTED or CONTINUE.

        if (
            status === "STARTED" &&
            !["ASSIGNED", "CONTINUE", "STARTED"].includes(currentStatus)
        ) {

            return res.status(400).json({

                success: false,

                message: "Invalid status transition."

            });
        }

        if (
            status === "CONTINUE" &&
            !["STARTED", "CONTINUE"].includes(currentStatus)
        ) {

            return res.status(400).json({

                success: false,

                message: "Start the query before marking it CONTINUE."

            });
        }

        await db.execute(
            `UPDATE \`query\`
             SET status = ?
             WHERE id = ?
             AND user_id = ?`,
            [
                status,
                id,
                userId
            ]
        );

        return res.status(200).json({

            success: true,

            message: `Query status changed to ${status} successfully.`,

            data: {
                id: Number(id),
                status
            }

        });

    } catch (error) {

        console.error("UPDATE MY QUERY STATUS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });

    }
};


// ========================================
// 12. ADMIN COMPLETE QUERY
// ========================================

export const completeQuery = async (req, res) => {

    try {

        const { id } = req.params;

        if (!isValidId(id)) {

            return res.status(400).json({
                success: false,
                message: "Valid query ID is required."
            });
        }

        const [result] = await db.execute(
            `UPDATE \`query\`

             SET status = 'COMPLETED'

             WHERE id = ?
             AND status = 'SUBMITTED'`,
            [id]
        );

        if (!result.affectedRows) {

            return res.status(400).json({

                success: false,

                message: "Query not found or query is not submitted yet."

            });
        }

        return res.status(200).json({

            success: true,

            message: "Query marked as COMPLETED successfully."

        });

    } catch (error) {

        console.error("COMPLETE QUERY ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });

    }
};



// ADMIN REWORK
export const reworkQuery = async (req, res) => {

    try {

        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Valid query ID is required."
            });
        }

        const [result] = await db.execute(
            `UPDATE \`query\`
             SET status = 'REWORK'
             WHERE id = ?`,
            [id]
        );

        if (!result.affectedRows) {

            return res.status(400).json({
                success: false,
                message: "Query not found or query is not submitted yet."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Query marked as REWORK successfully."
        });

    } catch (error) {
        console.error("REWORK QUERY ERROR:", error);
        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};