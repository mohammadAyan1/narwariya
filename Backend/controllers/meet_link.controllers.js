import db from "../configs/db.js";

// ========================================
// CREATE MEET LINK
// ========================================

export const createMeetLink = async (req, res) => {
    try {
        const { meet_link } = req.body;

        if (!meet_link || typeof meet_link !== "string" || !meet_link.trim()) {
            return res.status(400).json({
                success: false,
                message: "Meet link is required."
            });
        }

        const [result] = await db.execute(
            `INSERT INTO meet_link (meet_link) VALUES (?)`,
            [meet_link.trim()]
        );

        return res.status(201).json({
            success: true,
            message: "Meet link created successfully.",
            data: {
                id: result.insertId,
                meet_link: meet_link.trim()
            }
        });

    } catch (error) {
        console.error("Create Meet Link Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


// ========================================
// GET ALL MEET LINKS
// ========================================

export const getAllMeetLinks = async (req, res) => {
    try {
        const [result] = await db.execute(`
            SELECT
                id,
                meet_link,
                created_at,
                updated_at
            FROM meet_link
            ORDER BY created_at DESC
        `);

        return res.status(200).json({
            success: true,
            message: "Meet links fetched successfully.",
            total: result.length,
            data: result
        });

    } catch (error) {
        console.error("Get Meet Links Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


// ========================================
// GET MEET LINK BY ID
// ========================================

export const getMeetLinkById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid meet link ID is required."
            });
        }

        const [result] = await db.execute(
            `SELECT id, meet_link, created_at, updated_at
             FROM meet_link
             WHERE id = ?`,
            [id]
        );

        if (result.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Meet link not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Meet link fetched successfully.",
            data: result[0]
        });

    } catch (error) {
        console.error("Get Meet Link By ID Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


// ========================================
// UPDATE MEET LINK
// ========================================

export const updateMeetLink = async (req, res) => {
    try {
        const { id } = req.params;
        const { meet_link } = req.body;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid meet link ID is required."
            });
        }

        if (
            typeof meet_link !== "string" ||
            !meet_link.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Meet link is required."
            });
        }

        const [existingLink] = await db.execute(
            `SELECT id FROM meet_link WHERE id = ?`,
            [id]
        );

        if (existingLink.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Meet link not found."
            });
        }

        await db.execute(
            `UPDATE meet_link
             SET meet_link = ?
             WHERE id = ?`,
            [meet_link.trim(), id]
        );

        return res.status(200).json({
            success: true,
            message: "Meet link updated successfully.",
            data: {
                id: Number(id),
                meet_link: meet_link.trim()
            }
        });

    } catch (error) {
        console.error("Update Meet Link Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


// ========================================
// DELETE MEET LINK
// ========================================

export const deleteMeetLink = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid meet link ID is required."
            });
        }

        const [result] = await db.execute(
            `DELETE FROM meet_link WHERE id = ?`,
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Meet link not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Meet link deleted successfully."
        });

    } catch (error) {
        console.error("Delete Meet Link Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};