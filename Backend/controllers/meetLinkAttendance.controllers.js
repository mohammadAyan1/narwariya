import db from "../configs/db.js";

// ========================================
// CREATE MEET LINK IN / OUT
// USER ONLY
// ========================================

export const toggleMeetLinkAttendance = async (req, res) => {
    let connection;
    let lockName;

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
            !Number.isInteger(Number(meet_link_id)) ||
            Number(meet_link_id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid meet_link_id is required."
            });
        }

        connection = await db.getConnection();

        // Lock per user and meet link
        lockName = `meet_${userId}_${meet_link_id}`;

        const [lockResult] = await connection.execute(
            `SELECT GET_LOCK(?, 10) AS lock_acquired`,
            [lockName]
        );

        if (lockResult[0].lock_acquired !== 1) {
            return res.status(409).json({
                success: false,
                message: "Another click is being processed. Please try again."
            });
        }

        // Check meet link exists
        const [meetLinks] = await connection.execute(
            `SELECT id, meet_link
             FROM meet_link
             WHERE id = ?`,
            [meet_link_id]
        );

        if (meetLinks.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Meet link not found."
            });
        }

        // Get last action of this user for this meet link
        const [lastAction] = await connection.execute(
            `SELECT id, action, click_time
             FROM meet_link_attendance
             WHERE user_id = ?
             AND meet_link_id = ?
             ORDER BY id DESC
             LIMIT 1`,
            [userId, meet_link_id]
        );




        // Toggle IN / OUT
        const newAction =
            lastAction.length === 0 || lastAction[0].action === "OUT"
                ? "IN"
                : "OUT";


        // if (lastAction[0].action === "OUT") {
        //     return res.status(400).json({
        //         message: "You could not re assign out to the  same meet link and also did not change it to the in"
        //     })
        // }


        if (lastAction.length > 0) {
            if (lastAction[0].action === "OUT") {
                return res.status(400).json({
                    message: "You could not re assign out to the  same meet link and also did not change it to the in"
                })
            }
        }


        // Insert new click history
        const [result] = await connection.execute(
            `INSERT INTO meet_link_attendance
             (user_id, meet_link_id, action)
             VALUES (?, ?, ?)`,
            [userId, meet_link_id, newAction]
        );

        return res.status(201).json({
            success: true,
            message: `Meet link ${newAction} recorded successfully.`,
            data: {
                id: result.insertId,
                user_id: userId,
                meet_link_id: Number(meet_link_id),
                meet_link: meetLinks[0].meet_link,
                action: newAction
            }
        });

    } catch (error) {
        console.error("Meet Link Attendance Error:", error);

        return res.status(500).json({
            success: false,
            message: "Meet link attendance failed."
        });

    } finally {
        if (connection) {
            if (lockName) {
                try {
                    await connection.execute(
                        `SELECT RELEASE_LOCK(?)`,
                        [lockName]
                    );
                } catch (error) {
                    console.error("Meet Lock Release Error:", error);
                }
            }

            connection.release();
        }
    }
};


// ========================================
// GET ALL MEET LINK ATTENDANCE
// ADMIN ONLY
// ========================================

export const getAllMeetLinkAttendance = async (req, res) => {
    try {
        const [result] = await db.execute(`
            SELECT
                mla.id,
                mla.user_id,
                u.name AS user_name,
                u.email,

                mla.meet_link_id,
                ml.meet_link,

                mla.action,
                mla.click_time,
                mla.created_at

            FROM meet_link_attendance mla

            INNER JOIN users u
                ON u.id = mla.user_id

            INNER JOIN meet_link ml
                ON ml.id = mla.meet_link_id

            ORDER BY mla.click_time DESC
        `);

        return res.status(200).json({
            success: true,
            message: "Meet link attendance fetched successfully.",
            total: result.length,
            data: result
        });

    } catch (error) {
        console.error("Get Meet Attendance Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


// ========================================
// GET MY MEET LINK ATTENDANCE
// USER ONLY
// ========================================

export const getMyMeetLinkAttendance = async (req, res) => {
    try {
        const userId = req.user.id;

        const [result] = await db.execute(
            `
            SELECT
                mla.id,
                mla.meet_link_id,
                ml.meet_link,
                mla.action,
                mla.click_time

            FROM meet_link_attendance mla

            INNER JOIN meet_link ml
                ON ml.id = mla.meet_link_id

            WHERE mla.user_id = ?

            ORDER BY mla.click_time DESC
            `,
            [userId]
        );

        return res.status(200).json({
            success: true,
            message: "Your meet link attendance fetched successfully.",
            total: result.length,
            data: result
        });

    } catch (error) {
        console.error("Get My Meet Attendance Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


// ========================================
// DELETE MEET LINK ATTENDANCE
// ADMIN ONLY
// ========================================

export const deleteMeetLinkAttendance = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid attendance ID is required."
            });
        }

        const [result] = await db.execute(
            `DELETE FROM meet_link_attendance WHERE id = ?`,
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Attendance record not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Meet link attendance deleted successfully."
        });

    } catch (error) {
        console.error("Delete Meet Attendance Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};