import db from "../configs/db.js";


// ========================================
// CREATE SHIFT
// ADMIN ONLY
// ========================================

export const createShift = async (req, res) => {
    try {
        const {
            shift_name,
            start_time,
            end_time,
            description,
            status
        } = req.body;

        if (
            !shift_name ||
            !start_time ||
            !end_time
        ) {
            return res.status(400).json({
                success: false,
                message: "Shift name, start time and end time are required."
            });
        }

        const [existing] = await db.execute(
            `SELECT id FROM shifts WHERE shift_name = ?`,
            [shift_name.trim()]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Shift already exists."
            });
        }

        const finalStatus = status || "ACTIVE";

        if (!["ACTIVE", "INACTIVE"].includes(finalStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status."
            });
        }

        const [result] = await db.execute(
            `INSERT INTO shifts (
                shift_name,
                start_time,
                end_time,
                description,
                status
            )
            VALUES (?, ?, ?, ?, ?)`,
            [
                shift_name.trim(),
                start_time,
                end_time,
                description || null,
                finalStatus
            ]
        );

        const [shift] = await db.execute(
            `SELECT * FROM shifts WHERE id = ?`,
            [result.insertId]
        );

        return res.status(201).json({
            success: true,
            message: "Shift created successfully.",
            data: shift[0]
        });

    } catch (error) {
        console.error("Create Shift Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create shift."
        });
    }
};


// ========================================
// GET ALL SHIFTS
// ADMIN ONLY
// ========================================

export const getAllShifts = async (req, res) => {
    try {
        const [shifts] = await db.execute(
            `SELECT * FROM shifts ORDER BY created_at DESC`
        );

        return res.status(200).json({
            success: true,
            message: "Shifts fetched successfully.",
            total: shifts.length,
            data: shifts
        });

    } catch (error) {
        console.error("Get All Shifts Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch shifts."
        });
    }
};


// ========================================
// GET SHIFT BY ID
// ADMIN ONLY
// ========================================

export const getShiftById = async (req, res) => {
    try {
        const { id } = req.params;

        const [shifts] = await db.execute(
            `SELECT * FROM shifts WHERE id = ?`,
            [id]
        );

        if (shifts.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Shift not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Shift fetched successfully.",
            data: shifts[0]
        });

    } catch (error) {
        console.error("Get Shift Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch shift."
        });
    }
};


// ========================================
// UPDATE SHIFT
// ADMIN ONLY
// ========================================

export const updateShift = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            shift_name,
            start_time,
            end_time,
            description,
            status
        } = req.body;

        const [existing] = await db.execute(
            `SELECT id FROM shifts WHERE id = ?`,
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Shift not found."
            });
        }

        const allowedFields = [
            "shift_name",
            "start_time",
            "end_time",
            "description",
            "status"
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
                message: "Please provide fields to update."
            });
        }

        if (
            status !== undefined &&
            !["ACTIVE", "INACTIVE"].includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid status."
            });
        }

        values.push(id);

        await db.execute(
            `UPDATE shifts
             SET ${updates.join(", ")}
             WHERE id = ?`,
            values
        );

        const [updated] = await db.execute(
            `SELECT * FROM shifts WHERE id = ?`,
            [id]
        );

        return res.status(200).json({
            success: true,
            message: "Shift updated successfully.",
            data: updated[0]
        });

    } catch (error) {
        console.error("Update Shift Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update shift."
        });
    }
};


// ========================================
// DELETE SHIFT
// ADMIN ONLY
// ========================================

export const deleteShift = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.execute(
            `DELETE FROM shifts WHERE id = ?`,
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Shift not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Shift deleted successfully."
        });

    } catch (error) {
        console.error("Delete Shift Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete shift."
        });
    }
};