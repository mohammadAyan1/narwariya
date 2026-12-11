import db from "../configs/db.js";

// ========================================
// CREATE MEET LINK CLICK LOG
// ========================================
export const createMeetLinkClickLog = async (req, res) => {
    try {
        const userId = req.user?.id;
        const { meet_link_id } = req.body;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        if (
            !meet_link_id ||
            !Number.isInteger(Number(meet_link_id)) ||
            Number(meet_link_id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid meet_link_id is required."
            });
        }

        // Check meeting link exists
        // const [existingMeetLink] = await db.execute(
        //     `SELECT id, meet_link FROM meet_link WHERE id = ?`,
        //     [meet_link_id]
        // );

        // if (existingMeetLink.length === 0) {
        //     return res.status(404).json({
        //         success: false,
        //         message: "Meet link not found."
        //     });
        // }


        // Check meeting link access

        const [existingMeetLink] = await db.execute(`

    SELECT ml.id, ml.meet_link

    FROM meet_link ml

    INNER JOIN users u
        ON u.id = ?

    INNER JOIN course_purchase cp
        ON cp.user_id = u.id
        AND cp.course_id = ml.course_id
        AND cp.status = 'APPROVE'

    WHERE ml.id = ?

    AND u.batch_id = ml.batch_id

    AND ml.meeting_date >= CURDATE()
    AND (
        ml.meeting_date > CURDATE()
        OR CURTIME() <= ml.to_time
    )

    LIMIT 1

`, [userId, meet_link_id]);

        if (!existingMeetLink.length) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to access this meeting."
            });
        }

        // Create click log
        const [result] = await db.execute(
            `INSERT INTO meet_link_click (user_id, meet_link_id)
             VALUES (?, ?)`,
            [userId, meet_link_id]
        );

        return res.status(201).json({
            success: true,
            message: "Meet link click log created successfully.",
            data: {
                id: result.insertId,
                user_id: userId,
                meet_link_id: Number(meet_link_id),
                meet_link: existingMeetLink[0].meet_link
            }
        });

    } catch (error) {
        console.error("Create Meet Link Log Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


// ========================================
// GET ALL MEET LINK CLICK LOGS
// ========================================
export const getMeetLinkClickLog = async (req, res) => {
    try {
        const [result] = await db.execute(`
            SELECT
                u.id AS user_id,
                u.name,
                u.email,
                u.phone,
                u.role,
                u.image_url,

                mlc.id AS meet_link_click_id,
                mlc.meet_link_id,
                ml.meet_link,

                mlc.created_at AS meet_link_click_time,
                mlc.updated_at AS last_updated

            FROM meet_link_click mlc

            INNER JOIN users u
                ON u.id = mlc.user_id

            INNER JOIN meet_link ml
                ON ml.id = mlc.meet_link_id

            ORDER BY mlc.created_at DESC
        `);

        return res.status(200).json({
            success: true,
            message: "Meet link click logs fetched successfully.",
            total: result.length,
            data: result
        });

    } catch (error) {
        console.error("Get Meet Link Log Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


// ========================================
// UPDATE MEET LINK CLICK LOG
// ========================================
export const updateMeetLinkClickLog = async (req, res) => {
    try {
        const { id } = req.params;
        const { user_id, meet_link_id } = req.body;

        if (
            !id ||
            !Number.isInteger(Number(id)) ||
            Number(id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid log ID is required."
            });
        }

        if (user_id === undefined && meet_link_id === undefined) {
            return res.status(400).json({
                success: false,
                message: "Please provide user_id or meet_link_id."
            });
        }

        // Check log exists
        const [existingLog] = await db.execute(
            `SELECT id, user_id, meet_link_id
             FROM meet_link_click
             WHERE id = ?`,
            [id]
        );

        if (existingLog.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Meet link click log not found."
            });
        }

        const currentLog = existingLog[0];

        const newUserId =
            user_id !== undefined ? user_id : currentLog.user_id;

        const newMeetLinkId =
            meet_link_id !== undefined
                ? meet_link_id
                : currentLog.meet_link_id;

        // Validate user ID
        if (
            !Number.isInteger(Number(newUserId)) ||
            Number(newUserId) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid user_id is required."
            });
        }

        // Validate meet link ID
        if (
            !Number.isInteger(Number(newMeetLinkId)) ||
            Number(newMeetLinkId) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid meet_link_id is required."
            });
        }

        // Check user exists
        const [existingUser] = await db.execute(
            `SELECT id FROM users WHERE id = ?`,
            [newUserId]
        );

        if (existingUser.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        // Check meet link exists
        const [existingMeetLink] = await db.execute(
            `SELECT id FROM meet_link WHERE id = ?`,
            [newMeetLinkId]
        );

        if (existingMeetLink.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Meet link not found."
            });
        }

        // Update log
        await db.execute(
            `UPDATE meet_link_click
             SET user_id = ?, meet_link_id = ?
             WHERE id = ?`,
            [newUserId, newMeetLinkId, id]
        );

        return res.status(200).json({
            success: true,
            message: "Meet link click log updated successfully.",
            data: {
                id: Number(id),
                user_id: Number(newUserId),
                meet_link_id: Number(newMeetLinkId)
            }
        });

    } catch (error) {
        console.error("Update Meet Link Log Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


// ========================================
// DELETE MEET LINK CLICK LOG
// ========================================
export const deleteMeetLinkClickLog = async (req, res) => {
    try {
        const { id } = req.params;

        if (
            !id ||
            !Number.isInteger(Number(id)) ||
            Number(id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid log ID is required."
            });
        }

        const [result] = await db.execute(
            `DELETE FROM meet_link_click WHERE id = ?`,
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Meet link click log not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Meet link click log deleted successfully."
        });

    } catch (error) {
        console.error("Delete Meet Link Log Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};