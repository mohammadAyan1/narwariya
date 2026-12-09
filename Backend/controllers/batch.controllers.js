import db from "../configs/db.js";


// ========================================
// 1. CREATE BATCH
// ========================================
export const createBatch = async (req, res) => {
    try {
        const { batch_name } = req.body;

        if (!batch_name || !batch_name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Batch name is required."
            });
        }

        const created_by = req.user.id;

        const [existingBatch] = await db.execute(
            `SELECT id FROM batch WHERE batch_name = ?`,
            [batch_name.trim()]
        );

        if (existingBatch.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Batch already exists."
            });
        }

        const [result] = await db.execute(
            `INSERT INTO batch (batch_name, created_by)
             VALUES (?, ?)`,
            [batch_name.trim(), created_by]
        );

        return res.status(201).json({
            success: true,
            message: "Batch created successfully.",
            data: {
                id: result.insertId,
                batch_name: batch_name.trim()
            }
        });

    } catch (error) {
        console.error("Create Batch Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};


// ========================================
// 2. GET ALL BATCHES
// ========================================
export const getAllBatches = async (req, res) => {
    try {
        const [batches] = await db.execute(
            `SELECT 
                b.id,
                b.batch_name,
                b.is_active,
                b.created_by,
                b.created_at,
                b.updated_at,
                COUNT(u.id) AS total_users
             FROM batch b
             LEFT JOIN users u ON u.batch_id = b.id
             GROUP BY 
                b.id,
                b.batch_name,
                b.is_active,
                b.created_by,
                b.created_at,
                b.updated_at
             ORDER BY b.id DESC`
        );

        return res.status(200).json({
            success: true,
            message: "Batches fetched successfully.",
            total: batches.length,
            data: batches
        });

    } catch (error) {
        console.error("Get All Batches Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};


// ========================================
// 3. GET BATCH BY ID
// ========================================
export const getBatchById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid batch ID is required."
            });
        }

        const [batches] = await db.execute(
            `SELECT 
                b.id,
                b.batch_name,
                b.is_active,
                b.created_by,
                b.created_at,
                b.updated_at,
                COUNT(u.id) AS total_users
             FROM batch b
             LEFT JOIN users u ON u.batch_id = b.id
             WHERE b.id = ?
             GROUP BY 
                b.id,
                b.batch_name,
                b.is_active,
                b.created_by,
                b.created_at,
                b.updated_at`,
            [id]
        );

        if (batches.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Batch not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Batch fetched successfully.",
            data: batches[0]
        });

    } catch (error) {
        console.error("Get Batch By ID Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};


// ========================================
// 4. UPDATE BATCH
// ========================================
export const updateBatch = async (req, res) => {
    try {
        const { id } = req.params;
        const { batch_name } = req.body;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid batch ID is required."
            });
        }

        if (!batch_name || !batch_name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Batch name is required."
            });
        }

        const [existingBatch] = await db.execute(
            `SELECT id FROM batch WHERE id = ?`,
            [id]
        );

        if (existingBatch.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Batch not found."
            });
        }

        const [duplicateBatch] = await db.execute(
            `SELECT id FROM batch
             WHERE batch_name = ? AND id != ?`,
            [batch_name.trim(), id]
        );

        if (duplicateBatch.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Another batch with this name already exists."
            });
        }

        await db.execute(
            `UPDATE batch
             SET batch_name = ?
             WHERE id = ?`,
            [batch_name.trim(), id]
        );

        return res.status(200).json({
            success: true,
            message: "Batch updated successfully."
        });

    } catch (error) {
        console.error("Update Batch Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};


// ========================================
// 5. DELETE BATCH
// ========================================
export const deleteBatch = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid batch ID is required."
            });
        }

        const [existingBatch] = await db.execute(
            `SELECT id FROM batch WHERE id = ?`,
            [id]
        );

        if (existingBatch.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Batch not found."
            });
        }

        await db.execute(
            `DELETE FROM batch WHERE id = ?`,
            [id]
        );

        return res.status(200).json({
            success: true,
            message: "Batch deleted successfully."
        });

    } catch (error) {
        console.error("Delete Batch Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};


// ========================================
// 6. TOGGLE BATCH STATUS
// ========================================
export const toggleBatchStatus = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid batch ID is required."
            });
        }

        const [batches] = await db.execute(
            `SELECT id, is_active
             FROM batch
             WHERE id = ?`,
            [id]
        );

        if (batches.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Batch not found."
            });
        }

        const newStatus = batches[0].is_active ? 0 : 1;

        await db.execute(
            `UPDATE batch
             SET is_active = ?
             WHERE id = ?`,
            [newStatus, id]
        );

        return res.status(200).json({
            success: true,
            message: `Batch ${newStatus ? "activated" : "deactivated"} successfully.`,
            data: {
                id: Number(id),
                is_active: newStatus
            }
        });

    } catch (error) {
        console.error("Toggle Batch Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};


// ========================================
// ASSIGN BATCH TO SINGLE USER
// ========================================

export const assignBatchToUser = async (req, res) => {

    try {

        const { user_id, batch_id } = req.body;

        if (!user_id || !batch_id) {
            return res.status(400).json({
                success: false,
                message: "User ID and Batch ID are required."
            });
        }

        const [users] = await db.execute(
            `SELECT id FROM users WHERE id = ? AND role = 'USER'`,
            [user_id]
        );

        if (!users.length) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const [batches] = await db.execute(
            `SELECT id FROM batch WHERE id = ? AND is_active = 1`,
            [batch_id]
        );

        if (!batches.length) {
            return res.status(404).json({
                success: false,
                message: "Active batch not found."
            });
        }

        await db.execute(
            `UPDATE users SET batch_id = ? WHERE id = ?`,
            [batch_id, user_id]
        );

        return res.status(200).json({
            success: true,
            message: "Batch assigned successfully."
        });

    } catch (error) {

        console.error("Assign Batch Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });

    }

};



// ========================================
// BULK ASSIGN BATCH
// ========================================

export const bulkAssignBatch = async (req, res) => {

    let connection;

    try {

        const { user_ids, batch_id } = req.body;

        if (
            !Array.isArray(user_ids) ||
            user_ids.length === 0 ||
            !batch_id
        ) {
            return res.status(400).json({
                success: false,
                message: "User IDs and Batch ID are required."
            });
        }

        const ids = [...new Set(user_ids.map(Number))];

        if (
            ids.some(id => !Number.isInteger(id) || id <= 0) ||
            !Number.isInteger(Number(batch_id)) ||
            Number(batch_id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid user IDs or batch ID."
            });
        }

        connection = await db.getConnection();

        await connection.beginTransaction();

        const [batches] = await connection.execute(
            `SELECT id FROM batch WHERE id = ? AND is_active = 1`,
            [batch_id]
        );

        if (!batches.length) {

            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Active batch not found."
            });

        }

        const placeholders = ids.map(() => "?").join(",");

        const [users] = await connection.execute(
            `SELECT id FROM users
             WHERE id IN (${placeholders})
             AND role = 'USER'`,
            ids
        );

        if (users.length !== ids.length) {

            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "One or more users were not found or are not USER accounts."
            });

        }

        await connection.execute(
            `UPDATE users
             SET batch_id = ?
             WHERE id IN (${placeholders})`,
            [batch_id, ...ids]
        );

        await connection.commit();

        return res.status(200).json({
            success: true,
            message: "Batch assigned to all users successfully.",
            total_assigned: ids.length
        });

    } catch (error) {

        if (connection) {
            await connection.rollback();
        }

        console.error("Bulk Assign Batch Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });

    } finally {

        if (connection) {
            connection.release();
        }

    }

};

// ========================================
// GET USERS BY BATCH
// ========================================

export const getUsersByBatch = async (req, res) => {

    try {

        const { batch_id } = req.params;

        if (!Number.isInteger(Number(batch_id)) || Number(batch_id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid batch ID is required."
            });
        }

        const [rows] = await db.execute(`
            SELECT
                u.id,
                u.name,
                u.email,
                u.phone,
                u.batch_id,
                b.batch_name

            FROM users u

            INNER JOIN batch b
                ON b.id = u.batch_id

            WHERE u.batch_id = ?
            AND u.role = 'USER'

            ORDER BY u.name ASC
        `, [batch_id]);

        return res.status(200).json({
            success: true,
            message: "Batch users fetched successfully.",
            total: rows.length,
            data: rows
        });

    } catch (error) {

        console.error("Get Batch Users Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });

    }

};


// ========================================
// REMOVE USER FROM BATCH
// ========================================

export const removeUserFromBatch = async (req, res) => {

    try {

        const { user_id } = req.params;

        const [result] = await db.execute(
            `UPDATE users
             SET batch_id = NULL
             WHERE id = ? AND role = 'USER'`,
            [user_id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                success: false,
                message: "User not found or batch not assigned."
            });
        }

        return res.status(200).json({
            success: true,
            message: "User removed from batch successfully."
        });

    } catch (error) {

        console.error("Remove User Batch Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });

    }

};