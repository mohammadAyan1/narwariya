import db from "../configs/db.js";

const isValidId = (id) => {
    return Number.isInteger(Number(id)) && Number(id) > 0;
};

const validateResult = ({
    total_questions,
    attempted_questions,
    correct_answers,
    wrong_answers
}) => {

    const values = [
        total_questions,
        attempted_questions,
        correct_answers,
        wrong_answers
    ];

    if (!values.every(value =>
        Number.isInteger(Number(value)) &&
        Number(value) >= 0
    )) {
        return "All question counts must be valid positive integers.";
    }

    const total = Number(total_questions);
    const attempted = Number(attempted_questions);
    const correct = Number(correct_answers);
    const wrong = Number(wrong_answers);

    if (attempted > total) {
        return "Attempted questions cannot exceed total questions.";
    }

    if (correct + wrong !== attempted) {
        return "Correct + Wrong answers must equal attempted questions.";
    }

    return null;
};




export const getUsersForGoogleResult = async (req, res) => {
    try {

        const [users] = await db.execute(`
            SELECT DISTINCT
                u.id,
                u.name,
                u.email,
                u.phone
            FROM users u
            INNER JOIN course_purchase cp
                ON cp.user_id = u.id
            WHERE u.role = 'USER'
            AND u.is_deactive = 0
            ORDER BY u.name ASC
        `);

        return res.status(200).json({
            success: true,
            total: users.length,
            data: users
        });

    } catch (error) {

        console.error("Get Users Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};



export const createGoogleFormResult = async (req, res) => {
    try {

        const {
            user_id,
            google_form_link_id,
            total_questions,
            attempted_questions,
            correct_answers,
            wrong_answers,
            remarks
        } = req.body;

        const adminId = req.user.id;

        if (!isValidId(user_id) || !isValidId(google_form_link_id)) {
            return res.status(400).json({
                success: false,
                message: "Valid user ID and Google Form ID are required."
            });
        }

        const validationError = validateResult({
            total_questions,
            attempted_questions,
            correct_answers,
            wrong_answers
        });

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        // Check user
        const [users] = await db.execute(
            `SELECT id FROM users WHERE id = ? AND role = 'USER'`,
            [user_id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        // Check Google Form
        const [forms] = await db.execute(
            `SELECT id FROM google_form_link WHERE id = ?`,
            [google_form_link_id]
        );

        if (forms.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Google Form not found."
            });
        }

        // Check course purchase
        const [purchase] = await db.execute(
            `SELECT 1 FROM course_purchase WHERE user_id = ? LIMIT 1`,
            [user_id]
        );

        if (purchase.length === 0) {
            return res.status(400).json({
                success: false,
                message: "User has not purchased any course."
            });
        }

        const [result] = await db.execute(
            `INSERT INTO google_form_result (
                user_id,
                google_form_link_id,
                total_questions,
                attempted_questions,
                correct_answers,
                wrong_answers,
                remarks,
                evaluated_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                user_id,
                google_form_link_id,
                total_questions,
                attempted_questions,
                correct_answers,
                wrong_answers,
                remarks || null,
                adminId
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Google Form result created successfully.",
            data: {
                id: result.insertId,
                user_id,
                google_form_link_id,
                total_questions,
                attempted_questions,
                correct_answers,
                wrong_answers,
                remarks
            }
        });

    } catch (error) {

        console.error("Create Google Form Result Error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "Result already exists for this user and Google Form."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};



export const getAllGoogleFormResults = async (req, res) => {
    try {

        const [results] = await db.execute(`
            SELECT
                gfr.*,

                u.name AS user_name,
                u.email AS user_email,

                gfl.google_form_link,

                admin.name AS evaluated_by_name

            FROM google_form_result gfr

            INNER JOIN users u
                ON u.id = gfr.user_id

            INNER JOIN google_form_link gfl
                ON gfl.id = gfr.google_form_link_id

            LEFT JOIN users admin
                ON admin.id = gfr.evaluated_by

            ORDER BY gfr.created_at DESC
        `);

        return res.status(200).json({
            success: true,
            total: results.length,
            data: results
        });

    } catch (error) {

        console.error("Get All Results Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


export const getGoogleFormResultById = async (req, res) => {
    try {

        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Valid result ID is required."
            });
        }

        const [results] = await db.execute(`
            SELECT
                gfr.*,
                u.name AS user_name,
                u.email AS user_email,
                gfl.google_form_link,
                admin.name AS evaluated_by_name

            FROM google_form_result gfr

            INNER JOIN users u
                ON u.id = gfr.user_id

            INNER JOIN google_form_link gfl
                ON gfl.id = gfr.google_form_link_id

            LEFT JOIN users admin
                ON admin.id = gfr.evaluated_by

            WHERE gfr.id = ?
        `, [id]);

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Result not found."
            });
        }

        return res.status(200).json({
            success: true,
            data: results[0]
        });

    } catch (error) {

        console.error("Get Result By ID Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};




export const updateGoogleFormResult = async (req, res) => {
    try {

        const { id } = req.params;

        const {
            total_questions,
            attempted_questions,
            correct_answers,
            wrong_answers,
            remarks
        } = req.body;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Valid result ID is required."
            });
        }

        const validationError = validateResult({
            total_questions,
            attempted_questions,
            correct_answers,
            wrong_answers
        });

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const [existing] = await db.execute(
            `SELECT id FROM google_form_result WHERE id = ?`,
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Result not found."
            });
        }

        await db.execute(`
            UPDATE google_form_result

            SET
                total_questions = ?,
                attempted_questions = ?,
                correct_answers = ?,
                wrong_answers = ?,
                remarks = ?,
                evaluated_by = ?

            WHERE id = ?
        `, [
            total_questions,
            attempted_questions,
            correct_answers,
            wrong_answers,
            remarks || null,
            req.user.id,
            id
        ]);

        return res.status(200).json({
            success: true,
            message: "Google Form result updated successfully."
        });

    } catch (error) {

        console.error("Update Result Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


export const deleteGoogleFormResult = async (req, res) => {
    try {

        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Valid result ID is required."
            });
        }

        const [result] = await db.execute(
            `DELETE FROM google_form_result WHERE id = ?`,
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Result not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Google Form result deleted successfully."
        });

    } catch (error) {

        console.error("Delete Result Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};



export const getMyGoogleFormResults = async (req, res) => {
    try {

        const userId = req.user.id;

        const [results] = await db.execute(`
            SELECT
                gfr.id,

                gfr.google_form_link_id,

                gfr.total_questions,
                gfr.attempted_questions,
                gfr.correct_answers,
                gfr.wrong_answers,

                (gfr.total_questions - gfr.attempted_questions)
                    AS unattempted_questions,

                ROUND(
                    (gfr.correct_answers / NULLIF(gfr.attempted_questions, 0)) * 100,
                    2
                ) AS accuracy_percentage,

                gfr.remarks,

                gfl.google_form_link,

                gfr.created_at,
                gfr.updated_at

            FROM google_form_result gfr

            INNER JOIN google_form_link gfl
                ON gfl.id = gfr.google_form_link_id

            WHERE gfr.user_id = ?

            ORDER BY gfr.created_at DESC
        `, [userId]);

        const summary = results.reduce((acc, item) => {

            acc.total_questions += item.total_questions;
            acc.total_attempted += item.attempted_questions;
            acc.total_correct += item.correct_answers;
            acc.total_wrong += item.wrong_answers;
            acc.total_unattempted += item.unattempted_questions;

            return acc;

        }, {
            total_questions: 0,
            total_attempted: 0,
            total_correct: 0,
            total_wrong: 0,
            total_unattempted: 0
        });

        summary.accuracy_percentage =
            summary.total_attempted > 0
                ? Number((
                    summary.total_correct /
                    summary.total_attempted * 100
                ).toFixed(2))
                : 0;

        return res.status(200).json({
            success: true,
            message: "Your Google Form results fetched successfully.",

            summary,

            total_forms: results.length,

            data: results
        });

    } catch (error) {

        console.error("Get My Results Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};