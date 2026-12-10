import db from "../configs/db.js";


// ========================================
// HELPER: VALIDATE ID
// ========================================
const isValidId = (id) => {
    const num = Number(id);

    return Number.isInteger(num) && num > 0;
};


// ========================================
// HELPER: CHECK ACTIVE DOUBT SLOT
// ========================================
const checkDoubtSlot = async (req) => {
    const { batch_id } = req.user
    const [slots] = await db.execute(`
        SELECT *
        FROM doubt_slot
        WHERE is_active = 1
    `);




    // No active slot
    if (slots.length === 0) {
        return false;
    }

    // Check all time slot
    const allTimeSlot = slots.some(
        slot => Number(slot.is_all_time) === 1
    );

    const checkUserBatchAndMatchFromBatchSlot = slots.some(
        slot => Number(slot.batch_id) == Number(batch_id)
    );

    if (checkUserBatchAndMatchFromBatchSlot) {
        return false;
    }

    if (allTimeSlot) {
        return true;
    }

    // Current time
    const [[timeResult]] = await db.execute(`
        SELECT CURTIME() AS db_time
    `);

    const currentTime = timeResult.db_time;

    // Check current time in any active slot
    const isAvailable = slots.some(slot => {

        const start = slot.start_time;
        const end = slot.end_time;

        if (!start || !end) {
            return false;
        }

        // Normal slot
        if (start <= end) {
            return (
                currentTime >= start &&
                currentTime <= end
            );
        }

        // Overnight slot (e.g. 22:00 - 02:00)
        return (
            currentTime >= start ||
            currentTime <= end
        );

    });

    return isAvailable;

};


// ========================================
// 1. USER CREATE DOUBT
// ========================================
export const createDoubt = async (req, res) => {

    try {

        const user_id = req.user.id;

        const { doubt } = req.body;

        if (!doubt || !doubt.trim()) {

            return res.status(400).json({
                success: false,
                message: "Doubt is required."
            });

        }

        // Check active slot
        const isSlotAvailable = await checkDoubtSlot(req);

        if (!isSlotAvailable) {

            return res.status(403).json({
                success: false,
                message: "Doubt submission is currently closed. Please try during an active doubt slot."
            });

        }

        const [result] = await db.execute(
            `INSERT INTO doubt (doubt, user_id)
             VALUES (?, ?)`,
            [doubt.trim(), user_id]
        );

        return res.status(201).json({
            success: true,
            message: "Doubt submitted successfully.",
            data: {
                id: result.insertId,
                doubt,
                user_id
            }
        });

    } catch (error) {

        console.error("Create Doubt Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });

    }

};


// ========================================
// 2. USER GET MY DOUBTS
// ========================================

export const getMyDoubts = async (req, res) => {

    try {

        const user_id = req.user.id;

        const [rows] = await db.execute(`
            SELECT

                d.id,
                d.doubt,
                d.user_id,
                d.created_at,
                d.updated_at,

                CASE
                    WHEN COUNT(da.id) > 0 THEN 1
                    ELSE 0
                END AS is_answered,

                JSON_ARRAYAGG(
                    CASE
                        WHEN da.id IS NOT NULL THEN
                            JSON_OBJECT(
                                'id', da.id,
                                'answer', da.doubt_answer,
                                'admin_id', da.user_id,
                                'created_at', da.created_at,
                                'updated_at', da.updated_at
                            )
                        ELSE NULL
                    END
                ) AS answers

            FROM doubt d

            LEFT JOIN doubt_answer da
                ON da.doubt_id = d.id

            WHERE d.user_id = ?

            GROUP BY d.id

            ORDER BY d.created_at DESC
        `, [user_id]);

        return res.status(200).json({
            success: true,
            message: "Doubts fetched successfully.",
            data: rows
        });

    } catch (error) {

        console.error("Get My Doubts Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });

    }

};


// ========================================
// 3. USER GET DOUBT BY ID
// ========================================

export const getMyDoubtById = async (req, res) => {

    try {

        const { id } = req.params;

        const user_id = req.user.id;

        if (!isValidId(id)) {

            return res.status(400).json({
                success: false,
                message: "Valid doubt ID is required."
            });

        }

        const [rows] = await db.execute(`
            SELECT
                d.*,

                CASE
                    WHEN COUNT(da.id) > 0 THEN 1
                    ELSE 0
                END AS is_answered

            FROM doubt d

            LEFT JOIN doubt_answer da
                ON da.doubt_id = d.id

            WHERE d.id = ?
            AND d.user_id = ?

            GROUP BY d.id
        `, [id, user_id]);

        if (!rows.length) {

            return res.status(404).json({
                success: false,
                message: "Doubt not found."
            });

        }

        const [answers] = await db.execute(`
            SELECT
                id,
                user_id AS admin_id,
                doubt_answer,
                created_at,
                updated_at

            FROM doubt_answer

            WHERE doubt_id = ?

            ORDER BY created_at ASC
        `, [id]);

        return res.status(200).json({
            success: true,
            message: "Doubt fetched successfully.",
            data: {
                ...rows[0],
                answers
            }
        });

    } catch (error) {

        console.error("Get Doubt Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });

    }

};


// ========================================
// 4. USER UPDATE DOUBT
// ========================================

export const updateMyDoubt = async (req, res) => {

    try {

        const { id } = req.params;

        const user_id = req.user.id;

        const { doubt } = req.body;

        if (!isValidId(id)) {

            return res.status(400).json({
                success: false,
                message: "Valid doubt ID is required."
            });

        }

        if (!doubt || !doubt.trim()) {

            return res.status(400).json({
                success: false,
                message: "Doubt is required."
            });

        }





        const [result] = await db.execute(`
            UPDATE doubt d

            SET d.doubt = ?

            WHERE d.id = ?
            AND d.user_id = ?

            AND NOT EXISTS (
                SELECT 1
                FROM doubt_answer da
                WHERE da.doubt_id = d.id
            )
        `, [doubt.trim(), id, user_id]);

        if (result.affectedRows === 0) {

            const [check] = await db.execute(
                `SELECT id FROM doubt WHERE id = ? AND user_id = ?`,
                [id, user_id]
            );

            if (!check.length) {

                return res.status(404).json({
                    success: false,
                    message: "Doubt not found."
                });

            }

            return res.status(403).json({
                success: false,
                message: "You cannot update this doubt because it has already been answered."
            });

        }

        return res.status(200).json({
            success: true,
            message: "Doubt updated successfully."
        });

    } catch (error) {

        console.error("Update Doubt Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });

    }

};


// ========================================
// 5. USER DELETE DOUBT
// ========================================

export const deleteMyDoubt = async (req, res) => {

    try {

        const { id } = req.params;

        const user_id = req.user.id;

        if (!isValidId(id)) {

            return res.status(400).json({
                success: false,
                message: "Valid doubt ID is required."
            });

        }

        const [result] = await db.execute(`
            DELETE FROM doubt

            WHERE id = ?
            AND user_id = ?

            AND NOT EXISTS (
                SELECT 1
                FROM doubt_answer da
                WHERE da.doubt_id = doubt.id
            )
        `, [id, user_id]);

        if (result.affectedRows === 0) {

            const [check] = await db.execute(
                `SELECT id FROM doubt WHERE id = ? AND user_id = ?`,
                [id, user_id]
            );

            if (!check.length) {

                return res.status(404).json({
                    success: false,
                    message: "Doubt not found."
                });

            }

            return res.status(403).json({
                success: false,
                message: "You cannot delete this doubt because it has already been answered."
            });

        }

        return res.status(200).json({
            success: true,
            message: "Doubt deleted successfully."
        });

    } catch (error) {

        console.error("Delete Doubt Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });

    }

};






// ========================================
// 6. ADMIN GET ALL DOUBTS
// ========================================

export const getAllDoubts = async (req, res) => {

    try {

        const [rows] = await db.execute(`
            SELECT

                d.id,
                d.doubt,
                d.user_id,
                d.created_at,
                d.updated_at,

                u.name AS user_name,
                u.email AS user_email,

                COUNT(da.id) AS total_answers,

                CASE
                    WHEN COUNT(da.id) > 0 THEN 1
                    ELSE 0
                END AS is_answered

            FROM doubt d

            LEFT JOIN users u
                ON u.id = d.user_id

            LEFT JOIN doubt_answer da
                ON da.doubt_id = d.id

            GROUP BY d.id

            ORDER BY d.created_at DESC
        `);

        return res.status(200).json({
            success: true,
            message: "All doubts fetched successfully.",
            data: rows
        });

    } catch (error) {

        console.error("Get All Doubts Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });

    }

};




// ========================================
// 7. ADMIN UPDATE DOUBT
// ========================================

export const adminUpdateDoubt = async (req, res) => {

    try {

        const { id } = req.params;

        const { doubt } = req.body;

        if (!isValidId(id)) {

            return res.status(400).json({
                success: false,
                message: "Valid doubt ID is required."
            });

        }

        if (!doubt || !doubt.trim()) {

            return res.status(400).json({
                success: false,
                message: "Doubt is required."
            });

        }

        const [result] = await db.execute(
            `UPDATE doubt SET doubt = ? WHERE id = ?`,
            [doubt.trim(), id]
        );

        if (!result.affectedRows) {

            return res.status(404).json({
                success: false,
                message: "Doubt not found."
            });

        }

        return res.status(200).json({
            success: true,
            message: "Doubt updated successfully by admin."
        });

    } catch (error) {

        console.error("Admin Update Doubt Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });

    }

};



// ========================================
// 8. ADMIN DELETE DOUBT
// ========================================

export const adminDeleteDoubt = async (req, res) => {

    try {

        const { id } = req.params;

        if (!isValidId(id)) {

            return res.status(400).json({
                success: false,
                message: "Valid doubt ID is required."
            });

        }

        const [result] = await db.execute(
            `DELETE FROM doubt WHERE id = ?`,
            [id]
        );

        if (!result.affectedRows) {

            return res.status(404).json({
                success: false,
                message: "Doubt not found."
            });

        }

        return res.status(200).json({
            success: true,
            message: "Doubt and its answers deleted successfully."
        });

    } catch (error) {

        console.error("Admin Delete Doubt Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });

    }

};






// ========================================
// 9. ADMIN CREATE ANSWER
// ========================================

export const createDoubtAnswer = async (req, res) => {

    try {

        const { doubt_id, doubt_answer } = req.body;

        const user_id = req.user.id;

        if (!isValidId(doubt_id)) {

            return res.status(400).json({
                success: false,
                message: "Valid doubt ID is required."
            });

        }

        if (!doubt_answer || !doubt_answer.trim()) {

            return res.status(400).json({
                success: false,
                message: "Answer is required."
            });

        }

        const [doubtRows] = await db.execute(
            `SELECT id FROM doubt WHERE id = ?`,
            [doubt_id]
        );

        if (!doubtRows.length) {

            return res.status(404).json({
                success: false,
                message: "Doubt not found."
            });

        }

        const [result] = await db.execute(
            `INSERT INTO doubt_answer
            (user_id, doubt_id, doubt_answer)
            VALUES (?, ?, ?)`,
            [user_id, doubt_id, doubt_answer.trim()]
        );

        return res.status(201).json({
            success: true,
            message: "Answer submitted successfully.",
            data: {
                id: result.insertId,
                user_id,
                doubt_id,
                doubt_answer
            }
        });

    } catch (error) {

        console.error("Create Answer Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });

    }

};




// ========================================
// 10. ADMIN UPDATE ANSWER
// ========================================

export const updateDoubtAnswer = async (req, res) => {

    try {

        const { id } = req.params;

        const { doubt_answer } = req.body;

        if (!isValidId(id)) {

            return res.status(400).json({
                success: false,
                message: "Valid answer ID is required."
            });

        }

        if (!doubt_answer || !doubt_answer.trim()) {

            return res.status(400).json({
                success: false,
                message: "Answer is required."
            });

        }

        const [result] = await db.execute(
            `UPDATE doubt_answer
             SET doubt_answer = ?
             WHERE id = ?`,
            [doubt_answer.trim(), id]
        );

        if (!result.affectedRows) {

            return res.status(404).json({
                success: false,
                message: "Answer not found."
            });

        }

        return res.status(200).json({
            success: true,
            message: "Answer updated successfully."
        });

    } catch (error) {

        console.error("Update Answer Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });

    }

};




// ========================================
// 11. ADMIN DELETE ANSWER
// ========================================

export const deleteDoubtAnswer = async (req, res) => {

    try {

        const { id } = req.params;

        if (!isValidId(id)) {

            return res.status(400).json({
                success: false,
                message: "Valid answer ID is required."
            });

        }

        const [result] = await db.execute(
            `DELETE FROM doubt_answer WHERE id = ?`,
            [id]
        );

        if (!result.affectedRows) {

            return res.status(404).json({
                success: false,
                message: "Answer not found."
            });

        }

        return res.status(200).json({
            success: true,
            message: "Answer deleted successfully."
        });

    } catch (error) {

        console.error("Delete Answer Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });

    }

};




// ========================================
// 12. ADMIN CREATE DOUBT SLOT
// ========================================

export const createDoubtSlot = async (req, res) => {

    try {

        const user_id = req.user.id;

        const {
            slot_name,
            start_time,
            end_time,
            is_all_time = false,
            batch_id
        } = req.body;


        if (!batch_id) {

            return res.status(400).json({
                success: false,
                message: "Batch id is required."
            });
        }

        if (!slot_name || !slot_name.trim()) {

            return res.status(400).json({
                success: false,
                message: "Slot name is required."
            });

        }

        if (![true, false, 0, 1].includes(is_all_time)) {

            return res.status(400).json({
                success: false,
                message: "Invalid is_all_time value."
            });

        }

        const allTime = is_all_time === true || is_all_time === 1;

        if (!allTime) {

            if (!start_time || !end_time) {

                return res.status(400).json({
                    success: false,
                    message: "Start time and end time are required."
                });

            }

            const timeRegex = /^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/;

            if (
                !timeRegex.test(start_time) ||
                !timeRegex.test(end_time) ||
                start_time === end_time
            ) {

                return res.status(400).json({
                    success: false,
                    message: "Valid start time and end time are required."
                });

            }

        }

        const [result] = await db.execute(`
            INSERT INTO doubt_slot
            (
                slot_name,
                start_time,
                end_time,
                is_all_time,
                is_active,
                created_by,
                batch_id
            )

            VALUES (?, ?, ?, ?, 1, ?, ?)
        `, [
            slot_name.trim(),
            allTime ? null : start_time,
            allTime ? null : end_time,
            allTime ? 1 : 0,
            user_id,
            batch_id
        ]);

        return res.status(201).json({
            success: true,
            message: "Doubt slot created successfully.",
            data: {
                id: result.insertId
            }
        });

    } catch (error) {

        console.error("Create Slot Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });

    }

};



// ========================================
// 13. ADMIN GET ALL SLOTS
// ========================================

export const getAllDoubtSlots = async (req, res) => {

    try {

        const [rows] = await db.execute(`
            SELECT
                ds.*,
                u.name AS created_by_name,
                b.id AS batch_id,
                b.batch_name

            FROM doubt_slot ds

            LEFT JOIN users u
                ON u.id = ds.created_by

            LEFT JOIN batch b
                ON b.id = ds.batch_id

            ORDER BY ds.created_at DESC
        `);

        return res.status(200).json({
            success: true,
            message: "Doubt slots fetched successfully.",
            data: rows
        });

    } catch (error) {

        console.error("Get Slots Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });

    }

};



// ========================================
// 14. ADMIN GET SLOT BY ID
// ========================================

export const getDoubtSlotById = async (req, res) => {

    try {

        const { id } = req.params;

        if (!isValidId(id)) {

            return res.status(400).json({
                success: false,
                message: "Valid slot ID is required."
            });

        }

        const [rows] = await db.execute(
            `SELECT * FROM doubt_slot WHERE id = ?`,
            [id]
        );

        if (!rows.length) {

            return res.status(404).json({
                success: false,
                message: "Slot not found."
            });

        }

        return res.status(200).json({
            success: true,
            message: "Slot fetched successfully.",
            data: rows[0]
        });

    } catch (error) {

        console.error("Get Slot Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });

    }

};



// ========================================
// 15. ADMIN UPDATE SLOT
// ========================================

export const updateDoubtSlot = async (req, res) => {

    try {

        const { id } = req.params;

        const {
            slot_name,
            start_time,
            end_time,
            is_all_time,
            is_active,
            batch_id
        } = req.body;

        if (!isValidId(id)) {

            return res.status(400).json({
                success: false,
                message: "Valid slot ID is required."
            });

        }

        const [existing] = await db.execute(
            `SELECT * FROM doubt_slot WHERE id = ?`,
            [id]
        );

        if (!existing.length) {

            return res.status(404).json({
                success: false,
                message: "Slot not found."
            });

        }

        const old = existing[0];

        const name = slot_name !== undefined
            ? slot_name.trim()
            : old.slot_name;

        const allTime = is_all_time !== undefined
            ? (is_all_time === true || is_all_time === 1)
            : Number(old.is_all_time) === 1;

        const active = is_active !== undefined
            ? is_active
            : old.is_active;


        const batch_assign_id = batch_id !== undefined
            ? batch_id
            : old.batch_id;


        if (!name) {

            return res.status(400).json({
                success: false,
                message: "Slot name is required."
            });

        }


        if (![true, false, 0, 1].includes(active)) {

            return res.status(400).json({
                success: false,
                message: "Invalid is_active value."
            });

        }

        const start = allTime
            ? null
            : (start_time !== undefined ? start_time : old.start_time);

        const end = allTime
            ? null
            : (end_time !== undefined ? end_time : old.end_time);

        if (!allTime) {

            const timeRegex = /^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/;

            if (
                !start ||
                !end ||
                !timeRegex.test(start) ||
                !timeRegex.test(end) ||
                start === end
            ) {

                return res.status(400).json({
                    success: false,
                    message: "Valid start time and end time are required."
                });

            }

        }

        await db.execute(`
            UPDATE doubt_slot

            SET
                slot_name = ?,
                start_time = ?,
                end_time = ?,
                is_all_time = ?,
                is_active = ?,
                batch_id = ?

            WHERE id = ?
        `, [
            name,
            start,
            end,
            allTime ? 1 : 0,
            active ? 1 : 0,
            id,
            batch_assign_id,
        ]);

        return res.status(200).json({
            success: true,
            message: "Doubt slot updated successfully."
        });

    } catch (error) {

        console.error("Update Slot Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });

    }

};






// ========================================
// 16. ADMIN DELETE SLOT
// ========================================

export const deleteDoubtSlot = async (req, res) => {

    try {

        const { id } = req.params;

        if (!isValidId(id)) {

            return res.status(400).json({
                success: false,
                message: "Valid slot ID is required."
            });

        }

        const [result] = await db.execute(
            `DELETE FROM doubt_slot WHERE id = ?`,
            [id]
        );

        if (!result.affectedRows) {

            return res.status(404).json({
                success: false,
                message: "Slot not found."
            });

        }

        return res.status(200).json({
            success: true,
            message: "Doubt slot deleted successfully."
        });

    } catch (error) {

        console.error("Delete Slot Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });

    }

};





// ========================================
// 17. ADMIN TOGGLE SLOT STATUS
// ========================================

export const toggleDoubtSlot = async (req, res) => {

    try {

        const { id } = req.params;

        if (!isValidId(id)) {

            return res.status(400).json({
                success: false,
                message: "Valid slot ID is required."
            });

        }

        const [rows] = await db.execute(
            `SELECT id, is_active FROM doubt_slot WHERE id = ?`,
            [id]
        );

        if (!rows.length) {

            return res.status(404).json({
                success: false,
                message: "Slot not found."
            });

        }

        const newStatus = Number(rows[0].is_active) === 1 ? 0 : 1;

        await db.execute(
            `UPDATE doubt_slot SET is_active = ? WHERE id = ?`,
            [newStatus, id]
        );

        return res.status(200).json({
            success: true,
            message: newStatus
                ? "Doubt slot activated successfully."
                : "Doubt slot deactivated successfully.",
            data: {
                id: Number(id),
                is_active: newStatus
            }
        });

    } catch (error) {

        console.error("Toggle Slot Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });

    }

};



