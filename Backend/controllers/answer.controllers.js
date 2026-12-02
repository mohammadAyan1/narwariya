import db, {
    getHealthyConnection,
    safeRollback,
    releaseConnection
} from "../configs/db.js";

// ========================================
// HELPER: VALIDATE DATE
// ========================================

const isValidDate = (date) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const parsedDate = new Date(`${date}T00:00:00.000Z`);

    return (
        !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === date
    );
};


// ========================================
// 1. SUBMIT MULTIPLE ANSWERS
// ========================================

export const submitAnswers = async (req, res) => {
    let connection;

    try {
        const userId = req.user?.id;
        const { answers } = req.body;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        if (!Array.isArray(answers) || answers.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Answers array is required."
            });
        }

        // Duplicate question IDs check
        const questionIds = answers.map(item => Number(item.question_id));

        if (
            questionIds.some(id => !Number.isInteger(id) || id <= 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Every question_id must be a valid positive integer."
            });
        }

        if (new Set(questionIds).size !== questionIds.length) {
            return res.status(400).json({
                success: false,
                message: "Duplicate question IDs are not allowed in one submission."
            });
        }

        connection = await getHealthyConnection();

        await connection.beginTransaction();

        let totalCorrect = 0;
        let totalWrong = 0;

        const submittedResults = [];

        for (const item of answers) {
            const questionId = Number(item.question_id);
            const userAnswer = String(item.user_answer ?? "").trim();

            if (!/^[1-9]\d*$/.test(userAnswer)) {
                await connection.rollback();

                return res.status(400).json({
                    success: false,
                    message: `Invalid answer for question ID ${questionId}.`
                });
            }

            // Get question and correct answer
            const [questionRows] = await connection.execute(
                `SELECT id, question, options, answer
                 FROM question
                 WHERE id = ?`,
                [questionId]
            );

            if (questionRows.length === 0) {
                await connection.rollback();

                return res.status(404).json({
                    success: false,
                    message: `Question ID ${questionId} not found.`
                });
            }

            const question = questionRows[0];

            let options;

            try {
                options = JSON.parse(question.options);
            } catch {
                await connection.rollback();

                return res.status(500).json({
                    success: false,
                    message: `Invalid options format for question ID ${questionId}.`
                });
            }

            const correctAnswer = Number(question.answer);

            if (
                !Array.isArray(options) ||
                !Number.isInteger(correctAnswer) ||
                correctAnswer < 1 ||
                correctAnswer > options.length
            ) {
                await connection.rollback();

                return res.status(500).json({
                    success: false,
                    message: `Question ID ${questionId} has invalid answer configuration.`
                });
            }

            const selectedAnswer = Number(userAnswer);

            if (
                !Number.isInteger(selectedAnswer) ||
                selectedAnswer < 1 ||
                selectedAnswer > options.length
            ) {
                await connection.rollback();

                return res.status(400).json({
                    success: false,
                    message: `Invalid option selected for question ID ${questionId}.`
                });
            }

            // Check answer
            const isCorrect = selectedAnswer === correctAnswer;

            if (isCorrect) {
                totalCorrect++;
            } else {
                totalWrong++;
            }

            // Save answer in database
            await connection.execute(
                `INSERT INTO answer
                 (user_id, question_id, user_answer, question_answer)
                 VALUES (?, ?, ?, ?)`,
                [
                    userId,
                    questionId,
                    userAnswer,
                    isCorrect ? 1 : 0
                ]
            );

            submittedResults.push({
                question_id: questionId,
                question: question.question,
                user_answer: selectedAnswer,
                selected_option: options[selectedAnswer - 1],
                is_correct: isCorrect
            });
        }

        await connection.commit();

        return res.status(201).json({
            success: true,
            message: "Answers submitted successfully.",
            summary: {
                total_attended: answers.length,
                correct_answers: totalCorrect,
                wrong_answers: totalWrong,
                percentage: Number(
                    ((totalCorrect / answers.length) * 100).toFixed(2)
                )
            },
            data: submittedResults
        });

    } catch (error) {
        await safeRollback(connection);

        console.error("Submit Answers Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });

    } finally {
        releaseConnection(connection);
    }
};


// ========================================
// 2. GET LOGGED-IN USER ANSWER HISTORY
// ========================================

export const getMyAnswerHistory = async (req, res) => {
    try {
        const userId = req.user?.id;
        const { date } = req.query;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        let query = `
            SELECT
                a.id AS answer_id,
                a.question_id,
                q.question,
                q.options,
                a.user_answer,
                a.question_answer AS is_correct,
                a.created_at,
                a.updated_at

            FROM answer a

            INNER JOIN question q
                ON q.id = a.question_id

            WHERE a.user_id = ?
        `;

        const params = [userId];

        if (date) {
            if (!isValidDate(date)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid date format. Use YYYY-MM-DD."
                });
            }

            query += ` AND a.created_at >= ? AND a.created_at < DATE_ADD(?, INTERVAL 1 DAY)`;
            params.push(date, date);
        }

        query += ` ORDER BY a.created_at DESC`;

        const [result] = await db.execute(query, params);

        const data = result.map(item => {
            let options = [];

            try {
                options = JSON.parse(item.options);
            } catch {
                options = [];
            }

            return {
                answer_id: item.answer_id,
                question_id: item.question_id,
                question: item.question,
                options,
                user_answer: Number(item.user_answer),
                selected_option:
                    options[Number(item.user_answer) - 1] ?? null,
                is_correct: Boolean(item.is_correct),
                created_at: item.created_at
            };
        });

        const totalCorrect = data.filter(
            item => item.is_correct
        ).length;

        const totalWrong = data.length - totalCorrect;

        return res.status(200).json({
            success: true,
            message: "Your answer history fetched successfully.",
            summary: {
                total_attended: data.length,
                correct_answers: totalCorrect,
                wrong_answers: totalWrong
            },
            data
        });

    } catch (error) {
        console.error("Get My Answer History Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


// ========================================
// 3. ADMIN: DATE-WISE USER PERFORMANCE
// ========================================

export const getDailyAnswerSummary = async (req, res) => {
    try {
        const { date } = req.query;

        let query = `
            SELECT
                u.id AS user_id,
                u.name,
                u.email,
                u.phone,
                DATE(a.created_at) AS answer_date,

                COUNT(a.id) AS total_attended,

                SUM(
                    CASE
                        WHEN a.question_answer = 1 THEN 1
                        ELSE 0
                    END
                ) AS correct_answers,

                SUM(
                    CASE
                        WHEN a.question_answer = 0 THEN 1
                        ELSE 0
                    END
                ) AS wrong_answers

            FROM answer a

            INNER JOIN users u
                ON u.id = a.user_id
        `;

        const params = [];

        if (date) {
            if (!isValidDate(date)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid date format. Use YYYY-MM-DD."
                });
            }

            query += `
                WHERE a.created_at >= ?
                AND a.created_at < DATE_ADD(?, INTERVAL 1 DAY)
            `;

            params.push(date, date);
        }

        query += `
            GROUP BY
                u.id,
                u.name,
                u.email,
                u.phone,
                DATE(a.created_at)

            ORDER BY answer_date DESC, total_attended DESC
        `;

        const [result] = await db.execute(query, params);

        const data = result.map(item => ({
            ...item,
            total_attended: Number(item.total_attended),
            correct_answers: Number(item.correct_answers),
            wrong_answers: Number(item.wrong_answers),
            percentage: Number(
                (
                    (Number(item.correct_answers) /
                        Number(item.total_attended)) * 100
                ).toFixed(2)
            )
        }));

        return res.status(200).json({
            success: true,
            message: "Daily user performance fetched successfully.",
            total: data.length,
            data
        });

    } catch (error) {
        console.error("Admin Daily Summary Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


// ========================================
// 4. ADMIN: USER QUESTION-WISE DETAILS
// ========================================

export const getUserAnswerDetails = async (req, res) => {
    try {
        const { id: user_id } = req.user;
        const { date } = req.query;

        if (
            !Number.isInteger(Number(user_id)) ||
            Number(user_id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid user ID is required."
            });
        }

        if (date && !isValidDate(date)) {
            return res.status(400).json({
                success: false,
                message: "Invalid date format. Use YYYY-MM-DD."
            });
        }

        // Check user exists
        const [users] = await db.execute(
            `SELECT id, name, email, phone
             FROM users
             WHERE id = ?`,
            [user_id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        let query = `
            SELECT
                a.id AS answer_id,
                a.question_id,
                q.question,
                q.options,

                a.user_answer,
                q.answer AS correct_answer,

                a.question_answer AS is_correct,
                a.created_at,
                a.updated_at

            FROM answer a

            INNER JOIN question q
                ON q.id = a.question_id

            WHERE a.user_id = ?
        `;

        const params = [user_id];

        if (date) {
            query += `
                AND a.created_at >= ?
                AND a.created_at < DATE_ADD(?, INTERVAL 1 DAY)
            `;

            params.push(date, date);
        }

        query += ` ORDER BY a.created_at DESC`;

        const [result] = await db.execute(query, params);

        const data = result.map(item => {
            let options = [];

            try {
                options = JSON.parse(item.options);
            } catch {
                options = [];
            }

            const selectedAnswer = Number(item.user_answer);
            const correctAnswer = Number(item.correct_answer);

            return {
                answer_id: item.answer_id,
                question_id: item.question_id,
                question: item.question,
                options,

                user_answer: selectedAnswer,
                selected_option:
                    options[selectedAnswer - 1] ?? null,

                correct_answer: correctAnswer,
                correct_option:
                    options[correctAnswer - 1] ?? null,

                is_correct: Boolean(item.is_correct),

                created_at: item.created_at
            };
        });

        const totalCorrect = data.filter(
            item => item.is_correct
        ).length;

        const totalWrong = data.length - totalCorrect;

        return res.status(200).json({
            success: true,
            message: "User answer details fetched successfully.",

            user: users[0],

            summary: {
                total_attended: data.length,
                correct_answers: totalCorrect,
                wrong_answers: totalWrong,
                percentage: data.length
                    ? Number(
                        ((totalCorrect / data.length) * 100).toFixed(2)
                    )
                    : 0
            },

            data
        });

    } catch (error) {
        console.error("Admin User Answer Details Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};