// import db from "../configs/db.js";

// // ========================================
// // CREATE MEET LINK
// // ========================================

// export const createMeetLink = async (req, res) => {
//     try {
//         const { meet_link } = req.body;

//         if (!meet_link || typeof meet_link !== "string" || !meet_link.trim()) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Meet link is required."
//             });
//         }

//         const [result] = await db.execute(
//             `INSERT INTO meet_link (meet_link) VALUES (?)`,
//             [meet_link.trim()]
//         );

//         return res.status(201).json({
//             success: true,
//             message: "Meet link created successfully.",
//             data: {
//                 id: result.insertId,
//                 meet_link: meet_link.trim()
//             }
//         });

//     } catch (error) {
//         console.error("Create Meet Link Error:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Server error."
//         });
//     }
// };


// // ========================================
// // GET ALL MEET LINKS
// // ========================================

// export const getAllMeetLinks = async (req, res) => {
//     try {
//         const [result] = await db.execute(`
//             SELECT
//                 id,
//                 meet_link,
//                 created_at,
//                 updated_at
//             FROM meet_link
//             ORDER BY created_at DESC
//         `);

//         return res.status(200).json({
//             success: true,
//             message: "Meet links fetched successfully.",
//             total: result.length,
//             data: result
//         });

//     } catch (error) {
//         console.error("Get Meet Links Error:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Server error."
//         });
//     }
// };


// // ========================================
// // GET MEET LINK BY ID
// // ========================================

// export const getMeetLinkById = async (req, res) => {
//     try {
//         const { id } = req.params;

//         if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Valid meet link ID is required."
//             });
//         }

//         const [result] = await db.execute(
//             `SELECT id, meet_link, created_at, updated_at
//              FROM meet_link
//              WHERE id = ?`,
//             [id]
//         );

//         if (result.length === 0) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Meet link not found."
//             });
//         }

//         return res.status(200).json({
//             success: true,
//             message: "Meet link fetched successfully.",
//             data: result[0]
//         });

//     } catch (error) {
//         console.error("Get Meet Link By ID Error:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Server error."
//         });
//     }
// };


// // ========================================
// // UPDATE MEET LINK
// // ========================================

// export const updateMeetLink = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const { meet_link } = req.body;

//         if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Valid meet link ID is required."
//             });
//         }

//         if (
//             typeof meet_link !== "string" ||
//             !meet_link.trim()
//         ) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Meet link is required."
//             });
//         }

//         const [existingLink] = await db.execute(
//             `SELECT id FROM meet_link WHERE id = ?`,
//             [id]
//         );

//         if (existingLink.length === 0) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Meet link not found."
//             });
//         }

//         await db.execute(
//             `UPDATE meet_link
//              SET meet_link = ?
//              WHERE id = ?`,
//             [meet_link.trim(), id]
//         );

//         return res.status(200).json({
//             success: true,
//             message: "Meet link updated successfully.",
//             data: {
//                 id: Number(id),
//                 meet_link: meet_link.trim()
//             }
//         });

//     } catch (error) {
//         console.error("Update Meet Link Error:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Server error."
//         });
//     }
// };


// // ========================================
// // DELETE MEET LINK
// // ========================================

// export const deleteMeetLink = async (req, res) => {
//     try {
//         const { id } = req.params;

//         if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Valid meet link ID is required."
//             });
//         }

//         const [result] = await db.execute(
//             `DELETE FROM meet_link WHERE id = ?`,
//             [id]
//         );

//         if (result.affectedRows === 0) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Meet link not found."
//             });
//         }

//         return res.status(200).json({
//             success: true,
//             message: "Meet link deleted successfully."
//         });

//     } catch (error) {
//         console.error("Delete Meet Link Error:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Server error."
//         });
//     }
// };



import db from "../configs/db.js";


// ========================================
// CREATE MEET LINK
// ADMIN ONLY
// ========================================

export const createMeetLink = async (req, res) => {

    try {

        const {
            meet_link,
            batch_id,
            course_id,
            meeting_date,
            from_time,
            to_time,
            remark,
            video_id
        } = req.body;

        if (
            !meet_link ||
            !batch_id ||
            !course_id ||
            !meeting_date ||
            !from_time ||
            !to_time ||
            !video_id
        ) {
            return res.status(400).json({
                success: false,
                message: "All meeting fields are required."
            });
        }

        if (
            !Number.isInteger(Number(batch_id)) ||
            Number(batch_id) <= 0 ||
            !Number.isInteger(Number(course_id)) ||
            Number(course_id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid batch or course ID."
            });
        }

        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/;

        if (
            !dateRegex.test(meeting_date) ||
            !timeRegex.test(from_time) ||
            !timeRegex.test(to_time) ||
            from_time >= to_time
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid meeting date or time."
            });
        }

        const [batches] = await db.execute(
            `SELECT id FROM batch WHERE id = ?`,
            [batch_id]
        );

        if (!batches.length) {
            return res.status(404).json({
                success: false,
                message: "Batch not found."
            });
        }

        const [courses] = await db.execute(
            `SELECT id FROM course WHERE id = ?`,
            [course_id]
        );

        if (!courses.length) {
            return res.status(404).json({
                success: false,
                message: "Course not found."
            });
        }

        const [result] = await db.execute(`
            INSERT INTO meet_link
            (
                meet_link,
                batch_id,
                course_id,
                meeting_date,
                from_time,
                to_time,
                remark,
                video_id
            )

            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            meet_link.trim(),
            batch_id,
            course_id,
            meeting_date,
            from_time,
            to_time,
            remark,
            video_id
        ]);

        return res.status(201).json({
            success: true,
            message: "Meet link created successfully.",
            data: {
                id: result.insertId,
                meet_link,
                batch_id,
                course_id,
                meeting_date,
                from_time,
                to_time,
                remark,
                video_id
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
// GET MEET LINKS FOR LOGGED-IN USER
// ========================================

export const getAllMeetLinks = async (req, res) => {

    try {

        const userId = req.user.id;

        const [result] = await db.execute(`

            SELECT

                ml.id,
                ml.meet_link,

                ml.batch_id,
                b.batch_name,

                ml.course_id,
                c.title AS course_title,

                DATE_FORMAT(ml.meeting_date, '%Y-%m-%d') AS meeting_date,
                ml.from_time,
                ml.to_time,

                ml.remark,

                ml.created_at,
                ml.updated_at,

                vl.link AS video_link,
                vl.description,
                vl.video_doc

            FROM meet_link ml

            INNER JOIN batch b
                ON b.id = ml.batch_id

            INNER JOIN video_link vl
                ON vl.id = ml.video_id

            INNER JOIN course c
                ON c.id = ml.course_id

            INNER JOIN users u
                ON u.id = ?

            INNER JOIN course_purchase cp
                ON cp.user_id = u.id
                AND cp.course_id = ml.course_id
                AND cp.status = 'APPROVE'

            WHERE
                u.batch_id = ml.batch_id

                AND ml.meeting_date >= CURDATE()
                AND (
                    ml.meeting_date > CURDATE()
                    OR CURTIME() <= ml.to_time
                )

            ORDER BY ml.meeting_date ASC, ml.from_time ASC

        `, [userId]);

        return res.status(200).json({
            success: true,
            message: "Upcoming meet links fetched successfully.",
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
// USER ACCESS VALIDATION
// ========================================

export const getMeetLinkById = async (req, res) => {

    try {

        const { id } = req.params;

        const userId = req.user.id;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid meet link ID is required."
            });
        }

        const [result] = await db.execute(`

            SELECT
                ml.id,
                ml.meet_link,
                ml.batch_id,
                ml.course_id,
                DATE_FORMAT(ml.meeting_date, '%Y-%m-%d') AS meeting_date,
                ml.from_time,
                ml.to_time,
                ml.remark,
                c.title AS course_title,
                b.batch_name
                vl.link AS video_link,
                vl.description,
                vl.video_doc

            FROM meet_link ml

            INNER JOIN course c
                ON c.id = ml.course_id
            
            INNER JOIN video_link vl
                ON vl.id = ml.video_id


            INNER JOIN batch b
                ON b.id = ml.batch_id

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

        `, [userId, id]);

        if (!result.length) {
            return res.status(403).json({
                success: false,
                message: "Meet link is not available for you at this time."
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
// ADMIN GET ALL MEET LINKS
// ========================================

export const getAllMeetLinksAdmin = async (req, res) => {

    try {

        const [result] = await db.execute(`

            SELECT
                ml.id,
                ml.meet_link,
                ml.created_at,
                ml.updated_at,
                ml.batch_id,
                ml.course_id,
                DATE_FORMAT(ml.meeting_date, '%Y-%m-%d') AS meeting_date,
                ml.from_time,
                ml.to_time,
                ml.remark,
                b.batch_name,
                c.title AS course_title,
                vl.link AS video_link,
                vl.description,
                vl.video_doc

            FROM meet_link ml

            INNER JOIN batch b
                ON b.id = ml.batch_id

            INNER JOIN video_link vl
                ON vl.id = ml.video_id

            INNER JOIN course c
                ON c.id = ml.course_id

            ORDER BY ml.meeting_date DESC, ml.from_time DESC

        `);

        return res.status(200).json({
            success: true,
            message: "All meet links fetched successfully.",
            total: result.length,
            data: result
        });

    } catch (error) {

        console.error("Admin Get Meet Links Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });

    }

};


// ========================================
// UPDATE MEET LINK
// ADMIN ONLY
// ========================================

export const updateMeetLink = async (req, res) => {

    try {

        const { id } = req.params;

        const {
            meet_link,
            batch_id,
            course_id,
            meeting_date,
            from_time,
            to_time,
            remark,
            video_id
        } = req.body;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid meet link ID is required."
            });
        }

        const [existing] = await db.execute(
            `SELECT * FROM meet_link WHERE id = ?`,
            [id]
        );

        if (!existing.length) {
            return res.status(404).json({
                success: false,
                message: "Meet link not found."
            });
        }

        const old = existing[0];

        const newData = {
            meet_link: meet_link ?? old.meet_link,
            batch_id: batch_id ?? old.batch_id,
            course_id: course_id ?? old.course_id,
            meeting_date: meeting_date ?? old.meeting_date,
            from_time: from_time ?? old.from_time,
            to_time: to_time ?? old.to_time,
            remark: remark ?? old.remark,
            video_id: video_id ?? old.video_id
        };

        if (
            !newData.meet_link ||
            !newData.batch_id ||
            !newData.course_id ||
            !newData.meeting_date ||
            !newData.from_time ||
            !newData.to_time ||
            !newData.video_id ||
            newData.from_time >= newData.to_time
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid meeting details."
            });
        }

        const [result] = await db.execute(`
            UPDATE meet_link

            SET
                meet_link = ?,
                batch_id = ?,
                course_id = ?,
                meeting_date = ?,
                from_time = ?,
                to_time = ?,
                remark = ?,
                video_id = ?


            WHERE id = ?

        `, [
            newData.meet_link,
            newData.batch_id,
            newData.course_id,
            newData.meeting_date,
            newData.from_time,
            newData.to_time,
            newData.remark,
            newData.video_id,
            id
        ]);

        return res.status(200).json({
            success: true,
            message: "Meet link updated successfully."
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

        const [result] = await db.execute(
            `DELETE FROM meet_link WHERE id = ?`,
            [id]
        );

        if (!result.affectedRows) {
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