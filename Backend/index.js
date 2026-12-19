// import "dotenv/config";
// import multer from "multer";
// import express from "express";
// import path from "path";
// import cookieParser from "cookie-parser";
// import cors from "cors";
// import db from "./configs/db.js";
// import authRoutes from "./routes/auth.routes.js";
// import coursesRoutes from "./routes/course.routes.js";
// import coursePurchase from "./routes/coursePurchase.routes.js";
// import videoLInkRoutes from "./routes/video_link.routes.js";
// import questionRoutes from "./routes/question.routes.js";
// import meetLinkRoutes from "./routes/meet_link.routes.js";
// import meetLogRoutes from "./routes/meetLinkLog.routes.js";
// import answerRoutes from "./routes/answer.routes.js";
// import { addColumn } from "./utils/manageColumns.js";
// import breakRoutes from "./routes/break.routes.js";
// import userReportRoutes from "./routes/userReport.routes.js";
// import googleLinkRoutes from "./routes/googleLink.routes.js";
// import googleFormResultRoutes from "./routes/googleFormResult.routes.js";
// import queryRoutes from "./routes/query.routes.js";
// import aiSearchObservationRoutes from "./routes/aiSearchObservation.routes.js";



// import stageRoutes from "./routes/stage.routes.js";
// import shiftRoutes from "./routes/shift.routes.js";
// import meetLinkAttendanceRoutes from "./routes/meetLinkAttendance.routes.js";
// import videoLinkAttendanceRoutes from "./routes/videoLinkAttendance.routes.js";

// import attendanceRoutes from "./routes/attendance.routes.js";

// // new
// import doubtRoutes from "./routes/doubt.routes.js";
// import batchRoutes from "./routes/batch.routes.js";




// import aiObservationComparisonRoutes
//     from "./routes/aiObservationComparison.routes.js";



// import dynamicFormRoutes from "./routes/dynamicForm.routes.js";

// const app = express();

// const PORT = process.env.PORT || 3000;


// // ========================================
// // MIDDLEWARES
// // ========================================

// app.use(express.json());

// app.use(
//     express.urlencoded({
//         extended: true
//     })
// );

// app.use(cookieParser());

// app.use(
//     cors({
//         origin: [process.env.CLIENT_URL, "http://localhost:5173", "http://localhost:3001", "https://jewelry-chi-silk.vercel.app", "https://admin-jewellery.vercel.app", "https://jewelerry.netlify.app", "https://admin-nursery.vercel.app", "https://shubham-nursery.onrender.com", "https://doworkdesk.in"],
//         credentials: true
//     })
// );



// // ========================================
// // STATIC UPLOADS
// // STATIC UPLOADS
// // ========================================

// // Static uploads folder
// app.use(
//     "/uploads",
//     express.static(path.join(process.cwd(), "uploads"))
// );



// // API
// app.use("/api/auth", authRoutes)//
// app.use("/api/meet_link", meetLinkRoutes)//
// app.use("/api/meet_link_log", meetLogRoutes)//
// app.use("/api/course", coursesRoutes)//
// app.use("/api/course_purchase", coursePurchase)//
// app.use("/api/video_link", videoLInkRoutes)//
// app.use("/api/question", questionRoutes)//
// app.use("/api/answer", answerRoutes)//
// app.use("/api/break", breakRoutes);//
// app.use("/api/google_link", googleLinkRoutes)//
// app.use(
//     "/api/google_form_result",
//     googleFormResultRoutes
// );


// app.use("/api/report", userReportRoutes);//
// app.use("/api/query", queryRoutes);

// app.use("/api/stages", stageRoutes);
// app.use("/api/shifts", shiftRoutes);
// app.use(
//     "/api/meet-link-attendance",
//     meetLinkAttendanceRoutes
// );
// app.use(
//     "/api/video-link-attendance",
//     videoLinkAttendanceRoutes
// );
// app.use("/api/attendance", attendanceRoutes);



// app.use("/api/doubt", doubtRoutes);
// app.use("/api/batch", batchRoutes);

// // NEW
// app.use(
//     "/api/ai-observation-comparisons",
//     aiObservationComparisonRoutes
// );


// app.use(
//     "/api/ai-search-observations",
//     aiSearchObservationRoutes
// );



// app.use(
//     "/api/dynamic-forms",
//     dynamicFormRoutes
// );


// // ========================================
// // ERROR HANDLER
// // ========================================

// // app.use((err, req, res, next) => {

// //     if (err instanceof multer.MulterError) {
// //         return res.status(
// //             err.code === "LIMIT_FILE_SIZE"
// //                 ? 413
// //                 : 400
// //         ).json({
// //             success: false,
// //             message: err.message,
// //             code: err.code
// //         });
// //     }

// //     return res.status(500).json({
// //         success: false,

// //         message:
// //             err.message ||
// //             "Something went wrong"
// //     });
// // });



// app.use((err, req, res, next) => {

//     console.error("Global Error:", err);

//     if (err instanceof multer.MulterError) {

//         return res.status(
//             err.code === "LIMIT_FILE_SIZE" ? 413 : 400
//         ).json({
//             success: false,
//             message: err.message,
//             code: err.code
//         });

//     }

//     if (err.message === "Unsupported file type.") {

//         return res.status(400).json({
//             success: false,
//             message: err.message
//         });

//     }

//     return res.status(500).json({
//         success: false,
//         message: err.message || "Something went wrong."
//     });

// });




// // ========================================
// // START SERVERs
// // ========================================

// async function startServer() {
//     try {




//         // ========================================
//         // DATABASE DEBUG
//         // ========================================

//         const [dbInfo] = await db.query(
//             "SELECT DATABASE() AS database_name"
//         );

//         // user table
//         await db.query(`
//             CREATE TABLE IF NOT EXISTS users (
//                 id INT AUTO_INCREMENT PRIMARY KEY,
//                 name VARCHAR(100) NOT NULL,
//                 email VARCHAR(150),
//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 image_url VARCHAR(500),
//                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
//                 role ENUM('USER','ADMIN','EMPLOYEES') NOT NULL DEFAULT 'USER',
//                 is_deactive BOOLEAN NOT NULL DEFAULT FALSE,
//                 otp_expiry DATETIME,
//                 password VARCHAR(250) NOT NULL,
//                 otp VARCHAR(6),
//                 otp_verify BOOLEAN NOT NULL DEFAULT FALSE,
//                 phone VARCHAR(10),
//                 token VARCHAR(250)
//             )
//         `);



//         await db.query(`
//     CREATE TABLE IF NOT EXISTS user_sessions (
//         id INT AUTO_INCREMENT PRIMARY KEY,
//         user_id INT NOT NULL,
//         login_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
//         logout_time DATETIME DEFAULT NULL,

//         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//         INDEX idx_user_session_date (user_id, login_time),

//         FOREIGN KEY (user_id)
//             REFERENCES users(id)
//             ON DELETE CASCADE
//     ) ENGINE=InnoDB;
//         `);


//         // ========================================
//         // USER BREAK TABLE
//         // ========================================

//         await db.execute(`
//     CREATE TABLE IF NOT EXISTS user_breaks (
//         id INT AUTO_INCREMENT PRIMARY KEY,
//         user_id INT NOT NULL,
//         start_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
//         end_time DATETIME DEFAULT NULL,
//         duration_minutes INT DEFAULT NULL,
//         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//         updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//             ON UPDATE CURRENT_TIMESTAMP,

//         active_user_id INT GENERATED ALWAYS AS (
//             CASE WHEN end_time IS NULL THEN user_id ELSE NULL END
//         ) STORED,

//         UNIQUE KEY unique_active_break (active_user_id),
//         INDEX idx_user_breaks_user_date (user_id, start_time)
//     ) ENGINE=InnoDB;
//         `);
//         // question table
//         await db.query(`
//             CREATE TABLE IF NOT EXISTS question (
//                 id INT AUTO_INCREMENT PRIMARY KEY,
//                 question TEXT NOT NULL,
//                 options TEXT NOT NULL,
//                 answer VARCHAR(2),
//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
//             )
//         `);

//         // answer table
//         await db.query(`
//             CREATE TABLE IF NOT EXISTS answer (
//                 id INT AUTO_INCREMENT PRIMARY KEY,
//                 user_id INT NOT NULL,
//                 question_id INT NOT NULL,
//                 user_answer VARCHAR(5),
//                 question_answer BOOLEAN NOT NULL,
//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,                
//                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
//                 FOREIGN KEY (user_id)
//                 REFERENCES users(id)
//                 ON DELETE CASCADE,
//                 FOREIGN KEY (question_id)
//                 REFERENCES question(id)
//                 ON DELETE CASCADE
//             )
//         `);


//         // user log track
//         await db.query(`
//             CREATE TABLE IF NOT EXISTS users_log (
//                 id INT AUTO_INCREMENT PRIMARY KEY,
//                 user_id INT NOT NULL,
//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
//                 FOREIGN KEY (user_id)
//                 REFERENCES users(id)
//                 ON DELETE CASCADE
//             )
//         `);




//         // ifarme table for video 
//         await db.query(`
//             CREATE TABLE IF NOT EXISTS video_link (
//                 id INT AUTO_INCREMENT PRIMARY KEY,
//                 link TEXT NOT NULL,
//                 description TEXT,
//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
//             )
//         `);




//         // Meet Link
//         await db.query(`
//             CREATE TABLE IF NOT EXISTS meet_link (
//                 id INT AUTO_INCREMENT PRIMARY KEY,
//                 meet_link TEXT,
//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
//             )
//         `);

//         // google form link 
//         await db.query(`
//             CREATE TABLE IF NOT EXISTS google_form_link (
//                 id INT AUTO_INCREMENT PRIMARY KEY,
//                 google_form_link TEXT,
//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
//             )
//         `);


//         // meet link click
//         await db.query(`
//             CREATE TABLE IF NOT EXISTS meet_link_click (
//                 id INT AUTO_INCREMENT PRIMARY KEY,
//                 user_id INT NOT NULL,
//                 meet_link_id INT NOT NULL,
//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
//                 FOREIGN KEY (user_id)
//                 REFERENCES users(id)
//                 ON DELETE CASCADE,
//                 FOREIGN KEY (meet_link_id)
//                 REFERENCES meet_link(id)
//                 ON DELETE CASCADE
//             )
//         `);


//         // Course Create
//         await db.query(`
//             CREATE TABLE IF NOT EXISTS course (
//                 id INT AUTO_INCREMENT PRIMARY KEY,
//                 image_url VARCHAR(250), 
//                 title VARCHAR(250),
//                 description TEXT,
//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
//             )
//         `);


//         // Course Purchase
//         await db.query(`
//             CREATE TABLE IF NOT EXISTS course_purchase (
//                 id INT AUTO_INCREMENT PRIMARY KEY,
//                 user_id INT NOT NULL,
//                 course_id INT NOT NULL,
//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
//                 FOREIGN KEY (user_id)
//                 REFERENCES users(id)
//                 ON DELETE CASCADE,
//                 FOREIGN KEY (course_id)
//                 REFERENCES course(id)
//                 ON DELETE CASCADE
//             )
//         `);



//         // google form result
//         await db.query(`
//     CREATE TABLE IF NOT EXISTS google_form_result (
//         id INT AUTO_INCREMENT PRIMARY KEY,
//         user_id INT NOT NULL,
//         google_form_link_id INT NOT NULL,
//         total_questions INT NOT NULL DEFAULT 0,
//         attempted_questions INT NOT NULL DEFAULT 0,
//         correct_answers INT NOT NULL DEFAULT 0,
//         wrong_answers INT NOT NULL DEFAULT 0,
//         remarks TEXT,
//         evaluated_by INT DEFAULT NULL,
//         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//         updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//             ON UPDATE CURRENT_TIMESTAMP,

//         UNIQUE KEY unique_user_form (
//             user_id,
//             google_form_link_id
//         ),

//         FOREIGN KEY (user_id)
//             REFERENCES users(id)
//             ON DELETE CASCADE,

//         FOREIGN KEY (google_form_link_id)
//             REFERENCES google_form_link(id)
//             ON DELETE CASCADE,

//         FOREIGN KEY (evaluated_by)
//             REFERENCES users(id)
//             ON DELETE SET NULL
//     ) ENGINE=InnoDB;
//         `);



//         // create query table 
//         await db.query(`
//     CREATE TABLE IF NOT EXISTS query (
//         id INT AUTO_INCREMENT PRIMARY KEY,
//         user_id INT ,
//         employee_id VARCHAR(50),
//         assignment_id VARCHAR(50),
//         assigned_category VARCHAR(50),
//         subcategory VARCHAR(50),
//         search_target_region VARCHAR(50),
//         ai_platform VARCHAR(50),
//         query TEXT,
//         status ENUM(
//         'PENDING',
//         'ASSIGNED',
//         'STARTED',
//         'CONTINUE',
//         'SUBMITTED',
//         'COMPLETED',
//         'REWORK'
//         ) NOT NULL DEFAULT 'PENDING',
//         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//         updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//             ON UPDATE CURRENT_TIMESTAMP,


//         FOREIGN KEY (user_id)
//             REFERENCES users(id)
//             ON DELETE CASCADE
//     ) ENGINE=InnoDB;
//         `);

//         // query answer table 
//         await db.query(`
//    CREATE TABLE IF NOT EXISTS ai_search_observations (
//     id INT AUTO_INCREMENT PRIMARY KEY,

//     user_id INT NOT NULL,
//     query_id INT NOT NULL,

//     -- SECTION B: Search Execution
//     exact_search_query TEXT NOT NULL,
//     response_language VARCHAR(50) NOT NULL,
//     observation_date DATE NOT NULL,
//     observation_time TIME NOT NULL,
//     search_session VARCHAR(100) NULL,
//     ai_answer_format VARCHAR(100) NULL,

//     -- SECTION C: AI Recommendations
//     recommendations_provided BOOLEAN NOT NULL DEFAULT FALSE,
//     ai_answer_summary TEXT NOT NULL,

//     -- SECTION D: Citations, Verification & Evidence
//     cited_sources VARCHAR(30) DEFAULT 'NOT_CHECKED',
//     factual_accuracy_check VARCHAR(30) DEFAULT 'NOT_CHECKED',
//     source_verification_notes TEXT NULL,
//     competitor_other_brand_mentions TEXT NULL,
//     additional_observations TEXT NULL,
//     evidence_screenshot_url TEXT NULL,

//     -- Confirmation Checkbox
//     observation_confirmed BOOLEAN NOT NULL DEFAULT FALSE,


//     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//         ON UPDATE CURRENT_TIMESTAMP,

//         FOREIGN KEY (user_id)
//             REFERENCES users(id)
//             ON DELETE CASCADE,

//         FOREIGN KEY (query_id)
//             REFERENCES query(id)
//             ON DELETE CASCADE

// );
//         `);


//         // Stage table 
//         await db.execute(`
//             CREATE TABLE IF NOT EXISTS stages (
//     id INT AUTO_INCREMENT PRIMARY KEY,

//     stage_name VARCHAR(150) NOT NULL UNIQUE,
//     description TEXT NULL,

//     status ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',

//     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//         ON UPDATE CURRENT_TIMESTAMP
// );
//         `)

//         // shift table 
//         await db.execute(`

//             CREATE TABLE IF NOT EXISTS shifts (
//     id INT AUTO_INCREMENT PRIMARY KEY,

//     shift_name VARCHAR(150) NOT NULL UNIQUE,

//     start_time TIME NOT NULL,
//     end_time TIME NOT NULL,

//     description TEXT NULL,

//     status ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',

//     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//         ON UPDATE CURRENT_TIMESTAMP
// );

//         `);




//         // meet link attendace
//         await db.execute(`

//             CREATE TABLE IF NOT EXISTS meet_link_attendance (
//     id INT AUTO_INCREMENT PRIMARY KEY,

//     user_id INT NOT NULL,
//     meet_link_id INT NOT NULL,

//     action ENUM('IN', 'OUT') NOT NULL,

//     click_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

//     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,


//     FOREIGN KEY (user_id)
//         REFERENCES users(id)
//         ON DELETE CASCADE,

//     FOREIGN KEY (meet_link_id)
//         REFERENCES meet_link(id)
//         ON DELETE CASCADE

// ) ENGINE=InnoDB;
//         `);



//         // vedio link attendace
//         await db.execute(`

//             CREATE TABLE IF NOT EXISTS video_link_attendance (
//     id INT AUTO_INCREMENT PRIMARY KEY,

//     user_id INT NOT NULL,
//     video_link_id INT NOT NULL,

//     action ENUM('IN', 'OUT') NOT NULL,

//     click_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

//     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,


//     FOREIGN KEY (user_id)
//         REFERENCES users(id)
//         ON DELETE CASCADE,

//     FOREIGN KEY (video_link_id)
//         REFERENCES video_link(id)
//         ON DELETE CASCADE

// ) ENGINE=InnoDB;    
//         `)



//         // employee attendance
//         await db.execute(`
//             CREATE TABLE IF NOT EXISTS employee_attendance (
//     id INT AUTO_INCREMENT PRIMARY KEY,

//     user_id INT NOT NULL,

//     attendance_date DATE NOT NULL,

//     status ENUM(
//         'PRESENT',
//         'ABSENT',
//         'HALF_DAY',
//         'LEAVE',
//         'HOLIDAY'
//     ) NOT NULL,

//     remark TEXT NULL,

//     marked_by INT NULL,

//     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//         ON UPDATE CURRENT_TIMESTAMP,

//     UNIQUE KEY unique_user_attendance (
//         user_id,
//         attendance_date
//     ),

//     FOREIGN KEY (user_id)
//         REFERENCES users(id)
//         ON DELETE CASCADE,

//     FOREIGN KEY (marked_by)
//         REFERENCES users(id)
//         ON DELETE SET NULL

// ) ENGINE=InnoDB;

//         `);



//         // holiday table
//         await db.execute(`
//             CREATE TABLE IF NOT EXISTS holidays (
//     id INT AUTO_INCREMENT PRIMARY KEY,

//     holiday_name VARCHAR(150) NOT NULL,

//     holiday_date DATE NOT NULL UNIQUE,

//     description TEXT NULL,

//     created_by INT NULL,

//     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//         ON UPDATE CURRENT_TIMESTAMP,

//     FOREIGN KEY (created_by)
//         REFERENCES users(id)
//         ON DELETE SET NULL

// ) ENGINE=InnoDB;

//         `);



//         // leave and half day request table
//         await db.execute(`
//            CREATE TABLE IF NOT EXISTS attendance_requests (
//     id INT AUTO_INCREMENT PRIMARY KEY,

//     user_id INT NOT NULL,

//     request_type ENUM(
//         'LEAVE',
//         'HALF_DAY'
//     ) NOT NULL,

//     from_date DATE NOT NULL,

//     to_date DATE NOT NULL,

//     reason TEXT NOT NULL,

//     status ENUM(
//         'PENDING',
//         'APPROVED',
//         'REJECTED'
//     ) DEFAULT 'PENDING',

//     admin_remark TEXT NULL,

//     reviewed_by INT NULL,

//     reviewed_at DATETIME NULL,

//     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//         ON UPDATE CURRENT_TIMESTAMP,

//     FOREIGN KEY (user_id)
//         REFERENCES users(id)
//         ON DELETE CASCADE,

//     FOREIGN KEY (reviewed_by)
//         REFERENCES users(id)
//         ON DELETE SET NULL,

//     INDEX idx_attendance_request_user (user_id),

//     INDEX idx_attendance_request_status (status)

// ) ENGINE=InnoDB;     
//         `)

//         // query status history
//         await db.execute(`
//     CREATE TABLE IF NOT EXISTS query_status_history (
//         id INT AUTO_INCREMENT PRIMARY KEY,
//         query_id INT NOT NULL,
//         user_id INT NOT NULL,
//         status VARCHAR(50) NOT NULL,

//         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//         updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//             ON UPDATE CURRENT_TIMESTAMP,

//         FOREIGN KEY (user_id)
//             REFERENCES users(id)
//             ON DELETE CASCADE,

//         FOREIGN KEY (query_id)
//             REFERENCES query(id)
//             ON DELETE CASCADE
//     );
// `);


//         // doubt table 
//         await db.execute(`CREATE TABLE IF NOT EXISTS doubt(
//             id INT AUTO_INCREMENT PRIMARY KEY,
//             doubt TEXT,
//             user_id INT NOT NULL,
//             created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//             updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//                 ON UPDATE CURRENT_TIMESTAMP,
//             FOREIGN KEY (user_id)
//                 REFERENCES users(id)
//                 ON DELETE CASCADE
//             );`)

//         // doubt answer
//         await db.execute(`CREATE TABLE IF NOT EXISTS doubt_answer(
//             id INT AUTO_INCREMENT PRIMARY KEY,
//             user_id INT NOT NULL,
//             doubt_id INT NOT NULL,
//             doubt_answer TEXT,
//             FOREIGN KEY (user_id)
//                 REFERENCES users(id)
//                 ON DELETE CASCADE,
//             FOREIGN KEY (doubt_id)
//                 REFERENCES doubt(id)
//                 ON DELETE CASCADE
//             )`);

//         // doubt slot
//         await db.execute(`
//             CREATE TABLE IF NOT EXISTS doubt_slot (

//             id INT AUTO_INCREMENT PRIMARY KEY,

//             slot_name VARCHAR(100) NOT NULL,

//             start_time TIME NULL,

//             end_time TIME NULL,

//             is_all_time BOOLEAN DEFAULT FALSE,

//             is_active BOOLEAN DEFAULT TRUE,

//             created_by INT NOT NULL,

//             created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//             updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//                 ON UPDATE CURRENT_TIMESTAMP,

//             FOREIGN KEY (created_by)
//                 REFERENCES users(id)
//                 ON DELETE CASCADE

//             )`);


//         // batch table

//         await db.execute(`
// CREATE TABLE IF NOT EXISTS batch (
//     id INT AUTO_INCREMENT PRIMARY KEY,
//     batch_name VARCHAR(100) NOT NULL UNIQUE,
//     is_active BOOLEAN DEFAULT TRUE,
//     created_by INT NOT NULL,
//     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//         ON UPDATE CURRENT_TIMESTAMP,

//     FOREIGN KEY (created_by)
//         REFERENCES users(id)
//         ON DELETE CASCADE
// )            
//             `)

//         // -- =========================================
//         //     --1. MAIN OBSERVATION TABLE
//         // -- =========================================

//         await db.execute(`


// CREATE TABLE IF NOT EXISTS ai_observation_runs (

//     id INT AUTO_INCREMENT PRIMARY KEY,

//     user_id INT NOT NULL,

//     query_id INT NULL,

//     employee_id VARCHAR(50) NOT NULL,

//     assignment_id VARCHAR(100) NOT NULL,

//     ai_platform_1 VARCHAR(50) NOT NULL,

//     ai_platform_2 VARCHAR(50) NOT NULL,

//     -- SECTION B

//     exact_search_query TEXT NOT NULL,

//     response_language VARCHAR(50) NOT NULL,

//     observation_date DATE NOT NULL,

//     observation_time TIME NOT NULL,

//     search_session VARCHAR(100),

//     ai_answer_format VARCHAR(100),

//     -- SECTION D

//     system_suggested_action VARCHAR(100),

//     candidate_final_action VARCHAR(100),

//     comparison_outcome TEXT,

//     -- SECTION E

//     research_reference_number VARCHAR(100),

//     nature_of_research VARCHAR(150),

//     search_objective VARCHAR(150),

//     industry_sector VARCHAR(150),

//     subject_of_analysis VARCHAR(150),

//     primary_ai_platform VARCHAR(50),

//     secondary_ai_platform VARCHAR(50),

//     research_question TEXT,

//     observation_confirmed BOOLEAN DEFAULT FALSE,

//     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//         ON UPDATE CURRENT_TIMESTAMP,

//     FOREIGN KEY (user_id)
//         REFERENCES users(id)
//         ON DELETE CASCADE,

//     FOREIGN KEY (query_id)
//         REFERENCES query(id)
//         ON DELETE SET NULL,

//     INDEX idx_observation_user (user_id),

//     INDEX idx_observation_assignment (assignment_id)

// ) ENGINE=InnoDB;


//             `)


//         // -- =========================================
//         // -- 2. AI PLATFORM RESPONSES
//         // -- =========================================

//         await db.execute(`


// CREATE TABLE IF NOT EXISTS ai_observation_platform_responses (

//     id INT AUTO_INCREMENT PRIMARY KEY,

//     observation_id INT NOT NULL,

//     platform_name VARCHAR(50) NOT NULL,

//     recommendations_provided BOOLEAN DEFAULT FALSE,

//     ai_answer_summary TEXT NOT NULL,

//     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//         ON UPDATE CURRENT_TIMESTAMP,

//     FOREIGN KEY (observation_id)
//         REFERENCES ai_observation_runs(id)
//         ON DELETE CASCADE,

//     UNIQUE KEY unique_observation_platform (
//         observation_id,
//         platform_name
//     )

// ) ENGINE=InnoDB;


//                 `)


//         // -- =========================================
//         // -- 3. AI RECOMMENDATIONS
//         // -- =========================================

//         await db.execute(`


// CREATE TABLE IF NOT EXISTS ai_observation_recommendations (

//     id INT AUTO_INCREMENT PRIMARY KEY,

//     platform_response_id INT NOT NULL,

//     recommendation_name VARCHAR(255) NOT NULL,

//     display_order INT NOT NULL DEFAULT 1,

//     recommendation_reason TEXT,

//     cited_website_url TEXT,

//     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//         ON UPDATE CURRENT_TIMESTAMP,

//     FOREIGN KEY (platform_response_id)
//         REFERENCES ai_observation_platform_responses(id)
//         ON DELETE CASCADE,

//     INDEX idx_platform_response (
//         platform_response_id
//     )

// ) ENGINE=InnoDB;


//                     `)





//         // ========================================
//         // DYNAMIC FORM BUILDER TABLES
//         // ========================================

//         // 1. MAIN FORM TABLE

//         await db.execute(`
//     CREATE TABLE IF NOT EXISTS dynamic_forms (

//         id INT AUTO_INCREMENT PRIMARY KEY,

//         title VARCHAR(255) NOT NULL,

//         description TEXT NULL,

//         status ENUM(
//             'DRAFT',
//             'PUBLISHED',
//             'ARCHIVED'
//         ) NOT NULL DEFAULT 'DRAFT',

//         created_by INT NOT NULL,

//         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//         updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//             ON UPDATE CURRENT_TIMESTAMP,

//         FOREIGN KEY (created_by)
//             REFERENCES users(id)
//             ON DELETE RESTRICT,

//         INDEX idx_dynamic_form_status (status),
//         INDEX idx_dynamic_form_creator (created_by)

//     ) ENGINE=InnoDB;
// `);


//         // 2. FORM SECTIONS TABLE

//         await db.execute(`
//     CREATE TABLE IF NOT EXISTS dynamic_form_sections (

//         id INT AUTO_INCREMENT PRIMARY KEY,

//         form_id INT NOT NULL,

//         section_title VARCHAR(255) NOT NULL,

//         section_description TEXT NULL,

//         sort_order INT NOT NULL DEFAULT 1,

//         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//         updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//             ON UPDATE CURRENT_TIMESTAMP,

//         FOREIGN KEY (form_id)
//             REFERENCES dynamic_forms(id)
//             ON DELETE CASCADE,

//         INDEX idx_form_sections (form_id, sort_order)

//     ) ENGINE=InnoDB;
// `);


//         // 3. FORM FIELDS TABLE

//         await db.execute(`
//     CREATE TABLE IF NOT EXISTS dynamic_form_fields (

//         id INT AUTO_INCREMENT PRIMARY KEY,

//         form_id INT NOT NULL,

//         section_id INT NOT NULL,

//         label VARCHAR(255) NOT NULL,

//         field_name VARCHAR(150) NOT NULL,

//         field_type ENUM(
//             'text',
//             'textarea',
//             'number',
//             'email',
//             'date',
//             'select',
//             'checkbox',
//             'radio',
//             'file'
//         ) NOT NULL,

//         placeholder VARCHAR(255) NULL,

//         help_text TEXT NULL,

//         options JSON NULL,

//         is_required BOOLEAN NOT NULL DEFAULT FALSE,

//         accept VARCHAR(500) NULL,

//         max_files INT DEFAULT 1,

//         max_file_size_mb INT DEFAULT 10,

//         sort_order INT NOT NULL DEFAULT 1,

//         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//         updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//             ON UPDATE CURRENT_TIMESTAMP,

//         FOREIGN KEY (form_id)
//             REFERENCES dynamic_forms(id)
//             ON DELETE CASCADE,

//         FOREIGN KEY (section_id)
//             REFERENCES dynamic_form_sections(id)
//             ON DELETE CASCADE,

//         INDEX idx_form_fields (form_id, section_id, sort_order)

//     ) ENGINE=InnoDB;
// `);


//         // 4. FORM SUBMISSIONS TABLE

//         await db.execute(`
//     CREATE TABLE IF NOT EXISTS dynamic_form_submissions (

//         id INT AUTO_INCREMENT PRIMARY KEY,

//         form_id INT NOT NULL,

//         user_id INT NOT NULL,

//         form_snapshot JSON NOT NULL,

//         submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//         updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//             ON UPDATE CURRENT_TIMESTAMP,

//         FOREIGN KEY (form_id)
//             REFERENCES dynamic_forms(id)
//             ON DELETE RESTRICT,

//         FOREIGN KEY (user_id)
//             REFERENCES users(id)
//             ON DELETE RESTRICT,

//         INDEX idx_submission_form (form_id),
//         INDEX idx_submission_user (user_id),
//         INDEX idx_submission_date (submitted_at)

//     ) ENGINE=InnoDB;
// `);


//         // 5. FORM ANSWERS TABLE

//         await db.execute(`
//     CREATE TABLE IF NOT EXISTS dynamic_form_answers (

//         id INT AUTO_INCREMENT PRIMARY KEY,

//         submission_id INT NOT NULL,

//         field_id INT NULL,

//         field_snapshot JSON NOT NULL,

//         answer_value LONGTEXT NULL,

//         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//         updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//             ON UPDATE CURRENT_TIMESTAMP,

//         FOREIGN KEY (submission_id)
//             REFERENCES dynamic_form_submissions(id)
//             ON DELETE CASCADE,

//         FOREIGN KEY (field_id)
//             REFERENCES dynamic_form_fields(id)
//             ON DELETE SET NULL,

//         INDEX idx_submission_answers (submission_id),
//         INDEX idx_answer_field (field_id)

//     ) ENGINE=InnoDB;
// `);

//         console.log("Dynamic form tables created successfully.");


//         await db.execute(`


// CREATE TABLE IF NOT EXISTS dynamic_form_files (

//     id INT AUTO_INCREMENT PRIMARY KEY,

//     submission_id INT NOT NULL,

//     answer_id INT NOT NULL,

//     original_name VARCHAR(255) NOT NULL,

//     stored_name VARCHAR(255) NOT NULL,

//     mime_type VARCHAR(150),

//     file_size BIGINT NOT NULL,

//     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//     FOREIGN KEY (submission_id)
//         REFERENCES dynamic_form_submissions(id)
//         ON DELETE CASCADE,

//     FOREIGN KEY (answer_id)
//         REFERENCES dynamic_form_answers(id)
//         ON DELETE CASCADE,

//     INDEX idx_dynamic_files_submission (submission_id),
//     INDEX idx_dynamic_files_answer (answer_id)

// ) ENGINE=InnoDB;


//             `)


//         // -- ========================================
//         // -- 3. CREATE FORM VERSION HISTORY TABLE
//         // -- ========================================

//         await db.execute(`






// CREATE TABLE IF NOT EXISTS dynamic_form_versions (

//     id INT AUTO_INCREMENT PRIMARY KEY,

//     form_id INT NOT NULL,

//     version_number INT NOT NULL,

//     form_snapshot JSON NOT NULL,

//     created_by INT NOT NULL,

//     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//     UNIQUE KEY unique_form_version (
//         form_id,
//         version_number
//     ),

//     FOREIGN KEY (form_id)
//         REFERENCES dynamic_forms(id)
//         ON DELETE CASCADE,

//     FOREIGN KEY (created_by)
//         REFERENCES users(id)
//         ON DELETE RESTRICT

// ) ENGINE=InnoDB;

//                 `);

//         // ADD COLUMN

//         await addColumn("user_sessions", "remark", "VARCHAR(30)");
//         await addColumn("users_log", "reamrk", "VARCHAR(100)");
//         await addColumn("course_purchase", "status", "ENUM('PENDING','APPROVE','REJECT') DEFAULT 'PENDING'");
//         await addColumn("query", "status", "ENUM('PENDING','ASSIGNED','STARTED','CONTINUE','SUBMITTED','COMPLETED','REWORK') DEFAULT 'PENDING'");
//         await addColumn("users", "joining_date", "DATETIME");
//         await addColumn("users", "shift_id", "INT");
//         await addColumn("users", "stages_id", "INT");
//         await addColumn("users", "batch_id", "INT");
//         await addColumn("users", "actual_password", "VARCHAR(50)");
//         await addColumn("course", "pdf_file_name", "VARCHAR(255) NULL");

//         await addColumn("meet_link", "batch_id", "INT NULL");
//         await addColumn("meet_link", "course_id", "INT NULL");
//         await addColumn("meet_link", "meeting_date", "DATE NULL");
//         await addColumn("meet_link", "from_time", "TIME NULL");
//         await addColumn("meet_link", "to_time", "TIME NULL");
//         await addColumn("meet_link", "remark", "TEXT");

//         // created 
//         await addColumn("doubt_answer", "created_at", "TIMESTAMP DEFAULT CURRENT_TIMESTAMP");
//         await addColumn("doubt_answer", "updated_at", "TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP");

//         await addColumn("doubt_slot", "batch_id", "INT");

//         await addColumn("video_link", "batch_id", "INT")
//         await addColumn("video_link", "video_doc", "TEXT")
//         await addColumn("meet_link", "video_id", "INT")
//         await addColumn("ai_observation_runs", "common_products", "TEXT NULL")
//         await addColumn("ai_observation_runs", "platform_1_unique_products", "TEXT NULL")
//         await addColumn("ai_observation_runs", "platform_2_unique_products", "TEXT NULL")
//         await addColumn("ai_search_observations", "evidence_screenshot_urls", "JSON NULL")


//         await addColumn("dynamic_forms", "current_version", "INT NOT NULL DEFAULT 1")
//         await addColumn("dynamic_form_submissions", "form_version", "INT NOT NULL DEFAULT 1")


//         await addColumn(
//             "dynamic_form_submissions",
//             "query_id",
//             "INT NULL"
//         );




//         const addForeignKeyIfNotExists = async (
//             tableName,
//             constraintName,
//             sql
//         ) => {
//             const [rows] = await db.execute(
//                 `SELECT CONSTRAINT_NAME
//          FROM information_schema.TABLE_CONSTRAINTS
//          WHERE CONSTRAINT_SCHEMA = DATABASE()
//          AND TABLE_NAME = ?
//          AND CONSTRAINT_NAME = ?
//          AND CONSTRAINT_TYPE = 'FOREIGN KEY'`,
//                 [tableName, constraintName]
//             );

//             if (rows.length === 0) {
//                 await db.execute(sql);
//                 console.log(`${constraintName} created successfully.`);
//             } else {
//                 console.log(`${constraintName} already exists.`);
//             }
//         };



//         // USERS BATCH FOREIGN KEY
//         await addForeignKeyIfNotExists(
//             "users",
//             "fk_users_batch",
//             `ALTER TABLE users
//      ADD CONSTRAINT fk_users_batch
//      FOREIGN KEY (batch_id)
//      REFERENCES batch(id)
//      ON DELETE SET NULL`
//         );


//         await addForeignKeyIfNotExists(
//             "dynamic_form_submissions",
//             "fk_dynamic_submission_query",
//             `
//     ALTER TABLE dynamic_form_submissions
//     ADD CONSTRAINT fk_dynamic_submission_query
//     FOREIGN KEY (query_id)
//     REFERENCES \`query\`(id)
//     ON DELETE SET NULL
//     `
//         );

//         // MEET LINK BATCH FOREIGN KEY
//         await addForeignKeyIfNotExists(
//             "meet_link",
//             "fk_meet_link_batch",
//             `ALTER TABLE meet_link
//      ADD CONSTRAINT fk_meet_link_batch
//      FOREIGN KEY (batch_id)
//      REFERENCES batch(id)
//      ON DELETE RESTRICT`
//         );

//         // MEET LINK COURSE FOREIGN KEY
//         await addForeignKeyIfNotExists(
//             "meet_link",
//             "fk_meet_link_course",
//             `ALTER TABLE meet_link
//      ADD CONSTRAINT fk_meet_link_course
//      FOREIGN KEY (course_id)
//      REFERENCES course(id)
//      ON DELETE RESTRICT`
//         );


//         // DOUBT SLOT FOREIGN KEY
//         await addForeignKeyIfNotExists(
//             "doubt_slot",
//             "fk_doubt_slot",
//             `ALTER TABLE doubt_slot
//                 ADD CONSTRAINT fk_doubt_slot
//                 FOREIGN KEY (batch_id)
//                 REFERENCES batch(id)
//                 ON DELETE RESTRICT`
//         );


//         // video link foreign key with batch
//         await addForeignKeyIfNotExists(
//             "video_link",
//             "fk_video_link",
//             `ALTER TABLE video_link
//                 ADD CONSTRAINT fk_video_link
//                 FOREIGN KEY (batch_id)
//                 REFERENCES batch(id)
//                 ON DELETE RESTRICT`
//         );


//         // meeet link foreign key with video link
//         await addForeignKeyIfNotExists(
//             "meet_link",
//             "fk_meet_link",
//             `ALTER TABLE meet_link
//                 ADD CONSTRAINT fk_meet_link
//                 FOREIGN KEY (video_id)
//                 REFERENCES video_link(id)
//                 ON DELETE RESTRICT`
//         );





//         const connection = await db.getConnection();

//         connection.release();

//         app.listen(PORT, () => {
//             console.log(
//                 `Server running at http://localhost:${PORT}`
//             );

//             console.log(
//                 `Swagger: http://localhost:${PORT}/api-docs`
//             );

//             console.log(
//                 `Swagger JSON: http://localhost:${PORT}/api-docs.json`
//             );
//         });

//     } catch (error) {
//         console.error("Server failed to start:", error);

//         await db.end();

//         process.exit(1);
//     }
// }

// startServer();




import "dotenv/config";
import multer from "multer";
import express from "express";
import path from "path";
import cookieParser from "cookie-parser";
import cors from "cors";
import db from "./configs/db.js";
import authRoutes from "./routes/auth.routes.js";
import coursesRoutes from "./routes/course.routes.js";
import coursePurchase from "./routes/coursePurchase.routes.js";
import videoLInkRoutes from "./routes/video_link.routes.js";
import questionRoutes from "./routes/question.routes.js";
import meetLinkRoutes from "./routes/meet_link.routes.js";
import meetLogRoutes from "./routes/meetLinkLog.routes.js";
import answerRoutes from "./routes/answer.routes.js";
import { addColumn } from "./utils/manageColumns.js";
import breakRoutes from "./routes/break.routes.js";
import userReportRoutes from "./routes/userReport.routes.js";
import googleLinkRoutes from "./routes/googleLink.routes.js";
import googleFormResultRoutes from "./routes/googleFormResult.routes.js";
import queryRoutes from "./routes/query.routes.js";
import aiSearchObservationRoutes from "./routes/aiSearchObservation.routes.js";



import stageRoutes from "./routes/stage.routes.js";
import shiftRoutes from "./routes/shift.routes.js";
import meetLinkAttendanceRoutes from "./routes/meetLinkAttendance.routes.js";
import videoLinkAttendanceRoutes from "./routes/videoLinkAttendance.routes.js";

import attendanceRoutes from "./routes/attendance.routes.js";

// new
import doubtRoutes from "./routes/doubt.routes.js";
import batchRoutes from "./routes/batch.routes.js";




import aiObservationComparisonRoutes
    from "./routes/aiObservationComparison.routes.js";



import dynamicFormRoutes from "./routes/dynamicForm.routes.js";



import dynamicFormReportScheduleRoutes from "./routes/dynamicFormReportSchedule.routes.js";

const app = express();

const PORT = process.env.PORT || 3000;


// ========================================
// MIDDLEWARES
// ========================================

app.use(express.json());

app.use(
    express.urlencoded({
        extended: true
    })
);

app.use(cookieParser());

app.use(
    cors({
        origin: [process.env.CLIENT_URL, "http://localhost:5173", "http://localhost:3001", "https://jewelry-chi-silk.vercel.app", "https://admin-jewellery.vercel.app", "https://jewelerry.netlify.app", "https://admin-nursery.vercel.app", "https://shubham-nursery.onrender.com", "https://doworkdesk.in"],
        credentials: true
    })
);



// ========================================
// STATIC UPLOADS
// STATIC UPLOADS
// ========================================

// Static uploads folder
app.use(
    "/uploads",
    express.static(path.join(process.cwd(), "uploads"))
);



// API
app.use("/api/auth", authRoutes)//
app.use("/api/meet_link", meetLinkRoutes)//
app.use("/api/meet_link_log", meetLogRoutes)//
app.use("/api/course", coursesRoutes)//
app.use("/api/course_purchase", coursePurchase)//
app.use("/api/video_link", videoLInkRoutes)//
app.use("/api/question", questionRoutes)//
app.use("/api/answer", answerRoutes)//
app.use("/api/break", breakRoutes);//
app.use("/api/google_link", googleLinkRoutes)//
app.use(
    "/api/google_form_result",
    googleFormResultRoutes
);


app.use("/api/report", userReportRoutes);//
app.use("/api/query", queryRoutes);

app.use("/api/stages", stageRoutes);
app.use("/api/shifts", shiftRoutes);
app.use(
    "/api/meet-link-attendance",
    meetLinkAttendanceRoutes
);
app.use(
    "/api/video-link-attendance",
    videoLinkAttendanceRoutes
);
app.use("/api/attendance", attendanceRoutes);



app.use("/api/doubt", doubtRoutes);
app.use("/api/batch", batchRoutes);

// NEW
app.use(
    "/api/ai-observation-comparisons",
    aiObservationComparisonRoutes
);


app.use(
    "/api/ai-search-observations",
    aiSearchObservationRoutes
);



app.use(
    "/api/dynamic-forms",
    dynamicFormRoutes
);



app.use(
    "/api/dynamic-form-report-schedules",
    dynamicFormReportScheduleRoutes
);

// ========================================
// ERROR HANDLER
// ========================================

// app.use((err, req, res, next) => {

//     if (err instanceof multer.MulterError) {
//         return res.status(
//             err.code === "LIMIT_FILE_SIZE"
//                 ? 413
//                 : 400
//         ).json({
//             success: false,
//             message: err.message,
//             code: err.code
//         });
//     }

//     return res.status(500).json({
//         success: false,

//         message:
//             err.message ||
//             "Something went wrong"
//     });
// });



app.use((err, req, res, next) => {

    console.error("Global Error:", err);

    if (err instanceof multer.MulterError) {

        return res.status(
            err.code === "LIMIT_FILE_SIZE" ? 413 : 400
        ).json({
            success: false,
            message: err.message,
            code: err.code
        });

    }

    if (err.message === "Unsupported file type.") {

        return res.status(400).json({
            success: false,
            message: err.message
        });

    }

    return res.status(500).json({
        success: false,
        message: err.message || "Something went wrong."
    });

});




// ========================================
// START SERVERs
// ========================================

async function startServer() {
    try {




        // ========================================
        // DATABASE DEBUG
        // ========================================

        const [dbInfo] = await db.query(
            "SELECT DATABASE() AS database_name"
        );

        // user table
        await db.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(150),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                image_url VARCHAR(500),
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                role ENUM('USER','ADMIN','EMPLOYEES') NOT NULL DEFAULT 'USER',
                is_deactive BOOLEAN NOT NULL DEFAULT FALSE,
                otp_expiry DATETIME,
                password VARCHAR(250) NOT NULL,
                otp VARCHAR(6),
                otp_verify BOOLEAN NOT NULL DEFAULT FALSE,
                phone VARCHAR(10),
                token VARCHAR(250)
            )
        `);



        await db.query(`
    CREATE TABLE IF NOT EXISTS user_sessions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        login_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        logout_time DATETIME DEFAULT NULL,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

        INDEX idx_user_session_date (user_id, login_time),

        FOREIGN KEY (user_id)
            REFERENCES users(id)
            ON DELETE CASCADE
    ) ENGINE=InnoDB;
        `);


        // ========================================
        // USER BREAK TABLE
        // ========================================

        await db.execute(`
    CREATE TABLE IF NOT EXISTS user_breaks (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        start_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        end_time DATETIME DEFAULT NULL,
        duration_minutes INT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ON UPDATE CURRENT_TIMESTAMP,

        active_user_id INT GENERATED ALWAYS AS (
            CASE WHEN end_time IS NULL THEN user_id ELSE NULL END
        ) STORED,

        UNIQUE KEY unique_active_break (active_user_id),
        INDEX idx_user_breaks_user_date (user_id, start_time)
    ) ENGINE=InnoDB;
        `);
        // question table
        await db.query(`
            CREATE TABLE IF NOT EXISTS question (
                id INT AUTO_INCREMENT PRIMARY KEY,
                question TEXT NOT NULL,
                options TEXT NOT NULL,
                answer VARCHAR(2),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

        // answer table
        await db.query(`
            CREATE TABLE IF NOT EXISTS answer (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                question_id INT NOT NULL,
                user_answer VARCHAR(5),
                question_answer BOOLEAN NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,                
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id)
                REFERENCES users(id)
                ON DELETE CASCADE,
                FOREIGN KEY (question_id)
                REFERENCES question(id)
                ON DELETE CASCADE
            )
        `);


        // user log track
        await db.query(`
            CREATE TABLE IF NOT EXISTS users_log (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id)
                REFERENCES users(id)
                ON DELETE CASCADE
            )
        `);




        // ifarme table for video 
        await db.query(`
            CREATE TABLE IF NOT EXISTS video_link (
                id INT AUTO_INCREMENT PRIMARY KEY,
                link TEXT NOT NULL,
                description TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);




        // Meet Link
        await db.query(`
            CREATE TABLE IF NOT EXISTS meet_link (
                id INT AUTO_INCREMENT PRIMARY KEY,
                meet_link TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

        // google form link 
        await db.query(`
            CREATE TABLE IF NOT EXISTS google_form_link (
                id INT AUTO_INCREMENT PRIMARY KEY,
                google_form_link TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);


        // meet link click
        await db.query(`
            CREATE TABLE IF NOT EXISTS meet_link_click (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                meet_link_id INT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id)
                REFERENCES users(id)
                ON DELETE CASCADE,
                FOREIGN KEY (meet_link_id)
                REFERENCES meet_link(id)
                ON DELETE CASCADE
            )
        `);


        // Course Create
        await db.query(`
            CREATE TABLE IF NOT EXISTS course (
                id INT AUTO_INCREMENT PRIMARY KEY,
                image_url VARCHAR(250), 
                title VARCHAR(250),
                description TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);


        // Course Purchase
        await db.query(`
            CREATE TABLE IF NOT EXISTS course_purchase (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                course_id INT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id)
                REFERENCES users(id)
                ON DELETE CASCADE,
                FOREIGN KEY (course_id)
                REFERENCES course(id)
                ON DELETE CASCADE
            )
        `);



        // google form result
        await db.query(`
    CREATE TABLE IF NOT EXISTS google_form_result (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        google_form_link_id INT NOT NULL,
        total_questions INT NOT NULL DEFAULT 0,
        attempted_questions INT NOT NULL DEFAULT 0,
        correct_answers INT NOT NULL DEFAULT 0,
        wrong_answers INT NOT NULL DEFAULT 0,
        remarks TEXT,
        evaluated_by INT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ON UPDATE CURRENT_TIMESTAMP,

        UNIQUE KEY unique_user_form (
            user_id,
            google_form_link_id
        ),

        FOREIGN KEY (user_id)
            REFERENCES users(id)
            ON DELETE CASCADE,

        FOREIGN KEY (google_form_link_id)
            REFERENCES google_form_link(id)
            ON DELETE CASCADE,

        FOREIGN KEY (evaluated_by)
            REFERENCES users(id)
            ON DELETE SET NULL
    ) ENGINE=InnoDB;
        `);



        // create query table 
        await db.query(`
    CREATE TABLE IF NOT EXISTS query (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT ,
        employee_id VARCHAR(50),
        assignment_id VARCHAR(50),
        assigned_category VARCHAR(50),
        subcategory VARCHAR(50),
        search_target_region VARCHAR(50),
        ai_platform_one VARCHAR(50),
        ai_platform_two VARCHAR(50),
        query TEXT,
        status ENUM(
        'PENDING',
        'ASSIGNED',
        'STARTED',
        'CONTINUE',
        'SUBMITTED',
        'COMPLETED',
        'REWORK'
        ) NOT NULL DEFAULT 'PENDING',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ON UPDATE CURRENT_TIMESTAMP,

        
        FOREIGN KEY (user_id)
            REFERENCES users(id)
            ON DELETE CASCADE
    ) ENGINE=InnoDB;
        `);

        // query answer table 
        await db.query(`
   CREATE TABLE IF NOT EXISTS ai_search_observations (
    id INT AUTO_INCREMENT PRIMARY KEY,

    user_id INT NOT NULL,
    query_id INT NOT NULL,

    -- SECTION B: Search Execution
    exact_search_query TEXT NOT NULL,
    response_language VARCHAR(50) NOT NULL,
    observation_date DATE NOT NULL,
    observation_time TIME NOT NULL,
    search_session VARCHAR(100) NULL,
    ai_answer_format VARCHAR(100) NULL,

    -- SECTION C: AI Recommendations
    recommendations_provided BOOLEAN NOT NULL DEFAULT FALSE,
    ai_answer_summary TEXT NOT NULL,

    -- SECTION D: Citations, Verification & Evidence
    cited_sources VARCHAR(30) DEFAULT 'NOT_CHECKED',
    factual_accuracy_check VARCHAR(30) DEFAULT 'NOT_CHECKED',
    source_verification_notes TEXT NULL,
    competitor_other_brand_mentions TEXT NULL,
    additional_observations TEXT NULL,
    evidence_screenshot_url TEXT NULL,

    -- Confirmation Checkbox
    observation_confirmed BOOLEAN NOT NULL DEFAULT FALSE,


    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

        FOREIGN KEY (user_id)
            REFERENCES users(id)
            ON DELETE CASCADE,

        FOREIGN KEY (query_id)
            REFERENCES query(id)
            ON DELETE CASCADE
    
);
        `);


        // Stage table 
        await db.execute(`
            CREATE TABLE IF NOT EXISTS stages (
    id INT AUTO_INCREMENT PRIMARY KEY,

    stage_name VARCHAR(150) NOT NULL UNIQUE,
    description TEXT NULL,

    status ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);
        `)

        // shift table 
        await db.execute(`
            
            CREATE TABLE IF NOT EXISTS shifts (
    id INT AUTO_INCREMENT PRIMARY KEY,

    shift_name VARCHAR(150) NOT NULL UNIQUE,

    start_time TIME NOT NULL,
    end_time TIME NOT NULL,

    description TEXT NULL,

    status ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);

        `);




        // meet link attendace
        await db.execute(`
            
            CREATE TABLE IF NOT EXISTS meet_link_attendance (
    id INT AUTO_INCREMENT PRIMARY KEY,

    user_id INT NOT NULL,
    meet_link_id INT NOT NULL,

    action ENUM('IN', 'OUT') NOT NULL,

    click_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,


    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    FOREIGN KEY (meet_link_id)
        REFERENCES meet_link(id)
        ON DELETE CASCADE

) ENGINE=InnoDB;
        `);



        // vedio link attendace
        await db.execute(`
                
            CREATE TABLE IF NOT EXISTS video_link_attendance (
    id INT AUTO_INCREMENT PRIMARY KEY,

    user_id INT NOT NULL,
    video_link_id INT NOT NULL,

    action ENUM('IN', 'OUT') NOT NULL,

    click_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,


    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    FOREIGN KEY (video_link_id)
        REFERENCES video_link(id)
        ON DELETE CASCADE

) ENGINE=InnoDB;    
        `)



        // employee attendance
        await db.execute(`
            CREATE TABLE IF NOT EXISTS employee_attendance (
    id INT AUTO_INCREMENT PRIMARY KEY,

    user_id INT NOT NULL,

    attendance_date DATE NOT NULL,

    status ENUM(
        'PRESENT',
        'ABSENT',
        'HALF_DAY',
        'LEAVE',
        'HOLIDAY'
    ) NOT NULL,

    remark TEXT NULL,

    marked_by INT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE KEY unique_user_attendance (
        user_id,
        attendance_date
    ),

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    FOREIGN KEY (marked_by)
        REFERENCES users(id)
        ON DELETE SET NULL

) ENGINE=InnoDB;
            
        `);



        // holiday table
        await db.execute(`
            CREATE TABLE IF NOT EXISTS holidays (
    id INT AUTO_INCREMENT PRIMARY KEY,

    holiday_name VARCHAR(150) NOT NULL,

    holiday_date DATE NOT NULL UNIQUE,

    description TEXT NULL,

    created_by INT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (created_by)
        REFERENCES users(id)
        ON DELETE SET NULL

) ENGINE=InnoDB;
            
        `);



        // leave and half day request table
        await db.execute(`
           CREATE TABLE IF NOT EXISTS attendance_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,

    user_id INT NOT NULL,

    request_type ENUM(
        'LEAVE',
        'HALF_DAY'
    ) NOT NULL,

    from_date DATE NOT NULL,

    to_date DATE NOT NULL,

    reason TEXT NOT NULL,

    status ENUM(
        'PENDING',
        'APPROVED',
        'REJECTED'
    ) DEFAULT 'PENDING',

    admin_remark TEXT NULL,

    reviewed_by INT NULL,

    reviewed_at DATETIME NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    FOREIGN KEY (reviewed_by)
        REFERENCES users(id)
        ON DELETE SET NULL,

    INDEX idx_attendance_request_user (user_id),

    INDEX idx_attendance_request_status (status)

) ENGINE=InnoDB;     
        `)

        // query status history
        await db.execute(`
    CREATE TABLE IF NOT EXISTS query_status_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        query_id INT NOT NULL,
        user_id INT NOT NULL,
        status VARCHAR(50) NOT NULL,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ON UPDATE CURRENT_TIMESTAMP,

        FOREIGN KEY (user_id)
            REFERENCES users(id)
            ON DELETE CASCADE,

        FOREIGN KEY (query_id)
            REFERENCES query(id)
            ON DELETE CASCADE
    );
`);


        // doubt table 
        await db.execute(`CREATE TABLE IF NOT EXISTS doubt(
            id INT AUTO_INCREMENT PRIMARY KEY,
            doubt TEXT,
            user_id INT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id)
                REFERENCES users(id)
                ON DELETE CASCADE
            );`)

        // doubt answer
        await db.execute(`CREATE TABLE IF NOT EXISTS doubt_answer(
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            doubt_id INT NOT NULL,
            doubt_answer TEXT,
            FOREIGN KEY (user_id)
                REFERENCES users(id)
                ON DELETE CASCADE,
            FOREIGN KEY (doubt_id)
                REFERENCES doubt(id)
                ON DELETE CASCADE
            )`);

        // doubt slot
        await db.execute(`
            CREATE TABLE IF NOT EXISTS doubt_slot (

            id INT AUTO_INCREMENT PRIMARY KEY,

            slot_name VARCHAR(100) NOT NULL,

            start_time TIME NULL,

            end_time TIME NULL,

            is_all_time BOOLEAN DEFAULT FALSE,

            is_active BOOLEAN DEFAULT TRUE,

            created_by INT NOT NULL,

            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                ON UPDATE CURRENT_TIMESTAMP,

            FOREIGN KEY (created_by)
                REFERENCES users(id)
                ON DELETE CASCADE

            )`);


        // batch table

        await db.execute(`
CREATE TABLE IF NOT EXISTS batch (
    id INT AUTO_INCREMENT PRIMARY KEY,
    batch_name VARCHAR(100) NOT NULL UNIQUE,
    is_active BOOLEAN DEFAULT TRUE,
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (created_by)
        REFERENCES users(id)
        ON DELETE CASCADE
)            
            `)

        // -- =========================================
        //     --1. MAIN OBSERVATION TABLE
        // -- =========================================

        await db.execute(`
            

CREATE TABLE IF NOT EXISTS ai_observation_runs (

    id INT AUTO_INCREMENT PRIMARY KEY,

    user_id INT NOT NULL,

    query_id INT NULL,

    employee_id VARCHAR(50) NOT NULL,

    assignment_id VARCHAR(100) NOT NULL,

    ai_platform_1 VARCHAR(50) NOT NULL,

    ai_platform_2 VARCHAR(50) NOT NULL,

    -- SECTION B

    exact_search_query TEXT NOT NULL,

    response_language VARCHAR(50) NOT NULL,

    observation_date DATE NOT NULL,

    observation_time TIME NOT NULL,

    search_session VARCHAR(100),

    ai_answer_format VARCHAR(100),

    -- SECTION D

    system_suggested_action VARCHAR(100),

    candidate_final_action VARCHAR(100),

    comparison_outcome TEXT,

    -- SECTION E

    research_reference_number VARCHAR(100),

    nature_of_research VARCHAR(150),

    search_objective VARCHAR(150),

    industry_sector VARCHAR(150),

    subject_of_analysis VARCHAR(150),

    primary_ai_platform VARCHAR(50),

    secondary_ai_platform VARCHAR(50),

    research_question TEXT,

    observation_confirmed BOOLEAN DEFAULT FALSE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    FOREIGN KEY (query_id)
        REFERENCES query(id)
        ON DELETE SET NULL,

    INDEX idx_observation_user (user_id),

    INDEX idx_observation_assignment (assignment_id)

) ENGINE=InnoDB;


            `)


        // -- =========================================
        // -- 2. AI PLATFORM RESPONSES
        // -- =========================================

        await db.execute(`
               

CREATE TABLE IF NOT EXISTS ai_observation_platform_responses (

    id INT AUTO_INCREMENT PRIMARY KEY,

    observation_id INT NOT NULL,

    platform_name VARCHAR(50) NOT NULL,

    recommendations_provided BOOLEAN DEFAULT FALSE,

    ai_answer_summary TEXT NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (observation_id)
        REFERENCES ai_observation_runs(id)
        ON DELETE CASCADE,

    UNIQUE KEY unique_observation_platform (
        observation_id,
        platform_name
    )

) ENGINE=InnoDB;

 
                `)


        // -- =========================================
        // -- 3. AI RECOMMENDATIONS
        // -- =========================================

        await db.execute(`
                    

CREATE TABLE IF NOT EXISTS ai_observation_recommendations (

    id INT AUTO_INCREMENT PRIMARY KEY,

    platform_response_id INT NOT NULL,

    recommendation_name VARCHAR(255) NOT NULL,

    display_order INT NOT NULL DEFAULT 1,

    recommendation_reason TEXT,

    cited_website_url TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (platform_response_id)
        REFERENCES ai_observation_platform_responses(id)
        ON DELETE CASCADE,

    INDEX idx_platform_response (
        platform_response_id
    )

) ENGINE=InnoDB;
            
                    
                    `)





        // ========================================
        // DYNAMIC FORM BUILDER TABLES
        // ========================================

        // 1. MAIN FORM TABLE

        await db.execute(`
    CREATE TABLE IF NOT EXISTS dynamic_forms (

        id INT AUTO_INCREMENT PRIMARY KEY,

        title VARCHAR(255) NOT NULL,

        description TEXT NULL,

        status ENUM(
            'DRAFT',
            'PUBLISHED',
            'ARCHIVED'
        ) NOT NULL DEFAULT 'DRAFT',

        created_by INT NOT NULL,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ON UPDATE CURRENT_TIMESTAMP,

        FOREIGN KEY (created_by)
            REFERENCES users(id)
            ON DELETE RESTRICT,

        INDEX idx_dynamic_form_status (status),
        INDEX idx_dynamic_form_creator (created_by)

    ) ENGINE=InnoDB;
`);


        // 2. FORM SECTIONS TABLE

        await db.execute(`
    CREATE TABLE IF NOT EXISTS dynamic_form_sections (

        id INT AUTO_INCREMENT PRIMARY KEY,

        form_id INT NOT NULL,

        section_title VARCHAR(255) NOT NULL,

        section_description TEXT NULL,

        sort_order INT NOT NULL DEFAULT 1,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ON UPDATE CURRENT_TIMESTAMP,

        FOREIGN KEY (form_id)
            REFERENCES dynamic_forms(id)
            ON DELETE CASCADE,

        INDEX idx_form_sections (form_id, sort_order)

    ) ENGINE=InnoDB;
`);


        // 3. FORM FIELDS TABLE

        await db.execute(`
    CREATE TABLE IF NOT EXISTS dynamic_form_fields (

        id INT AUTO_INCREMENT PRIMARY KEY,

        form_id INT NOT NULL,

        section_id INT NOT NULL,

        label VARCHAR(255) NOT NULL,

        field_name VARCHAR(150) NOT NULL,

        field_type ENUM(
            'text',
            'textarea',
            'number',
            'email',
            'date',
            'select',
            'checkbox',
            'radio',
            'file'
        ) NOT NULL,

        placeholder VARCHAR(255) NULL,

        help_text TEXT NULL,

        options JSON NULL,

        is_required BOOLEAN NOT NULL DEFAULT FALSE,

        accept VARCHAR(500) NULL,

        max_files INT DEFAULT 1,

        max_file_size_mb INT DEFAULT 10,

        sort_order INT NOT NULL DEFAULT 1,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ON UPDATE CURRENT_TIMESTAMP,

        FOREIGN KEY (form_id)
            REFERENCES dynamic_forms(id)
            ON DELETE CASCADE,

        FOREIGN KEY (section_id)
            REFERENCES dynamic_form_sections(id)
            ON DELETE CASCADE,

        INDEX idx_form_fields (form_id, section_id, sort_order)

    ) ENGINE=InnoDB;
`);


        // 3A. REPEATABLE GROUPS TABLE
        await db.execute(`
            CREATE TABLE IF NOT EXISTS dynamic_form_repeat_groups (
                id INT AUTO_INCREMENT PRIMARY KEY,
                form_id INT NOT NULL,
                section_id INT NOT NULL,
                group_key VARCHAR(100) NOT NULL,
                group_label VARCHAR(150) NOT NULL,
                add_button_label VARCHAR(100) DEFAULT 'Add More',
                min_items INT NOT NULL DEFAULT 0,
                max_items INT NOT NULL DEFAULT 20,
                sort_order INT NOT NULL DEFAULT 1,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                UNIQUE KEY unique_form_repeat_group_key (form_id, group_key),
                FOREIGN KEY (form_id) REFERENCES dynamic_forms(id) ON DELETE CASCADE,
                FOREIGN KEY (section_id) REFERENCES dynamic_form_sections(id) ON DELETE CASCADE,
                INDEX idx_repeat_group_section (section_id, sort_order)
            ) ENGINE=InnoDB;
        `);

        // 4. FORM SUBMISSIONS TABLE

        await db.execute(`
    CREATE TABLE IF NOT EXISTS dynamic_form_submissions (

        id INT AUTO_INCREMENT PRIMARY KEY,

        form_id INT NOT NULL,

        user_id INT NOT NULL,

        form_snapshot JSON NOT NULL,

        submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ON UPDATE CURRENT_TIMESTAMP,

        FOREIGN KEY (form_id)
            REFERENCES dynamic_forms(id)
            ON DELETE RESTRICT,

        FOREIGN KEY (user_id)
            REFERENCES users(id)
            ON DELETE RESTRICT,

        INDEX idx_submission_form (form_id),
        INDEX idx_submission_user (user_id),
        INDEX idx_submission_date (submitted_at)

    ) ENGINE=InnoDB;
`);


        // 5. FORM ANSWERS TABLE

        await db.execute(`
    CREATE TABLE IF NOT EXISTS dynamic_form_answers (

        id INT AUTO_INCREMENT PRIMARY KEY,

        submission_id INT NOT NULL,

        field_id INT NULL,

        field_snapshot JSON NOT NULL,

        answer_value LONGTEXT NULL,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ON UPDATE CURRENT_TIMESTAMP,

        FOREIGN KEY (submission_id)
            REFERENCES dynamic_form_submissions(id)
            ON DELETE CASCADE,

        FOREIGN KEY (field_id)
            REFERENCES dynamic_form_fields(id)
            ON DELETE SET NULL,

        INDEX idx_submission_answers (submission_id),
        INDEX idx_answer_field (field_id)

    ) ENGINE=InnoDB;
`);

        console.log("Dynamic form tables created successfully.");


        await db.execute(`
            

CREATE TABLE IF NOT EXISTS dynamic_form_files (

    id INT AUTO_INCREMENT PRIMARY KEY,

    submission_id INT NOT NULL,

    answer_id INT NOT NULL,

    original_name VARCHAR(255) NOT NULL,

    stored_name VARCHAR(255) NOT NULL,

    mime_type VARCHAR(150),

    file_size BIGINT NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (submission_id)
        REFERENCES dynamic_form_submissions(id)
        ON DELETE CASCADE,

    FOREIGN KEY (answer_id)
        REFERENCES dynamic_form_answers(id)
        ON DELETE CASCADE,

    INDEX idx_dynamic_files_submission (submission_id),
    INDEX idx_dynamic_files_answer (answer_id)

) ENGINE=InnoDB;


            `)


        // -- ========================================
        // -- 3. CREATE FORM VERSION HISTORY TABLE
        // -- ========================================

        await db.execute(`
                





CREATE TABLE IF NOT EXISTS dynamic_form_versions (

    id INT AUTO_INCREMENT PRIMARY KEY,

    form_id INT NOT NULL,

    version_number INT NOT NULL,

    form_snapshot JSON NOT NULL,

    created_by INT NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY unique_form_version (
        form_id,
        version_number
    ),

    FOREIGN KEY (form_id)
        REFERENCES dynamic_forms(id)
        ON DELETE CASCADE,

    FOREIGN KEY (created_by)
        REFERENCES users(id)
        ON DELETE RESTRICT

) ENGINE=InnoDB;
                
                `);




        await db.execute(`
                    

                    CREATE TABLE IF NOT EXISTS dynamic_form_report_schedules (
    id INT AUTO_INCREMENT PRIMARY KEY,

    form_id INT NOT NULL,

    user_id INT,

    created_by INT NOT NULL,

    duration_value INT NOT NULL,

    duration_unit ENUM(
        'SECONDS',
        'MINUTES',
        'HOURS',
        'DAYS'
    ) NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY unique_form_schedule (form_id),

    FOREIGN KEY (form_id)
        REFERENCES dynamic_forms(id)
        ON DELETE CASCADE,

    FOREIGN KEY (created_by)
        REFERENCES users(id)
        ON DELETE RESTRICT,
    
    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE RESTRICT

) ENGINE=InnoDB;
                    
                    `)

        // ADD COLUMN


        const [result] = await db.query(
            `SHOW COLUMNS FROM query LIKE ?`,
            ["ai_platform_one"]
        );

        if (result.length === 0) {
            await db.execute(`
            ALTER TABLE query
            RENAME COLUMN ai_platform TO ai_platform_one;
            `)
        }
        await addColumn("query", "ai_platform_two", "VARCHAR(50)");
        await addColumn("dynamic_form_report_schedules", "user_id", "INT");
        await addColumn("user_sessions", "remark", "VARCHAR(30)");
        await addColumn("users_log", "reamrk", "VARCHAR(100)");
        await addColumn("course_purchase", "status", "ENUM('PENDING','APPROVE','REJECT') DEFAULT 'PENDING'");
        await addColumn("query", "status", "ENUM('PENDING','ASSIGNED','STARTED','CONTINUE','SUBMITTED','COMPLETED','REWORK') DEFAULT 'PENDING'");
        await addColumn("users", "joining_date", "DATETIME");
        await addColumn("users", "shift_id", "INT");
        await addColumn("users", "stages_id", "INT");
        await addColumn("users", "batch_id", "INT");
        await addColumn("users", "actual_password", "VARCHAR(50)");
        await addColumn("course", "pdf_file_name", "VARCHAR(255) NULL");

        await addColumn("meet_link", "batch_id", "INT NULL");
        await addColumn("meet_link", "course_id", "INT NULL");
        await addColumn("meet_link", "meeting_date", "DATE NULL");
        await addColumn("meet_link", "from_time", "TIME NULL");
        await addColumn("meet_link", "to_time", "TIME NULL");
        await addColumn("meet_link", "remark", "TEXT");

        // created 
        await addColumn("doubt_answer", "created_at", "TIMESTAMP DEFAULT CURRENT_TIMESTAMP");
        await addColumn("doubt_answer", "updated_at", "TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP");

        await addColumn("doubt_slot", "batch_id", "INT");

        await addColumn("video_link", "batch_id", "INT")
        await addColumn("video_link", "video_doc", "TEXT")
        await addColumn("meet_link", "video_id", "INT")
        await addColumn("ai_observation_runs", "common_products", "TEXT NULL")
        await addColumn("ai_observation_runs", "platform_1_unique_products", "TEXT NULL")
        await addColumn("ai_observation_runs", "platform_2_unique_products", "TEXT NULL")
        await addColumn("ai_search_observations", "evidence_screenshot_urls", "JSON NULL")


        await addColumn("dynamic_form_fields", "repeat_group_id", "INT NULL");
        await addColumn("dynamic_form_submissions", "status", "ENUM('DRAFT','SUBMITTED') NOT NULL DEFAULT 'SUBMITTED'");
        await addColumn("dynamic_form_submissions", "draft_saved_at", "DATETIME NULL");
        await db.execute(`ALTER TABLE dynamic_form_submissions MODIFY COLUMN submitted_at TIMESTAMP NULL DEFAULT NULL`);

        await addColumn("dynamic_forms", "current_version", "INT NOT NULL DEFAULT 1")
        await addColumn("dynamic_form_submissions", "form_version", "INT NOT NULL DEFAULT 1")


        // await addColumn("users", "stage_joining_date", "DATETIME")
        await addColumn("users", "stage_joining_date", "DATETIME");


        await addColumn(
            "dynamic_form_submissions",
            "query_id",
            "INT NULL"
        );




        const addForeignKeyIfNotExists = async (
            tableName,
            constraintName,
            sql
        ) => {
            const [rows] = await db.execute(
                `SELECT CONSTRAINT_NAME
         FROM information_schema.TABLE_CONSTRAINTS
         WHERE CONSTRAINT_SCHEMA = DATABASE()
         AND TABLE_NAME = ?
         AND CONSTRAINT_NAME = ?
         AND CONSTRAINT_TYPE = 'FOREIGN KEY'`,
                [tableName, constraintName]
            );

            if (rows.length === 0) {
                await db.execute(sql);
                console.log(`${constraintName} created successfully.`);
            } else {
                console.log(`${constraintName} already exists.`);
            }
        };



        await addForeignKeyIfNotExists(
            "dynamic_form_fields",
            "fk_dynamic_field_repeat_group",
            `ALTER TABLE dynamic_form_fields
             ADD CONSTRAINT fk_dynamic_field_repeat_group
             FOREIGN KEY (repeat_group_id)
             REFERENCES dynamic_form_repeat_groups(id)
             ON DELETE SET NULL`
        );

        // USERS BATCH FOREIGN KEY
        await addForeignKeyIfNotExists(
            "users",
            "fk_users_batch",
            `ALTER TABLE users
     ADD CONSTRAINT fk_users_batch
     FOREIGN KEY (batch_id)
     REFERENCES batch(id)
     ON DELETE SET NULL`
        );


        await addForeignKeyIfNotExists(
            "dynamic_form_submissions",
            "fk_dynamic_submission_query",
            `
    ALTER TABLE dynamic_form_submissions
    ADD CONSTRAINT fk_dynamic_submission_query
    FOREIGN KEY (query_id)
    REFERENCES \`query\`(id)
    ON DELETE SET NULL
    `
        );

        // MEET LINK BATCH FOREIGN KEY
        await addForeignKeyIfNotExists(
            "meet_link",
            "fk_meet_link_batch",
            `ALTER TABLE meet_link
     ADD CONSTRAINT fk_meet_link_batch
     FOREIGN KEY (batch_id)
     REFERENCES batch(id)
     ON DELETE RESTRICT`
        );

        // MEET LINK COURSE FOREIGN KEY
        await addForeignKeyIfNotExists(
            "meet_link",
            "fk_meet_link_course",
            `ALTER TABLE meet_link
     ADD CONSTRAINT fk_meet_link_course
     FOREIGN KEY (course_id)
     REFERENCES course(id)
     ON DELETE RESTRICT`
        );


        // DOUBT SLOT FOREIGN KEY
        await addForeignKeyIfNotExists(
            "doubt_slot",
            "fk_doubt_slot",
            `ALTER TABLE doubt_slot
                ADD CONSTRAINT fk_doubt_slot
                FOREIGN KEY (batch_id)
                REFERENCES batch(id)
                ON DELETE RESTRICT`
        );


        // video link foreign key with batch
        await addForeignKeyIfNotExists(
            "video_link",
            "fk_video_link",
            `ALTER TABLE video_link
                ADD CONSTRAINT fk_video_link
                FOREIGN KEY (batch_id)
                REFERENCES batch(id)
                ON DELETE RESTRICT`
        );


        // meeet link foreign key with video link
        await addForeignKeyIfNotExists(
            "meet_link",
            "fk_meet_link",
            `ALTER TABLE meet_link
                ADD CONSTRAINT fk_meet_link
                FOREIGN KEY (video_id)
                REFERENCES video_link(id)
                ON DELETE RESTRICT`
        );





        const connection = await db.getConnection();

        connection.release();

        app.listen(PORT, () => {
            console.log(
                `Server running at http://localhost:${PORT}`
            );

            console.log(
                `Swagger: http://localhost:${PORT}/api-docs`
            );

            console.log(
                `Swagger JSON: http://localhost:${PORT}/api-docs.json`
            );
        });

    } catch (error) {
        console.error("Server failed to start:", error);

        await db.end();

        process.exit(1);
    }
}

startServer();