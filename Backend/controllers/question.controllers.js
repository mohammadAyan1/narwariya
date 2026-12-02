import db, {
    getHealthyConnection,
    safeRollback,
    releaseConnection
} from "../configs/db.js";


export const questionCreate = async (req, res) => {
    let connection;

    try {
        const { questions } = req.body;

        // Validate questions array
        if (!Array.isArray(questions) || questions.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide at least one question."
            });
        }

        // Get database connection
        connection = await getHealthyConnection();

        // Start transaction
        await connection.beginTransaction();

        // Insert multiple questions
        for (const item of questions) {

            const { question, options, answer } = item;

            // Validate question
            if (
                !question ||
                typeof question !== "string" ||
                !Array.isArray(options) ||
                options.length < 2 ||
                !Number.isInteger(Number(answer))
            ) {
                throw new Error("Invalid question data or options.");
            }

            // Validate options
            if (
                options.some(option =>
                    typeof option !== "string" ||
                    !option.trim()
                )
            ) {
                throw new Error("All options must be valid strings.");
            }

            // Validate correct answer index (1-based)
            const correctAnswer = Number(answer);

            if (
                correctAnswer < 1 ||
                correctAnswer > options.length
            ) {
                throw new Error(
                    `Answer must be between 1 and ${options.length}.`
                );
            }

            // Insert question
            await connection.execute(
                `INSERT INTO question (question, options, answer)
                 VALUES (?, ?, ?)`,
                [
                    question.trim(),
                    JSON.stringify(options),
                    correctAnswer
                ]
            );
        }

        // Commit transaction
        await connection.commit();

        return res.status(201).json({
            success: true,
            message: `${questions.length} questions created successfully.`,
            total: questions.length
        });

    } catch (error) {

        // Rollback if any error occurs
        await safeRollback(connection);

        console.error("Question Create Error:", error);

        return res.status(400).json({
            success: false,
            message: error.message || "Failed to create questions."
        });

    } finally {
        releaseConnection(connection);
    }
};


export const getAllquestion = async (req, res) => {
    try {

        const [result] = await db.execute(`
            SELECT 
                id,
                question,
                options,
                created_at,
                updated_at
            FROM question
            ORDER BY created_at DESC
        `);

        // Convert JSON options into JavaScript arrays
        const questions = result.map((item) => ({
            ...item,
            options: typeof item.options === "string"
                ? JSON.parse(item.options)
                : item.options
        }));

        return res.status(200).json({
            success: true,
            message: "All questions fetched successfully.",
            total: questions.length,
            data: questions
        });

    } catch (error) {

        console.error("Get All Questions Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


export const updateQuestion = async (req, res) => {
    try {

        const { id } = req.query;
        const { question, options, answer } = req.body;
        console.log('====================================');
        console.log(id);
        console.log('====================================');

        // Validate ID
        if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid question ID is required."
            });
        }

        // Validate fields
        if (
            !question ||
            typeof question !== "string" ||
            !Array.isArray(options) ||
            options.length < 2 ||
            answer === undefined ||
            !Number.isInteger(Number(answer))
        ) {
            return res.status(400).json({
                success: false,
                message: "Question, options and valid answer are required."
            });
        }

        // Validate options
        if (
            options.some(option =>
                typeof option !== "string" || !option.trim()
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "All options must be valid strings."
            });
        }

        // Validate correct answer (1-based)
        const correctAnswer = Number(answer);

        if (correctAnswer < 1 || correctAnswer > options.length) {
            return res.status(400).json({
                success: false,
                message: `Answer must be between 1 and ${options.length}.`
            });
        }

        // Check question exists
        const [existing] = await db.execute(
            `SELECT id FROM question WHERE id = ?`,
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Question not found."
            });
        }

        // Update question
        const [result] = await db.execute(
            `UPDATE question 
             SET question = ?, options = ?, answer = ?
             WHERE id = ?`,
            [
                question.trim(),
                JSON.stringify(options),
                correctAnswer,
                id
            ]
        );

        return res.status(200).json({
            success: true,
            message: "Question updated successfully."
        });

    } catch (error) {

        console.error("Update Question Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


export const deleteQuestion = async (req, res) => {
    try {

        const { id } = req.query;

        // Validate ID
        if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid question ID is required."
            });
        }

        // Check question exists
        const [existing] = await db.execute(
            `SELECT id FROM question WHERE id = ?`,
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Question not found."
            });
        }

        // Delete question
        const [result] = await db.execute(
            `DELETE FROM question WHERE id = ?`,
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({
                success: false,
                message: "Question delete failed."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Question deleted successfully."
        });

    } catch (error) {

        console.error("Delete Question Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};