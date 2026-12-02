import db from "../configs/db.js";


// ========================================
// START BREAK
// ========================================

export const startBreak = async (req, res) => {
    try {

        const userId = req.user.id;

        // Check existing active break
        const [existingBreak] = await db.execute(
            `SELECT id, start_time
             FROM user_breaks
             WHERE user_id = ?
             AND end_time IS NULL
             LIMIT 1`,
            [userId]
        );

        if (existingBreak.length > 0) {
            return res.status(400).json({
                success: false,
                message: "You are already on break.",
                data: existingBreak[0]
            });
        }

        // Create new break
        const [result] = await db.execute(
            `INSERT INTO user_breaks (user_id)
             VALUES (?)`,
            [userId]
        );

        // Get break details
        const [newBreak] = await db.execute(
            `SELECT
                id,
                user_id,
                start_time,
                end_time,
                duration_minutes
             FROM user_breaks
             WHERE id = ?`,
            [result.insertId]
        );

        return res.status(201).json({
            success: true,
            message: "Break started successfully.",
            data: newBreak[0]
        });

    } catch (error) {

        console.error("Start Break Error:", error);

        // Duplicate active break protection
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(400).json({
                success: false,
                message: "You are already on break."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to start break."
        });
    }
};



// ========================================
// END BREAK
// ========================================

export const endBreak = async (req, res) => {
    try {

        const userId = req.user.id;

        // Find active break
        const [activeBreak] = await db.execute(
            `SELECT id, start_time
             FROM user_breaks
             WHERE user_id = ?
             AND end_time IS NULL
             LIMIT 1`,
            [userId]
        );

        if (activeBreak.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No active break found."
            });
        }

        const breakId = activeBreak[0].id;

        // Update break and calculate duration
        await db.execute(
            `UPDATE user_breaks
             SET
                end_time = NOW(),
                duration_minutes = TIMESTAMPDIFF(
                    MINUTE,
                    start_time,
                    NOW()
                )
             WHERE id = ?
             AND user_id = ?
             AND end_time IS NULL`,
            [breakId, userId]
        );

        // Get completed break
        const [completedBreak] = await db.execute(
            `SELECT
                id,
                user_id,
                start_time,
                end_time,
                duration_minutes
             FROM user_breaks
             WHERE id = ?`,
            [breakId]
        );

        return res.status(200).json({
            success: true,
            message: "Break ended successfully.",
            data: completedBreak[0]
        });

    } catch (error) {

        console.error("End Break Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to end break."
        });
    }
};



// ========================================
// GET CURRENT BREAK STATUS
// ========================================

export const getCurrentBreak = async (req, res) => {
    try {

        const userId = req.user.id;

        const [result] = await db.execute(
            `SELECT
                id,
                user_id,
                start_time,
                end_time,

                TIMESTAMPDIFF(
                    MINUTE,
                    start_time,
                    NOW()
                ) AS current_duration_minutes

             FROM user_breaks

             WHERE user_id = ?
             AND end_time IS NULL

             LIMIT 1`,
            [userId]
        );

        if (result.length === 0) {
            return res.status(200).json({
                success: true,
                message: "You are currently not on break.",
                is_on_break: false,
                data: null
            });
        }

        return res.status(200).json({
            success: true,
            message: "Current break fetched successfully.",
            is_on_break: true,
            data: result[0]
        });

    } catch (error) {

        console.error("Get Current Break Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch current break."
        });
    }
};



// ========================================
// GET MY BREAK HISTORY
// ========================================

export const getMyBreaks = async (req, res) => {
    try {

        const userId = req.user.id;

        const {
            page = 1,
            limit = 10
        } = req.query;

        const currentPage = Math.max(1, Number(page));

        const perPage = Math.max(
            1,
            Math.min(100, Number(limit))
        );

        const offset = (currentPage - 1) * perPage;

        // Get total count
        const [countResult] = await db.execute(
            `SELECT COUNT(*) AS total
             FROM user_breaks
             WHERE user_id = ?`,
            [userId]
        );

        const total = countResult[0].total;

        // Get break history
        const [breaks] = await db.execute(
            `SELECT
                id,
                start_time,
                end_time,
                duration_minutes,

                CASE
                    WHEN end_time IS NULL
                    THEN 'ONGOING'
                    ELSE 'COMPLETED'
                END AS status

             FROM user_breaks

             WHERE user_id = ?

             ORDER BY id DESC

             LIMIT ${perPage} OFFSET ${offset}`,
            [userId]
        );

        return res.status(200).json({
            success: true,
            message: "Break history fetched successfully.",

            data: {
                breaks,

                pagination: {
                    total,
                    currentPage,
                    limit: perPage,
                    totalPages: Math.ceil(total / perPage)
                }
            }
        });

    } catch (error) {

        console.error("Get My Breaks Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch break history."
        });
    }
};




// ========================================
// ADMIN - GET ALL USERS BREAK REPORT
// DATE WISE
// ========================================

export const getAllUsersBreakReport = async (req, res) => {
    try {

        const {
            start_date,
            end_date,
            user_id,
            page = 1,
            limit = 10
        } = req.query;


        // Pagination
        const currentPage = Math.max(1, Number(page));

        const perPage = Math.max(
            1,
            Math.min(100, Number(limit))
        );

        const offset = (currentPage - 1) * perPage;


        // Date validation
        const isValidDate = (date) => {
            return /^\d{4}-\d{2}-\d{2}$/.test(date) &&
                !Number.isNaN(Date.parse(`${date}T00:00:00Z`)) &&
                new Date(`${date}T00:00:00Z`)
                    .toISOString()
                    .startsWith(date);
        };


        if (
            start_date &&
            !isValidDate(start_date)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid start_date. Use YYYY-MM-DD."
            });
        }


        if (
            end_date &&
            !isValidDate(end_date)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid end_date. Use YYYY-MM-DD."
            });
        }


        if (
            start_date &&
            end_date &&
            start_date > end_date
        ) {
            return res.status(400).json({
                success: false,
                message: "start_date cannot be greater than end_date."
            });
        }


        // WHERE CONDITIONS
        let conditions = [];
        let values = [];


        // Filter by date
        if (start_date) {
            conditions.push("DATE(ub.start_time) >= ?");
            values.push(start_date);
        }

        if (end_date) {
            conditions.push("DATE(ub.start_time) <= ?");
            values.push(end_date);
        }


        // Filter by user
        if (user_id) {

            if (
                !Number.isInteger(Number(user_id)) ||
                Number(user_id) <= 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid user_id."
                });
            }

            conditions.push("ub.user_id = ?");
            values.push(Number(user_id));
        }


        const whereCondition = conditions.length
            ? `WHERE ${conditions.join(" AND ")}`
            : "";


        // ========================================
        // TOTAL RECORD COUNT
        // ========================================

        const [countResult] = await db.execute(
            `SELECT COUNT(*) AS total
             FROM (
                SELECT
                    ub.user_id,
                    DATE(ub.start_time) AS break_date

                FROM user_breaks ub

                ${whereCondition}

                GROUP BY
                    ub.user_id,
                    DATE(ub.start_time)

             ) AS daily_reports`,
            values
        );


        const total = Number(countResult[0].total);


        // ========================================
        // DATE WISE BREAK REPORT
        // ========================================

        const [reports] = await db.execute(
            `SELECT

                u.id AS user_id,
                u.name AS user_name,
                u.phone,

                DATE(ub.start_time) AS break_date,

                COUNT(ub.id) AS total_breaks,

                SUM(
                    CASE
                        WHEN ub.end_time IS NOT NULL
                        THEN ub.duration_minutes

                        ELSE TIMESTAMPDIFF(
                            MINUTE,
                            ub.start_time,
                            NOW()
                        )
                    END
                ) AS total_break_minutes,

                SUM(
                    CASE
                        WHEN ub.end_time IS NULL
                        THEN 1
                        ELSE 0
                    END
                ) AS active_breaks

             FROM user_breaks ub

             INNER JOIN users u
                ON u.id = ub.user_id

             ${whereCondition}

             GROUP BY
                ub.user_id,
                u.name,
                u.phone,
                DATE(ub.start_time)

             ORDER BY
                break_date DESC,
                u.name ASC

             LIMIT ${perPage}
             OFFSET ${offset}`,

            values
        );


        return res.status(200).json({
            success: true,
            message: "Employee break report fetched successfully.",

            data: {
                reports,

                pagination: {
                    total,
                    currentPage,
                    limit: perPage,
                    totalPages: Math.ceil(total / perPage)
                }
            }
        });


    } catch (error) {

        console.error(
            "Admin Break Report Error:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Failed to fetch employee break report."
        });
    }
};