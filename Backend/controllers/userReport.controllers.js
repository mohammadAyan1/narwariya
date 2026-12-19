import db from "../configs/db.js";


// ========================================
// DATE VALIDATION
// ========================================

const isValidDate = (date) => {
    return (
        typeof date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        !Number.isNaN(Date.parse(`${date}T00:00:00Z`)) &&
        new Date(`${date}T00:00:00Z`)
            .toISOString()
            .slice(0, 10) === date
    );
};


// ========================================
// SECONDS TO TIME
// ========================================

const secondsToMinutes = (seconds) => {
    return Math.round(Number(seconds || 0) / 60);
};

const secondsToHours = (seconds) => {
    return Number(
        (Number(seconds || 0) / 3600).toFixed(2)
    );
};


// ========================================
// DATE KEY
// ========================================

const dateKey = (value) => {

    if (typeof value === "string") {
        return value.slice(0, 10);
    }

    if (value instanceof Date) {
        return [
            value.getFullYear(),
            String(value.getMonth() + 1).padStart(2, "0"),
            String(value.getDate()).padStart(2, "0")
        ].join("-");
    }

    return null;
};


// ========================================
// CALCULATE IN / OUT DURATION
// ========================================

const calculateAttendanceDuration = (records) => {

    const sessions = [];

    const activeSessions = new Map();

    records.forEach(record => {

        const linkId = record.meet_link_id || record.video_link_id;

        const key = String(linkId);

        if (record.action === "IN") {

            const existing = activeSessions.get(key);

            // Close an older unmatched IN before opening another
            if (existing) {
                sessions.push({
                    link_id: linkId,
                    in_time: existing.click_time,
                    out_time: null,
                    duration_seconds: null,
                    status: "INCOMPLETE"
                });
            }

            activeSessions.set(key, record);

        } else if (record.action === "OUT") {

            const inRecord = activeSessions.get(key);

            if (inRecord) {

                const duration = Math.max(
                    0,
                    Math.floor(
                        (
                            new Date(record.click_time).getTime() -
                            new Date(inRecord.click_time).getTime()
                        ) / 1000
                    )
                );

                sessions.push({
                    link_id: linkId,
                    in_time: inRecord.click_time,
                    out_time: record.click_time,
                    duration_seconds: duration,
                    duration_minutes: secondsToMinutes(duration),
                    status: "COMPLETED"
                });

                activeSessions.delete(key);

            } else {

                sessions.push({
                    link_id: linkId,
                    in_time: null,
                    out_time: record.click_time,
                    duration_seconds: null,
                    status: "OUT_WITHOUT_IN"
                });
            }
        }
    });

    // Still active IN sessions
    for (const [linkId, record] of activeSessions) {

        sessions.push({
            link_id: linkId,
            in_time: record.click_time,
            out_time: null,
            duration_seconds: null,
            status: "INCOMPLETE"
        });
    }

    const totalDuration = sessions.reduce(
        (total, session) =>
            total + Number(session.duration_seconds || 0),
        0
    );

    return {
        total_sessions: sessions.filter(
            item => item.status === "COMPLETED"
        ).length,

        total_duration_seconds: totalDuration,

        total_duration_minutes:
            secondsToMinutes(totalDuration),

        total_duration_hours:
            secondsToHours(totalDuration),

        details: sessions
    };
};



// ========================================
// COMPLETE USER REPORT
// ========================================

const getUserCompleteReport = async (
    userId,
    fromDate,
    toDate
) => {

    // ========================================
    // 1. USER DETAILS + SHIFT + STAGE
    // ========================================

    const [users] = await db.execute(
        `SELECT

            u.id,
            u.name,
            u.email,
            u.phone,
            u.role,
            u.image_url,
            u.joining_date,

            u.shift_id,
            s.shift_name,
            s.start_time,
            s.end_time,

            u.stages_id,
            st.stage_name

        FROM users u

        LEFT JOIN shifts s
            ON s.id = u.shift_id

        LEFT JOIN stages st
            ON st.id = u.stages_id

        WHERE u.id = ?

        LIMIT 1`,
        [userId]
    );

    if (!users.length) {
        return null;
    }

    const user = users[0];


    // ========================================
    // 2. LOGIN / LOGOUT SESSIONS
    // ========================================

    const [sessions] = await db.execute(
        `SELECT

            id,

            DATE_FORMAT(login_time, '%Y-%m-%d') AS report_date,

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

        AND login_time >= CONCAT(?, ' 00:00:00')

        AND login_time < DATE_ADD(?, INTERVAL 1 DAY)

        ORDER BY login_time ASC`,
        [userId, fromDate, toDate]
    );


    // ========================================
    // 3. BREAK DETAILS
    // ========================================

    const [breaks] = await db.execute(
        `SELECT

            id,

            DATE_FORMAT(start_time, '%Y-%m-%d') AS report_date,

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

        AND start_time >= CONCAT(?, ' 00:00:00')

        AND start_time < DATE_ADD(?, INTERVAL 1 DAY)

        ORDER BY start_time ASC`,
        [userId, fromDate, toDate]
    );


    // ========================================
    // 4. MEET LINK ATTENDANCE
    // ========================================

    const [meetRecords] = await db.execute(
        `SELECT

            mla.id,

            mla.meet_link_id,

            mla.action,

            mla.click_time,

            DATE_FORMAT(mla.click_time, '%Y-%m-%d') AS report_date,

            ml.meet_link

        FROM meet_link_attendance mla

        LEFT JOIN meet_link ml
            ON ml.id = mla.meet_link_id

        WHERE mla.user_id = ?

        AND mla.click_time >= CONCAT(?, ' 00:00:00')

        AND mla.click_time < DATE_ADD(?, INTERVAL 1 DAY)

        ORDER BY mla.click_time ASC`,
        [userId, fromDate, toDate]
    );


    // ========================================
    // 5. VIDEO LINK ATTENDANCE
    // ========================================

    const [videoRecords] = await db.execute(
        `SELECT

            vla.id,

            vla.video_link_id,

            vla.action,

            vla.click_time,

            DATE_FORMAT(vla.click_time, '%Y-%m-%d') AS report_date,

            vl.link AS video_link,
            vl.description

        FROM video_link_attendance vla

        LEFT JOIN video_link vl
            ON vl.id = vla.video_link_id

        WHERE vla.user_id = ?

        AND vla.click_time >= CONCAT(?, ' 00:00:00')

        AND vla.click_time < DATE_ADD(?, INTERVAL 1 DAY)

        ORDER BY vla.click_time ASC`,
        [userId, fromDate, toDate]
    );


    // ========================================
    // 6. COURSE ASSIGNMENTS
    // ========================================

    const [courses] = await db.execute(
        `SELECT

            cp.id AS purchase_id,

            cp.course_id,

            cp.status,

            cp.created_at,

            c.title,
            c.description,
            c.image_url

        FROM course_purchase cp

        LEFT JOIN course c
            ON c.id = cp.course_id

        WHERE cp.user_id = ?

        ORDER BY cp.created_at DESC`,
        [userId]
    );


    // ========================================
    // 7. QUESTION / ANSWER DETAILS
    // ========================================

    const [answers] = await db.execute(
        `SELECT

            a.id AS answer_id,

            a.question_id,

            q.question,
            q.options,

            a.user_answer,

            q.answer AS correct_answer,

            a.question_answer AS is_correct,

            a.created_at,

            DATE_FORMAT(a.created_at, '%Y-%m-%d') AS report_date

        FROM answer a

        LEFT JOIN question q
            ON q.id = a.question_id

        WHERE a.user_id = ?

        AND a.created_at >= CONCAT(?, ' 00:00:00')

        AND a.created_at < DATE_ADD(?, INTERVAL 1 DAY)

        ORDER BY a.created_at DESC`,
        [userId, fromDate, toDate]
    );


    // ========================================
    // 8. QUERY ASSIGNMENTS
    // ========================================

    const [queries] = await db.execute(
        `SELECT

            id,

            user_id,

            employee_id,

            assignment_id,

            assigned_category,

            subcategory,

            search_target_region,

            ai_platform_one,
            ai_platform_two,

            query,

            status,

            created_at,
            updated_at,

            DATE_FORMAT(created_at, '%Y-%m-%d') AS report_date

        FROM query

        WHERE user_id = ?

        AND created_at >= CONCAT(?, ' 00:00:00')

        AND created_at < DATE_ADD(?, INTERVAL 1 DAY)

        ORDER BY created_at DESC`,
        [userId, fromDate, toDate]
    );


    // ========================================
    // 9. AI SEARCH OBSERVATIONS
    // ========================================

    const [observations] = await db.execute(
        `SELECT

            id,

            query_id,

            exact_search_query,

            response_language,

            observation_date,

            observation_time,

            search_session,

            ai_answer_format,

            recommendations_provided,

            ai_answer_summary,

            cited_sources,

            factual_accuracy_check,

            source_verification_notes,

            competitor_other_brand_mentions,

            additional_observations,

            evidence_screenshot_url,

            observation_confirmed,

            created_at

        FROM ai_search_observations

        WHERE user_id = ?

        AND observation_date BETWEEN ? AND ?

        ORDER BY observation_date DESC, observation_time DESC`,
        [userId, fromDate, toDate]
    );


    // ========================================
    // 10. GOOGLE FORM RESULTS
    // ========================================

    const [googleForms] = await db.execute(
        `SELECT

            gfr.id,

            gfr.google_form_link_id,

            gfl.google_form_link,

            gfr.total_questions,

            gfr.attempted_questions,

            gfr.correct_answers,

            gfr.wrong_answers,

            gfr.remarks,

            gfr.evaluated_by,

            evaluator.name AS evaluated_by_name,

            gfr.created_at,

            DATE_FORMAT(gfr.created_at, '%Y-%m-%d') AS report_date

        FROM google_form_result gfr

        LEFT JOIN google_form_link gfl
            ON gfl.id = gfr.google_form_link_id

        LEFT JOIN users evaluator
            ON evaluator.id = gfr.evaluated_by

        WHERE gfr.user_id = ?

        AND gfr.created_at >= CONCAT(?, ' 00:00:00')

        AND gfr.created_at < DATE_ADD(?, INTERVAL 1 DAY)

        ORDER BY gfr.created_at DESC`,
        [userId, fromDate, toDate]
    );


    // ========================================
    // 11. EMPLOYEE ATTENDANCE
    // ========================================

    const [attendance] = await db.execute(
        `SELECT

            ea.id,

            ea.attendance_date,

            ea.status,

            ea.remark,

            ea.marked_by,

            marker.name AS marked_by_name,

            ea.created_at,
            ea.updated_at

        FROM employee_attendance ea

        LEFT JOIN users marker
            ON marker.id = ea.marked_by

        WHERE ea.user_id = ?

        AND ea.attendance_date BETWEEN ? AND ?

        ORDER BY ea.attendance_date DESC`,
        [userId, fromDate, toDate]
    );


    // ========================================
    // 12. ATTENDANCE REQUESTS
    // ========================================

    const [attendanceRequests] = await db.execute(
        `SELECT

            ar.*,

            reviewer.name AS reviewed_by_name

        FROM attendance_requests ar

        LEFT JOIN users reviewer
            ON reviewer.id = ar.reviewed_by

        WHERE ar.user_id = ?

        AND ar.from_date <= ?

        AND ar.to_date >= ?

        ORDER BY ar.created_at DESC`,
        [userId, toDate, fromDate]
    );


    // ========================================
    // 13. HOLIDAYS
    // ========================================

    const [holidays] = await db.execute(
        `SELECT *

        FROM holidays

        WHERE holiday_date BETWEEN ? AND ?

        ORDER BY holiday_date ASC`,
        [fromDate, toDate]
    );


    // ========================================
    // 14. PROCESS MEET DURATION
    // ========================================

    const meetSummary = calculateAttendanceDuration(
        meetRecords
    );


    // ========================================
    // 15. PROCESS VIDEO DURATION
    // ========================================

    const videoSummary = calculateAttendanceDuration(
        videoRecords
    );


    // ========================================
    // 16. WORKING TIME CALCULATION
    // ========================================

    const totalWorkingSeconds = sessions.reduce(
        (total, item) =>
            total + Number(item.working_seconds || 0),
        0
    );

    const totalBreakSeconds = breaks.reduce(
        (total, item) =>
            total + Number(item.duration_seconds || 0),
        0
    );

    const netWorkingSeconds = Math.max(
        0,
        totalWorkingSeconds - totalBreakSeconds
    );


    // ========================================
    // 17. QUERY STATUS SUMMARY
    // ========================================

    const queryStatusSummary = {
        total_assigned: queries.length,

        pending: 0,
        assigned: 0,
        started: 0,
        continued: 0,
        submitted: 0,
        completed: 0,
        rework: 0
    };

    queries.forEach(item => {

        const status = item.status;

        if (status === "PENDING") {
            queryStatusSummary.pending++;
        }

        if (status === "ASSIGNED") {
            queryStatusSummary.assigned++;
        }

        if (status === "STARTED") {
            queryStatusSummary.started++;
        }

        if (status === "CONTINUE") {
            queryStatusSummary.continued++;
        }

        if (status === "SUBMITTED") {
            queryStatusSummary.submitted++;
        }

        if (status === "COMPLETED") {
            queryStatusSummary.completed++;
        }


        if (status === "REWORK") {
            queryStatusSummary.rework++;
        }
    });


    // ========================================
    // 18. QUESTION SUMMARY
    // ========================================

    const questionSummary = {

        total_attempted: answers.length,

        correct_answers: answers.filter(
            item => Number(item.is_correct) === 1
        ).length,

        wrong_answers: answers.filter(
            item => Number(item.is_correct) === 0
        ).length
    };


    // ========================================
    // 19. GOOGLE FORM SUMMARY
    // ========================================

    const googleFormSummary = {

        total_forms: googleForms.length,

        total_questions: googleForms.reduce(
            (sum, item) =>
                sum + Number(item.total_questions || 0),
            0
        ),

        attempted_questions: googleForms.reduce(
            (sum, item) =>
                sum + Number(item.attempted_questions || 0),
            0
        ),

        correct_answers: googleForms.reduce(
            (sum, item) =>
                sum + Number(item.correct_answers || 0),
            0
        ),

        wrong_answers: googleForms.reduce(
            (sum, item) =>
                sum + Number(item.wrong_answers || 0),
            0
        )
    };


    // ========================================
    // 20. ATTENDANCE SUMMARY
    // ========================================

    const attendanceSummary = {

        total_days: attendance.length,

        present: 0,
        absent: 0,
        half_day: 0,
        leave: 0,
        holiday: 0

    };

    attendance.forEach(item => {

        if (item.status === "PRESENT") {
            attendanceSummary.present++;
        }

        if (item.status === "ABSENT") {
            attendanceSummary.absent++;
        }

        if (item.status === "HALF_DAY") {
            attendanceSummary.half_day++;
        }

        if (item.status === "LEAVE") {
            attendanceSummary.leave++;
        }

        if (item.status === "HOLIDAY") {
            attendanceSummary.holiday++;
        }
    });


    // ========================================
    // 21. DAILY BREAK SUMMARY
    // ========================================

    const breakSummary = {

        total_breaks: breaks.length,

        total_break_seconds: totalBreakSeconds,

        total_break_minutes:
            secondsToMinutes(totalBreakSeconds),

        total_break_hours:
            secondsToHours(totalBreakSeconds),

        details: breaks
    };


    // ========================================
    // 22. DAILY REPORT RESPONSE
    // ========================================

    return {

        user,

        period: {
            from_date: fromDate,
            to_date: toDate
        },

        working_summary: {

            total_login: sessions.length,

            total_logout: sessions.filter(
                item => item.logout_time !== null
            ).length,

            total_working_seconds_including_break:
                totalWorkingSeconds,

            total_working_minutes_including_break:
                secondsToMinutes(totalWorkingSeconds),

            total_working_hours_including_break:
                secondsToHours(totalWorkingSeconds),

            total_break_seconds:
                totalBreakSeconds,

            total_break_minutes:
                secondsToMinutes(totalBreakSeconds),

            total_break_hours:
                secondsToHours(totalBreakSeconds),

            total_working_seconds_excluding_break:
                netWorkingSeconds,

            total_working_minutes_excluding_break:
                secondsToMinutes(netWorkingSeconds),

            total_working_hours_excluding_break:
                secondsToHours(netWorkingSeconds)
        },

        attendance: {

            summary: attendanceSummary,

            details: attendance
        },

        login_logout: {

            total_sessions: sessions.length,

            details: sessions.map(item => ({
                ...item,
                working_minutes:
                    secondsToMinutes(item.working_seconds),
                working_hours:
                    secondsToHours(item.working_seconds)
            }))
        },

        breaks: breakSummary,

        meet_links: {

            total_clicks: meetRecords.length,

            ...meetSummary,

            raw_events: meetRecords
        },

        video_links: {

            total_clicks: videoRecords.length,

            ...videoSummary,

            raw_events: videoRecords
        },

        courses: {

            total_courses: courses.length,

            total_approved: courses.filter(
                item => item.status === "APPROVE"
            ).length,

            total_pending: courses.filter(
                item => item.status === "PENDING"
            ).length,

            total_rejected: courses.filter(
                item => item.status === "REJECT"
            ).length,

            details: courses
        },

        questions: {

            ...questionSummary,

            details: answers
        },

        queries: {

            summary: queryStatusSummary,

            total_ai_observations: observations.length,

            observations: observations,

            details: queries.map(item => ({

                ...item,

                ai_observations: observations.filter(
                    observation =>
                        Number(observation.query_id) ===
                        Number(item.id)
                )
            }))
        },

        google_forms: {

            summary: googleFormSummary,

            details: googleForms
        },

        attendance_requests: {

            total: attendanceRequests.length,

            details: attendanceRequests
        },

        holidays: {

            total: holidays.length,

            details: holidays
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
            new Date().toLocaleDateString("en-CA", {
                timeZone: "Asia/Kolkata"
            });

        if (!isValidDate(date)) {
            return res.status(400).json({
                success: false,
                message: "Invalid date. Use YYYY-MM-DD."
            });
        }

        const report = await getUserCompleteReport(
            userId,
            date,
            date
        );

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Daily report fetched successfully.",
            data: report
        });

    } catch (error) {

        console.error("USER DAILY REPORT:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch daily report.",
            error: error.message
        });
    }
};




// ========================================
// ADMIN DAILY REPORT
// ========================================

export const getAdminDailyReport = async (req, res) => {

    try {

        const { user_id, date } = req.query;

        if (!user_id || !/^\d+$/.test(String(user_id))) {
            return res.status(400).json({
                success: false,
                message: "Please select a valid user."
            });
        }

        const reportDate =
            date ||
            new Date().toLocaleDateString("en-CA", {
                timeZone: "Asia/Kolkata"
            });

        if (!isValidDate(reportDate)) {
            return res.status(400).json({
                success: false,
                message: "Invalid date. Use YYYY-MM-DD."
            });
        }

        const [employees] = await db.execute(
            `SELECT id
             FROM users
             WHERE id = ?
             AND role IN ('USER', 'EMPLOYEES')`,
            [user_id]
        );

        if (!employees.length) {
            return res.status(404).json({
                success: false,
                message: "Employee not found."
            });
        }

        const report = await getUserCompleteReport(
            Number(user_id),
            reportDate,
            reportDate
        );

        return res.status(200).json({
            success: true,
            message: "Employee daily report fetched successfully.",
            date: reportDate,
            data: report
        });

    } catch (error) {

        console.error("ADMIN DAILY REPORT:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch employee report.",
            error: error.message
        });
    }
};





// ========================================
// ADMIN - LAST 30 DAYS REPORT
// ========================================

export const getAdmin30DaysReport = async (req, res) => {

    try {

        const { user_id } = req.query;

        // Last 30 calendar dates including today
        const [dateResult] = await db.execute(
            `SELECT

                CURDATE() AS today,

                DATE_SUB(
                    CURDATE(),
                    INTERVAL 29 DAY
                ) AS from_date`
        );

        const fromDate = dateKey(dateResult[0].from_date);
        const toDate = dateKey(dateResult[0].today);

        let employees;

        if (user_id) {

            if (!/^\d+$/.test(String(user_id))) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid user ID."
                });
            }

            const [result] = await db.execute(
                `SELECT id
                 FROM users
                 WHERE id = ?
                 AND role IN ('USER', 'EMPLOYEES')`,
                [user_id]
            );

            employees = result;

        } else {

            const [result] = await db.execute(
                `SELECT id
                 FROM users
                 WHERE role IN ('USER', 'EMPLOYEES')
                 AND is_deactive = 0
                 ORDER BY id DESC`
            );

            employees = result;
        }

        if (user_id && !employees.length) {
            return res.status(404).json({
                success: false,
                message: "Employee not found."
            });
        }

        // Fetch employee reports
        const reports = await Promise.all(

            employees.map(async employee => {

                const report = await getUserCompleteReport(
                    employee.id,
                    fromDate,
                    toDate
                );

                return report;
            })
        );

        // ========================================
        // FINAL RESPONSE
        // ========================================

        return res.status(200).json({

            success: true,

            message: "Last 30 days employee reports fetched successfully.",

            period: {
                from_date: fromDate,
                to_date: toDate,
                total_days: 30
            },

            total_employees: reports.length,

            data: reports

        });

    } catch (error) {

        console.error("ADMIN 30 DAYS REPORT:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch 30 days report.",
            error: error.message
        });
    }
};