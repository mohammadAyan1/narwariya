import db from "../configs/db.js";
import fs from "fs";
import path from "path";




// ========================================
// CREATE COURSE
// ========================================

export const createCourse = async (req, res) => {
    try {

        const { title, description } = req.body;

        if (!title || !description) {
            return res.status(400).json({
                success: false,
                message: "Title and description are required."
            });
        }

        const file = req.files?.[0] || null;

        if (!file) {
            return res.status(400).json({
                success: false,
                message: "Course image is required."
            });
        }

        const filePath = `/uploads/${file.filename}`;

        const [result] = await db.execute(
            `INSERT INTO course (title, description, image_url)
             VALUES (?, ?, ?)`,
            [
                title.trim(),
                description.trim(),
                filePath
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Course created successfully.",
            data: {
                id: result.insertId,
                title,
                description,
                image_url: filePath
            }
        });

    } catch (error) {

        console.error("Create Course Error:", error);

        return res.status(500).json({
            success: false,
            message: "Course creation failed."
        });
    }
};


// ========================================
// GET ALL COURSES
// ========================================

export const getAllCourse = async (req, res) => {
    try {

        const [result] = await db.execute(`
            SELECT
                id,
                title,
                description,
                image_url,
                created_at,
                updated_at
            FROM course
            ORDER BY created_at DESC
        `);

        return res.status(200).json({
            success: true,
            message: "Courses fetched successfully.",
            total: result.length,
            data: result
        });

    } catch (error) {

        console.error("Get All Course Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


// ========================================
// UPDATE COURSE
// ========================================

export const updateCourse = async (req, res) => {
    try {

        const { id } = req.params;
        const { title, description } = req.body;

        if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid course ID is required."
            });
        }

        if (
            title === undefined &&
            description === undefined &&
            !req.files?.length
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide details to update."
            });
        }

        // Check course exists
        const [existingCourse] = await db.execute(
            `SELECT * FROM course WHERE id = ?`,
            [id]
        );

        if (existingCourse.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Course not found."
            });
        }

        const oldCourse = existingCourse[0];

        const updates = [];
        const values = [];

        if (title !== undefined) {
            if (!title.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Title cannot be empty."
                });
            }

            updates.push("title = ?");
            values.push(title.trim());
        }

        if (description !== undefined) {
            if (!description.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Description cannot be empty."
                });
            }

            updates.push("description = ?");
            values.push(description.trim());
        }

        // Update image if uploaded
        const file = req.files?.[0];

        if (file) {
            const newImagePath = `/uploads/${file.filename}`;

            updates.push("image_url = ?");
            values.push(newImagePath);
        }

        values.push(id);

        await db.execute(
            `UPDATE course SET ${updates.join(", ")} WHERE id = ?`,
            values
        );

        // Delete old image only after successful database update
        if (file && oldCourse.image_url) {
            const oldImagePath = path.join(
                process.cwd(),
                oldCourse.image_url.replace(/^\/+/, "")
            );

            if (fs.existsSync(oldImagePath)) {
                fs.unlink(oldImagePath, (error) => {
                    if (error) {
                        console.error("Old Image Delete Error:", error);
                    }
                });
            }
        }

        return res.status(200).json({
            success: true,
            message: "Course updated successfully."
        });

    } catch (error) {

        console.error("Update Course Error:", error);

        return res.status(500).json({
            success: false,
            message: "Course update failed."
        });
    }
};


// ========================================
// DELETE COURSE
// ========================================

export const deleteCourse = async (req, res) => {
    try {

        const { id } = req.params;

        if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid course ID is required."
            });
        }

        // Check course exists
        const [existingCourse] = await db.execute(
            `SELECT id, image_url FROM course WHERE id = ?`,
            [id]
        );

        if (existingCourse.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Course not found."
            });
        }

        const course = existingCourse[0];

        // Delete course
        const [result] = await db.execute(
            `DELETE FROM course WHERE id = ?`,
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({
                success: false,
                message: "Course deletion failed."
            });
        }

        // Delete course image
        if (course.image_url) {
            const imagePath = path.join(
                process.cwd(),
                course.image_url.replace(/^\/+/, "")
            );

            if (fs.existsSync(imagePath)) {
                fs.unlink(imagePath, (error) => {
                    if (error) {
                        console.error("Course Image Delete Error:", error);
                    }
                });
            }
        }

        return res.status(200).json({
            success: true,
            message: "Course deleted successfully."
        });

    } catch (error) {

        console.error("Delete Course Error:", error);

        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                success: false,
                message: "This course has purchase records. It cannot be deleted."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Course deletion failed."
        });
    }
};