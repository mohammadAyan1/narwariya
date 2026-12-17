import db, {
    getHealthyConnection,
    safeRollback,
    releaseConnection
} from "../configs/db.js";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken";



const isWithinAssignedShift = (startTime, endTime) => {
    const now = new Date();

    const indiaTime = new Date(
        now.toLocaleString("en-US", {
            timeZone: "Asia/Kolkata"
        })
    );

    const currentMinutes =
        indiaTime.getHours() * 60 + indiaTime.getMinutes();

    const [startHour, startMinute] = startTime.split(":").map(Number);
    const [endHour, endMinute] = endTime.split(":").map(Number);

    const startMinutes = startHour * 60 + startMinute;
    const endMinutes = endHour * 60 + endMinute;

    // Normal shift
    if (startMinutes < endMinutes) {
        return (
            currentMinutes >= startMinutes &&
            currentMinutes <= endMinutes
        );
    }

    // Overnight shift (e.g. 10 PM to 6 AM)
    return (
        currentMinutes >= startMinutes ||
        currentMinutes <= endMinutes
    );
};


export const registerUser = async (req, res) => {
    try {
        const { name, phone, email, password } = req.body;

        if (!name || !phone || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, phone and password are required."
            });
        }

        const normalizedEmail = email?.trim().toLowerCase() || null;
        const normalizedPhone = String(phone).trim();

        if (!/^\d{10}$/.test(normalizedPhone)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid 10-digit phone number."
            });
        }

        // Check duplicate email and phone
        const conditions = ["phone = ?"];
        const values = [normalizedPhone];

        if (normalizedEmail) {
            conditions.push("email = ?");
            values.push(normalizedEmail);
        }

        const [existingUsers] = await db.execute(
            `SELECT id, email, phone FROM users
             WHERE ${conditions.join(" OR ")}
             LIMIT 1`,
            values
        );

        if (existingUsers.length > 0) {
            const existingUser = existingUsers[0];

            if (existingUser.phone === normalizedPhone) {
                return res.status(409).json({
                    success: false,
                    message: "Phone number already registered."
                });
            }

            if (
                normalizedEmail &&
                existingUser.email?.toLowerCase() === normalizedEmail
            ) {
                return res.status(409).json({
                    success: false,
                    message: "Email already registered."
                });
            }
        }

        // Optional image
        const file = req.files?.[0] || null;
        const filePath = file
            ? `/uploads/${file.filename}`
            : null;

        const hashedPassword = await bcrypt.hash(password, 10);

        const [result] = await db.execute(
            `INSERT INTO users
            (name, phone, email, password, image_url, otp_verify,actual_password)
            VALUES (?, ?, ?, ?, ?, 1, ?)`,
            [
                name.trim(),
                normalizedPhone,
                normalizedEmail,
                hashedPassword,
                filePath,
                password
            ]
        );

        return res.status(201).json({
            success: true,
            message: "User registered successfully.",
            user_id: result.insertId
        });

    } catch (error) {
        console.error("Register Error:", error);

        return res.status(500).json({
            success: false,
            message: "Registration failed."
        });
    }
};

// Bulk register by admin
export const bulkRegisterUsers = async (req, res) => {
    try {
        const { users } = req.body;

        // Validate array
        if (!Array.isArray(users) || users.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide users array."
            });
        }

        const results = {
            total: users.length,
            successful: 0,
            failed: 0,
            insertedUsers: [],
            failedUsers: []
        };

        // Process users one by one
        for (let i = 0; i < users.length; i++) {
            try {
                const user = users[i];

                const {
                    name,
                    phone,
                    email,
                    password
                } = user;

                // Required field validation
                if (!name || !phone || !password) {
                    results.failed++;

                    results.failedUsers.push({
                        row: i + 1,
                        name: name || null,
                        phone: phone || null,
                        reason: "Name, phone and password are required."
                    });

                    continue;
                }

                const normalizedName = String(name).trim();
                const normalizedPhone = String(phone).trim();
                const normalizedEmail = email
                    ? String(email).trim().toLowerCase()
                    : null;

                // Phone validation
                if (!/^\d{10}$/.test(normalizedPhone)) {
                    results.failed++;

                    results.failedUsers.push({
                        row: i + 1,
                        name: normalizedName,
                        phone: normalizedPhone,
                        reason: "Invalid 10-digit phone number."
                    });

                    continue;
                }

                // Email validation
                if (
                    normalizedEmail &&
                    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
                ) {
                    results.failed++;

                    results.failedUsers.push({
                        row: i + 1,
                        name: normalizedName,
                        phone: normalizedPhone,
                        reason: "Invalid email address."
                    });

                    continue;
                }

                // Check duplicate phone and email
                const conditions = ["phone = ?"];
                const values = [normalizedPhone];

                if (normalizedEmail) {
                    conditions.push("email = ?");
                    values.push(normalizedEmail);
                }

                const [existingUsers] = await db.execute(
                    `SELECT id, email, phone
                     FROM users
                     WHERE ${conditions.join(" OR ")}
                     LIMIT 1`,
                    values
                );

                if (existingUsers.length > 0) {
                    const existingUser = existingUsers[0];

                    let reason = "User already registered.";

                    if (existingUser.phone === normalizedPhone) {
                        reason = "Phone number already registered.";
                    } else if (
                        normalizedEmail &&
                        existingUser.email?.toLowerCase() === normalizedEmail
                    ) {
                        reason = "Email already registered.";
                    }

                    results.failed++;

                    results.failedUsers.push({
                        row: i + 1,
                        name: normalizedName,
                        phone: normalizedPhone,
                        reason
                    });

                    continue;
                }

                // Hash password
                const hashedPassword = await bcrypt.hash(
                    String(password),
                    10
                );

                // Insert user
                const [insertResult] = await db.execute(
                    `INSERT INTO users
                    (name, phone, email, password, image_url, otp_verify, actual_password)
                    VALUES (?, ?, ?, ?, ?, 1, ?)`,
                    [
                        normalizedName,
                        normalizedPhone,
                        normalizedEmail,
                        hashedPassword,
                        null,
                        password,
                    ]
                );

                results.successful++;

                results.insertedUsers.push({
                    row: i + 1,
                    user_id: insertResult.insertId,
                    name: normalizedName,
                    phone: normalizedPhone,
                    email: normalizedEmail
                });

            } catch (error) {
                console.error(`User row ${i + 1} Error:`, error);

                results.failed++;

                results.failedUsers.push({
                    row: i + 1,
                    name: users[i]?.name || null,
                    phone: users[i]?.phone || null,
                    reason: "Failed to register user."
                });
            }
        }

        return res.status(200).json({
            success: true,
            message: "Bulk user registration completed.",
            data: results
        });

    } catch (error) {
        console.error("Bulk Registration Error:", error);

        return res.status(500).json({
            success: false,
            message: "Bulk registration failed."
        });
    }
};


// get all user for admin
export const getAllUsers = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            search = ""
        } = req.query;

        const currentPage = Math.max(1, Number(page));
        const perPage = Math.max(1, Math.min(100, Number(limit)));
        const offset = (currentPage - 1) * perPage;

        let whereCondition = "";
        let values = [];

        // Search by name, phone and email
        if (search.trim()) {
            whereCondition = `
                WHERE name LIKE ?
                OR phone LIKE ?
                OR email LIKE ?
            `;

            const searchValue = `%${search.trim()}%`;

            values = [
                searchValue,
                searchValue,
                searchValue
            ];
        }

        // Get total users count
        const [countResult] = await db.execute(
            `SELECT COUNT(*) AS total
             FROM users
             ${whereCondition}`,
            values
        );

        const totalUsers = countResult[0].total;

        // Get users
        const [users] = await db.execute(
            `SELECT
        u.id,
        u.name,
        u.phone,
        u.email,
        u.image_url,
        u.otp_verify,
        u.role,
        u.joining_date,
        u.actual_password,
        u.is_deactive,

        -- Shift Details
        u.shift_id,
        s.shift_name,
        s.start_time,
        s.end_time,

        -- Stage Details
        u.stages_id,
        st.stage_name,

        -- Batch Details
        u.batch_id,
        b.batch_name

    FROM users AS u

    LEFT JOIN shifts AS s
        ON u.shift_id = s.id

    LEFT JOIN stages AS st
        ON u.stages_id = st.id

    LEFT JOIN batch AS b
        ON u.batch_id = b.id

    ${whereCondition}

    ORDER BY u.id DESC

    LIMIT ${perPage} OFFSET ${offset}`,
            values
        );


        return res.status(200).json({
            success: true,
            message: "Users fetched successfully.",
            data: {
                users,
                pagination: {
                    totalUsers,
                    currentPage,
                    totalPages: Math.ceil(totalUsers / perPage),
                    limit: perPage,
                    hasNextPage: currentPage < Math.ceil(totalUsers / perPage),
                    hasPrevPage: currentPage > 1
                }
            }
        });

    } catch (error) {
        console.error("Get All Users Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch users."
        });
    }
};


export const login = async (req, res) => {
    let connection;

    try {
        const { phone, password } = req.body;

        // 1. Validate required fields
        if (!phone || !password) {
            return res.status(400).json({
                success: false,
                message: "Phone and password are required."
            });
        }

        if (
            typeof password !== "string" ||
            typeof phone !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid phone or password format."
            });
        }

        const normalizedPhone = phone.trim();

        // 2. Validate phone number
        if (!/^\d{10}$/.test(normalizedPhone)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid 10-digit phone number."
            });
        }

        // 3. Check JWT secret
        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                success: false,
                message: "Server configuration error."
            });
        }



        // 4. Find user by phone
        // const [existingUsers] = await db.execute(
        //     `SELECT
        //         id,
        //         name,
        //         email,
        //         phone,
        //         password,
        //         otp_verify,
        //         image_url,
        //         role,
        //         is_deactive,
        //         joining_date
        //      FROM users
        //      WHERE phone = ?
        //      LIMIT 1`,
        //     [normalizedPhone]
        // );



        const [existingUsers] = await db.execute(
            `SELECT
        u.id,
        u.name,
        u.email,
        u.phone,
        u.password,
        u.otp_verify,
        u.image_url,
        u.role,
        u.is_deactive,
        u.joining_date,

        s.id AS shift_id,
        s.shift_name,
        s.start_time AS shift_start_time,
        s.end_time AS shift_end_time,
        s.status AS shift_status,

        st.id AS stages_id,
        st.stage_name,
        st.description AS stage_description

    FROM users u

    LEFT JOIN shifts s
        ON u.shift_id = s.id

    LEFT JOIN stages st
        ON u.stages_id = st.id

    WHERE u.phone = ?
    LIMIT 1`,
            [normalizedPhone]
        );



        // 5. Check user exists
        if (existingUsers.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found. Please check your phone number."
            });
        }

        const user = existingUsers[0];

        // 6. Check account deactivation
        if (Number(user.is_deactive) === 1) {
            return res.status(403).json({
                success: false,
                message: "Your account has been deactivated by admin."
            });
        }

        // 7. Check password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid phone number or password."
            });
        }

        // 8. Check OTP verification
        if (Number(user.otp_verify) !== 1) {
            return res.status(403).json({
                success: false,
                message: "Please verify your phone number first.",
                otp_verify: false,
                phone: user.phone
            });
        }

        // 9. Generate JWT token
        const token = jwt.sign(
            {
                id: user.id,
                phone: user.phone
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "30d"
            }
        );

        // 10. Start database transaction
        connection = await getHealthyConnection();

        await connection.beginTransaction();

        // 11. Update user token
        await connection.execute(
            `UPDATE users SET token = ? WHERE id = ?`,
            [token, user.id]
        );

        // 12. Save login history
        await connection.execute(
            `INSERT INTO users_log (user_id) VALUES (?)`,
            [user.id]
        );

        await connection.execute(
            `INSERT INTO user_sessions (user_id) VALUES (?)`,
            [user.id]
        );

        // 13. Commit transaction
        await connection.commit();

        // 14. Cookie configuration
        const isProduction = process.env.NODE_ENV === "production";

        const cookieOptions = {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            maxAge: 30 * 24 * 60 * 60 * 1000,
            path: "/"
        };

        // 15. Set HTTP-only cookie
        res.cookie("token", token, cookieOptions);

        // 16. Login successful
        return res.status(200).json({
            success: true,
            message: "Login successful.",

            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                otp_verify: Boolean(Number(user.otp_verify)),
                image_url: user.image_url,
                shift_id: user.shift_id,
                shift_name: user.shift_name,
                start_time: user.start_time,
                shift_status: user.shift_status,
                end_time: user.end_time,
                stages_id: user.stages_id,
                stage_name: user.stage_name,
                stage_description: user.stage_description
            },
            token
        });

    } catch (error) {

        // Rollback transaction
        await safeRollback(connection);

        console.error("Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Login failed. Please try again."
        });

    } finally {
        releaseConnection(connection);
    }
};


// ADMIN LOGIN AS A USER
export const adminLoginAsUser = async (req, res) => {

    let connection;

    try {

        const { user_id } = req.body;

        // Validate user ID
        if (!user_id || !Number.isInteger(Number(user_id)) || Number(user_id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid user ID is required."
            });
        }

        // Check JWT secret
        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                success: false,
                message: "Server configuration error."
            });
        }

        // Fetch user
        const [existingUsers] = await db.execute(
            `SELECT
                u.id,
                u.name,
                u.email,
                u.phone,
                u.otp_verify,
                u.image_url,
                u.role,
                u.is_deactive,
                u.joining_date,

                s.id AS shift_id,
                s.shift_name,
                s.start_time AS shift_start_time,
                s.end_time AS shift_end_time,
                s.status AS shift_status,

                st.id AS stages_id,
                st.stage_name,
                st.description AS stage_description,

                b.id AS batch_id,
                b.batch_name

            FROM users u

            LEFT JOIN shifts s
                ON u.shift_id = s.id

            LEFT JOIN stages st
                ON u.stages_id = st.id

            LEFT JOIN batch b
                ON u.batch_id = b.id

            WHERE u.id = ?

            LIMIT 1`,
            [user_id]
        );

        // Check user exists
        if (existingUsers.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const user = existingUsers[0];

        // Check account deactivation
        if (Number(user.is_deactive) === 1) {
            return res.status(403).json({
                success: false,
                message: "User account is deactivated."
            });
        }

        // Check OTP verification
        if (Number(user.otp_verify) !== 1) {
            return res.status(403).json({
                success: false,
                message: "User phone number is not verified.",
                otp_verify: false
            });
        }

        // Generate JWT
        const token = jwt.sign(
            {
                id: user.id,
                phone: user.phone
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "30d"
            }
        );

        // Start transaction
        connection = await getHealthyConnection();

        await connection.beginTransaction();

        // Update token
        await connection.execute(
            `UPDATE users SET token = ? WHERE id = ?`,
            [token, user.id]
        );

        // Save login history
        await connection.execute(
            `INSERT INTO users_log (user_id) VALUES (?)`,
            [user.id]
        );

        // Save session
        await connection.execute(
            `INSERT INTO user_sessions (user_id) VALUES (?)`,
            [user.id]
        );

        // Commit
        await connection.commit();

        // Cookie options
        const isProduction = process.env.NODE_ENV === "production";

        const cookieOptions = {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            maxAge: 30 * 24 * 60 * 60 * 1000,
            path: "/"
        };

        res.cookie("token", token, cookieOptions);

        return res.status(200).json({

            success: true,
            message: "Login as user successful.",

            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,

                otp_verify: Boolean(Number(user.otp_verify)),

                image_url: user.image_url,

                joining_date: user.joining_date,

                shift_id: user.shift_id,
                shift_name: user.shift_name,
                start_time: user.shift_start_time,
                end_time: user.shift_end_time,
                shift_status: user.shift_status,

                stages_id: user.stages_id,
                stage_name: user.stage_name,
                stage_description: user.stage_description,

                batch_id: user.batch_id,
                batch_name: user.batch_name
            },

            token
        });

    } catch (error) {

        await safeRollback(connection);

        console.error("Admin Login As User Error:", error);

        return res.status(500).json({
            success: false,
            message: "Login failed. Please try again."
        });

    } finally {

        releaseConnection(connection);

    }
};

// Eployee login
export const employeeLogin = async (req, res) => {
    let connection;

    try {
        const { phone, password } = req.body;

        // 1. Validate required fields
        if (!phone || !password) {
            return res.status(400).json({
                success: false,
                message: "Phone and password are required."
            });
        }

        if (
            typeof password !== "string" ||
            typeof phone !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid phone or password format."
            });
        }

        const normalizedPhone = phone.trim();

        // 2. Validate phone number
        if (!/^\d{10}$/.test(normalizedPhone)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid 10-digit phone number."
            });
        }

        // 3. Check JWT secret
        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                success: false,
                message: "Server configuration error."
            });
        }

        // 4. Check weekend restriction (Saturday & Sunday)
        const currentDay = new Date().toLocaleDateString("en-US", {
            weekday: "long",
            timeZone: "Asia/Kolkata"
        });

        if (currentDay === "Saturday" || currentDay === "Sunday") {
            return res.status(403).json({
                success: false,
                message: `Login is not allowed on ${currentDay}. Please login from Monday to Friday.`,
                restricted_day: currentDay
            });
        }

        // 5. Find user by phone
        // const [existingUsers] = await db.execute(
        //     `SELECT
        //         id,
        //         name,
        //         email,
        //         phone,
        //         password,
        //         otp_verify,
        //         image_url,
        //         role,
        //         is_deactive,
        //         joining_date
        //      FROM users
        //      WHERE phone = ?
        //      LIMIT 1`,
        //     [normalizedPhone]
        // );



        const [existingUsers] = await db.execute(
            `SELECT
        u.id,
        u.name,
        u.email,
        u.phone,
        u.password,
        u.otp_verify,
        u.image_url,
        u.role,
        u.is_deactive,
        u.joining_date,

        s.id AS shift_id,
        s.shift_name,
        s.start_time AS shift_start_time,
        s.end_time AS shift_end_time,
        s.status AS shift_status,

        st.id AS stages_id,
        st.stage_name,
        st.description AS stage_description

    FROM users u

    LEFT JOIN shifts s
        ON u.shift_id = s.id

    LEFT JOIN stages st
        ON u.stages_id = st.id

    WHERE u.phone = ?
    LIMIT 1`,
            [normalizedPhone]
        );

        // 6. Check user exists
        if (existingUsers.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found. Please check your phone number."
            });
        }

        const user = existingUsers[0];




        // Check user assigned shift
        if (!user.shift_id) {
            return res.status(403).json({
                success: false,
                message: "No shift assigned to your account. Please contact admin."
            });
        }

        // Check shift active or not
        if (user.shift_status !== "ACTIVE") {
            return res.status(403).json({
                success: false,
                message: "Your assigned shift is currently inactive."
            });
        }

        // Check shift timing
        const isValidShift = isWithinAssignedShift(
            user.shift_start_time,
            user.shift_end_time
        );

        if (!isValidShift) {
            return res.status(403).json({
                success: false,
                message: "You cannot login outside your assigned shift timing.",

                shift: {
                    shift_name: user.shift_name,
                    start_time: user.shift_start_time,
                    end_time: user.shift_end_time
                }
            });
        }


        // 7. Check account deactivation
        if (Number(user.is_deactive) === 1) {
            return res.status(403).json({
                success: false,
                message: "Your account has been deactivated by admin."
            });
        }

        // 8. Check password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid phone number or password."
            });
        }

        // 9. Check OTP verification
        if (Number(user.otp_verify) !== 1) {
            return res.status(403).json({
                success: false,
                message: "Please verify your phone number first.",
                otp_verify: false,
                phone: user.phone
            });
        }

        // 10. Generate JWT token
        const token = jwt.sign(
            {
                id: user.id,
                phone: user.phone
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "30d"
            }
        );

        // 11. Start database transaction
        connection = await getHealthyConnection();

        await connection.beginTransaction();

        // 12. Update user token
        await connection.execute(
            `UPDATE users SET token = ? WHERE id = ?`,
            [token, user.id]
        );

        // 13. Save login history
        await connection.execute(
            `INSERT INTO users_log (user_id) VALUES (?)`,
            [user.id]
        );

        // 14. Create user session
        await connection.execute(
            `INSERT INTO user_sessions (user_id) VALUES (?)`,
            [user.id]
        );

        // 15. Commit transaction
        await connection.commit();

        // 16. Cookie configuration
        const isProduction = process.env.NODE_ENV === "production";

        const cookieOptions = {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            maxAge: 30 * 24 * 60 * 60 * 1000,
            path: "/"
        };

        // 17. Set HTTP-only cookie
        res.cookie("token", token, cookieOptions);

        // 18. Login successful
        return res.status(200).json({
            success: true,
            message: "Login successful.",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                otp_verify: Boolean(Number(user.otp_verify)),
                image_url: user.image_url,
                shift_id: user.shift_id,
                shift_name: user.shift_name,
                start_time: user.start_time,
                shift_status: user.shift_status,
                end_time: user.end_time,
                stages_id: user.stages_id,
                stage_name: user.stage_name,
                stage_description: user.stage_description

            },
            token
        });

    } catch (error) {

        await safeRollback(connection);

        console.error("Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Login failed. Please try again."
        });

    } finally {
        releaseConnection(connection);
    }
};


export const userLoginLog = async (req, res) => {
    try {

        const [result] = await db.execute(`
            SELECT 
                u.id AS user_id,
                u.name,
                u.email,
                u.phone,
                u.role,
                u.image_url,

                ul.id AS log_id,
                ul.created_at AS login_time,
                ul.updated_at AS last_updated,
                ul.reamrk AS remark

            FROM users u

            INNER JOIN users_log ul
                ON u.id = ul.user_id

            ORDER BY ul.created_at DESC
        `);

        return res.status(200).json({
            success: true,
            message: "User login history fetched successfully.",
            total: result.length,
            data: result
        });

    } catch (error) {

        console.error("User Login Log Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};


export const updateMyProfile = async (req, res) => {
    try {

        const userId = req.user.id;

        const { name, email, phone } = req.body;

        const normalizedEmail = email?.trim().toLowerCase() || null;
        const normalizedPhone = phone?.trim() || null;

        if (!name && !email && !phone && !req.files?.length) {
            return res.status(400).json({
                success: false,
                message: "Please provide at least one field to update."
            });
        }

        // Check email and phone duplicates
        const conditions = [];
        const values = [];

        if (normalizedEmail) {
            conditions.push("email = ?");
            values.push(normalizedEmail);
        }

        if (normalizedPhone) {
            conditions.push("phone = ?");
            values.push(normalizedPhone);
        }

        if (conditions.length > 0) {

            const [existingUsers] = await db.execute(
                `SELECT id, email, phone FROM users
                 WHERE (${conditions.join(" OR ")})
                 AND id != ?
                 LIMIT 1`,
                [...values, userId]
            );

            if (existingUsers.length > 0) {

                const existingUser = existingUsers[0];

                if (
                    normalizedEmail &&
                    existingUser.email?.toLowerCase() === normalizedEmail
                ) {
                    return res.status(409).json({
                        success: false,
                        message: "Email already registered."
                    });
                }

                if (
                    normalizedPhone &&
                    String(existingUser.phone) === normalizedPhone
                ) {
                    return res.status(409).json({
                        success: false,
                        message: "Phone number already registered."
                    });
                }
            }
        }

        const updates = [];
        const updateValues = [];

        if (name !== undefined) {
            updates.push("name = ?");
            updateValues.push(name.trim());
        }

        if (email !== undefined) {
            updates.push("email = ?");
            updateValues.push(normalizedEmail);
        }

        if (phone !== undefined) {
            updates.push("phone = ?");
            updateValues.push(normalizedPhone);
        }

        // Optional profile image
        const file = req.files?.[0];

        if (file) {
            const imagePath = `/uploads/${file.filename}`;

            updates.push("image_url = ?");
            updateValues.push(imagePath);
        }

        if (updates.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided."
            });
        }

        updateValues.push(userId);

        await db.execute(
            `UPDATE users SET ${updates.join(", ")} WHERE id = ?`,
            updateValues
        );

        const [updatedUser] = await db.execute(
            `SELECT id, name, email, phone, role, image_url
             FROM users WHERE id = ?`,
            [userId]
        );

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully.",
            data: updatedUser[0]
        });

    } catch (error) {

        console.error("Update Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Profile update failed."
        });
    }
};



// assign shift and stages
export const assignUserShiftStages = async (req, res) => {
    try {

        // const userId = req.user.id;

        const { shift_id, stages_id, userId } = req.body;


        if (!shift_id && !stages_id) {
            return res.status(400).json({
                success: false,
                message: "Please provide at least one field to update."
            });
        }

        await db.execute(
            `UPDATE users SET shift_id=?, stages_id=?  WHERE id = ?`,
            [shift_id || null, stages_id || null, userId]
        );

        const [updatedUser] = await db.execute(
            `SELECT id, name, email, phone, role, image_url, shift_id, stages_id
             FROM users WHERE id = ?`,
            [userId]
        );

        return res.status(200).json({
            success: true,
            message: "shift and stages assign successfully.",
            data: updatedUser[0]
        });

    } catch (error) {

        console.error("Update Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Profile update failed."
        });
    }
};



export const changePassword = async (req, res) => {
    try {

        const userId = req.user.id;

        const { old_password, new_password } = req.body;

        if (!old_password || !new_password) {
            return res.status(400).json({
                success: false,
                message: "Old password and new password are required."
            });
        }

        if (
            typeof new_password !== "string" ||
            new_password.length < 8
        ) {
            return res.status(400).json({
                success: false,
                message: "New password must be at least 8 characters."
            });
        }

        const [users] = await db.execute(
            `SELECT password FROM users WHERE id = ? LIMIT 1`,
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const isPasswordValid = await bcrypt.compare(
            old_password,
            users[0].password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Old password is incorrect."
            });
        }

        const hashedPassword = await bcrypt.hash(new_password, 10);

        // Revoke old session
        await db.execute(
            `UPDATE users SET password = ?, actual_password = ?, token = NULL WHERE id = ?`,
            [hashedPassword, new_password, userId]
        );

        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            path: "/"
        });

        return res.status(200).json({
            success: true,
            message: "Password changed successfully. Please login again."
        });

    } catch (error) {

        console.error("Change Password Error:", error);

        return res.status(500).json({
            success: false,
            message: "Password update failed."
        });
    }
};


// admin change user password



export const adminChangePassword = async (req, res) => {
    try {

        // const userId = req.user.id;

        const { old_password, new_password, userId } = req.body;

        if (!old_password || !new_password) {
            return res.status(400).json({
                success: false,
                message: "Old password and new password are required."
            });
        }

        if (
            typeof new_password !== "string" ||
            new_password.length < 8
        ) {
            return res.status(400).json({
                success: false,
                message: "New password must be at least 8 characters."
            });
        }

        const [users] = await db.execute(
            `SELECT password FROM users WHERE id = ? LIMIT 1`,
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const isPasswordValid = await bcrypt.compare(
            old_password,
            users[0].password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Old password is incorrect."
            });
        }

        const hashedPassword = await bcrypt.hash(new_password, 10);

        // Revoke old session
        await db.execute(
            `UPDATE users SET password = ?, actual_password = ?, token = NULL WHERE id = ?`,
            [hashedPassword, new_password, userId]
        );

        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            path: "/"
        });

        return res.status(200).json({
            success: true,
            message: "Password changed successfully. Please login again."
        });

    } catch (error) {

        console.error("Change Password Error:", error);

        return res.status(500).json({
            success: false,
            message: "Password update failed."
        });
    }
};

export const changeUserRole = async (req, res) => {
    try {

        const { id } = req.params;
        const { role } = req.body;
        console.log('====================================');
        console.log(id);
        console.log('====================================');

        if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid user ID is required."
            });
        }

        const allowedRoles = ["USER", "ADMIN", "EMPLOYEES"];

        if (!role || !allowedRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role. Allowed: USER, ADMIN, EMPLOYEES."
            });
        }

        const [existingUser] = await db.execute(
            `SELECT id, name, role FROM users WHERE id = ? LIMIT 1`,
            [id]
        );

        if (existingUser.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        await db.execute(
            `UPDATE users SET role = ? WHERE id = ?`,
            [role, id]
        );

        return res.status(200).json({
            success: true,
            message: "User role updated successfully.",
            data: {
                user_id: Number(id),
                old_role: existingUser[0].role,
                new_role: role
            }
        });

    } catch (error) {

        console.error("Change User Role Error:", error);

        return res.status(500).json({
            success: false,
            message: "Role update failed."
        });
    }
};


export const updateUserStatus = async (req, res) => {
    try {

        const { id } = req.params;
        const { is_deactive } = req.body;

        if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid user ID is required."
            });
        }

        if (![0, 1, true, false].includes(is_deactive)) {
            return res.status(400).json({
                success: false,
                message: "is_deactive must be 0 or 1."
            });
        }

        // Admin cannot deactivate their own account
        if (Number(id) === Number(req.user.id)) {
            return res.status(403).json({
                success: false,
                message: "You cannot change your own account status."
            });
        }

        const status = Number(is_deactive);

        const [existingUser] = await db.execute(
            `SELECT id, name, role, is_deactive
             FROM users WHERE id = ? LIMIT 1`,
            [id]
        );

        if (existingUser.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        await db.execute(
            `UPDATE users
             SET is_deactive = ?, token = NULL
             WHERE id = ?`,
            [status, id]
        );

        return res.status(200).json({
            success: true,
            message: status
                ? "User account deactivated successfully."
                : "User account activated successfully.",
            data: {
                user_id: Number(id),
                is_deactive: status
            }
        });

    } catch (error) {

        console.error("Update User Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "User status update failed."
        });
    }
};


// logout
export const logoutUser = async (req, res) => {
    try {
        const { id } = req.user;

        const { reamrk = "logout" } = req.body || {};

        if (!id) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized user."
            });
        }

        // Save logout activity
        await db.execute(
            `INSERT INTO users_log (user_id, reamrk)
             VALUES (?, ?)`,
            [id, reamrk]
        );



        await db.query(
            `UPDATE user_sessions
     SET logout_time = NOW(),remark = ?
     WHERE user_id = ?
     AND logout_time IS NULL
     ORDER BY login_time DESC
     LIMIT 1`,
            [reamrk, req.user.id]
        );

        // Clear authentication cookie
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "none",
            path: "/"
        });

        return res.status(200).json({
            success: true,
            message: "Logout successfully."
        });

    } catch (error) {
        console.error("Logout Error:", error);

        return res.status(500).json({
            success: false,
            message: "Logout failed."
        });
    }
};


// ========================================
// UPDATE USER JOINING DATE
// ADMIN ONLY
// ========================================

export const updateUserJoiningDate = async (req, res) => {
    try {
        const { user_id } = req.params;
        const { joining_date } = req.body;

        // Validate user ID
        if (
            !user_id ||
            !Number.isInteger(Number(user_id)) ||
            Number(user_id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid user ID is required."
            });
        }

        // Validate joining date
        if (!joining_date || isNaN(Date.parse(joining_date))) {
            return res.status(400).json({
                success: false,
                message: "Valid joining date is required."
            });
        }

        // Check user exists
        const [users] = await db.execute(
            `SELECT id, name, email, joining_date
             FROM users
             WHERE id = ?
             LIMIT 1`,
            [user_id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        // Update joining date
        await db.execute(
            `UPDATE users
             SET joining_date = ?
             WHERE id = ?`,
            [joining_date, user_id]
        );

        // Fetch updated user
        const [updatedUser] = await db.execute(
            `SELECT
                id,
                name,
                email,
                joining_date
             FROM users
             WHERE id = ?`,
            [user_id]
        );

        return res.status(200).json({
            success: true,
            message: "User joining date updated successfully.",
            data: updatedUser[0]
        });

    } catch (error) {

        console.error("Update User Joining Date Error:", error);

        return res.status(500).json({
            success: false,
            message: "User joining date update failed."
        });
    }
};
