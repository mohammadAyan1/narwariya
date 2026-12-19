import db from "../configs/db.js";


// ========================================
// ALLOWED TIME UNITS
// ========================================

const ALLOWED_UNITS = [
    "SECONDS",
    "MINUTES",
    "HOURS",
    "DAYS"
];


// ========================================
// ADMIN CHECK
// ========================================

const isAdmin = (req) => {

    return req.user &&
        ["ADMIN", "EMPLOYEES"].includes(req.user.role);

};


// ========================================
// 1. CREATE / UPDATE REPORT SCHEDULE
// ========================================

export const setDynamicFormReportSchedule = async (req, res) => {

    try {

        if (!isAdmin(req)) {

            return res.status(403).json({
                success: false,
                message: "Admin access required."
            });

        }


        const { form_id, duration_value, duration_unit, user_id } = req.body;

        const created_by = req.user.id;


        // ========================================
        // VALIDATION
        // ========================================

        if (
            !form_id ||
            !Number.isInteger(Number(form_id)) ||
            Number(form_id) <= 0
        ) {

            return res.status(400).json({
                success: false,
                message: "Valid form_id is required."
            });

        }


        if (
            !Number.isInteger(Number(duration_value)) ||
            Number(duration_value) <= 0
        ) {

            return res.status(400).json({
                success: false,
                message: "duration_value must be a positive integer."
            });

        }


        const unit = String(duration_unit || "").toUpperCase();

        if (!ALLOWED_UNITS.includes(unit)) {

            return res.status(400).json({
                success: false,
                message: "Invalid duration_unit. Use SECONDS, MINUTES, HOURS or DAYS."
            });

        }


        // ========================================
        // CHECK FORM EXISTS
        // ========================================

        const [forms] = await db.execute(
            `
            SELECT id
            FROM dynamic_forms
            WHERE id = ?
            LIMIT 1
            `,
            [form_id]
        );


        if (!forms.length) {

            return res.status(404).json({
                success: false,
                message: "Dynamic form not found."
            });

        }


        // ========================================
        // INSERT OR UPDATE SCHEDULE
        // ========================================

        await db.execute(
            `
            INSERT INTO dynamic_form_report_schedules
            (
                form_id,
                created_by,
                duration_value,
                duration_unit,
                user_id
            )
            VALUES (?, ?, ?, ?, ?)

            ON DUPLICATE KEY UPDATE

                created_by = VALUES(created_by),
                duration_value = VALUES(duration_value),
                duration_unit = VALUES(duration_unit)
            `,
            [
                form_id,
                created_by,
                duration_value,
                unit,
                user_id

            ]
        );


        // ========================================
        // FETCH SAVED SCHEDULE
        // ========================================

        const [schedule] = await db.execute(
            `
            SELECT
                id,
                form_id,
                created_by,
                duration_value,
                duration_unit,
                created_at

            FROM dynamic_form_report_schedules

            WHERE form_id = ?

            LIMIT 1
            `,
            [form_id]
        );


        return res.status(200).json({

            success: true,

            message: "Dynamic form report schedule saved successfully.",

            data: schedule[0]

        });


    } catch (error) {

        console.error("Set Dynamic Form Report Schedule:", error);

        return res.status(500).json({

            success: false,

            message: "Failed to save report schedule."

        });

    }

};



// ========================================
// 2. GET REPORT SCHEDULE BY FORM ID
// ========================================

export const getDynamicFormReportSchedule = async (req, res) => {

    try {




        const { form_id } = req.params;


        const { id } = req.user


        if (
            !Number.isInteger(Number(form_id)) ||
            Number(form_id) <= 0
        ) {

            return res.status(400).json({
                success: false,
                message: "Invalid form ID."
            });

        }


        const [schedule] = await db.execute(
            `
            SELECT

                s.id,

                s.form_id,

                f.title AS form_title,

                s.created_by,

                u.name AS created_by_name,

                s.duration_value,

                s.duration_unit,

                s.created_at,

                us.name AS user_name

            FROM dynamic_form_report_schedules s

            JOIN dynamic_forms f
                ON f.id = s.form_id

            JOIN users u
                ON u.id = s.created_by


            JOIN users us
                ON us.id = s.user_id
            WHERE s.form_id = ? AND s.user_id = ?

            LIMIT 1
            `,
            [form_id, id]
        );


        if (!schedule.length) {

            return res.status(404).json({

                success: false,

                message: "Report schedule not found for this form."

            });

        }


        return res.status(200).json({

            success: true,

            data: schedule[0]

        });


    } catch (error) {

        console.error("Get Dynamic Form Report Schedule:", error);

        return res.status(500).json({

            success: false,

            message: "Failed to fetch report schedule."

        });

    }

};



// ========================================
// 3. GET ALL REPORT SCHEDULES
// ========================================

export const getAllDynamicFormReportSchedules = async (req, res) => {

    try {

        if (!isAdmin(req)) {

            return res.status(403).json({
                success: false,
                message: "Admin access required."
            });

        }


        const [schedules] = await db.execute(
            `
            SELECT

                s.id,

                s.form_id,

                f.title AS form_title,

                s.created_by,

                u.name AS created_by_name,

                s.duration_value,

                s.duration_unit,

                s.created_at,

                us.name AS user_name

            FROM dynamic_form_report_schedules s

            JOIN dynamic_forms f
                ON f.id = s.form_id

            JOIN users u
                ON u.id = s.created_by

            JOIN users us
                ON us.id = s.user_id

            ORDER BY s.created_at DESC
            `
        );


        return res.status(200).json({

            success: true,

            total: schedules.length,

            data: schedules

        });


    } catch (error) {

        console.error("Get All Dynamic Form Report Schedules:", error);

        return res.status(500).json({

            success: false,

            message: "Failed to fetch report schedules."

        });

    }

};