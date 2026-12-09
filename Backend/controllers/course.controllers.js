// import db from "../configs/db.js";
// import fs from "fs";
// import path from "path";




// // ========================================
// // CREATE COURSE
// // ========================================

// export const createCourse = async (req, res) => {
//     try {

//         const { title, description } = req.body;

//         if (!title || !description) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Title and description are required."
//             });
//         }

//         const file = req.files?.[0] || null;

//         if (!file) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Course image is required."
//             });
//         }

//         const filePath = `/uploads/${file.filename}`;

//         const [result] = await db.execute(
//             `INSERT INTO course (title, description, image_url)
//              VALUES (?, ?, ?)`,
//             [
//                 title.trim(),
//                 description.trim(),
//                 filePath
//             ]
//         );

//         return res.status(201).json({
//             success: true,
//             message: "Course created successfully.",
//             data: {
//                 id: result.insertId,
//                 title,
//                 description,
//                 image_url: filePath
//             }
//         });

//     } catch (error) {

//         console.error("Create Course Error:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Course creation failed."
//         });
//     }
// };


// // ========================================
// // GET ALL COURSES
// // ========================================

// export const getAllCourse = async (req, res) => {
//     try {

//         const [result] = await db.execute(`
//             SELECT
//                 id,
//                 title,
//                 description,
//                 image_url,
//                 created_at,
//                 updated_at
//             FROM course
//             ORDER BY created_at DESC
//         `);

//         return res.status(200).json({
//             success: true,
//             message: "Courses fetched successfully.",
//             total: result.length,
//             data: result
//         });

//     } catch (error) {

//         console.error("Get All Course Error:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Server error."
//         });
//     }
// };


// // ========================================
// // UPDATE COURSE
// // ========================================

// export const updateCourse = async (req, res) => {
//     try {

//         const { id } = req.params;
//         const { title, description } = req.body;

//         if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Valid course ID is required."
//             });
//         }

//         if (
//             title === undefined &&
//             description === undefined &&
//             !req.files?.length
//         ) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Please provide details to update."
//             });
//         }

//         // Check course exists
//         const [existingCourse] = await db.execute(
//             `SELECT * FROM course WHERE id = ?`,
//             [id]
//         );

//         if (existingCourse.length === 0) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Course not found."
//             });
//         }

//         const oldCourse = existingCourse[0];

//         const updates = [];
//         const values = [];

//         if (title !== undefined) {
//             if (!title.trim()) {
//                 return res.status(400).json({
//                     success: false,
//                     message: "Title cannot be empty."
//                 });
//             }

//             updates.push("title = ?");
//             values.push(title.trim());
//         }

//         if (description !== undefined) {
//             if (!description.trim()) {
//                 return res.status(400).json({
//                     success: false,
//                     message: "Description cannot be empty."
//                 });
//             }

//             updates.push("description = ?");
//             values.push(description.trim());
//         }

//         // Update image if uploaded
//         const file = req.files?.[0];

//         if (file) {
//             const newImagePath = `/uploads/${file.filename}`;

//             updates.push("image_url = ?");
//             values.push(newImagePath);
//         }

//         values.push(id);

//         await db.execute(
//             `UPDATE course SET ${updates.join(", ")} WHERE id = ?`,
//             values
//         );

//         // Delete old image only after successful database update
//         if (file && oldCourse.image_url) {
//             const oldImagePath = path.join(
//                 process.cwd(),
//                 oldCourse.image_url.replace(/^\/+/, "")
//             );

//             if (fs.existsSync(oldImagePath)) {
//                 fs.unlink(oldImagePath, (error) => {
//                     if (error) {
//                         console.error("Old Image Delete Error:", error);
//                     }
//                 });
//             }
//         }

//         return res.status(200).json({
//             success: true,
//             message: "Course updated successfully."
//         });

//     } catch (error) {

//         console.error("Update Course Error:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Course update failed."
//         });
//     }
// };


// // ========================================
// // DELETE COURSE
// // ========================================

// export const deleteCourse = async (req, res) => {
//     try {

//         const { id } = req.params;

//         if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Valid course ID is required."
//             });
//         }

//         // Check course exists
//         const [existingCourse] = await db.execute(
//             `SELECT id, image_url FROM course WHERE id = ?`,
//             [id]
//         );

//         if (existingCourse.length === 0) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Course not found."
//             });
//         }

//         const course = existingCourse[0];

//         // Delete course
//         const [result] = await db.execute(
//             `DELETE FROM course WHERE id = ?`,
//             [id]
//         );

//         if (result.affectedRows === 0) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Course deletion failed."
//             });
//         }

//         // Delete course image
//         if (course.image_url) {
//             const imagePath = path.join(
//                 process.cwd(),
//                 course.image_url.replace(/^\/+/, "")
//             );

//             if (fs.existsSync(imagePath)) {
//                 fs.unlink(imagePath, (error) => {
//                     if (error) {
//                         console.error("Course Image Delete Error:", error);
//                     }
//                 });
//             }
//         }

//         return res.status(200).json({
//             success: true,
//             message: "Course deleted successfully."
//         });

//     } catch (error) {

//         console.error("Delete Course Error:", error);

//         if (error.code === "ER_ROW_IS_REFERENCED_2") {
//             return res.status(409).json({
//                 success: false,
//                 message: "This course has purchase records. It cannot be deleted."
//             });
//         }

//         return res.status(500).json({
//             success: false,
//             message: "Course deletion failed."
//         });
//     }
// };




import db from "../configs/db.js";
import fs from "fs";
import path from "path";

const publicDir = path.join(process.cwd(), "uploads", "courses");

const privateDir = path.join(
    process.cwd(),
    "private_uploads",
    "courses"
);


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

        const image = req.files?.files?.[0];

        const pdf = req.files?.pdf?.[0];

        if (!image) {
            return res.status(400).json({
                success: false,
                message: "Course image is required."
            });
        }

        const imagePath = `/uploads/courses/${image.filename}`;

        const pdfFileName = pdf ? pdf.filename : null;

        try {

            const [result] = await db.execute(`
                INSERT INTO course
                (
                    title,
                    description,
                    image_url,
                    pdf_file_name
                )

                VALUES (?, ?, ?, ?)
            `, [
                title.trim(),
                description.trim(),
                imagePath,
                pdfFileName
            ]);

            return res.status(201).json({
                success: true,
                message: "Course created successfully.",
                data: {
                    id: result.insertId,
                    title,
                    description,
                    image_url: imagePath,
                    pdf_uploaded: !!pdf
                }
            });

        } catch (error) {

            if (fs.existsSync(image.path)) {
                fs.unlinkSync(image.path);
            }

            if (pdf && fs.existsSync(pdf.path)) {
                fs.unlinkSync(pdf.path);
            }

            throw error;

        }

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
// PDF WILL NOT BE RETURNED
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

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid course ID is required."
            });
        }

        const [existing] = await db.execute(
            `SELECT * FROM course WHERE id = ?`,
            [id]
        );

        if (!existing.length) {
            return res.status(404).json({
                success: false,
                message: "Course not found."
            });
        }

        const old = existing[0];

        const image = req.files?.files?.[0];

        const pdf = req.files?.pdf?.[0];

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

        if (image) {

            updates.push("image_url = ?");

            values.push(
                `/uploads/courses/${image.filename}`
            );

        }

        if (pdf) {

            updates.push("pdf_file_name = ?");
            values.push(pdf.filename);

        }

        if (!updates.length) {
            return res.status(400).json({
                success: false,
                message: "Please provide details to update."
            });
        }

        values.push(id);

        await db.execute(
            `UPDATE course SET ${updates.join(", ")} WHERE id = ?`,
            values
        );

        // Delete old files after successful update

        if (image && old.image_url) {

            const oldImagePath = path.join(
                process.cwd(),
                old.image_url.replace(/^\/+/, "")
            );

            if (fs.existsSync(oldImagePath)) {
                fs.unlink(oldImagePath, () => { });
            }

        }

        if (pdf && old.pdf_file_name) {

            const oldPdfPath = path.join(
                privateDir,
                path.basename(old.pdf_file_name)
            );

            if (fs.existsSync(oldPdfPath)) {
                fs.unlink(oldPdfPath, () => { });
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

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid course ID is required."
            });
        }

        const [rows] = await db.execute(
            `SELECT * FROM course WHERE id = ?`,
            [id]
        );

        if (!rows.length) {
            return res.status(404).json({
                success: false,
                message: "Course not found."
            });
        }

        const course = rows[0];

        await db.execute(
            `DELETE FROM course WHERE id = ?`,
            [id]
        );

        if (course.image_url) {

            const imagePath = path.join(
                process.cwd(),
                course.image_url.replace(/^\/+/, "")
            );

            if (fs.existsSync(imagePath)) {
                fs.unlink(imagePath, () => { });
            }

        }

        if (course.pdf_file_name) {

            const pdfPath = path.join(
                privateDir,
                path.basename(course.pdf_file_name)
            );

            if (fs.existsSync(pdfPath)) {
                fs.unlink(pdfPath, () => { });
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
                message: "Course has related records and cannot be deleted."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Course deletion failed."
        });

    }

};


// ========================================
// DOWNLOAD COURSE PDF
// APPROVED USER ONLY
// ========================================

export const downloadCoursePdf = async (req, res) => {

    try {

        const { id } = req.params;

        const userId = req.user.id;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid course ID is required."
            });
        }

        const [courses] = await db.execute(
            `SELECT id, title, pdf_file_name
             FROM course
             WHERE id = ?`,
            [id]
        );

        if (!courses.length) {
            return res.status(404).json({
                success: false,
                message: "Course not found."
            });
        }

        const course = courses[0];

        if (!course.pdf_file_name) {
            return res.status(404).json({
                success: false,
                message: "Course PDF not available."
            });
        }

        // ADMIN AND EMPLOYEES CAN ACCESS
        const isStaff = ["ADMIN", "EMPLOYEES"].includes(req.user.role);

        if (!isStaff) {

            const [purchase] = await db.execute(`
                SELECT id

                FROM course_purchase

                WHERE user_id = ?
                AND course_id = ?
                AND status = 'APPROVE'

                LIMIT 1
            `, [userId, id]);

            if (!purchase.length) {
                return res.status(403).json({
                    success: false,
                    message: "You do not have access to this course PDF. Please purchase the course first."
                });
            }

        }

        const safeFileName = path.basename(course.pdf_file_name);

        const pdfPath = path.join(privateDir, safeFileName);

        if (!fs.existsSync(pdfPath)) {
            return res.status(404).json({
                success: false,
                message: "Course PDF file not found."
            });
        }

        res.setHeader("Content-Type", "application/pdf");

        res.setHeader(
            "Content-Disposition",
            `inline; filename="course-${course.id}.pdf"`
        );

        res.setHeader("Cache-Control", "private, no-store");

        return res.sendFile(pdfPath);

    } catch (error) {

        console.error("Download Course PDF Error:", error);

        return res.status(500).json({
            success: false,
            message: "PDF access failed."
        });

    }

};