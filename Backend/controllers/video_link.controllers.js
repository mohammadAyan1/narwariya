import db from "../configs/db.js";


// ========================================
// CREATE VIDEO LINK
// ========================================

export const createVideoLink = async (req, res) => {
    try {

        const { link, description, batch_id } = req.body;

        if (!link || !description || !batch_id) {
            return res.status(400).json({
                success: false,
                message: "Video link , description and Batch Id are required."
            });
        }


        const pdf = req.files?.pdf?.[0];


        const pdfFileName = pdf ? pdf.filename : null;


        const [result] = await db.execute(
            `INSERT INTO video_link (link, description,batch_id,video_doc)
             VALUES (?, ?, ?, ?)`,
            [link.trim(), description.trim(), batch_id, pdfFileName]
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
                description,
                batch_id,
                pdfFileName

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
// GET  VIDEO LINKS for User
// ========================================

export const getAllVideoLinkForUser = async (req, res) => {
    try {


        const { batch_id } = req.user


        if (!batch_id) {
            return res.status(400).json({
                message: "batch id is required",
                status: false
            })
        }

        const [result] = await db.execute(`
            SELECT
                vl.id,
                vl.link,
                vl.description,
                vl.video_doc,
                vl.created_at,
                vl.updated_at,
                b.batch_name,
                b.id AS batch_id
            FROM video_link vl
            INNER JOIN batch b
                ON b.id = vl.batch_id
                AND b.is_active = 1
            WHERE vl.batch_id=?
            ORDER BY created_at DESC
        `, [batch_id]);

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

// get all video loink



export const getAllVideoLink = async (req, res) => {
    try {

        const [result] = await db.execute(`
            SELECT
                vl.id,
                vl.link,
                vl.description,
                vl.video_doc,
                vl.created_at,
                vl.updated_at,
                b.batch_name,
                b.id AS batch_id
            FROM video_link vl
            INNER JOIN batch b
                ON b.id = vl.batch_id
                AND b.is_active = 1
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
        const { link, description, batch_id } = req.body;

        if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid video link ID is required."
            });
        }

        if (link === undefined && description === undefined && batch_id === undefined) {
            return res.status(400).json({
                success: false,
                message: "Please provide link , description or batch id to update."
            });
        }



        const pdf = req.files?.pdf?.[0];


        const pdfFileName = pdf ? pdf.filename : null;




        // Check existing link
        const [existingLink] = await db.execute(
            `SELECT id,video_doc FROM video_link WHERE id = ?`,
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



        if (batch_id !== undefined) {
            if (typeof batch_id !== "string" || !batch_id) {
                return res.status(400).json({
                    success: false,
                    message: "Valid batch_id is required."
                });
            }

            updates.push("batch_id = ?");
            values.push(batch_id);
        }

        if (pdfFileName || existingLink[0].video_doc) {

            updates.push("video_doc = ?");
            values.push(pdfFileName || existingLink[0]?.video_doc);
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