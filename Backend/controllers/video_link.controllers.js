import db from "../configs/db.js";


// ========================================
// CREATE VIDEO LINK
// ========================================

export const createVideoLink = async (req, res) => {
    try {

        const { link, description } = req.body;

        if (!link || !description) {
            return res.status(400).json({
                success: false,
                message: "Video link and description are required."
            });
        }

        const [result] = await db.execute(
            `INSERT INTO video_link (link, description)
             VALUES (?, ?)`,
            [link.trim(), description.trim()]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({
                success: false,
                message: "Video link creation failed."
            });
        }

        return res.status(201).json({
            success: true,
            message: "Video link created successfully.",
            data: {
                id: result.insertId,
                link,
                description
            }
        });

    } catch (error) {

        console.error("Create Video Link Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


// ========================================
// GET ALL VIDEO LINKS
// ========================================

export const getAllVideoLink = async (req, res) => {
    try {

        const [result] = await db.execute(`
            SELECT
                id,
                link,
                description,
                created_at,
                updated_at
            FROM video_link
            ORDER BY created_at DESC
        `);

        return res.status(200).json({
            success: true,
            message: "Video links fetched successfully.",
            total: result.length,
            data: result
        });

    } catch (error) {

        console.error("Get Video Link Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


// ========================================
// UPDATE VIDEO LINK
// ========================================

export const updateVideoLink = async (req, res) => {
    try {

        const { id } = req.params;
        const { link, description } = req.body;

        if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid video link ID is required."
            });
        }

        if (link === undefined && description === undefined) {
            return res.status(400).json({
                success: false,
                message: "Please provide link or description to update."
            });
        }

        // Check existing link
        const [existingLink] = await db.execute(
            `SELECT id FROM video_link WHERE id = ?`,
            [id]
        );

        if (existingLink.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Video link not found."
            });
        }

        const updates = [];
        const values = [];

        if (link !== undefined) {
            if (typeof link !== "string" || !link.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Valid video link is required."
                });
            }

            updates.push("link = ?");
            values.push(link.trim());
        }

        if (description !== undefined) {
            if (typeof description !== "string" || !description.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Valid description is required."
                });
            }

            updates.push("description = ?");
            values.push(description.trim());
        }

        values.push(id);

        await db.execute(
            `UPDATE video_link SET ${updates.join(", ")} WHERE id = ?`,
            values
        );

        return res.status(200).json({
            success: true,
            message: "Video link updated successfully."
        });

    } catch (error) {

        console.error("Update Video Link Error:", error);

        return res.status(500).json({
            success: false,
            message: "Video link update failed."
        });
    }
};


// ========================================
// DELETE VIDEO LINK
// ========================================

export const deleteVideoLink = async (req, res) => {
    try {

        const { id } = req.params;

        if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid video link ID is required."
            });
        }

        const [result] = await db.execute(
            `DELETE FROM video_link WHERE id = ?`,
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Video link not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Video link deleted successfully."
        });

    } catch (error) {

        console.error("Delete Video Link Error:", error);

        return res.status(500).json({
            success: false,
            message: "Video link deletion failed."
        });
    }
};