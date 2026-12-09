
import db from "../configs/db.js";


// ========================================
// 1. CREATE BATCH
// ========================================

export const createBatch = async (req, res) => {

    try {

        const { batch_name } = req.body;
        const user_id = req.user.id;

        if (!batch_name || !batch_name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Batch name is required."
            });
        }

        const [result] = await db.execute(
            `INSERT INTO batch(batch_name, created_by)
VALUES(?, ?)`,
            [batch_name.trim(), user_id]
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

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "This batch already exists."
            });
        }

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

        const [rows] = await db.execute(`
SELECT
b.*,
    u.name AS created_by_name
            FROM batch b
            LEFT JOIN users u ON u.id = b.created_by
            ORDER BY b.id DESC
        `);

        return res.status(200).json({
            success: true,
            message: "Batches fetched successfully.",
            total: rows.length,
            data: rows
        });

    } catch (error) {

        console.error("Get Batches Error:", error);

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

        const [rows] = await db.execute(
            `SELECT * FROM batch WHERE id = ? `,
            [id]
        );

        if (!rows.length) {
            return res.status(404).json({
                success: false,
                message: "Batch not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Batch fetched successfully.",
            data: rows[0]
        });

    } catch (error) {

        console.error("Get Batch Error:", error);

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

        const [result] = await db.execute(
            `UPDATE batch SET batch_name = ? WHERE id = ? `,
            [batch_name.trim(), id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                success: false,
                message: "Batch not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Batch updated successfully."
        });

    } catch (error) {

        console.error("Update Batch Error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "This batch already exists."
            });
        }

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

        const [result] = await db.execute(
            `DELETE FROM batch WHERE id = ? `,
            [id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                success: false,
                message: "Batch not found."
            });
        }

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

        const [rows] = await db.execute(
            `SELECT id, is_active FROM batch WHERE id = ? `,
            [id]
        );

        if (!rows.length) {
            return res.status(404).json({
                success: false,
                message: "Batch not found."
            });
        }

        const newStatus = Number(rows[0].is_active) === 1 ? 0 : 1;

        await db.execute(
            `UPDATE batch SET is_active = ? WHERE id = ? `,
            [newStatus, id]
        );

        return res.status(200).json({
            success: true,
            message: newStatus
                ? "Batch activated successfully."
                : "Batch deactivated successfully.",
            data: {
                id: Number(id),
                is_active: newStatus
            }
        });

    } catch (error) {

        console.error("Toggle Batch Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });

    }

};

