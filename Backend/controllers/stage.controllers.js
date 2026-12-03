import db from "../configs/db.js";


// ========================================
// CREATE STAGE
// ADMIN ONLY
// ========================================

export const createStage = async (req, res) => {
    try {
        const { stage_name, description, status } = req.body;

        if (!stage_name || !stage_name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Stage name is required."
            });
        }

        const [existing] = await db.execute(
            `SELECT id FROM stages WHERE stage_name = ?`,
            [stage_name.trim()]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Stage already exists."
            });
        }

        const allowedStatus = ["ACTIVE", "INACTIVE"];

        const finalStatus = status || "ACTIVE";

        if (!allowedStatus.includes(finalStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status."
            });
        }

        const [result] = await db.execute(
            `INSERT INTO stages (stage_name, description, status)
             VALUES (?, ?, ?)`,
            [
                stage_name.trim(),
                description || null,
                finalStatus
            ]
        );

        const [stage] = await db.execute(
            `SELECT * FROM stages WHERE id = ?`,
            [result.insertId]
        );

        return res.status(201).json({
            success: true,
            message: "Stage created successfully.",
            data: stage[0]
        });

    } catch (error) {
        console.error("Create Stage Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create stage."
        });
    }
};


// ========================================
// GET ALL STAGES
// ADMIN ONLY
// ========================================

export const getAllStages = async (req, res) => {
    try {
        const [stages] = await db.execute(
            `SELECT * FROM stages ORDER BY created_at DESC`
        );

        return res.status(200).json({
            success: true,
            message: "Stages fetched successfully.",
            total: stages.length,
            data: stages
        });

    } catch (error) {
        console.error("Get All Stages Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch stages."
        });
    }
};


// ========================================
// GET STAGE BY ID
// ADMIN ONLY
// ========================================

export const getStageById = async (req, res) => {
    try {
        const { id } = req.params;

        const [stages] = await db.execute(
            `SELECT * FROM stages WHERE id = ?`,
            [id]
        );

        if (stages.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Stage not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Stage fetched successfully.",
            data: stages[0]
        });

    } catch (error) {
        console.error("Get Stage Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch stage."
        });
    }
};


// ========================================
// UPDATE STAGE
// ADMIN ONLY
// ========================================

export const updateStage = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            stage_name,
            description,
            status
        } = req.body;

        const [existing] = await db.execute(
            `SELECT id FROM stages WHERE id = ?`,
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Stage not found."
            });
        }

        const allowedFields = [
            "stage_name",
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
            `UPDATE stages
             SET ${updates.join(", ")}
             WHERE id = ?`,
            values
        );

        const [updated] = await db.execute(
            `SELECT * FROM stages WHERE id = ?`,
            [id]
        );

        return res.status(200).json({
            success: true,
            message: "Stage updated successfully.",
            data: updated[0]
        });

    } catch (error) {
        console.error("Update Stage Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update stage."
        });
    }
};


// ========================================
// DELETE STAGE
// ADMIN ONLY
// ========================================

export const deleteStage = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.execute(
            `DELETE FROM stages WHERE id = ?`,
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Stage not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Stage deleted successfully."
        });

    } catch (error) {
        console.error("Delete Stage Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete stage."
        });
    }
};