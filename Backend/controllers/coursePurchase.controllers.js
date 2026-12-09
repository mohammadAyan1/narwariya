import db from "../configs/db.js";


// ========================================
// CREATE COURSE PURCHASE
// ========================================

// export const createPurchaseCourse = async (req, res) => {
//     try {


//         const { user_id, course_id } = req.body;

//         // Admin can assign course to another user
//         const targetUserId = user_id || req.user.id;

//         if (!course_id) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Course ID is required."
//             });
//         }

//         // Check user exists
//         const [users] = await db.execute(
//             `SELECT id FROM users WHERE id = ? LIMIT 1`,
//             [targetUserId]
//         );

//         if (users.length === 0) {
//             return res.status(404).json({
//                 success: false,
//                 message: "User not found."
//             });
//         }

//         // Check course exists
//         const [courses] = await db.execute(
//             `SELECT id FROM course WHERE id = ? LIMIT 1`,
//             [course_id]
//         );

//         if (courses.length === 0) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Course not found."
//             });
//         }

//         // Prevent duplicate purchase
//         const [existingPurchase] = await db.execute(
//             `SELECT id FROM course_purchase
//              WHERE user_id = ? AND course_id = ?
//              LIMIT 1`,
//             [targetUserId, course_id]
//         );

//         if (existingPurchase.length > 0) {
//             return res.status(409).json({
//                 success: false,
//                 message: "User has already purchased this course."
//             });
//         }

//         // Insert purchase
//         const [result] = await db.execute(
//             `INSERT INTO course_purchase (user_id, course_id)
//              VALUES (?, ?)`,
//             [targetUserId, course_id]
//         );

//         return res.status(201).json({
//             success: true,
//             message: "Course assigned successfully.",
//             purchase_id: result.insertId
//         });

//     } catch (error) {

//         console.error("Create Purchase Course Error:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Internal server error."
//         });
//     }
// };



export const createPurchaseCourse = async (req, res) => {

    try {

        const { userId, course_id } = req.body;

        if (
            !Number.isInteger(Number(course_id)) ||
            Number(course_id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid course ID is required."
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

        const [existing] = await db.execute(
            `SELECT id, status
             FROM course_purchase
             WHERE user_id = ? AND course_id = ?`,
            [userId, course_id]
        );

        if (existing.length) {

            return res.status(409).json({
                success: false,
                message: `Purchase request already exists with status ${existing[0].status}.`
            });

        }

        const [result] = await db.execute(
            `INSERT INTO course_purchase
             (user_id, course_id, status)
             VALUES (?, ?, 'PENDING')`,
            [userId, course_id]
        );

        return res.status(201).json({
            success: true,
            message: "Course purchase request submitted successfully.",
            data: {
                purchase_id: result.insertId,
                user_id: userId,
                course_id: Number(course_id),
                status: "PENDING"
            }
        });

    } catch (error) {

        console.error("Create Purchase Error:", error);

        return res.status(500).json({
            success: false,
            message: "Course purchase request failed."
        });

    }

};


// ========================================
// GET PURCHASED COURSES BY USER
// ========================================

export const getPurchaseCourseByUser = async (req, res) => {
    try {

        const targetUserId = req.params.user_id || req.user.id;

        const [result] = await db.execute(`
            SELECT
                u.id AS user_id,
                u.name AS user_name,
                u.email AS user_email,
                u.phone AS user_phone,
                u.role AS user_role,
                u.image_url AS user_image,
                u.joining_date,

                cp.id AS course_purchase_id,
                cp.created_at AS purchase_date,
                cp.updated_at AS purchase_updated_at,

                c.id AS course_id,
                c.title AS course_title,
                c.description AS course_description,
                c.image_url AS course_image

            FROM course_purchase cp

            INNER JOIN users u
                ON u.id = cp.user_id

            INNER JOIN course c
                ON c.id = cp.course_id

            WHERE cp.user_id = ? AND cp.status = 'APPROVE'

            ORDER BY cp.created_at DESC
        `, [targetUserId]);

        return res.status(200).json({
            success: true,
            message: "User purchased courses fetched successfully.",
            total: result.length,
            data: result
        });

    } catch (error) {

        console.error("Get Purchase Course Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};


// ========================================
// GET ALL PURCHASED COURSES
// ========================================

export const getAllPurchaseCourses = async (req, res) => {
    try {

        const [result] = await db.execute(`
            SELECT
                u.id AS user_id,
                u.name AS user_name,
                u.email AS user_email,
                u.phone AS user_phone,
                u.role AS user_role,
                u.image_url AS user_image,

                cp.id AS course_purchase_id,
                cp.created_at AS purchase_date,
                cp.updated_at AS purchase_updated_at,

                c.id AS course_id,
                c.title AS course_title,
                c.description AS course_description,
                c.image_url AS course_image

            FROM course_purchase cp

            INNER JOIN users u
                ON u.id = cp.user_id

            INNER JOIN course c
                ON c.id = cp.course_id

            ORDER BY cp.created_at DESC
        `);

        return res.status(200).json({
            success: true,
            message: "All purchased courses fetched successfully.",
            total: result.length,
            data: result
        });

    } catch (error) {

        console.error("Get All Purchase Courses Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};


// ========================================
// UPDATE COURSE PURCHASE
// ========================================

export const updatePurchaseCourse = async (req, res) => {
    try {

        const { id } = req.params;
        const { user_id, course_id } = req.body;

        if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid purchase ID is required."
            });
        }

        if (user_id === undefined && course_id === undefined) {
            return res.status(400).json({
                success: false,
                message: "Please provide user_id or course_id to update."
            });
        }

        // Check purchase exists
        const [existingPurchase] = await db.execute(
            `SELECT id, user_id, course_id
             FROM course_purchase
             WHERE id = ?
             LIMIT 1`,
            [id]
        );

        if (existingPurchase.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Course purchase record not found."
            });
        }

        const oldPurchase = existingPurchase[0];

        const newUserId = user_id ?? oldPurchase.user_id;
        const newCourseId = course_id ?? oldPurchase.course_id;

        // Validate user
        const [users] = await db.execute(
            `SELECT id FROM users WHERE id = ? LIMIT 1`,
            [newUserId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        // Validate course
        const [courses] = await db.execute(
            `SELECT id FROM course WHERE id = ? LIMIT 1`,
            [newCourseId]
        );

        if (courses.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Course not found."
            });
        }

        // Check duplicate purchase
        const [duplicate] = await db.execute(
            `SELECT id FROM course_purchase
             WHERE user_id = ?
             AND course_id = ?
             AND id != ?
             LIMIT 1`,
            [newUserId, newCourseId, id]
        );

        if (duplicate.length > 0) {
            return res.status(409).json({
                success: false,
                message: "This user already has this course."
            });
        }

        // Update purchase
        await db.execute(
            `UPDATE course_purchase
             SET user_id = ?, course_id = ?
             WHERE id = ?`,
            [newUserId, newCourseId, id]
        );

        return res.status(200).json({
            success: true,
            message: "Course purchase updated successfully.",
            data: {
                purchase_id: Number(id),
                user_id: newUserId,
                course_id: newCourseId
            }
        });

    } catch (error) {

        console.error("Update Purchase Course Error:", error);

        return res.status(500).json({
            success: false,
            message: "Course purchase update failed."
        });
    }
};


// ========================================
// DELETE COURSE PURCHASE
// ========================================

export const deletePurchaseCourse = async (req, res) => {
    try {

        const { id } = req.params;

        if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid purchase ID is required."
            });
        }

        const [result] = await db.execute(
            `DELETE FROM course_purchase WHERE id = ?`,
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Course purchase record not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Course purchase deleted successfully."
        });

    } catch (error) {

        console.error("Delete Purchase Course Error:", error);

        return res.status(500).json({
            success: false,
            message: "Course purchase deletion failed."
        });
    }
};






// update course status that user request 


// ========================================
// APPROVE / REJECT COURSE PURCHASE
// ADMIN ONLY
// ========================================

export const updateCoursePurchaseStatus = async (req, res) => {
    let connection;

    try {
        const { id } = req.params;
        const { status, joining_date } = req.body;

        // Validate purchase ID
        if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid course purchase ID is required."
            });
        }

        // Validate status
        const allowedStatus = ["APPROVE", "REJECT"];

        if (!status || !allowedStatus.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be APPROVE or REJECT."
            });
        }

        // Validate optional joining date
        if (joining_date !== undefined && joining_date !== null && joining_date !== "") {
            if (isNaN(Date.parse(joining_date))) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid joining date."
                });
            }
        }

        connection = await db.getConnection();

        await connection.beginTransaction();

        // Check purchase exists
        const [purchaseRows] = await connection.execute(
            `SELECT id, user_id, course_id, status
             FROM course_purchase
             WHERE id = ?
             LIMIT 1
             FOR UPDATE`,
            [id]
        );

        if (purchaseRows.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Course purchase record not found."
            });
        }

        const purchase = purchaseRows[0];

        // Only pending purchase can be approved/rejected
        if (purchase.status !== "PENDING") {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: `This purchase is already ${purchase.status}.`
            });
        }

        // Check user exists
        const [userRows] = await connection.execute(
            `SELECT id FROM users WHERE id = ? LIMIT 1`,
            [purchase.user_id]
        );

        if (userRows.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        // Update course purchase status
        await connection.execute(
            `UPDATE course_purchase
             SET status = ?
             WHERE id = ?`,
            [status, id]
        );

        // If approved, update joining_date
        if (status === "APPROVE") {

            if (joining_date) {
                // Admin provided joining date
                await connection.execute(
                    `UPDATE users
                     SET joining_date = ?
                     WHERE id = ?`,
                    [joining_date, purchase.user_id]
                );

            } else {
                // Admin did not provide joining date
                // Set current date and time
                await connection.execute(
                    `UPDATE users
                     SET joining_date = NOW()
                     WHERE id = ?`,
                    [purchase.user_id]
                );
            }
        }

        // If REJECT:
        // Do not update users.joining_date

        await connection.commit();

        // Fetch updated details
        const [updatedRows] = await db.execute(
            `SELECT
                cp.id AS course_purchase_id,
                cp.user_id,
                cp.course_id,
                cp.status,
                cp.updated_at,

                u.name AS user_name,
                u.email AS user_email,
                u.joining_date,

                c.title AS course_title

             FROM course_purchase cp

             INNER JOIN users u
                ON u.id = cp.user_id

             INNER JOIN course c
                ON c.id = cp.course_id

             WHERE cp.id = ?`,
            [id]
        );

        return res.status(200).json({
            success: true,
            message: status === "APPROVE"
                ? "Course purchase approved successfully."
                : "Course purchase rejected successfully.",
            data: updatedRows[0]
        });

    } catch (error) {

        if (connection) {
            await connection.rollback();
        }

        console.error("Update Course Purchase Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Course purchase status update failed."
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};