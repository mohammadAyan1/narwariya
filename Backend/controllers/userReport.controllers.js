import db from "../configs/db.js";

// ========================================
// COMMON DAILY REPORT FUNCTION
// ========================================

const getDailyReport = async (userId, date) => {

    // 1. USER DETAILS
    const [users] = await db.query(
        `SELECT id, name, email, role, created_at
         FROM users
         WHERE id = ?`,
        [userId]
    );

    if (!users.length) {
        return null;
    }

    const user = users[0];

    // 2. LOGIN / LOGOUT / WORKING TIME

    const [sessions] = await db.query(
        `SELECT
            id,
            login_time,
            logout_time,
            remark,

            TIMESTAMPDIFF(
                SECOND,
                login_time,
                COALESCE(logout_time, NOW())
            ) AS working_seconds

         FROM user_sessions

         WHERE user_id = ?
         AND DATE(login_time) = ?

         ORDER BY login_time ASC`,
        [userId, date]
    );

    const loginCount = sessions.length;

    const logoutCount = sessions.filter(
        session => session.logout_time !== null
    ).length;

    const totalWorkingSeconds = sessions.reduce(
        (total, session) =>
            total + Number(session.working_seconds || 0),
        0
    );

    // 3. BREAK DETAILS

    const [breaks] = await db.query(
        `SELECT
            id,
            start_time,
            end_time,

            CASE
                WHEN end_time IS NOT NULL
                THEN TIMESTAMPDIFF(
                    SECOND,
                    start_time,
                    end_time
                )
                ELSE TIMESTAMPDIFF(
                    SECOND,
                    start_time,
                    NOW()
                )
            END AS duration_seconds

         FROM user_breaks

         WHERE user_id = ?
         AND DATE(start_time) = ?

         ORDER BY start_time ASC`,
        [userId, date]
    );

    const totalBreakSeconds = breaks.reduce(
        (total, item) =>
            total + Number(item.duration_seconds || 0),
        0
    );

    // 4. MEET LINK CLICKS

    const [meetLinks] = await db.query(
        `SELECT
            mlc.id,
            mlc.meet_link_id,
            mlc.created_at,
            ml.meet_link

         FROM meet_link_click mlc

         LEFT JOIN meet_link ml
            ON ml.id = mlc.meet_link_id

         WHERE mlc.user_id = ?
         AND DATE(mlc.created_at) = ?

         ORDER BY mlc.created_at DESC`,
        [userId, date]
    );

    // 5. COURSE PURCHASES

    const [courses] = await db.query(
        `SELECT
            cp.id AS purchase_id,
            cp.course_id,
            cp.created_at AS purchase_date,
            c.title,
            c.description,
            c.image_url

         FROM course_purchase cp

         LEFT JOIN course c
            ON c.id = cp.course_id

         WHERE cp.user_id = ?
         AND DATE(cp.created_at) = ?

         ORDER BY cp.created_at DESC`,
        [userId, date]
    );

    // 6. QUESTION / ANSWER DETAILS

    const [answers] = await db.query(
        `SELECT
            a.id AS answer_id,
            a.question_id,
            q.question,
            q.options,

            a.user_answer,

            q.answer AS correct_answer,

            a.question_answer AS is_correct,

            a.created_at AS answered_at

         FROM answer a

         LEFT JOIN question q
            ON q.id = a.question_id

         WHERE a.user_id = ?
         AND DATE(a.created_at) = ?

         ORDER BY a.created_at DESC`,
        [userId, date]
    );

    const totalQuestions = answers.length;

    const correctAnswers = answers.filter(
        item => Number(item.is_correct) === 1
    ).length;

    const wrongAnswers = answers.filter(
        item => Number(item.is_correct) === 0
    ).length;

    // 7. FINAL TIME CALCULATION

    const netWorkingSeconds = Math.max(
        0,
        totalWorkingSeconds - totalBreakSeconds
    );

    const toMinutes = seconds =>
        Math.round(seconds / 60);

    return {

        user,

        date,

        attendance: {

            total_login: loginCount,

            total_logout: logoutCount,

            sessions: sessions.map(session => ({
                login_time: session.login_time,
                logout_time: session.logout_time,
                remark: session.remark,

                working_minutes: toMinutes(
                    Number(session.working_seconds)
                )
            }))
        },

        working_summary: {

            total_working_minutes_including_break:
                toMinutes(totalWorkingSeconds),

            total_break_minutes:
                toMinutes(totalBreakSeconds),

            total_working_minutes_excluding_break:
                toMinutes(netWorkingSeconds),

            total_working_hours_including_break:
                Number(
                    (totalWorkingSeconds / 3600).toFixed(2)
                ),

            total_working_hours_excluding_break:
                Number(
                    (netWorkingSeconds / 3600).toFixed(2)
                )
        },

        breaks: {

            total_breaks: breaks.length,

            total_break_minutes:
                toMinutes(totalBreakSeconds),

            details: breaks.map(item => ({
                id: item.id,
                start_time: item.start_time,
                end_time: item.end_time,

                duration_minutes: toMinutes(
                    Number(item.duration_seconds)
                )
            }))
        },

        meet_links: {

            total_clicks: meetLinks.length,

            details: meetLinks
        },

        courses: {

            total_courses: courses.length,

            details: courses
        },

        questions: {

            total_attempted: totalQuestions,

            total_correct: correctAnswers,

            total_wrong: wrongAnswers,

            details: answers.map(item => ({
                question_id: item.question_id,

                question: item.question,

                options: item.options,

                user_answer: item.user_answer,

                correct_answer: item.correct_answer,

                is_correct:
                    Number(item.is_correct) === 1,

                answered_at: item.answered_at
            }))
        }
    };
};


// ========================================
// USER DAILY REPORT
// ========================================

export const getMyDailyReport = async (req, res) => {

    try {

        const userId = req.user.id;

        const date =
            req.query.date ||
            new Date().toISOString().slice(0, 10);

        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({
                success: false,
                message: "Invalid date format. Use YYYY-MM-DD"
            });
        }

        const report = await getDailyReport(
            userId,
            date
        );

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Your daily report fetched successfully",
            data: report
        });

    } catch (error) {

        console.error("MY DAILY REPORT ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};


// ========================================
// ADMIN DAILY REPORT
// ========================================

export const getAdminDailyReport = async (req, res) => {

    try {

        const date =
            req.query.date ||
            new Date().toISOString().slice(0, 10);

        const userId = req.query.user_id;

        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({
                success: false,
                message: "Invalid date format. Use YYYY-MM-DD"
            });
        }

        let users;

        if (userId) {

            const [result] = await db.query(
                `SELECT id FROM users WHERE id = ?`,
                [userId]
            );

            users = result;

        } else {

            const [result] = await db.query(
                `SELECT id FROM users
                 WHERE role IN ('USER', 'EMPLOYEES')
                 ORDER BY id DESC`
            );

            users = result;
        }

        const reports = await Promise.all(
            users.map(user =>
                getDailyReport(user.id, date)
            )
        );

        return res.status(200).json({
            success: true,
            message: "Admin daily reports fetched successfully",

            date,

            total_users: reports.length,

            data: reports
        });

    } catch (error) {

        console.error("ADMIN DAILY REPORT ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};