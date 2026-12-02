import db from "../configs/db.js";

// ========================================
// CREATE google form LINK
// ========================================

export const createGoogleFormLink = async (req, res) => {
    try {
        const { google_form_link } = req.body;

        if (!google_form_link || typeof google_form_link !== "string" || !google_form_link.trim()) {
            return res.status(400).json({
                success: false,
                message: "google form link is required."
            });
        }

        const [result] = await db.execute(
            `INSERT INTO google_form_link (google_form_link) VALUES (?)`,
            [google_form_link.trim()]
        );

        return res.status(201).json({
            success: true,
            message: "google form link created successfully.",
            data: {
                id: result.insertId,
                google_form_link: google_form_link.trim()
            }
        });

    } catch (error) {
        console.error("Create google form Link Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};




// get all google form link for user how purchase course 


export const getAllGoogleFormLinks = async (req, res) => {
    try {


        const { id } = req.user

        const [purchase] = await db.execute(
            `SELECT 1 FROM course_purchase WHERE user_id = ? LIMIT 1`,
            [id]
        );

        if (purchase.length === 0) {
            return res.status(403).json({
                success: false,
                message: "Please purchase the course first"
            });
        }


        const [result] = await db.execute(`
            SELECT
                id,
                google_form_link,
                created_at,
                updated_at
            FROM google_form_link
            ORDER BY created_at DESC
        `);

        return res.status(200).json({
            success: true,
            message: "google form links fetched successfully.",
            total: result.length,
            data: result
        });

    } catch (error) {
        console.error("Get google form Links Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};



// ========================================
// GET ALL GOOGLE FORM LINKS
// ========================================

export const getAllGoogleFormLinksForAdmin = async (req, res) => {
    try {




        const [result] = await db.execute(`
            SELECT
                id,
                google_form_link,
                created_at,
                updated_at
            FROM google_form_link
            ORDER BY created_at DESC
        `);

        return res.status(200).json({
            success: true,
            message: "google form links fetched successfully.",
            total: result.length,
            data: result
        });

    } catch (error) {
        console.error("Get google form Links Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


// ========================================
// GET GOOGLE FORM LINK BY ID
// ========================================

export const getGoogleFormLinkByIdForAdmin = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid google Form link ID is required."
            });
        }

        const [result] = await db.execute(
            `SELECT id, google_form_link, created_at, updated_at
             FROM google_form_link
             WHERE id = ?`,
            [id]
        );

        if (result.length === 0) {
            return res.status(404).json({
                success: false,
                message: "google form link not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "google form link fetched successfully.",
            data: result[0]
        });

    } catch (error) {
        console.error("Get google form Link By ID Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


// ========================================
// UPDATE GOOGLE FORM LINK
// ========================================

export const updateGoogleFormLink = async (req, res) => {
    try {
        const { id } = req.params;
        const { google_form_link } = req.body;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid google form link ID is required."
            });
        }

        if (
            typeof google_form_link !== "string" ||
            !google_form_link.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "google form link is required."
            });
        }

        const [existingLink] = await db.execute(
            `SELECT id FROM google_form_link WHERE id = ?`,
            [id]
        );

        if (existingLink.length === 0) {
            return res.status(404).json({
                success: false,
                message: "google form link not found."
            });
        }

        await db.execute(
            `UPDATE google_form_link
             SET google_form_link = ?
             WHERE id = ?`,
            [google_form_link.trim(), id]
        );

        return res.status(200).json({
            success: true,
            message: "google form link updated successfully.",
            data: {
                id: Number(id),
                google_form_link: google_form_link.trim()
            }
        });

    } catch (error) {
        console.error("Update google form Link Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


// ========================================
// DELETE GOOGLE FORM LINK
// ========================================

export const deleteGoogleFormLink = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid google form link ID is required."
            });
        }

        const [result] = await db.execute(
            `DELETE FROM google_form_link WHERE id = ?`,
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "google form link not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "google form link deleted successfully."
        });

    } catch (error) {
        console.error("Delete google form Link Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};