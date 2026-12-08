import db from "../configs/db.js";

// ========================================
// CREATE VIDEO LINK IN / OUT
// USER ONLY
// ========================================

export const toggleVideoLinkAttendance = async (req, res) => {
    let connection;
    let lockName;

    try {
        const userId = req.user?.id;
        const { video_link_id } = req.body;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        if (
            !Number.isInteger(Number(video_link_id)) ||
            Number(video_link_id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid video_link_id is required."
            });
        }

        connection = await db.getConnection();

        lockName = `video_${userId}_${video_link_id}`;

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

        // Check video exists
        const [videoLinks] = await connection.execute(
            `SELECT id, link, description
             FROM video_link
             WHERE id = ?`,
            [video_link_id]
        );

        if (videoLinks.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Video link not found."
            });
        }

        // Get last action
        const [lastAction] = await connection.execute(
            `SELECT id, action, click_time
             FROM video_link_attendance
             WHERE user_id = ?
             AND video_link_id = ?
             ORDER BY id DESC
             LIMIT 1`,
            [userId, video_link_id]
        );

        // Toggle IN / OUT
        const newAction =
            lastAction.length === 0 || lastAction[0].action === "OUT"
                ? "IN"
                : "OUT";

        if (lastAction.length > 0) {
            if (lastAction[0].action === "OUT") {
                return res.status(400).json({
                    message: "You could not re assign out to the  same video link and also did not change it to the in"
                })
            }
        }

        const [result] = await connection.execute(
            `INSERT INTO video_link_attendance
             (user_id, video_link_id, action)
             VALUES (?, ?, ?)`,
            [userId, video_link_id, newAction]
        );

        return res.status(201).json({
            success: true,
            message: `Video link ${newAction} recorded successfully.`,
            data: {
                id: result.insertId,
                user_id: userId,
                video_link_id: Number(video_link_id),
                video_link: videoLinks[0].link,
                action: newAction
            }
        });

    } catch (error) {
        console.error("Video Link Attendance Error:", error);

        return res.status(500).json({
            success: false,
            message: "Video link attendance failed."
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
                    console.error("Video Lock Release Error:", error);
                }
            }

            connection.release();
        }
    }
};





// ========================================
// GET ALL VIDEO LINK ATTENDANCE
// ADMIN ONLY
// ========================================

export const getAllVideoLinkAttendance = async (req, res) => {
    try {
        const [result] = await db.execute(`
            SELECT
                vla.id,
                vla.user_id,
                u.name AS user_name,
                u.email,

                vla.video_link_id,
                vl.link AS video_link,
                vl.description,

                vla.action,
                vla.click_time,
                vla.created_at

            FROM video_link_attendance vla

            INNER JOIN users u
                ON u.id = vla.user_id

            INNER JOIN video_link vl
                ON vl.id = vla.video_link_id

            ORDER BY vla.click_time DESC
        `);

        return res.status(200).json({
            success: true,
            message: "Video link attendance fetched successfully.",
            total: result.length,
            data: result
        });

    } catch (error) {
        console.error("Get All Video Attendance Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


// ========================================
// GET MY VIDEO LINK ATTENDANCE
// USER ONLY
// ========================================

export const getMyVideoLinkAttendance = async (req, res) => {
    try {
        const userId = req.user.id;

        const [result] = await db.execute(
            `
            SELECT
                vla.id,
                vla.video_link_id,
                vl.link AS video_link,
                vl.description,
                vla.action,
                vla.click_time

            FROM video_link_attendance vla

            INNER JOIN video_link vl
                ON vl.id = vla.video_link_id

            WHERE vla.user_id = ?

            ORDER BY vla.click_time DESC
            `,
            [userId]
        );

        return res.status(200).json({
            success: true,
            message: "Your video link attendance fetched successfully.",
            total: result.length,
            data: result
        });

    } catch (error) {
        console.error("Get My Video Attendance Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


// ========================================
// DELETE VIDEO LINK ATTENDANCE
// ADMIN ONLY
// ========================================

export const deleteVideoLinkAttendance = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid attendance ID is required."
            });
        }

        const [result] = await db.execute(
            `DELETE FROM video_link_attendance WHERE id = ?`,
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
            message: "Video link attendance deleted successfully."
        });

    } catch (error) {
        console.error("Delete Video Attendance Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};