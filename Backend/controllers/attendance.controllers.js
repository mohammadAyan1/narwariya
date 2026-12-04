import db from "../configs/db.js";


// ========================================
// ADMIN - MARK ATTENDANCE
// ========================================

export const markAttendance = async (req, res) => {
    try {

        const {
            user_id,
            attendance_date,
            status,
            remark
        } = req.body;

        if (!user_id || !attendance_date || !status) {
            return res.status(400).json({
                success: false,
                message: "User, date and status are required."
            });
        }

        const allowedStatus = [
            "PRESENT",
            "ABSENT",
            "HALF_DAY",
            "LEAVE"
        ];

        if (!allowedStatus.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid attendance status."
            });
        }

        // Check employee
        const [users] = await db.execute(
            `SELECT id, role
             FROM users
             WHERE id = ?
             LIMIT 1`,
            [user_id]
        );

        if (!users.length || users[0].role !== "EMPLOYEES") {
            return res.status(404).json({
                success: false,
                message: "Employee not found."
            });
        }

        // Check holiday
        const [holiday] = await db.execute(
            `SELECT id, holiday_name
             FROM holidays
             WHERE holiday_date = ?
             LIMIT 1`,
            [attendance_date]
        );

        if (holiday.length) {
            return res.status(400).json({
                success: false,
                message: `This date is a holiday: ${holiday[0].holiday_name}`
            });
        }

        // Insert or update attendance
        await db.execute(
            `INSERT INTO employee_attendance
                (
                    user_id,
                    attendance_date,
                    status,
                    remark,
                    marked_by
                )
             VALUES (?, ?, ?, ?, ?)

             ON DUPLICATE KEY UPDATE

                status = VALUES(status),
                remark = VALUES(remark),
                marked_by = VALUES(marked_by),
                updated_at = CURRENT_TIMESTAMP`,

            [
                user_id,
                attendance_date,
                status,
                remark || null,
                req.user.id
            ]
        );

        return res.status(200).json({
            success: true,
            message: "Attendance marked successfully."
        });

    } catch (error) {

        console.error("Mark Attendance Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to mark attendance."
        });
    }
};



// ========================================
// ADMIN - GET DAILY ATTENDANCE
// ========================================
export const getDailyAttendance = async (req, res) => {
    try {

        const { date } = req.query;

        if (!date) {
            return res.status(400).json({
                success: false,
                message: "Attendance date is required."
            });
        }

        const [rows] = await db.execute(
            `SELECT

                u.id AS user_id,
                u.name,
                u.email,
                u.phone,

                u.joining_date,

                s.shift_name,

                st.stage_name,

                a.id AS attendance_id,

                CASE
                    WHEN a.id IS NOT NULL THEN a.status
                    WHEN h.id IS NOT NULL THEN 'HOLIDAY'
                    ELSE 'NOT_MARKED'
                END AS attendance_status,

                a.remark,

                a.marked_by,

                h.holiday_name

            FROM users u

            LEFT JOIN shifts s
                ON u.shift_id = s.id

            LEFT JOIN stages st
                ON u.stages_id = st.id

            LEFT JOIN employee_attendance a
                ON a.user_id = u.id
                AND a.attendance_date = ?

            LEFT JOIN holidays h
                ON h.holiday_date = ?

            WHERE u.role = 'EMPLOYEES'
            AND u.is_deactive = 0
            AND DATE(u.joining_date) <= ?

            ORDER BY u.name ASC`,

            [date, date, date]
        );

        return res.status(200).json({
            success: true,
            date,
            totalEmployees: rows.length,
            data: rows
        });

    } catch (error) {

        console.error("Get Daily Attendance Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch attendance."
        });
    }
};



// ========================================
// EMPLOYEE - MY ATTENDANCE
// ========================================
export const getMyAttendance = async (req, res) => {
    try {

        const { from_date, to_date } = req.query;

        if (!from_date || !to_date) {
            return res.status(400).json({
                success: false,
                message: "From date and to date are required."
            });
        }

        const userId = req.user.id;

        const [rows] = await db.execute(
            `SELECT
                a.id,
                a.user_id,
                a.attendance_date,
                a.status,
                a.remark,
                'ATTENDANCE' AS record_type

            FROM employee_attendance a

            WHERE a.user_id = ?
            AND a.attendance_date BETWEEN ? AND ?

            UNION ALL

            SELECT
                NULL AS id,
                ? AS user_id,
                h.holiday_date AS attendance_date,
                'HOLIDAY' AS status,
                h.holiday_name AS remark,
                'HOLIDAY' AS record_type

            FROM holidays h

            WHERE h.holiday_date BETWEEN ? AND ?

            AND NOT EXISTS (
                SELECT 1
                FROM employee_attendance a
                WHERE a.user_id = ?
                AND a.attendance_date = h.holiday_date
            )

            ORDER BY attendance_date DESC`,

            [
                userId,
                from_date,
                to_date,

                userId,
                from_date,
                to_date,
                userId
            ]
        );

        return res.status(200).json({
            success: true,
            total: rows.length,
            data: rows
        });

    } catch (error) {

        console.error("My Attendance Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch your attendance."
        });
    }
};




// ========================================
// ADMIN - CREATE HOLIDAY
// ========================================

export const createHoliday = async (req, res) => {
    try {

        const {
            holiday_name,
            holiday_date,
            description
        } = req.body;

        if (!holiday_name || !holiday_date) {
            return res.status(400).json({
                success: false,
                message: "Holiday name and date are required."
            });
        }

        const [existing] = await db.execute(
            `SELECT id FROM holidays
             WHERE holiday_date = ?`,
            [holiday_date]
        );

        if (existing.length) {
            return res.status(409).json({
                success: false,
                message: "Holiday already exists for this date."
            });
        }

        await db.execute(
            `INSERT INTO holidays
                (
                    holiday_name,
                    holiday_date,
                    description,
                    created_by
                )
             VALUES (?, ?, ?, ?)`,

            [
                holiday_name,
                holiday_date,
                description || null,
                req.user.id
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Holiday created successfully."
        });

    } catch (error) {

        console.error("Create Holiday Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create holiday."
        });
    }
};


// ========================================
// ADMIN - GET ALL HOLIDAYS
// ========================================

export const getAllHolidays = async (req, res) => {
    try {

        const [rows] = await db.execute(
            `SELECT
                h.*,
                u.name AS created_by_name

             FROM holidays h

             LEFT JOIN users u
                ON h.created_by = u.id

             ORDER BY h.holiday_date DESC`
        );

        return res.status(200).json({
            success: true,
            total: rows.length,
            data: rows
        });

    } catch (error) {

        console.error("Get Holidays Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch holidays."
        });
    }
};


// ========================================
// ADMIN - DELETE HOLIDAY
// ========================================

export const deleteHoliday = async (req, res) => {
    try {

        const { id } = req.params;

        const [result] = await db.execute(
            `DELETE FROM holidays WHERE id = ?`,
            [id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                success: false,
                message: "Holiday not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Holiday deleted successfully."
        });

    } catch (error) {

        console.error("Delete Holiday Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete holiday."
        });
    }
};


// ========================================
// EMPLOYEE - CREATE ATTENDANCE REQUEST
// ========================================

export const createAttendanceRequest = async (req, res) => {
    try {

        const {
            request_type,
            from_date,
            to_date,
            reason
        } = req.body;

        if (
            !request_type ||
            !from_date ||
            !to_date ||
            !reason
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        if (!["LEAVE", "HALF_DAY"].includes(request_type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid request type."
            });
        }

        if (from_date > to_date) {
            return res.status(400).json({
                success: false,
                message: "Invalid date range."
            });
        }

        // Half day should be for one date
        if (
            request_type === "HALF_DAY" &&
            from_date !== to_date
        ) {
            return res.status(400).json({
                success: false,
                message: "Half day request must be for a single date."
            });
        }

        const [result] = await db.execute(
            `INSERT INTO attendance_requests
                (
                    user_id,
                    request_type,
                    from_date,
                    to_date,
                    reason
                )
             VALUES (?, ?, ?, ?, ?)`,

            [
                req.user.id,
                request_type,
                from_date,
                to_date,
                reason
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Attendance request submitted successfully.",
            request_id: result.insertId
        });

    } catch (error) {

        console.error("Create Request Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to submit request."
        });
    }
};



// ========================================
// EMPLOYEE - GET MY REQUESTS
// ========================================

export const getMyAttendanceRequests = async (req, res) => {
    try {

        const [rows] = await db.execute(
            `SELECT
                ar.*,
                admin.name AS reviewed_by_name

             FROM attendance_requests ar

             LEFT JOIN users admin
                ON ar.reviewed_by = admin.id

             WHERE ar.user_id = ?

             ORDER BY ar.created_at DESC`,

            [req.user.id]
        );

        return res.status(200).json({
            success: true,
            total: rows.length,
            data: rows
        });

    } catch (error) {

        console.error("My Requests Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch requests."
        });
    }
};



// ========================================
// ADMIN - GET ALL REQUESTS
// ========================================

export const getAllAttendanceRequests = async (req, res) => {
    try {

        const { status } = req.query;

        let query = `
            SELECT
                ar.*,

                u.name AS employee_name,
                u.email,
                u.phone,

                admin.name AS reviewed_by_name

            FROM attendance_requests ar

            INNER JOIN users u
                ON ar.user_id = u.id

            LEFT JOIN users admin
                ON ar.reviewed_by = admin.id
        `;

        const params = [];

        if (status) {

            const allowedStatuses = [
                "PENDING",
                "APPROVED",
                "REJECTED"
            ];

            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid request status."
                });
            }

            query += ` WHERE ar.status = ?`;

            params.push(status);
        }

        query += ` ORDER BY ar.created_at DESC`;

        const [rows] = await db.execute(query, params);

        return res.status(200).json({
            success: true,
            total: rows.length,
            data: rows
        });

    } catch (error) {

        console.error("Get Requests Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch requests."
        });
    }
};


// ========================================
// ADMIN - UPDATE REQUEST STATUS
// ========================================

export const updateAttendanceRequestStatus = async (req, res) => {
    try {

        const { id } = req.params;

        const {
            status,
            admin_remark
        } = req.body;

        if (!["APPROVED", "REJECTED"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be APPROVED or REJECTED."
            });
        }

        const [result] = await db.execute(
            `UPDATE attendance_requests

             SET
                status = ?,
                admin_remark = ?,
                reviewed_by = ?,
                reviewed_at = CURRENT_TIMESTAMP

             WHERE id = ?
             AND status = 'PENDING'`,

            [
                status,
                admin_remark || null,
                req.user.id,
                id
            ]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                success: false,
                message: "Request not found or already reviewed."
            });
        }

        return res.status(200).json({
            success: true,
            message: `Request ${status.toLowerCase()} successfully.`
        });

    } catch (error) {

        console.error("Update Request Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update request."
        });
    }
};




// ========================================
// EMPLOYEE - CHECK IN
// ========================================

export const employeeCheckIn = async (req, res) => {
    let connection;

    try {
        const userId = req.user.id;

        // Current India date
        const [dateResult] = await db.execute(
            `SELECT
                CURDATE() AS today,
                CURTIME() AS current_time`
        );

        const today = dateResult[0].today;

        // Check holiday
        const [holidays] = await db.execute(
            `SELECT id, holiday_name
             FROM holidays
             WHERE holiday_date = ?`,
            [today]
        );

        if (holidays.length) {
            return res.status(403).json({
                success: false,
                message: `Today is a holiday: ${holidays[0].holiday_name}`
            });
        }

        // Check employee shift
        const [users] = await db.execute(
            `SELECT
                u.id,
                u.joining_date,
                u.shift_id,
                s.shift_name,
                s.start_time,
                s.end_time,
                s.status AS shift_status

             FROM users u

             LEFT JOIN shifts s
                ON u.shift_id = s.id

             WHERE u.id = ?
             LIMIT 1`,
            [userId]
        );

        if (!users.length || !users[0].shift_id) {
            return res.status(400).json({
                success: false,
                message: "No shift assigned. Contact admin."
            });
        }

        const user = users[0];

        if (user.shift_status !== "ACTIVE") {
            return res.status(403).json({
                success: false,
                message: "Your assigned shift is inactive."
            });
        }

        // Check existing attendance
        const [existing] = await db.execute(
            `SELECT id, status
             FROM employee_attendance
             WHERE user_id = ?
             AND attendance_date = ?`,
            [userId, today]
        );

        if (existing.length) {
            return res.status(409).json({
                success: false,
                message: `Attendance already marked as ${existing[0].status}.`
            });
        }

        // Insert PRESENT attendance
        const [result] = await db.execute(
            `INSERT INTO employee_attendance
                (
                    user_id,
                    attendance_date,
                    status,
                    remark
                )
             VALUES (?, ?, 'PRESENT', 'Employee Check In')`,
            [userId, today]
        );

        return res.status(201).json({
            success: true,
            message: "Attendance marked successfully.",
            data: {
                attendance_id: result.insertId,
                user_id: userId,
                attendance_date: today,
                status: "PRESENT",
                shift_name: user.shift_name,
                shift_start_time: user.start_time,
                shift_end_time: user.end_time
            }
        });

    } catch (error) {

        console.error("Employee Check In Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to mark attendance."
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};