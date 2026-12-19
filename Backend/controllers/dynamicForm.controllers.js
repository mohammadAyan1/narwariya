
// import db from "../configs/db.js";
// import fs from "fs";
// import path from "path";


// // ========================================
// // HELPER: SAVE FORM VERSION
// // ========================================

// const saveFormVersion = async (
//     connection,
//     formId,
//     versionNumber,
//     createdBy
// ) => {

//     // GET CURRENT FORM DETAILS

//     const [forms] = await connection.execute(
//         `
//         SELECT
//             id,
//             title,
//             description,
//             status
//         FROM dynamic_forms
//         WHERE id = ?
//         LIMIT 1
//         `,
//         [formId]
//     );


//     if (!forms.length) {
//         throw new Error("Form not found.");
//     }


//     // GET CURRENT SECTIONS AND FIELDS

//     const sections = await getFormStructure(
//         connection,
//         formId
//     );


//     // CREATE SNAPSHOT

//     const snapshot = {

//         id: forms[0].id,

//         title: forms[0].title,

//         description: forms[0].description,

//         status: forms[0].status,

//         version: versionNumber,

//         sections

//     };


//     // SAVE VERSION

//     await connection.execute(
//         `
//         INSERT INTO dynamic_form_versions
//         (
//             form_id,
//             version_number,
//             form_snapshot,
//             created_by
//         )
//         VALUES (?, ?, ?, ?)
//         `,
//         [
//             formId,
//             versionNumber,
//             JSON.stringify(snapshot),
//             createdBy
//         ]
//     );


//     return snapshot;

// };





// // ========================================
// // CONSTANTS
// // ========================================

// const uploadDir = path.join(
//     process.cwd(),
//     "private_uploads",
//     "dynamic_forms"
// );

// const ALLOWED_FIELD_TYPES = [
//     "text",
//     "textarea",
//     "number",
//     "email",
//     "date",
//     "select",
//     "checkbox",
//     "radio",
//     "file"
// ];


// // ========================================
// // HELPER: ADMIN CHECK
// // ========================================

// const isAdmin = (req) => {
//     return req.user &&
//         ["ADMIN", "EMPLOYEES"].includes(req.user.role);
// };


// // ========================================
// // HELPER: PARSE JSON
// // ========================================

// const parseJSON = (value, fallback = null) => {

//     if (value === null || value === undefined) {
//         return fallback;
//     }

//     if (typeof value === "object") {
//         return value;
//     }

//     try {
//         return JSON.parse(value);
//     } catch {
//         return fallback;
//     }

// };


// // ========================================
// // HELPER: VALIDATE FORM CONFIGURATION
// // ========================================

// const validateFormData = (data) => {

//     const { title, sections } = data;

//     if (
//         !title ||
//         typeof title !== "string" ||
//         !title.trim()
//     ) {
//         return "Form title is required.";
//     }

//     if (
//         !Array.isArray(sections) ||
//         sections.length === 0
//     ) {
//         return "At least one section is required.";
//     }

//     if (sections.length > 30) {
//         return "Maximum 30 sections are allowed.";
//     }

//     let totalFields = 0;

//     for (const section of sections) {

//         if (
//             !section.section_title ||
//             !section.section_title.trim()
//         ) {
//             return "Every section must have a title.";
//         }

//         if (
//             !Array.isArray(section.fields) ||
//             section.fields.length === 0
//         ) {
//             return `Fields are required in section: ${section.section_title}`;
//         }

//         for (const field of section.fields) {

//             totalFields++;

//             if (
//                 !field.label ||
//                 !field.label.trim()
//             ) {
//                 return "Every field must have a label.";
//             }

//             if (
//                 !field.field_name ||
//                 !/^[a-zA-Z][a-zA-Z0-9_]*$/.test(
//                     field.field_name
//                 )
//             ) {
//                 return "Every field needs a valid field_name.";
//             }

//             if (
//                 !ALLOWED_FIELD_TYPES.includes(
//                     field.field_type
//                 )
//             ) {
//                 return `Invalid field type: ${field.field_type}`;
//             }

//             if (
//                 ["select", "radio", "checkbox"].includes(
//                     field.field_type
//                 )
//             ) {

//                 if (
//                     !Array.isArray(field.options) ||
//                     field.options.length === 0
//                 ) {
//                     return `Options are required for ${field.field_type}.`;
//                 }

//                 if (
//                     !field.options.every(
//                         option =>
//                             typeof option === "string" &&
//                             option.trim()
//                     )
//                 ) {
//                     return "Every option must be a non-empty string.";
//                 }

//             }

//             if (
//                 field.field_type === "file"
//             ) {

//                 const maxFiles = Number(
//                     field.max_files || 1
//                 );

//                 const maxSize = Number(
//                     field.max_file_size_mb || 10
//                 );

//                 if (
//                     !Number.isInteger(maxFiles) ||
//                     maxFiles < 1 ||
//                     maxFiles > 10 ||
//                     !Number.isInteger(maxSize) ||
//                     maxSize < 1 ||
//                     maxSize > 20
//                 ) {
//                     return "Invalid file upload limits.";
//                 }

//             }

//         }

//     }

//     if (totalFields > 200) {
//         return "Maximum 200 fields are allowed.";
//     }

//     return null;

// };


// // ========================================
// // HELPER: GET FORM STRUCTURE
// // ========================================

// const getFormStructure = async (connection, formId) => {

//     const [sections] = await connection.execute(
//         `
//         SELECT
//             id,
//             section_title,
//             section_description,
//             sort_order
//         FROM dynamic_form_sections
//         WHERE form_id = ?
//         ORDER BY sort_order ASC, id ASC
//         `,
//         [formId]
//     );

//     const [fields] = await connection.execute(
//         `
//         SELECT
//             id,
//             section_id,
//             label,
//             field_name,
//             field_type,
//             placeholder,
//             help_text,
//             options,
//             is_required,
//             accept,
//             max_files,
//             max_file_size_mb,
//             sort_order
//         FROM dynamic_form_fields
//         WHERE form_id = ?
//         ORDER BY sort_order ASC, id ASC
//         `,
//         [formId]
//     );

//     return sections.map(section => ({

//         id: section.id,

//         section_title: section.section_title,

//         section_description:
//             section.section_description,

//         sort_order: section.sort_order,

//         fields: fields
//             .filter(
//                 field =>
//                     Number(field.section_id) ===
//                     Number(section.id)
//             )
//             .map(field => ({

//                 id: field.id,

//                 label: field.label,

//                 field_name: field.field_name,

//                 field_type: field.field_type,

//                 placeholder: field.placeholder,

//                 help_text: field.help_text,

//                 options: parseJSON(
//                     field.options,
//                     []
//                 ),

//                 is_required:
//                     Boolean(field.is_required),

//                 accept: field.accept,

//                 max_files: field.max_files,

//                 max_file_size_mb:
//                     field.max_file_size_mb,

//                 sort_order: field.sort_order

//             }))

//     }));

// };


// // ========================================
// // 1. ADMIN CREATE DYNAMIC FORM
// // ========================================

// export const createDynamicForm = async (req, res) => {

//     let connection;

//     try {

//         if (!isAdmin(req)) {
//             return res.status(403).json({
//                 success: false,
//                 message: "Admin access required."
//             });
//         }

//         const data = req.body;

//         const validationError =
//             validateFormData(data);

//         if (validationError) {

//             return res.status(400).json({
//                 success: false,
//                 message: validationError
//             });

//         }

//         const {
//             title,
//             description,
//             status = "DRAFT",
//             sections
//         } = data;

//         if (
//             !["DRAFT", "PUBLISHED"].includes(status)
//         ) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid form status."
//             });
//         }

//         connection = await db.getConnection();

//         await connection.beginTransaction();

//         // Create main form

//         const [formResult] = await connection.execute(
//             `
//             INSERT INTO dynamic_forms
//             (
//                 title,
//                 description,
//                 status,
//                 created_by
//             )
//             VALUES (?, ?, ?, ?)
//             `,
//             [
//                 title.trim(),
//                 description || null,
//                 status,
//                 req.user.id
//             ]
//         );

//         const formId = formResult.insertId;


//         // Create sections and fields

//         for (
//             let sectionIndex = 0;
//             sectionIndex < sections.length;
//             sectionIndex++
//         ) {

//             const section = sections[sectionIndex];

//             const [sectionResult] =
//                 await connection.execute(
//                     `
//                     INSERT INTO dynamic_form_sections
//                     (
//                         form_id,
//                         section_title,
//                         section_description,
//                         sort_order
//                     )
//                     VALUES (?, ?, ?, ?)
//                     `,
//                     [
//                         formId,
//                         section.section_title.trim(),
//                         section.section_description || null,
//                         section.sort_order || sectionIndex + 1
//                     ]
//                 );

//             const sectionId =
//                 sectionResult.insertId;


//             // Insert section fields

//             for (
//                 let fieldIndex = 0;
//                 fieldIndex < section.fields.length;
//                 fieldIndex++
//             ) {

//                 const field =
//                     section.fields[fieldIndex];

//                 await connection.execute(
//                     `
//                     INSERT INTO dynamic_form_fields
//                     (
//                         form_id,
//                         section_id,
//                         label,
//                         field_name,
//                         field_type,
//                         placeholder,
//                         help_text,
//                         options,
//                         is_required,
//                         accept,
//                         max_files,
//                         max_file_size_mb,
//                         sort_order
//                     )
//                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
//                     `,
//                     [
//                         formId,
//                         sectionId,
//                         field.label.trim(),
//                         field.field_name,
//                         field.field_type,
//                         field.placeholder || null,
//                         field.help_text || null,
//                         JSON.stringify(field.options || []),
//                         field.is_required ? 1 : 0,
//                         field.accept || null,
//                         field.max_files || 1,
//                         field.max_file_size_mb || 10,
//                         field.sort_order || fieldIndex + 1
//                     ]
//                 );

//             }

//         }



//         // ========================================
//         // SAVE INITIAL VERSION
//         // ========================================

//         await saveFormVersion(
//             connection,
//             formId,
//             1,
//             req.user.id
//         );

//         await connection.commit();

//         return res.status(201).json({

//             success: true,

//             message: "Dynamic form created successfully.",

//             form_id: formId,

//             created_by: req.user.id,

//             status

//         });

//     } catch (error) {

//         if (connection) {
//             await connection.rollback();
//         }

//         console.error("Create Dynamic Form:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Failed to create dynamic form."
//         });

//     } finally {

//         if (connection) {
//             connection.release();
//         }

//     }

// };


// // ========================================
// // 2. ADMIN GET ALL FORMS
// // ========================================

// export const getAdminForms = async (req, res) => {

//     try {

//         if (!isAdmin(req)) {
//             return res.status(403).json({
//                 success: false,
//                 message: "Admin access required."
//             });
//         }

//         const [forms] = await db.execute(
//             `
//             SELECT

//                 f.id,
//                 f.title,
//                 f.description,
//                 f.status,
//                 f.created_by,
//                 f.created_at,
//                 f.updated_at,

//                 u.name AS admin_name,

//                 (
//                     SELECT COUNT(*)
//                     FROM dynamic_form_sections s
//                     WHERE s.form_id = f.id
//                 ) AS total_sections,

//                 (
//                     SELECT COUNT(*)
//                     FROM dynamic_form_fields fld
//                     WHERE fld.form_id = f.id
//                 ) AS total_fields,

//                 (
//                     SELECT COUNT(*)
//                     FROM dynamic_form_submissions sub
//                     WHERE sub.form_id = f.id
//                 ) AS total_submissions

//             FROM dynamic_forms f

//             LEFT JOIN users u
//                 ON u.id = f.created_by

//             ORDER BY f.created_at DESC
//             `
//         );

//         return res.status(200).json({
//             success: true,
//             total: forms.length,
//             data: forms
//         });

//     } catch (error) {

//         console.error("Get Admin Forms:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Failed to fetch forms."
//         });

//     }

// };


// // ========================================
// // 3. GET FORM BY ID
// // ADMIN CAN SEE ALL
// // USER CAN SEE PUBLISHED
// // ========================================

// export const getDynamicFormById = async (req, res) => {

//     try {

//         const { id } = req.params;

//         if (
//             !Number.isInteger(Number(id)) ||
//             Number(id) <= 0
//         ) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid form ID."
//             });
//         }

//         const [forms] = await db.execute(
//             `
//             SELECT
//                 f.*,
//                 u.name AS admin_name
//             FROM dynamic_forms f
//             LEFT JOIN users u
//                 ON u.id = f.created_by
//             WHERE f.id = ?
//             LIMIT 1
//             `,
//             [id]
//         );

//         if (!forms.length) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Form not found."
//             });
//         }

//         const form = forms[0];

//         if (
//             form.status !== "PUBLISHED" &&
//             !isAdmin(req)
//         ) {
//             return res.status(403).json({
//                 success: false,
//                 message: "This form is not available."
//             });
//         }

//         const sections = await getFormStructure(
//             db,
//             id
//         );

//         return res.status(200).json({

//             success: true,

//             data: {
//                 id: form.id,
//                 title: form.title,
//                 description: form.description,
//                 status: form.status,
//                 created_by: form.created_by,
//                 admin_name: form.admin_name,
//                 created_at: form.created_at,
//                 sections
//             }

//         });

//     } catch (error) {

//         console.error("Get Dynamic Form:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Failed to fetch form."
//         });

//     }

// };


// // ========================================
// // 4. USER GET PUBLISHED FORMS
// // ========================================

// export const getPublishedForms = async (req, res) => {

//     try {

//         const [forms] = await db.execute(
//             `
//             SELECT

//                 f.id,
//                 f.title,
//                 f.description,
//                 f.created_at,

//                 u.name AS admin_name,

//                 (
//                     SELECT COUNT(*)
//                     FROM dynamic_form_sections s
//                     WHERE s.form_id = f.id
//                 ) AS total_sections

//             FROM dynamic_forms f

//             LEFT JOIN users u
//                 ON u.id = f.created_by

//             WHERE f.status = 'PUBLISHED'

//             ORDER BY f.created_at DESC
//             `
//         );

//         return res.status(200).json({
//             success: true,
//             total: forms.length,
//             data: forms
//         });

//     } catch (error) {

//         console.error("Get Published Forms:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Failed to fetch published forms."
//         });

//     }

// };


// // ========================================
// // 5. USER SUBMIT DYNAMIC FORM
// // ========================================

// export const submitDynamicForm = async (req, res) => {

//     let connection;

//     const uploadedFiles = req.files || [];

//     try {

//         const { id } = req.params;

//         const userId = req.user.id;

//         const queryId = req.body.query_id;

//         const answers = parseJSON(
//             req.body.answers,
//             null
//         );

//         if (
//             !queryId ||
//             !Number.isInteger(Number(id)) ||
//             Number(id) <= 0
//         ) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Valid query_id is required."
//             });
//         }

//         if (
//             !answers ||
//             typeof answers !== "object" ||
//             Array.isArray(answers)
//         ) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Answers must be a valid JSON object."
//             });
//         }

//         connection = await db.getConnection();

//         await connection.beginTransaction();


//         // Check form

//         // const [forms] = await connection.execute(
//         //     `
//         //     SELECT *
//         //     FROM dynamic_forms
//         //     WHERE id = ?
//         //     AND status = 'PUBLISHED'
//         //     LIMIT 1
//         //     `,
//         //     [id]
//         // );

//         const [forms] = await connection.execute(`
//             SELECT
//     id,
//     title,
//     description,
//     status,
//     current_version
// FROM dynamic_forms
// WHERE id = ?
// AND status = 'PUBLISHED'
// LIMIT 1
// FOR UPDATE


//             `, [id])

//         if (!forms.length) {
//             await connection.rollback();

//             return res.status(404).json({
//                 success: false,
//                 message: "Published form not found."
//             });
//         }


//         // Get sections and fields

//         const sections = await getFormStructure(
//             connection,
//             id
//         );

//         const allFields = sections.flatMap(
//             section => section.fields
//         );

//         const fieldsMap = new Map(
//             allFields.map(field => [
//                 String(field.id),
//                 field
//             ])
//         );


//         // Validate unknown answer fields

//         for (const key of Object.keys(answers)) {

//             if (!fieldsMap.has(key)) {
//                 throw new Error(
//                     `Invalid field ID: ${key}`
//                 );
//             }

//         }


//         // Validate file fields

//         const fileGroups = new Map();

//         for (const file of uploadedFiles) {

//             const match = file.fieldname.match(
//                 /^field_(\d+)$/
//             );

//             if (!match) {
//                 throw new Error("Invalid file field name.");
//             }

//             const fieldId = match[1];

//             const field = fieldsMap.get(fieldId);

//             if (!field || field.field_type !== "file") {
//                 throw new Error(
//                     `File upload is not allowed for field ${fieldId}.`
//                 );
//             }

//             const group = fileGroups.get(fieldId) || [];

//             group.push(file);

//             fileGroups.set(fieldId, group);

//         }


//         // Validate each field

//         for (const field of allFields) {

//             const fieldId = String(field.id);

//             const value = answers[fieldId];

//             const fieldFiles =
//                 fileGroups.get(fieldId) || [];


//             if (
//                 field.field_type === "file"
//             ) {

//                 if (
//                     fieldFiles.length >
//                     Number(field.max_files || 1)
//                 ) {
//                     throw new Error(
//                         `Too many files for ${field.label}.`
//                     );
//                 }

//                 const maxSize =
//                     Number(field.max_file_size_mb || 10) *
//                     1024 * 1024;

//                 for (const file of fieldFiles) {

//                     if (file.size > maxSize) {
//                         throw new Error(
//                             `File size exceeded for ${field.label}.`
//                         );
//                     }

//                     if (field.accept) {

//                         const accepted = field.accept
//                             .split(",")
//                             .map(item => item.trim().toLowerCase());

//                         const extension = path.extname(
//                             file.originalname
//                         ).toLowerCase();

//                         const mime = file.mimetype.toLowerCase();

//                         const allowed = accepted.some(type => {

//                             if (type.startsWith(".")) {
//                                 return type === extension;
//                             }

//                             if (type.endsWith("/*")) {
//                                 return mime.startsWith(
//                                     type.slice(0, -1)
//                                 );
//                             }

//                             return type === mime;

//                         });

//                         if (!allowed) {
//                             throw new Error(
//                                 `Invalid file type for ${field.label}.`
//                             );
//                         }

//                     }

//                 }

//                 if (
//                     field.is_required &&
//                     fieldFiles.length === 0
//                 ) {
//                     throw new Error(
//                         `${field.label} is required.`
//                     );
//                 }

//                 continue;

//             }


//             // Required validation

//             const isEmpty =
//                 value === undefined ||
//                 value === null ||
//                 value === "" ||
//                 (
//                     Array.isArray(value) &&
//                     value.length === 0
//                 );

//             if (field.is_required && isEmpty) {

//                 throw new Error(
//                     `${field.label} is required.`
//                 );

//             }

//             if (isEmpty) {
//                 continue;
//             }


//             // Checkbox validation

//             if (field.field_type === "checkbox") {

//                 if (!Array.isArray(value)) {
//                     throw new Error(
//                         `${field.label} must be an array.`
//                     );
//                 }

//                 const options = field.options || [];

//                 if (
//                     value.some(
//                         item => !options.includes(item)
//                     )
//                 ) {
//                     throw new Error(
//                         `Invalid option in ${field.label}.`
//                     );
//                 }

//             }


//             // Select and radio validation

//             if (
//                 ["select", "radio"].includes(
//                     field.field_type
//                 )
//             ) {

//                 if (
//                     typeof value !== "string" ||
//                     !(field.options || []).includes(value)
//                 ) {
//                     throw new Error(
//                         `Invalid selection for ${field.label}.`
//                     );
//                 }

//             }


//             // Text / email / number / date validation

//             if (
//                 ["text", "textarea", "email", "number", "date"]
//                     .includes(field.field_type)
//             ) {

//                 if (
//                     typeof value !== "string" &&
//                     typeof value !== "number"
//                 ) {
//                     throw new Error(
//                         `Invalid value for ${field.label}.`
//                     );
//                 }

//                 const stringValue = String(value);

//                 if (stringValue.length > 10000) {
//                     throw new Error(
//                         `${field.label} exceeds maximum length.`
//                     );
//                 }

//                 if (
//                     field.field_type === "email" &&
//                     !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(stringValue)
//                 ) {
//                     throw new Error(
//                         `Invalid email for ${field.label}.`
//                     );
//                 }

//                 if (
//                     field.field_type === "number" &&
//                     !Number.isFinite(Number(value))
//                 ) {
//                     throw new Error(
//                         `Invalid number for ${field.label}.`
//                     );
//                 }

//                 if (
//                     field.field_type === "date" &&
//                     !/^\d{4}-\d{2}-\d{2}$/.test(stringValue)
//                 ) {
//                     throw new Error(
//                         `Invalid date for ${field.label}.`
//                     );
//                 }

//             }

//         }



//         const [queries] = await connection.execute(
//             `
//     SELECT id
//     FROM \`query\`
//     WHERE id = ?
//     AND user_id = ?
//     LIMIT 1
//     `,
//             [queryId, userId]
//         );

//         if (!queries.length) {

//             await connection.rollback();

//             return res.status(404).json({
//                 success: false,
//                 message: "Query not found or does not belong to this user."
//             });

//         }

//         // Create form snapshot

//         // const formSnapshot = {
//         //     id: forms[0].id,
//         //     title: forms[0].title,
//         //     description: forms[0].description,
//         //     sections
//         // };


//         // ========================================
//         // CREATE FORM SNAPSHOT
//         // ========================================

//         const formSnapshot = {

//             id: forms[0].id,

//             title: forms[0].title,

//             description: forms[0].description,

//             version: forms[0].current_version,

//             sections

//         };

//         // Create submission

//         // const [submissionResult] =
//         //     await connection.execute(
//         //         `
//         //         INSERT INTO dynamic_form_submissions
//         //         (
//         //             form_id,
//         //             user_id,
//         //             form_snapshot
//         //         )
//         //         VALUES (?, ?, ?)
//         //         `,
//         //         [
//         //             id,
//         //             userId,
//         //             JSON.stringify(formSnapshot)
//         //         ]
//         //     );

//         // const submissionId =
//         //     submissionResult.insertId;


//         // ========================================
//         // CREATE SUBMISSION
//         // ========================================

//         // const [submissionResult] =
//         //     await connection.execute(
//         //         `
//         // INSERT INTO dynamic_form_submissions
//         // (
//         //     form_id,
//         //     user_id,
//         //     form_version,
//         //     form_snapshot
//         // )
//         // VALUES (?, ?, ?, ?)
//         // `,
//         //         [
//         //             id,
//         //             userId,
//         //             forms[0].current_version,
//         //             JSON.stringify(formSnapshot)
//         //         ]
//         //     );


//         // const submissionId = submissionResult.insertId;


//         const [submissionResult] =
//             await connection.execute(
//                 `
//         INSERT INTO dynamic_form_submissions
//         (
//             form_id,
//             user_id,
//             query_id,
//             form_version,
//             form_snapshot
//         )
//         VALUES (?, ?, ?, ?, ?)
//         `,
//                 [
//                     id,
//                     userId,
//                     queryId,
//                     forms[0].current_version,
//                     JSON.stringify(formSnapshot)
//                 ]
//             );

//         const submissionId = submissionResult.insertId;

//         // Save all answers

//         for (const field of allFields) {

//             const fieldId = String(field.id);

//             const fieldFiles =
//                 fileGroups.get(fieldId) || [];

//             let answerValue = null;

//             if (field.field_type !== "file") {

//                 const value = answers[fieldId];

//                 answerValue =
//                     value === undefined ||
//                         value === null
//                         ? null
//                         : JSON.stringify(value);

//             } else {

//                 answerValue = JSON.stringify(
//                     fieldFiles.map(file => ({
//                         original_name: file.originalname,
//                         stored_name: file.filename
//                     }))
//                 );

//             }


//             const [answerResult] =
//                 await connection.execute(
//                     `
//                     INSERT INTO dynamic_form_answers
//                     (
//                         submission_id,
//                         field_id,
//                         field_snapshot,
//                         answer_value
//                     )
//                     VALUES (?, ?, ?, ?)
//                     `,
//                     [
//                         submissionId,
//                         field.id,
//                         JSON.stringify(field),
//                         answerValue
//                     ]
//                 );


//             // Save uploaded file metadata

//             for (const file of fieldFiles) {

//                 await connection.execute(
//                     `
//                     INSERT INTO dynamic_form_files
//                     (
//                         submission_id,
//                         answer_id,
//                         original_name,
//                         stored_name,
//                         mime_type,
//                         file_size
//                     )
//                     VALUES (?, ?, ?, ?, ?, ?)
//                     `,
//                     [
//                         submissionId,
//                         answerResult.insertId,
//                         file.originalname,
//                         file.filename,
//                         file.mimetype,
//                         file.size
//                     ]
//                 );

//             }

//         }


//         await connection.commit();

//         return res.status(201).json({

//             success: true,

//             message: "Form submitted successfully.",

//             submission_id: submissionId,

//             form_id: Number(id),

//             user_id: userId

//         });

//     } catch (error) {

//         if (connection) {
//             await connection.rollback();
//         }

//         // Remove uploaded files if submission fails

//         for (const file of uploadedFiles) {

//             try {

//                 fs.unlinkSync(file.path);

//             } catch (unlinkError) {

//                 console.error(
//                     "File cleanup error:",
//                     unlinkError.message
//                 );

//             }

//         }

//         console.error("Submit Dynamic Form:", error);

//         const clientError = [
//             "Invalid field ID:",
//             "File upload",
//             "Too many files",
//             "File size",
//             "Invalid file type",
//             "is required.",
//             "must be an array.",
//             "Invalid option",
//             "Invalid selection",
//             "Invalid value",
//             "Invalid email",
//             "Invalid number",
//             "Invalid date",
//             "exceeds maximum length"
//         ].some(message =>
//             error.message.startsWith(message) ||
//             error.message.includes(message)
//         );

//         return res.status(
//             clientError ? 400 : 500
//         ).json({

//             success: false,

//             message: clientError
//                 ? error.message
//                 : "Failed to submit form."

//         });

//     } finally {

//         if (connection) {
//             connection.release();
//         }

//     }

// };


// // ========================================
// // 6. ADMIN GET ALL FORM SUBMISSIONS
// // ========================================

// export const getFormSubmissions = async (req, res) => {

//     try {

//         if (!isAdmin(req)) {
//             return res.status(403).json({
//                 success: false,
//                 message: "Admin access required."
//             });
//         }

//         const { id } = req.params;

//         const [forms] = await db.execute(
//             `
//             SELECT id, title
//             FROM dynamic_forms
//             WHERE id = ?
//             LIMIT 1
//             `,
//             [id]
//         );

//         if (!forms.length) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Form not found."
//             });
//         }

//         const [submissions] = await db.execute(
//             `
//             SELECT

//                 s.id AS submission_id,

//                 s.query_id,
// q.query AS query_text,
// q.status AS query_status,
// q.assignment_id,
// q.employee_id,

//                 s.form_id,

//                 s.user_id,

//                 s.submitted_at,

//                 u.name AS user_name,

//                 u.email AS user_email,

//                 u.phone AS user_phone

//             FROM dynamic_form_submissions s

//             LEFT JOIN users u
//                 ON u.id = s.user_id

//             LEFT JOIN query q
//                 ON q.id = s.query_id

//             WHERE s.form_id = ?

//             ORDER BY s.submitted_at DESC
//             `,
//             [id]
//         );

//         return res.status(200).json({

//             success: true,

//             form: forms[0],

//             total_submissions: submissions.length,

//             data: submissions

//         });

//     } catch (error) {

//         console.error("Get Form Submissions:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Failed to fetch submissions."
//         });

//     }

// };


// // ========================================
// // 7. ADMIN GET SUBMISSION DETAILS
// // ========================================

// export const getSubmissionDetails = async (req, res) => {

//     try {

//         if (!isAdmin(req)) {
//             return res.status(403).json({
//                 success: false,
//                 message: "Admin access required."
//             });
//         }

//         const { id } = req.params;

//         const [submissions] = await db.execute(
//             `
//             SELECT

//                 s.id,
//                 s.form_id,
//                 s.user_id,
//                 s.form_snapshot,
//                 s.submitted_at,
//                 s.form_version,

//                 s.query_id,

// q.query AS query_text,
// q.status AS query_status,
// q.assignment_id,
// q.employee_id,

//                 u.name AS user_name,
//                 u.email AS user_email,
//                 u.phone AS user_phone,

//                 f.created_by AS form_created_by,
//                 admin.name AS form_created_by_name

//             FROM dynamic_form_submissions s

//             JOIN users u
//                 ON u.id = s.user_id

//             JOIN dynamic_forms f
//                 ON f.id = s.form_id

//             LEFT JOIN users admin
//                 ON admin.id = f.created_by

//             LEFT JOIN query q
//                 ON q.id = s.query_id

//             WHERE s.id = ?

//             LIMIT 1
//             `,
//             [id]
//         );

//         if (!submissions.length) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Submission not found."
//             });
//         }

//         const submission = submissions[0];

//         const [answers] = await db.execute(
//             `
//             SELECT

//                 a.id AS answer_id,

//                 a.field_id,

//                 a.field_snapshot,

//                 a.answer_value

//             FROM dynamic_form_answers a

//             WHERE a.submission_id = ?

//             ORDER BY a.id ASC
//             `,
//             [id]
//         );


//         // Fetch files for each answer

//         const answerDetails = await Promise.all(
//             answers.map(async answer => {

//                 const [files] = await db.execute(
//                     `
//                     SELECT

//                         id,
//                         original_name,
//                         mime_type,
//                         file_size,
//                         created_at

//                     FROM dynamic_form_files

//                     WHERE answer_id = ?
//                     `,
//                     [answer.answer_id]
//                 );

//                 return {

//                     answer_id: answer.answer_id,

//                     field_id: answer.field_id,

//                     field: parseJSON(
//                         answer.field_snapshot,
//                         {}
//                     ),

//                     value: parseJSON(
//                         answer.answer_value,
//                         answer.answer_value
//                     ),

//                     files: files.map(file => ({
//                         id: file.id,
//                         original_name: file.original_name,
//                         mime_type: file.mime_type,
//                         file_size: file.file_size,
//                         download_endpoint:
//                             `/api/dynamic-forms/files/${file.id}/download`
//                     }))

//                 };

//             })
//         );


//         return res.status(200).json({

//             success: true,

//             submission: {

//                 submission_id: submission.id,

//                 form_id: submission.form_id,
//                 form_version: submission.form_version,

//                 form: parseJSON(
//                     submission.form_snapshot,
//                     {}
//                 ),

//                 form_created_by: submission.form_created_by,

//                 form_created_by_name:
//                     submission.form_created_by_name,

//                 user: {

//                     id: submission.user_id,

//                     name: submission.user_name,

//                     email: submission.user_email,

//                     phone: submission.user_phone

//                 },

//                 submitted_at: submission.submitted_at,

//                 answers: answerDetails

//             }

//         });

//     } catch (error) {

//         console.error("Submission Details:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Failed to fetch submission details."
//         });

//     }

// };


// // ========================================
// // 8. DOWNLOAD PRIVATE FORM FILE
// // ========================================

// export const downloadFormFile = async (req, res) => {

//     try {

//         const { id } = req.params;

//         const [files] = await db.execute(
//             `
//             SELECT

//                 df.*,

//                 s.user_id

//             FROM dynamic_form_files df

//             JOIN dynamic_form_submissions s
//                 ON s.id = df.submission_id

//             WHERE df.id = ?

//             LIMIT 1
//             `,
//             [id]
//         );

//         if (!files.length) {
//             return res.status(404).json({
//                 success: false,
//                 message: "File not found."
//             });
//         }

//         const file = files[0];

//         // Only ADMIN, EMPLOYEES and the submission owner

//         if (
//             !isAdmin(req) &&
//             Number(file.user_id) !== Number(req.user.id)
//         ) {
//             return res.status(403).json({
//                 success: false,
//                 message: "You cannot access this file."
//             });
//         }

//         const filePath = path.join(
//             uploadDir,
//             path.basename(file.stored_name)
//         );

//         if (!fs.existsSync(filePath)) {
//             return res.status(404).json({
//                 success: false,
//                 message: "File is missing from server."
//             });
//         }

//         res.download(
//             filePath,
//             file.original_name
//         );

//     } catch (error) {

//         console.error("Download Form File:", error);

//         return res.status(500).json({
//             success: false,
//             message: "Failed to download file."
//         });

//     }

// };




// // ========================================
// // ADMIN UPDATE DYNAMIC FORM
// // VERSIONING ENABLED
// // ========================================

// export const updateDynamicForm = async (req, res) => {

//     let connection;

//     try {

//         if (!isAdmin(req)) {
//             return res.status(403).json({
//                 success: false,
//                 message: "Admin access required."
//             });
//         }


//         const { id } = req.params;

//         if (
//             !Number.isInteger(Number(id)) ||
//             Number(id) <= 0
//         ) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid form ID."
//             });
//         }


//         const data = req.body;

//         const validationError = validateFormData(data);

//         if (validationError) {
//             return res.status(400).json({
//                 success: false,
//                 message: validationError
//             });
//         }


//         const {
//             title,
//             description,
//             status = "DRAFT",
//             sections
//         } = data;


//         if (
//             !["DRAFT", "PUBLISHED", "ARCHIVED"].includes(status)
//         ) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid form status."
//             });
//         }


//         connection = await db.getConnection();

//         await connection.beginTransaction();


//         // ========================================
//         // CHECK FORM
//         // ========================================

//         const [forms] = await connection.execute(
//             `
//             SELECT
//                 id,
//                 current_version
//             FROM dynamic_forms
//             WHERE id = ?
//             LIMIT 1
//             FOR UPDATE
//             `,
//             [id]
//         );


//         if (!forms.length) {

//             await connection.rollback();

//             return res.status(404).json({
//                 success: false,
//                 message: "Form not found."
//             });

//         }


//         const currentVersion = Number(
//             forms[0].current_version
//         );

//         const newVersion = currentVersion + 1;


//         // ========================================
//         // UPDATE MAIN FORM
//         // ========================================

//         await connection.execute(
//             `
//             UPDATE dynamic_forms
//             SET
//                 title = ?,
//                 description = ?,
//                 status = ?,
//                 current_version = ?
//             WHERE id = ?
//             `,
//             [
//                 title.trim(),
//                 description || null,
//                 status,
//                 newVersion,
//                 id
//             ]
//         );


//         // ========================================
//         // DELETE OLD SECTIONS
//         // ========================================

//         await connection.execute(
//             `
//             DELETE FROM dynamic_form_sections
//             WHERE form_id = ?
//             `,
//             [id]
//         );


//         // ========================================
//         // CREATE NEW SECTIONS AND FIELDS
//         // ========================================

//         for (
//             let sectionIndex = 0;
//             sectionIndex < sections.length;
//             sectionIndex++
//         ) {

//             const section = sections[sectionIndex];


//             const [sectionResult] =
//                 await connection.execute(
//                     `
//                     INSERT INTO dynamic_form_sections
//                     (
//                         form_id,
//                         section_title,
//                         section_description,
//                         sort_order
//                     )
//                     VALUES (?, ?, ?, ?)
//                     `,
//                     [
//                         id,
//                         section.section_title.trim(),
//                         section.section_description || null,
//                         section.sort_order || sectionIndex + 1
//                     ]
//                 );


//             const sectionId = sectionResult.insertId;


//             // INSERT FIELDS

//             for (
//                 let fieldIndex = 0;
//                 fieldIndex < section.fields.length;
//                 fieldIndex++
//             ) {

//                 const field = section.fields[fieldIndex];


//                 await connection.execute(
//                     `
//                     INSERT INTO dynamic_form_fields
//                     (
//                         form_id,
//                         section_id,
//                         label,
//                         field_name,
//                         field_type,
//                         placeholder,
//                         help_text,
//                         options,
//                         is_required,
//                         accept,
//                         max_files,
//                         max_file_size_mb,
//                         sort_order
//                     )
//                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
//                     `,
//                     [
//                         id,
//                         sectionId,
//                         field.label.trim(),
//                         field.field_name,
//                         field.field_type,
//                         field.placeholder || null,
//                         field.help_text || null,
//                         JSON.stringify(field.options || []),
//                         field.is_required ? 1 : 0,
//                         field.accept || null,
//                         field.max_files || 1,
//                         field.max_file_size_mb || 10,
//                         field.sort_order || fieldIndex + 1
//                     ]
//                 );

//             }

//         }


//         // ========================================
//         // SAVE NEW VERSION SNAPSHOT
//         // ========================================

//         await saveFormVersion(
//             connection,
//             Number(id),
//             newVersion,
//             req.user.id
//         );


//         // ========================================
//         // COMMIT
//         // ========================================

//         await connection.commit();


//         return res.status(200).json({

//             success: true,

//             message: "Dynamic form updated successfully.",

//             form_id: Number(id),

//             previous_version: currentVersion,

//             current_version: newVersion,

//             status

//         });


//     } catch (error) {

//         if (connection) {
//             await connection.rollback();
//         }

//         console.error("Update Dynamic Form:", error);


//         return res.status(500).json({

//             success: false,

//             message: "Failed to update dynamic form."

//         });

//     } finally {

//         if (connection) {
//             connection.release();
//         }

//     }

// };


// // ========================================
// // 10. ADMIN DELETE DYNAMIC FORM
// // ========================================

// export const deleteDynamicForm = async (req, res) => {

//     let connection;

//     try {

//         // ADMIN CHECK

//         if (!isAdmin(req)) {
//             return res.status(403).json({
//                 success: false,
//                 message: "Admin access required."
//             });
//         }


//         const { id } = req.params;


//         // VALIDATE ID

//         if (
//             !Number.isInteger(Number(id)) ||
//             Number(id) <= 0
//         ) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid form ID."
//             });
//         }


//         connection = await db.getConnection();

//         await connection.beginTransaction();


//         // CHECK FORM EXISTS

//         const [forms] = await connection.execute(
//             `
//             SELECT id, title, status
//             FROM dynamic_forms
//             WHERE id = ?
//             LIMIT 1
//             FOR UPDATE
//             `,
//             [id]
//         );


//         if (!forms.length) {

//             await connection.rollback();

//             return res.status(404).json({
//                 success: false,
//                 message: "Form not found."
//             });

//         }


//         // CHECK EXISTING SUBMISSIONS

//         const [submissions] = await connection.execute(
//             `
//             SELECT COUNT(*) AS total
//             FROM dynamic_form_submissions
//             WHERE form_id = ?
//             `,
//             [id]
//         );


//         const totalSubmissions = Number(
//             submissions[0].total
//         );


//         // IF SUBMISSIONS EXIST
//         // ARCHIVE FORM INSTEAD OF PERMANENT DELETE

//         if (totalSubmissions > 0) {

//             await connection.execute(
//                 `
//                 UPDATE dynamic_forms
//                 SET status = 'ARCHIVED'
//                 WHERE id = ?
//                 `,
//                 [id]
//             );


//             await connection.commit();


//             return res.status(200).json({

//                 success: true,

//                 message:
//                     "Form has existing submissions. It has been archived instead of permanently deleted.",

//                 form_id: Number(id),

//                 status: "ARCHIVED",

//                 total_submissions: totalSubmissions

//             });

//         }


//         // NO SUBMISSIONS
//         // PERMANENT DELETE

//         await connection.execute(
//             `
//             DELETE FROM dynamic_forms
//             WHERE id = ?
//             `,
//             [id]
//         );


//         // Sections and fields will automatically
//         // delete because of ON DELETE CASCADE.


//         await connection.commit();


//         return res.status(200).json({

//             success: true,

//             message: "Dynamic form deleted successfully.",

//             form_id: Number(id),

//             deleted: true

//         });


//     } catch (error) {

//         if (connection) {
//             await connection.rollback();
//         }

//         console.error("Delete Dynamic Form:", error);


//         return res.status(500).json({

//             success: false,

//             message: "Failed to delete dynamic form."

//         });


//     } finally {

//         if (connection) {
//             connection.release();
//         }

//     }

// };



// // ========================================
// // ADMIN GET FORM VERSION HISTORY
// // ========================================

// export const getFormVersionHistory = async (req, res) => {

//     try {

//         if (!isAdmin(req)) {
//             return res.status(403).json({
//                 success: false,
//                 message: "Admin access required."
//             });
//         }


//         const { id } = req.params;


//         if (
//             !Number.isInteger(Number(id)) ||
//             Number(id) <= 0
//         ) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid form ID."
//             });
//         }


//         const [forms] = await db.execute(
//             `
//             SELECT id, title, current_version
//             FROM dynamic_forms
//             WHERE id = ?
//             LIMIT 1
//             `,
//             [id]
//         );


//         if (!forms.length) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Form not found."
//             });
//         }


//         const [versions] = await db.execute(
//             `
//             SELECT
//                 v.id,
//                 v.form_id,
//                 v.version_number,
//                 v.created_by,
//                 v.created_at,
//                 u.name AS created_by_name
//             FROM dynamic_form_versions v
//             LEFT JOIN users u
//                 ON u.id = v.created_by
//             WHERE v.form_id = ?
//             ORDER BY v.version_number DESC
//             `,
//             [id]
//         );


//         return res.status(200).json({

//             success: true,

//             form: forms[0],

//             total_versions: versions.length,

//             data: versions

//         });


//     } catch (error) {

//         console.error("Get Form Version History:", error);

//         return res.status(500).json({

//             success: false,

//             message: "Failed to fetch form version history."

//         });

//     }

// };



// // ========================================
// // USER GET QUERY DETAILS WITH FORM DATA
// // ========================================

// export const getFormDataByQueryId = async (req, res) => {

//     try {

//         const { query_id } = req.params;

//         let userId = req.user.id;





//         // ========================================
//         // VALIDATE QUERY ID
//         // ========================================

//         if (
//             !Number.isInteger(Number(query_id)) ||
//             Number(query_id) <= 0
//         ) {

//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid query ID."
//             });

//         }


//         // ========================================
//         // FETCH QUERY DETAILS
//         // ========================================

//         const [queries] = await db.execute(
//             `
//             SELECT
//                 q.id,
//                 q.user_id,
//                 q.employee_id,
//                 q.assignment_id,
//                 q.assigned_category,
//                 q.subcategory,
//                 q.search_target_region,
//                 q.ai_platform,
//                 q.query,
//                 q.status,
//                 q.created_at,
//                 q.updated_at

//             FROM \`query\` q

//             WHERE q.id = ?
//             AND q.user_id = ?

//             LIMIT 1
//             `,
//             [
//                 query_id,
//                 userId
//             ]
//         );


//         if (!queries.length) {

//             return res.status(404).json({
//                 success: false,
//                 message: "Query not found."
//             });

//         }


//         const query = queries[0];


//         // ========================================
//         // FETCH FORM SUBMISSIONS
//         // ========================================

//         const [submissions] = await db.execute(
//             `
//             SELECT
//                 s.id AS submission_id,
//                 s.form_id,
//                 s.user_id,
//                 s.query_id,
//                 s.form_version,
//                 s.form_snapshot,
//                 s.submitted_at

//             FROM dynamic_form_submissions s

//             WHERE s.query_id = ?
//             AND s.user_id = ?

//             ORDER BY s.submitted_at DESC
//             `,
//             [
//                 query_id,
//                 userId
//             ]
//         );


//         // ========================================
//         // IF FORM NOT SUBMITTED
//         // ========================================

//         if (!submissions.length) {

//             return res.status(200).json({

//                 success: true,

//                 message: "Query found, but no form submission exists.",

//                 query,

//                 total_submissions: 0,

//                 forms: []

//             });

//         }


//         // ========================================
//         // FETCH ANSWERS AND FILES
//         // ========================================

//         const formDetails = await Promise.all(

//             submissions.map(async (submission) => {


//                 // FETCH ANSWERS

//                 const [answers] = await db.execute(
//                     `
//                     SELECT
//                         a.id AS answer_id,
//                         a.field_id,
//                         a.field_snapshot,
//                         a.answer_value

//                     FROM dynamic_form_answers a

//                     WHERE a.submission_id = ?

//                     ORDER BY a.id ASC
//                     `,
//                     [
//                         submission.submission_id
//                     ]
//                 );


//                 // FETCH FILES FOR EACH ANSWER

//                 const answerDetails = await Promise.all(

//                     answers.map(async (answer) => {

//                         const [files] = await db.execute(
//                             `
//                             SELECT
//                                 id,
//                                 original_name,
//                                 stored_name,
//                                 mime_type,
//                                 file_size,
//                                 created_at

//                             FROM dynamic_form_files

//                             WHERE answer_id = ?
//                             `,
//                             [
//                                 answer.answer_id
//                             ]
//                         );


//                         return {

//                             answer_id: answer.answer_id,

//                             field_id: answer.field_id,

//                             field: parseJSON(
//                                 answer.field_snapshot,
//                                 {}
//                             ),

//                             value: parseJSON(
//                                 answer.answer_value,
//                                 answer.answer_value
//                             ),

//                             files: files.map(file => ({

//                                 id: file.id,

//                                 original_name: file.original_name,

//                                 mime_type: file.mime_type,

//                                 file_size: file.file_size,

//                                 download_endpoint:
//                                     `/api/dynamic-forms/files/${file.id}/download`

//                             }))

//                         };

//                     })

//                 );


//                 // RETURN FORM DETAILS

//                 return {

//                     submission_id: submission.submission_id,

//                     form_id: submission.form_id,

//                     form_version: submission.form_version,

//                     form: parseJSON(
//                         submission.form_snapshot,
//                         {}
//                     ),

//                     submitted_at: submission.submitted_at,

//                     answers: answerDetails

//                 };

//             })

//         );


//         // ========================================
//         // FINAL RESPONSE
//         // ========================================

//         return res.status(200).json({

//             success: true,

//             message: "Query and form details fetched successfully.",

//             query,

//             total_submissions: formDetails.length,

//             forms: formDetails

//         });


//     } catch (error) {

//         console.error(
//             "Get Form Data By Query ID:",
//             error
//         );

//         return res.status(500).json({

//             success: false,

//             message: "Failed to fetch query and form details."

//         });

//     }

// };




// // ========================================
// // ADMIN GET USER GET QUERY DETAILS WITH FORM DATA
// // ========================================

// export const getFormDataByQueryIdForAdmin = async (req, res) => {

//     try {

//         const { query_id } = req.params;

//         const { userId } = req.body;





//         // ========================================
//         // VALIDATE QUERY ID
//         // ========================================

//         if (
//             !Number.isInteger(Number(query_id)) ||
//             Number(query_id) <= 0
//         ) {

//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid query ID."
//             });

//         }


//         // ========================================
//         // FETCH QUERY DETAILS
//         // ========================================

//         const [queries] = await db.execute(
//             `
//             SELECT
//                 q.id,
//                 q.user_id,
//                 q.employee_id,
//                 q.assignment_id,
//                 q.assigned_category,
//                 q.subcategory,
//                 q.search_target_region,
//                 q.ai_platform,
//                 q.query,
//                 q.status,
//                 q.created_at,
//                 q.updated_at

//             FROM \`query\` q

//             WHERE q.id = ?
//             AND q.user_id = ?

//             LIMIT 1
//             `,
//             [
//                 query_id,
//                 userId
//             ]
//         );


//         if (!queries.length) {

//             return res.status(404).json({
//                 success: false,
//                 message: "Query not found."
//             });

//         }


//         const query = queries[0];


//         // ========================================
//         // FETCH FORM SUBMISSIONS
//         // ========================================

//         const [submissions] = await db.execute(
//             `
//             SELECT
//                 s.id AS submission_id,
//                 s.form_id,
//                 s.user_id,
//                 s.query_id,
//                 s.form_version,
//                 s.form_snapshot,
//                 s.submitted_at

//             FROM dynamic_form_submissions s

//             WHERE s.query_id = ?
//             AND s.user_id = ?

//             ORDER BY s.submitted_at DESC
//             `,
//             [
//                 query_id,
//                 userId
//             ]
//         );


//         // ========================================
//         // IF FORM NOT SUBMITTED
//         // ========================================

//         if (!submissions.length) {

//             return res.status(200).json({

//                 success: true,

//                 message: "Query found, but no form submission exists.",

//                 query,

//                 total_submissions: 0,

//                 forms: []

//             });

//         }


//         // ========================================
//         // FETCH ANSWERS AND FILES
//         // ========================================

//         const formDetails = await Promise.all(

//             submissions.map(async (submission) => {


//                 // FETCH ANSWERS

//                 const [answers] = await db.execute(
//                     `
//                     SELECT
//                         a.id AS answer_id,
//                         a.field_id,
//                         a.field_snapshot,
//                         a.answer_value

//                     FROM dynamic_form_answers a

//                     WHERE a.submission_id = ?

//                     ORDER BY a.id ASC
//                     `,
//                     [
//                         submission.submission_id
//                     ]
//                 );


//                 // FETCH FILES FOR EACH ANSWER

//                 const answerDetails = await Promise.all(

//                     answers.map(async (answer) => {

//                         const [files] = await db.execute(
//                             `
//                             SELECT
//                                 id,
//                                 original_name,
//                                 stored_name,
//                                 mime_type,
//                                 file_size,
//                                 created_at

//                             FROM dynamic_form_files

//                             WHERE answer_id = ?
//                             `,
//                             [
//                                 answer.answer_id
//                             ]
//                         );


//                         return {

//                             answer_id: answer.answer_id,

//                             field_id: answer.field_id,

//                             field: parseJSON(
//                                 answer.field_snapshot,
//                                 {}
//                             ),

//                             value: parseJSON(
//                                 answer.answer_value,
//                                 answer.answer_value
//                             ),

//                             files: files.map(file => ({

//                                 id: file.id,

//                                 original_name: file.original_name,

//                                 mime_type: file.mime_type,

//                                 file_size: file.file_size,

//                                 download_endpoint:
//                                     `/api/dynamic-forms/files/${file.id}/download`

//                             }))

//                         };

//                     })

//                 );


//                 // RETURN FORM DETAILS

//                 return {

//                     submission_id: submission.submission_id,

//                     form_id: submission.form_id,

//                     form_version: submission.form_version,

//                     form: parseJSON(
//                         submission.form_snapshot,
//                         {}
//                     ),

//                     submitted_at: submission.submitted_at,

//                     answers: answerDetails

//                 };

//             })

//         );


//         // ========================================
//         // FINAL RESPONSE
//         // ========================================

//         return res.status(200).json({

//             success: true,

//             message: "Query and form details fetched successfully.",

//             query,

//             total_submissions: formDetails.length,

//             forms: formDetails

//         });


//     } catch (error) {

//         console.error(
//             "Get Form Data By Query ID:",
//             error
//         );

//         return res.status(500).json({

//             success: false,

//             message: "Failed to fetch query and form details."

//         });

//     }

// };






import db from "../configs/db.js";
import fs from "fs";
import path from "path";


// ========================================
// HELPER: SAVE FORM VERSION
// ========================================

const saveFormVersion = async (
    connection,
    formId,
    versionNumber,
    createdBy
) => {

    // GET CURRENT FORM DETAILS

    const [forms] = await connection.execute(
        `
        SELECT
            id,
            title,
            description,
            status
        FROM dynamic_forms
        WHERE id = ?
        LIMIT 1
        `,
        [formId]
    );


    if (!forms.length) {
        throw new Error("Form not found.");
    }


    // GET CURRENT SECTIONS AND FIELDS

    const sections = await getFormStructure(
        connection,
        formId
    );


    // CREATE SNAPSHOT

    const snapshot = {

        id: forms[0].id,

        title: forms[0].title,

        description: forms[0].description,

        status: forms[0].status,

        version: versionNumber,

        sections

    };


    // SAVE VERSION

    await connection.execute(
        `
        INSERT INTO dynamic_form_versions
        (
            form_id,
            version_number,
            form_snapshot,
            created_by
        )
        VALUES (?, ?, ?, ?)
        `,
        [
            formId,
            versionNumber,
            JSON.stringify(snapshot),
            createdBy
        ]
    );


    return snapshot;

};





// ========================================
// CONSTANTS
// ========================================

const uploadDir = path.join(
    process.cwd(),
    "private_uploads",
    "dynamic_forms"
);

const ALLOWED_FIELD_TYPES = [
    "text",
    "textarea",
    "number",
    "email",
    "date",
    "select",
    "checkbox",
    "radio",
    "file"
];


// ========================================
// HELPER: ADMIN CHECK
// ========================================

const isAdmin = (req) => {
    return req.user &&
        ["ADMIN", "EMPLOYEES"].includes(req.user.role);
};


// ========================================
// HELPER: PARSE JSON
// ========================================

const parseJSON = (value, fallback = null) => {

    if (value === null || value === undefined) {
        return fallback;
    }

    if (typeof value === "object") {
        return value;
    }

    try {
        return JSON.parse(value);
    } catch {
        return fallback;
    }

};


// ========================================
// HELPER: VALIDATE FORM CONFIGURATION
// ========================================

const validateFieldConfig = (field) => {
    if (!field?.label || typeof field.label !== "string" || !field.label.trim()) return "Every field must have a label.";
    if (!field.field_name || !/^[a-zA-Z][a-zA-Z0-9_]*$/.test(field.field_name)) return "Every field needs a valid field_name.";
    if (!ALLOWED_FIELD_TYPES.includes(field.field_type)) return `Invalid field type: ${field.field_type}`;
    if (["select", "radio", "checkbox"].includes(field.field_type)) {
        if (!Array.isArray(field.options) || !field.options.length || !field.options.every(x => typeof x === "string" && x.trim())) return `Valid options are required for ${field.field_type}.`;
    }
    if (field.field_type === "file") {
        const maxFiles = Number(field.max_files || 1), maxSize = Number(field.max_file_size_mb || 10);
        if (!Number.isInteger(maxFiles) || maxFiles < 1 || maxFiles > 10 || !Number.isInteger(maxSize) || maxSize < 1 || maxSize > 20) return "Invalid file upload limits.";
    }
    return null;
};

const validateFormData = (data) => {
    const { title, sections } = data || {};
    if (!title || typeof title !== "string" || !title.trim()) return "Form title is required.";
    if (!Array.isArray(sections) || !sections.length) return "At least one section is required.";
    if (sections.length > 30) return "Maximum 30 sections are allowed.";
    let totalFields = 0;
    for (const section of sections) {
        if (!section.section_title || !String(section.section_title).trim()) return "Every section must have a title.";
        const normalFields = Array.isArray(section.fields) ? section.fields : [];
        const repeatGroups = Array.isArray(section.repeat_groups) ? section.repeat_groups : [];
        if (!normalFields.length && !repeatGroups.length) return `At least one field or repeat group is required in section: ${section.section_title}`;
        for (const field of normalFields) { totalFields++; const error = validateFieldConfig(field); if (error) return error; }
        const keys = new Set();
        for (const group of repeatGroups) {
            if (!group.group_key || !/^[a-zA-Z][a-zA-Z0-9_]*$/.test(group.group_key)) return "Every repeat group needs a valid group_key.";
            if (keys.has(group.group_key)) return `Duplicate repeat group key: ${group.group_key}`;
            keys.add(group.group_key);
            if (!group.group_label || !String(group.group_label).trim()) return "Every repeat group needs a group_label.";
            if (!Array.isArray(group.fields) || !group.fields.length) return `Fields are required in repeat group: ${group.group_label}`;
            const min = Number(group.min_items ?? 0), max = Number(group.max_items ?? 20);
            if (!Number.isInteger(min) || !Number.isInteger(max) || min < 0 || max < 1 || max > 50 || min > max) return `Invalid min_items/max_items for ${group.group_label}.`;
            for (const field of group.fields) { totalFields++; const error = validateFieldConfig(field); if (error) return error; }
        }
    }
    if (totalFields > 200) return "Maximum 200 fields are allowed.";
    return null;
};


// ========================================
// HELPER: GET FORM STRUCTURE
// ========================================

const getFormStructure = async (connection, formId) => {
    const [sections] = await connection.execute(`SELECT id, section_title, section_description, sort_order FROM dynamic_form_sections WHERE form_id = ? ORDER BY sort_order ASC, id ASC`, [formId]);
    const [fields] = await connection.execute(`SELECT id, section_id, repeat_group_id, label, field_name, field_type, placeholder, help_text, options, is_required, accept, max_files, max_file_size_mb, sort_order FROM dynamic_form_fields WHERE form_id = ? ORDER BY sort_order ASC, id ASC`, [formId]);
    const [groups] = await connection.execute(`SELECT id, section_id, group_key, group_label, add_button_label, min_items, max_items, sort_order FROM dynamic_form_repeat_groups WHERE form_id = ? ORDER BY sort_order ASC, id ASC`, [formId]);
    const mapField = field => ({ id: field.id, label: field.label, field_name: field.field_name, field_type: field.field_type, placeholder: field.placeholder, help_text: field.help_text, options: parseJSON(field.options, []), is_required: Boolean(field.is_required), accept: field.accept, max_files: field.max_files, max_file_size_mb: field.max_file_size_mb, sort_order: field.sort_order });
    return sections.map(section => ({
        id: section.id, section_title: section.section_title, section_description: section.section_description, sort_order: section.sort_order,
        fields: fields.filter(f => Number(f.section_id) === Number(section.id) && !f.repeat_group_id).map(mapField),
        repeat_groups: groups.filter(g => Number(g.section_id) === Number(section.id)).map(g => ({
            id: g.id, group_key: g.group_key, group_label: g.group_label, add_button_label: g.add_button_label, min_items: g.min_items, max_items: g.max_items, sort_order: g.sort_order,
            fields: fields.filter(f => Number(f.repeat_group_id) === Number(g.id)).map(mapField)
        }))
    }));
};


const insertSectionFieldsAndGroups = async (connection, formId, sectionId, section) => {
    const normalFields = Array.isArray(section.fields) ? section.fields : [];
    for (let i = 0; i < normalFields.length; i++) {
        const f = normalFields[i];
        await connection.execute(`INSERT INTO dynamic_form_fields (form_id, section_id, repeat_group_id, label, field_name, field_type, placeholder, help_text, options, is_required, accept, max_files, max_file_size_mb, sort_order) VALUES (?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [formId, sectionId, f.label.trim(), f.field_name, f.field_type, f.placeholder || null, f.help_text || null, JSON.stringify(f.options || []), f.is_required ? 1 : 0, f.accept || null, f.max_files || 1, f.max_file_size_mb || 10, f.sort_order || i + 1]);
    }
    const groups = Array.isArray(section.repeat_groups) ? section.repeat_groups : [];
    for (let gi = 0; gi < groups.length; gi++) {
        const g = groups[gi];
        const [gr] = await connection.execute(`INSERT INTO dynamic_form_repeat_groups (form_id, section_id, group_key, group_label, add_button_label, min_items, max_items, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [formId, sectionId, g.group_key, g.group_label.trim(), g.add_button_label || "Add More", Number(g.min_items ?? 0), Number(g.max_items ?? 20), g.sort_order || gi + 1]);
        for (let fi = 0; fi < g.fields.length; fi++) {
            const f = g.fields[fi];
            await connection.execute(`INSERT INTO dynamic_form_fields (form_id, section_id, repeat_group_id, label, field_name, field_type, placeholder, help_text, options, is_required, accept, max_files, max_file_size_mb, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [formId, sectionId, gr.insertId, f.label.trim(), f.field_name, f.field_type, f.placeholder || null, f.help_text || null, JSON.stringify(f.options || []), f.is_required ? 1 : 0, f.accept || null, f.max_files || 1, f.max_file_size_mb || 10, f.sort_order || fi + 1]);
        }
    }
};

// ========================================
// 1. ADMIN CREATE DYNAMIC FORM
// ========================================

export const createDynamicForm = async (req, res) => {

    let connection;

    try {

        if (!isAdmin(req)) {
            return res.status(403).json({
                success: false,
                message: "Admin access required."
            });
        }

        const data = req.body;

        const validationError =
            validateFormData(data);

        if (validationError) {

            return res.status(400).json({
                success: false,
                message: validationError
            });

        }

        const {
            title,
            description,
            status = "DRAFT",
            sections
        } = data;

        if (
            !["DRAFT", "PUBLISHED"].includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid form status."
            });
        }

        connection = await db.getConnection();

        await connection.beginTransaction();

        // Create main form

        const [formResult] = await connection.execute(
            `
            INSERT INTO dynamic_forms
            (
                title,
                description,
                status,
                created_by
            )
            VALUES (?, ?, ?, ?)
            `,
            [
                title.trim(),
                description || null,
                status,
                req.user.id
            ]
        );

        const formId = formResult.insertId;


        // Create sections and fields

        for (
            let sectionIndex = 0;
            sectionIndex < sections.length;
            sectionIndex++
        ) {

            const section = sections[sectionIndex];

            const [sectionResult] =
                await connection.execute(
                    `
                    INSERT INTO dynamic_form_sections
                    (
                        form_id,
                        section_title,
                        section_description,
                        sort_order
                    )
                    VALUES (?, ?, ?, ?)
                    `,
                    [
                        formId,
                        section.section_title.trim(),
                        section.section_description || null,
                        section.sort_order || sectionIndex + 1
                    ]
                );

            const sectionId =
                sectionResult.insertId;


            await insertSectionFieldsAndGroups(
                connection,
                formId,
                sectionId,
                section
            );

        }



        // ========================================
        // SAVE INITIAL VERSION
        // ========================================

        await saveFormVersion(
            connection,
            formId,
            1,
            req.user.id
        );

        await connection.commit();

        return res.status(201).json({

            success: true,

            message: "Dynamic form created successfully.",

            form_id: formId,

            created_by: req.user.id,

            status

        });

    } catch (error) {

        if (connection) {
            await connection.rollback();
        }

        console.error("Create Dynamic Form:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create dynamic form."
        });

    } finally {

        if (connection) {
            connection.release();
        }

    }

};


// ========================================
// 2. ADMIN GET ALL FORMS
// ========================================

export const getAdminForms = async (req, res) => {

    try {

        if (!isAdmin(req)) {
            return res.status(403).json({
                success: false,
                message: "Admin access required."
            });
        }

        const [forms] = await db.execute(
            `
            SELECT

                f.id,
                f.title,
                f.description,
                f.status,
                f.created_by,
                f.created_at,
                f.updated_at,

                u.name AS admin_name,

                (
                    SELECT COUNT(*)
                    FROM dynamic_form_sections s
                    WHERE s.form_id = f.id
                ) AS total_sections,

                (
                    SELECT COUNT(*)
                    FROM dynamic_form_fields fld
                    WHERE fld.form_id = f.id
                ) AS total_fields,

                (
                    SELECT COUNT(*)
                    FROM dynamic_form_submissions sub
                    WHERE sub.form_id = f.id
                ) AS total_submissions

            FROM dynamic_forms f

            LEFT JOIN users u
                ON u.id = f.created_by

            ORDER BY f.created_at DESC
            `
        );

        return res.status(200).json({
            success: true,
            total: forms.length,
            data: forms
        });

    } catch (error) {

        console.error("Get Admin Forms:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch forms."
        });

    }

};


// ========================================
// 3. GET FORM BY ID
// ADMIN CAN SEE ALL
// USER CAN SEE PUBLISHED
// ========================================

export const getDynamicFormById = async (req, res) => {

    try {

        const { id } = req.params;

        if (
            !Number.isInteger(Number(id)) ||
            Number(id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid form ID."
            });
        }

        const [forms] = await db.execute(
            `
            SELECT
                f.*,
                u.name AS admin_name
            FROM dynamic_forms f
            LEFT JOIN users u
                ON u.id = f.created_by
            WHERE f.id = ?
            LIMIT 1
            `,
            [id]
        );

        if (!forms.length) {
            return res.status(404).json({
                success: false,
                message: "Form not found."
            });
        }

        const form = forms[0];

        if (
            form.status !== "PUBLISHED" &&
            !isAdmin(req)
        ) {
            return res.status(403).json({
                success: false,
                message: "This form is not available."
            });
        }

        const sections = await getFormStructure(
            db,
            id
        );

        return res.status(200).json({

            success: true,

            data: {
                id: form.id,
                title: form.title,
                description: form.description,
                status: form.status,
                created_by: form.created_by,
                admin_name: form.admin_name,
                created_at: form.created_at,
                sections
            }

        });

    } catch (error) {

        console.error("Get Dynamic Form:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch form."
        });

    }

};


// ========================================
// 4. USER GET PUBLISHED FORMS
// ========================================

export const getPublishedForms = async (req, res) => {

    try {

        const [forms] = await db.execute(
            `
            SELECT

                f.id,
                f.title,
                f.description,
                f.created_at,

                u.name AS admin_name,

                (
                    SELECT COUNT(*)
                    FROM dynamic_form_sections s
                    WHERE s.form_id = f.id
                ) AS total_sections

            FROM dynamic_forms f

            LEFT JOIN users u
                ON u.id = f.created_by

            WHERE f.status = 'PUBLISHED'

            ORDER BY f.created_at DESC
            `
        );

        return res.status(200).json({
            success: true,
            total: forms.length,
            data: forms
        });

    } catch (error) {

        console.error("Get Published Forms:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch published forms."
        });

    }

};


// ========================================
// 5. USER SUBMIT DYNAMIC FORM
// ========================================

const valueIsEmpty = value => value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0);

const validateAnswerValue = (field, value, requiredCheck = true) => {
    if (valueIsEmpty(value)) { if (requiredCheck && field.is_required) throw new Error(`${field.label} is required.`); return; }
    if (field.field_type === "checkbox") {
        if (!Array.isArray(value)) throw new Error(`${field.label} must be an array.`);
        if (value.some(v => !(field.options || []).includes(v))) throw new Error(`Invalid option in ${field.label}.`);
    } else if (["select", "radio"].includes(field.field_type)) {
        if (typeof value !== "string" || !(field.options || []).includes(value)) throw new Error(`Invalid selection for ${field.label}.`);
    } else if (["text", "textarea", "email", "number", "date"].includes(field.field_type)) {
        if (!["string", "number"].includes(typeof value)) throw new Error(`Invalid value for ${field.label}.`);
        const v = String(value);
        if (v.length > 10000) throw new Error(`${field.label} exceeds maximum length.`);
        if (field.field_type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) throw new Error(`Invalid email for ${field.label}.`);
        if (field.field_type === "number" && !Number.isFinite(Number(value))) throw new Error(`Invalid number for ${field.label}.`);
        if (field.field_type === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new Error(`Invalid date for ${field.label}.`);
    }
};

const answerIdentity = (fieldId, groupKey = null, repeatIndex = null) => groupKey === null ? `field:${fieldId}` : `repeat:${groupKey}:${repeatIndex}:${fieldId}`;

const saveDynamicFormData = async (req, res, asDraft) => {
    let connection;
    const uploadedFiles = req.files || [];
    try {
        const formId = Number(req.params.id), userId = Number(req.user.id), queryId = Number(req.body.query_id);
        if (!Number.isInteger(formId) || formId <= 0 || !Number.isInteger(queryId) || queryId <= 0) return res.status(400).json({ success: false, message: "Valid form ID and query_id are required." });
        const answers = parseJSON(req.body.answers, {});
        const repeatableGroups = parseJSON(req.body.repeatable_groups, {});
        if (!answers || typeof answers !== "object" || Array.isArray(answers) || !repeatableGroups || typeof repeatableGroups !== "object" || Array.isArray(repeatableGroups)) return res.status(400).json({ success: false, message: "answers and repeatable_groups must be JSON objects." });
        connection = await db.getConnection();
        await connection.beginTransaction();
        const [forms] = await connection.execute(`SELECT id,title,description,status,current_version FROM dynamic_forms WHERE id=? AND status='PUBLISHED' LIMIT 1 FOR UPDATE`, [formId]);
        if (!forms.length) { await connection.rollback(); return res.status(404).json({ success: false, message: "Published form not found." }); }
        const [queries] = await connection.execute(`SELECT id FROM \`query\` WHERE id=? AND user_id=? LIMIT 1`, [queryId, userId]);
        if (!queries.length) { await connection.rollback(); return res.status(404).json({ success: false, message: "Query not found or does not belong to this user." }); }
        const sections = await getFormStructure(connection, formId);
        const normalFields = sections.flatMap(s => s.fields || []);
        const groups = sections.flatMap(s => s.repeat_groups || []);
        const allFields = [...normalFields, ...groups.flatMap(g => g.fields.map(f => ({ ...f, repeat_group_key: g.group_key, repeat_group_label: g.group_label })))];
        const fieldsMap = new Map(allFields.map(f => [String(f.id), f]));
        const [draftFileAnswers] = await connection.execute(`
            SELECT DISTINCT a.field_id, a.field_snapshot
            FROM dynamic_form_answers a
            JOIN dynamic_form_submissions s ON s.id = a.submission_id
            JOIN dynamic_form_files df ON df.answer_id = a.id
            WHERE s.form_id=? AND s.user_id=? AND s.query_id=? AND s.status='DRAFT'
        `, [formId, userId, queryId]);
        const existingDraftFileKeys = new Set(draftFileAnswers.map(row => {
            const snap = parseJSON(row.field_snapshot, {});
            return answerIdentity(row.field_id, snap.repeat_group_key || null, snap.repeat_index ?? null);
        }));
        for (const key of Object.keys(answers)) if (!fieldsMap.has(key) || fieldsMap.get(key).repeat_group_key) throw new Error(`Invalid normal field ID: ${key}`);
        for (const key of Object.keys(repeatableGroups)) if (!groups.some(g => g.group_key === key)) throw new Error(`Invalid repeat group: ${key}`);
        const fileMap = new Map();
        for (const file of uploadedFiles) {
            let match = file.fieldname.match(/^field_(\d+)$/);
            let key;
            if (match) {
                const f = fieldsMap.get(match[1]);
                if (!f || f.repeat_group_key || f.field_type !== "file") throw new Error("File upload field is invalid.");
                key = answerIdentity(match[1]);
            } else {
                match = file.fieldname.match(/^repeat_([a-zA-Z][a-zA-Z0-9_]*)_(\d+)_(\d+)$/);
                if (!match) throw new Error("Invalid file field name. Use field_<fieldId> or repeat_<groupKey>_<index>_<fieldId>.");
                const [, groupKey, index, fieldId] = match;
                const f = fieldsMap.get(fieldId);
                if (!f || f.repeat_group_key !== groupKey || f.field_type !== "file") throw new Error("Repeat group file upload field is invalid.");
                key = answerIdentity(fieldId, groupKey, Number(index));
            }
            const list = fileMap.get(key) || []; list.push(file); fileMap.set(key, list);
        }
        const entries = [];
        for (const field of normalFields) {
            const value = answers[String(field.id)];
            const files = fileMap.get(answerIdentity(field.id)) || [];
            if (field.field_type === "file") {
                if (!asDraft && field.is_required && !files.length && !existingDraftFileKeys.has(answerIdentity(field.id))) throw new Error(`${field.label} is required.`);
                if (files.length > Number(field.max_files || 1)) throw new Error(`Too many files for ${field.label}.`);
            } else validateAnswerValue(field, value, !asDraft);
            entries.push({ field, value: field.field_type === "file" ? null : value, files, groupKey: null, repeatIndex: null });
        }
        for (const group of groups) {
            const items = repeatableGroups[group.group_key] ?? [];
            if (!Array.isArray(items)) throw new Error(`${group.group_label} must be an array.`);
            if (items.length > Number(group.max_items)) throw new Error(`${group.group_label} allows maximum ${group.max_items} items.`);
            if (!asDraft && items.length < Number(group.min_items)) throw new Error(`${group.group_label} requires at least ${group.min_items} items.`);
            items.forEach((item, index) => {
                if (!item || typeof item !== "object" || Array.isArray(item)) throw new Error(`Invalid item in ${group.group_label}.`);
                const allowedIds = new Set(group.fields.map(f => String(f.id)));
                for (const k of Object.keys(item)) if (!allowedIds.has(k)) throw new Error(`Invalid field ${k} in ${group.group_label}.`);
                for (const field of group.fields) {
                    const value = item[String(field.id)];
                    const files = fileMap.get(answerIdentity(field.id, group.group_key, index)) || [];
                    if (field.field_type === "file") {
                        if (!asDraft && field.is_required && !files.length && !existingDraftFileKeys.has(answerIdentity(field.id, group.group_key, index))) throw new Error(`${field.label} is required in ${group.group_label} item ${index + 1}.`);
                        if (files.length > Number(field.max_files || 1)) throw new Error(`Too many files for ${field.label}.`);
                    } else validateAnswerValue(field, value, !asDraft);
                    entries.push({ field, value: field.field_type === "file" ? null : value, files, groupKey: group.group_key, repeatIndex: index });
                }
            });
        }
        // Validate file size and admin-configured accept rules.
        for (const entry of entries) for (const file of entry.files) {
            const f = entry.field;
            if (file.size > Number(f.max_file_size_mb || 10) * 1024 * 1024) throw new Error(`File size exceeded for ${f.label}.`);
            if (f.accept) {
                const accepted = f.accept.split(",").map(x => x.trim().toLowerCase());
                const ext = path.extname(file.originalname).toLowerCase(), mime = file.mimetype.toLowerCase();
                if (!accepted.some(t => t.startsWith(".") ? t === ext : t.endsWith("/*") ? mime.startsWith(t.slice(0, -1)) : t === mime)) throw new Error(`Invalid file type for ${f.label}.`);
            }
        }
        const snapshot = { id: forms[0].id, title: forms[0].title, description: forms[0].description, version: forms[0].current_version, sections };
        const [oldRows] = await connection.execute(`SELECT id,field_id,field_snapshot,answer_value FROM dynamic_form_answers WHERE submission_id IN (SELECT id FROM dynamic_form_submissions WHERE form_id=? AND user_id=? AND query_id=? AND status='DRAFT')`, [formId, userId, queryId]);
        const [subRows] = await connection.execute(`SELECT id FROM dynamic_form_submissions WHERE form_id=? AND user_id=? AND query_id=? AND status='DRAFT' ORDER BY id DESC LIMIT 1 FOR UPDATE`, [formId, userId, queryId]);
        let submissionId;
        if (subRows.length) {
            submissionId = subRows[0].id;
            await connection.execute(`UPDATE dynamic_form_submissions SET form_version=?,form_snapshot=?,status=?,draft_saved_at=IF(?='DRAFT',NOW(),draft_saved_at),submitted_at=IF(?='SUBMITTED',NOW(),NULL) WHERE id=?`, [forms[0].current_version, JSON.stringify(snapshot), asDraft ? "DRAFT" : "SUBMITTED", asDraft ? "DRAFT" : "SUBMITTED", asDraft ? "DRAFT" : "SUBMITTED", submissionId]);
        } else {
            const [ins] = await connection.execute(`INSERT INTO dynamic_form_submissions (form_id,user_id,query_id,form_version,form_snapshot,status,draft_saved_at,submitted_at) VALUES (?,?,?,?,?,?,IF(?='DRAFT',NOW(),NULL),IF(?='SUBMITTED',NOW(),NULL))`, [formId, userId, queryId, forms[0].current_version, JSON.stringify(snapshot), asDraft ? "DRAFT" : "SUBMITTED", asDraft ? "DRAFT" : "SUBMITTED", asDraft ? "DRAFT" : "SUBMITTED"]);
            submissionId = ins.insertId;
        }
        // Existing file metadata is retained when the same file field is not re-uploaded.
        const oldFileMap = new Map();
        if (oldRows.length) {
            const oldIds = oldRows.map(x => x.id);
            const [oldFiles] = await connection.query(`SELECT * FROM dynamic_form_files WHERE answer_id IN (${oldIds.map(() => "?").join(",")})`, oldIds);
            for (const row of oldRows) {
                const snap = parseJSON(row.field_snapshot, {});
                const key = answerIdentity(row.field_id, snap.repeat_group_key || null, snap.repeat_index ?? null);
                oldFileMap.set(key, { row, files: oldFiles.filter(f => Number(f.answer_id) === Number(row.id)) });
            }
        }
        const keepKeys = new Set();
        for (const entry of entries) {
            const key = answerIdentity(entry.field.id, entry.groupKey, entry.repeatIndex);
            keepKeys.add(key);
            const prior = oldFileMap.get(key);
            const fieldSnapshot = { ...entry.field, ...(entry.groupKey ? { repeat_group_key: entry.groupKey, repeat_group_label: entry.field.repeat_group_label, repeat_index: entry.repeatIndex } : {}) };
            let answerValue = entry.field.field_type === "file" ? (entry.files.length ? JSON.stringify(entry.files.map(f => ({ original_name: f.originalname, stored_name: f.filename }))) : (prior?.row.answer_value ?? null)) : (entry.value === undefined || entry.value === null ? null : JSON.stringify(entry.value));
            let answerId;
            if (prior) {
                answerId = prior.row.id;
                await connection.execute(`UPDATE dynamic_form_answers SET field_id=?,field_snapshot=?,answer_value=? WHERE id=?`, [entry.field.id, JSON.stringify(fieldSnapshot), answerValue, answerId]);
                if (entry.files.length) {
                    await connection.execute(`DELETE FROM dynamic_form_files WHERE answer_id=?`, [answerId]);
                    for (const oldFile of prior.files) { try { fs.unlinkSync(path.join(uploadDir, path.basename(oldFile.stored_name))); } catch { } }
                }
            } else {
                const [ar] = await connection.execute(`INSERT INTO dynamic_form_answers (submission_id,field_id,field_snapshot,answer_value) VALUES (?,?,?,?)`, [submissionId, entry.field.id, JSON.stringify(fieldSnapshot), answerValue]);
                answerId = ar.insertId;
            }
            const filesToInsert = entry.files.length ? entry.files : (prior?.files || []);
            for (const f of filesToInsert) {
                if (entry.files.length) await connection.execute(`INSERT INTO dynamic_form_files (submission_id,answer_id,original_name,stored_name,mime_type,file_size) VALUES (?,?,?,?,?,?)`, [submissionId, answerId, f.originalname, f.filename, f.mimetype, f.size]);
                else if (prior) await connection.execute(`UPDATE dynamic_form_files SET submission_id=?,answer_id=? WHERE id=?`, [submissionId, answerId, f.id]);
            }
        }
        // Remove answers that are no longer present in the submitted draft/final payload.
        for (const old of oldRows) {
            const snap = parseJSON(old.field_snapshot, {});
            const key = answerIdentity(old.field_id, snap.repeat_group_key || null, snap.repeat_index ?? null);
            if (!keepKeys.has(key)) {
                const [files] = await connection.execute(`SELECT stored_name FROM dynamic_form_files WHERE answer_id=?`, [old.id]);
                for (const f of files) { try { fs.unlinkSync(path.join(uploadDir, path.basename(f.stored_name))); } catch { } }
                await connection.execute(`DELETE FROM dynamic_form_answers WHERE id=?`, [old.id]);
            }
        }
        // Newly uploaded files are already on disk; DB transaction rollback is handled below.
        await connection.commit();
        return res.status(asDraft ? 200 : 201).json({ success: true, message: asDraft ? "Form draft saved successfully." : "Form submitted successfully.", submission_id: submissionId, form_id: formId, query_id: queryId, status: asDraft ? "DRAFT" : "SUBMITTED" });
    } catch (error) {
        if (connection) await connection.rollback();
        for (const file of uploadedFiles) { try { fs.unlinkSync(file.path); } catch { } }
        console.error(asDraft ? "Save Dynamic Form Draft:" : "Submit Dynamic Form:", error);
        const clientError = /required|Invalid|invalid|Too many|exceeded|must be|allows maximum|at least|Maximum|options|selection|email|number|date|field ID|repeat group/i.test(error.message || "");
        return res.status(clientError ? 400 : 500).json({ success: false, message: clientError ? error.message : "Failed to save form data." });
    } finally { if (connection) connection.release(); }
};

export const saveDynamicFormDraft = (req, res) => saveDynamicFormData(req, res, true);
export const submitDynamicForm = (req, res) => saveDynamicFormData(req, res, false);

export const getDynamicFormDraft = async (req, res) => {
    try {
        const formId = Number(req.params.id), queryId = Number(req.query.query_id), userId = Number(req.user.id);
        if (!Number.isInteger(formId) || formId <= 0 || !Number.isInteger(queryId) || queryId <= 0) return res.status(400).json({ success: false, message: "Valid form ID and query_id are required." });
        const [rows] = await db.execute(`SELECT id AS submission_id,form_id,user_id,query_id,form_version,form_snapshot,status,draft_saved_at,submitted_at FROM dynamic_form_submissions WHERE form_id=? AND user_id=? AND query_id=? AND status='DRAFT' ORDER BY id DESC LIMIT 1`, [formId, userId, queryId]);
        if (!rows.length) return res.status(200).json({ success: true, message: "No saved draft found.", data: null });
        const submission = rows[0];
        const [answers] = await db.execute(`SELECT id AS answer_id,field_id,field_snapshot,answer_value FROM dynamic_form_answers WHERE submission_id=? ORDER BY id`, [submission.submission_id]);
        const details = [];
        for (const a of answers) {
            const [files] = await db.execute(`SELECT id,original_name,mime_type,file_size FROM dynamic_form_files WHERE answer_id=?`, [a.answer_id]);
            details.push({ answer_id: a.answer_id, field_id: a.field_id, field: parseJSON(a.field_snapshot, {}), value: parseJSON(a.answer_value, a.answer_value), files: files.map(f => ({ ...f, download_endpoint: `/api/dynamic-forms/files/${f.id}/download` })) });
        }
        return res.status(200).json({ success: true, data: { ...submission, form: parseJSON(submission.form_snapshot, {}), answers: details } });
    } catch (error) { console.error("Get Dynamic Form Draft:", error); return res.status(500).json({ success: false, message: "Failed to fetch draft." }); }
};


// ========================================
// 6. ADMIN GET ALL FORM SUBMISSIONS
// ========================================

export const getFormSubmissions = async (req, res) => {

    try {

        if (!isAdmin(req)) {
            return res.status(403).json({
                success: false,
                message: "Admin access required."
            });
        }

        const { id } = req.params;

        const [forms] = await db.execute(
            `
            SELECT id, title
            FROM dynamic_forms
            WHERE id = ?
            LIMIT 1
            `,
            [id]
        );

        if (!forms.length) {
            return res.status(404).json({
                success: false,
                message: "Form not found."
            });
        }

        const [submissions] = await db.execute(
            `
            SELECT

                s.id AS submission_id,

                s.query_id,
q.query AS query_text,
q.status AS query_status,
q.assignment_id,
q.employee_id,

                s.form_id,

                s.user_id,

                s.status,
                s.draft_saved_at,
                s.submitted_at,

                u.name AS user_name,

                u.email AS user_email,

                u.phone AS user_phone

            FROM dynamic_form_submissions s

            LEFT JOIN users u
                ON u.id = s.user_id

            LEFT JOIN query q
                ON q.id = s.query_id

            WHERE s.form_id = ?

            ORDER BY s.submitted_at DESC
            `,
            [id]
        );

        return res.status(200).json({

            success: true,

            form: forms[0],

            total_submissions: submissions.length,

            data: submissions

        });

    } catch (error) {

        console.error("Get Form Submissions:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch submissions."
        });

    }

};


// ========================================
// 7. ADMIN GET SUBMISSION DETAILS
// ========================================

export const getSubmissionDetails = async (req, res) => {

    try {

        if (!isAdmin(req)) {
            return res.status(403).json({
                success: false,
                message: "Admin access required."
            });
        }

        const { id } = req.params;

        const [submissions] = await db.execute(
            `
            SELECT

                s.id,
                s.form_id,
                s.user_id,
                s.form_snapshot,
                s.status,
                s.draft_saved_at,
                s.submitted_at,
                s.form_version,

                s.query_id,

q.query AS query_text,
q.status AS query_status,
q.assignment_id,
q.employee_id,

                u.name AS user_name,
                u.email AS user_email,
                u.phone AS user_phone,

                f.created_by AS form_created_by,
                admin.name AS form_created_by_name

            FROM dynamic_form_submissions s

            JOIN users u
                ON u.id = s.user_id

            JOIN dynamic_forms f
                ON f.id = s.form_id

            LEFT JOIN users admin
                ON admin.id = f.created_by
            
            LEFT JOIN query q
                ON q.id = s.query_id

            WHERE s.id = ?

            LIMIT 1
            `,
            [id]
        );

        if (!submissions.length) {
            return res.status(404).json({
                success: false,
                message: "Submission not found."
            });
        }

        const submission = submissions[0];

        const [answers] = await db.execute(
            `
            SELECT

                a.id AS answer_id,

                a.field_id,

                a.field_snapshot,

                a.answer_value

            FROM dynamic_form_answers a

            WHERE a.submission_id = ?

            ORDER BY a.id ASC
            `,
            [id]
        );


        // Fetch files for each answer

        const answerDetails = await Promise.all(
            answers.map(async answer => {

                const [files] = await db.execute(
                    `
                    SELECT

                        id,
                        original_name,
                        mime_type,
                        file_size,
                        created_at

                    FROM dynamic_form_files

                    WHERE answer_id = ?
                    `,
                    [answer.answer_id]
                );

                return {

                    answer_id: answer.answer_id,

                    field_id: answer.field_id,

                    field: parseJSON(
                        answer.field_snapshot,
                        {}
                    ),

                    value: parseJSON(
                        answer.answer_value,
                        answer.answer_value
                    ),

                    files: files.map(file => ({
                        id: file.id,
                        original_name: file.original_name,
                        mime_type: file.mime_type,
                        file_size: file.file_size,
                        download_endpoint:
                            `/api/dynamic-forms/files/${file.id}/download`
                    }))

                };

            })
        );


        return res.status(200).json({

            success: true,

            submission: {

                submission_id: submission.id,

                form_id: submission.form_id,
                form_version: submission.form_version,

                form: parseJSON(
                    submission.form_snapshot,
                    {}
                ),

                form_created_by: submission.form_created_by,

                form_created_by_name:
                    submission.form_created_by_name,

                user: {

                    id: submission.user_id,

                    name: submission.user_name,

                    email: submission.user_email,

                    phone: submission.user_phone

                },

                status: submission.status || "SUBMITTED",
                draft_saved_at: submission.draft_saved_at || null,
                submitted_at: submission.submitted_at,

                answers: answerDetails

            }

        });

    } catch (error) {

        console.error("Submission Details:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch submission details."
        });

    }

};


// ========================================
// 8. DOWNLOAD PRIVATE FORM FILE
// ========================================

export const downloadFormFile = async (req, res) => {

    try {

        const { id } = req.params;

        const [files] = await db.execute(
            `
            SELECT

                df.*,

                s.user_id

            FROM dynamic_form_files df

            JOIN dynamic_form_submissions s
                ON s.id = df.submission_id

            WHERE df.id = ?

            LIMIT 1
            `,
            [id]
        );

        if (!files.length) {
            return res.status(404).json({
                success: false,
                message: "File not found."
            });
        }

        const file = files[0];

        // Only ADMIN, EMPLOYEES and the submission owner

        if (
            !isAdmin(req) &&
            Number(file.user_id) !== Number(req.user.id)
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot access this file."
            });
        }

        const filePath = path.join(
            uploadDir,
            path.basename(file.stored_name)
        );

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                success: false,
                message: "File is missing from server."
            });
        }

        res.download(
            filePath,
            file.original_name
        );

    } catch (error) {

        console.error("Download Form File:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to download file."
        });

    }

};




// ========================================
// ADMIN UPDATE DYNAMIC FORM
// VERSIONING ENABLED
// ========================================

export const updateDynamicForm = async (req, res) => {

    let connection;

    try {

        if (!isAdmin(req)) {
            return res.status(403).json({
                success: false,
                message: "Admin access required."
            });
        }


        const { id } = req.params;

        if (
            !Number.isInteger(Number(id)) ||
            Number(id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid form ID."
            });
        }


        const data = req.body;

        const validationError = validateFormData(data);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }


        const {
            title,
            description,
            status = "DRAFT",
            sections
        } = data;


        if (
            !["DRAFT", "PUBLISHED", "ARCHIVED"].includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid form status."
            });
        }


        connection = await db.getConnection();

        await connection.beginTransaction();


        // ========================================
        // CHECK FORM
        // ========================================

        const [forms] = await connection.execute(
            `
            SELECT
                id,
                current_version
            FROM dynamic_forms
            WHERE id = ?
            LIMIT 1
            FOR UPDATE
            `,
            [id]
        );


        if (!forms.length) {

            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Form not found."
            });

        }


        const currentVersion = Number(
            forms[0].current_version
        );

        const newVersion = currentVersion + 1;


        // ========================================
        // UPDATE MAIN FORM
        // ========================================

        await connection.execute(
            `
            UPDATE dynamic_forms
            SET
                title = ?,
                description = ?,
                status = ?,
                current_version = ?
            WHERE id = ?
            `,
            [
                title.trim(),
                description || null,
                status,
                newVersion,
                id
            ]
        );


        // Delete fields first (they reference repeat groups), then groups and sections.
        await connection.execute(`DELETE FROM dynamic_form_fields WHERE form_id = ?`, [id]);
        await connection.execute(`DELETE FROM dynamic_form_repeat_groups WHERE form_id = ?`, [id]);
        await connection.execute(`DELETE FROM dynamic_form_sections WHERE form_id = ?`, [id]);

        // Recreate sections, normal fields and repeatable groups.
        for (let sectionIndex = 0; sectionIndex < sections.length; sectionIndex++) {
            const section = sections[sectionIndex];
            const [sectionResult] = await connection.execute(`INSERT INTO dynamic_form_sections (form_id,section_title,section_description,sort_order) VALUES (?,?,?,?)`, [id, section.section_title.trim(), section.section_description || null, section.sort_order || sectionIndex + 1]);
            await insertSectionFieldsAndGroups(connection, Number(id), sectionResult.insertId, section);
        }

        // ========================================
        // SAVE NEW VERSION SNAPSHOT
        // ========================================

        await saveFormVersion(
            connection,
            Number(id),
            newVersion,
            req.user.id
        );


        // ========================================
        // COMMIT
        // ========================================

        await connection.commit();


        return res.status(200).json({

            success: true,

            message: "Dynamic form updated successfully.",

            form_id: Number(id),

            previous_version: currentVersion,

            current_version: newVersion,

            status

        });


    } catch (error) {

        if (connection) {
            await connection.rollback();
        }

        console.error("Update Dynamic Form:", error);


        return res.status(500).json({

            success: false,

            message: "Failed to update dynamic form."

        });

    } finally {

        if (connection) {
            connection.release();
        }

    }

};


// ========================================
// 10. ADMIN DELETE DYNAMIC FORM
// ========================================

export const deleteDynamicForm = async (req, res) => {

    let connection;

    try {

        // ADMIN CHECK

        if (!isAdmin(req)) {
            return res.status(403).json({
                success: false,
                message: "Admin access required."
            });
        }


        const { id } = req.params;


        // VALIDATE ID

        if (
            !Number.isInteger(Number(id)) ||
            Number(id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid form ID."
            });
        }


        connection = await db.getConnection();

        await connection.beginTransaction();


        // CHECK FORM EXISTS

        const [forms] = await connection.execute(
            `
            SELECT id, title, status
            FROM dynamic_forms
            WHERE id = ?
            LIMIT 1
            FOR UPDATE
            `,
            [id]
        );


        if (!forms.length) {

            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Form not found."
            });

        }


        // CHECK EXISTING SUBMISSIONS

        const [submissions] = await connection.execute(
            `
            SELECT COUNT(*) AS total
            FROM dynamic_form_submissions
            WHERE form_id = ?
            `,
            [id]
        );


        const totalSubmissions = Number(
            submissions[0].total
        );


        // IF SUBMISSIONS EXIST
        // ARCHIVE FORM INSTEAD OF PERMANENT DELETE

        if (totalSubmissions > 0) {

            await connection.execute(
                `
                UPDATE dynamic_forms
                SET status = 'ARCHIVED'
                WHERE id = ?
                `,
                [id]
            );


            await connection.commit();


            return res.status(200).json({

                success: true,

                message:
                    "Form has existing submissions. It has been archived instead of permanently deleted.",

                form_id: Number(id),

                status: "ARCHIVED",

                total_submissions: totalSubmissions

            });

        }


        // NO SUBMISSIONS
        // PERMANENT DELETE

        await connection.execute(
            `
            DELETE FROM dynamic_forms
            WHERE id = ?
            `,
            [id]
        );


        // Sections and fields will automatically
        // delete because of ON DELETE CASCADE.


        await connection.commit();


        return res.status(200).json({

            success: true,

            message: "Dynamic form deleted successfully.",

            form_id: Number(id),

            deleted: true

        });


    } catch (error) {

        if (connection) {
            await connection.rollback();
        }

        console.error("Delete Dynamic Form:", error);


        return res.status(500).json({

            success: false,

            message: "Failed to delete dynamic form."

        });


    } finally {

        if (connection) {
            connection.release();
        }

    }

};



// ========================================
// ADMIN GET FORM VERSION HISTORY
// ========================================

export const getFormVersionHistory = async (req, res) => {

    try {

        if (!isAdmin(req)) {
            return res.status(403).json({
                success: false,
                message: "Admin access required."
            });
        }


        const { id } = req.params;


        if (
            !Number.isInteger(Number(id)) ||
            Number(id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid form ID."
            });
        }


        const [forms] = await db.execute(
            `
            SELECT id, title, current_version
            FROM dynamic_forms
            WHERE id = ?
            LIMIT 1
            `,
            [id]
        );


        if (!forms.length) {
            return res.status(404).json({
                success: false,
                message: "Form not found."
            });
        }


        const [versions] = await db.execute(
            `
            SELECT
                v.id,
                v.form_id,
                v.version_number,
                v.created_by,
                v.created_at,
                u.name AS created_by_name
            FROM dynamic_form_versions v
            LEFT JOIN users u
                ON u.id = v.created_by
            WHERE v.form_id = ?
            ORDER BY v.version_number DESC
            `,
            [id]
        );


        return res.status(200).json({

            success: true,

            form: forms[0],

            total_versions: versions.length,

            data: versions

        });


    } catch (error) {

        console.error("Get Form Version History:", error);

        return res.status(500).json({

            success: false,

            message: "Failed to fetch form version history."

        });

    }

};



// ========================================
// USER GET QUERY DETAILS WITH FORM DATA
// ========================================

export const getFormDataByQueryId = async (req, res) => {

    try {

        const { query_id } = req.params;

        let userId = req.user.id;





        // ========================================
        // VALIDATE QUERY ID
        // ========================================

        if (
            !Number.isInteger(Number(query_id)) ||
            Number(query_id) <= 0
        ) {

            return res.status(400).json({
                success: false,
                message: "Invalid query ID."
            });

        }


        // ========================================
        // FETCH QUERY DETAILS
        // ========================================

        const [queries] = await db.execute(
            `
            SELECT
                q.id,
                q.user_id,
                q.employee_id,
                q.assignment_id,
                q.assigned_category,
                q.subcategory,
                q.search_target_region,
                q.ai_platform_one,
                q.ai_platform_two,
                q.query,
                q.status,
                q.created_at,
                q.updated_at

            FROM \`query\` q

            WHERE q.id = ?
            AND q.user_id = ?

            LIMIT 1
            `,
            [
                query_id,
                userId
            ]
        );


        if (!queries.length) {

            return res.status(404).json({
                success: false,
                message: "Query not found."
            });

        }


        const query = queries[0];


        // ========================================
        // FETCH FORM SUBMISSIONS
        // ========================================

        const [submissions] = await db.execute(
            `
            SELECT
                s.id AS submission_id,
                s.form_id,
                s.user_id,
                s.query_id,
                s.form_version,
                s.form_snapshot,
                s.status,
                s.draft_saved_at,
                s.submitted_at

            FROM dynamic_form_submissions s

            WHERE s.query_id = ?
            AND s.user_id = ?

            ORDER BY s.submitted_at DESC
            `,
            [
                query_id,
                userId
            ]
        );


        // ========================================
        // IF FORM NOT SUBMITTED
        // ========================================

        if (!submissions.length) {

            return res.status(200).json({

                success: true,

                message: "Query found, but no form submission exists.",

                query,

                total_submissions: 0,

                forms: []

            });

        }


        // ========================================
        // FETCH ANSWERS AND FILES
        // ========================================

        const formDetails = await Promise.all(

            submissions.map(async (submission) => {


                // FETCH ANSWERS

                const [answers] = await db.execute(
                    `
                    SELECT
                        a.id AS answer_id,
                        a.field_id,
                        a.field_snapshot,
                        a.answer_value

                    FROM dynamic_form_answers a

                    WHERE a.submission_id = ?

                    ORDER BY a.id ASC
                    `,
                    [
                        submission.submission_id
                    ]
                );


                // FETCH FILES FOR EACH ANSWER

                const answerDetails = await Promise.all(

                    answers.map(async (answer) => {

                        const [files] = await db.execute(
                            `
                            SELECT
                                id,
                                original_name,
                                stored_name,
                                mime_type,
                                file_size,
                                created_at

                            FROM dynamic_form_files

                            WHERE answer_id = ?
                            `,
                            [
                                answer.answer_id
                            ]
                        );


                        return {

                            answer_id: answer.answer_id,

                            field_id: answer.field_id,

                            field: parseJSON(
                                answer.field_snapshot,
                                {}
                            ),

                            value: parseJSON(
                                answer.answer_value,
                                answer.answer_value
                            ),

                            files: files.map(file => ({

                                id: file.id,

                                original_name: file.original_name,

                                mime_type: file.mime_type,

                                file_size: file.file_size,

                                download_endpoint:
                                    `/api/dynamic-forms/files/${file.id}/download`

                            }))

                        };

                    })

                );


                // RETURN FORM DETAILS

                return {

                    submission_id: submission.submission_id,

                    form_id: submission.form_id,

                    form_version: submission.form_version,

                    form: parseJSON(
                        submission.form_snapshot,
                        {}
                    ),

                    status: submission.status || "SUBMITTED",

                    draft_saved_at: submission.draft_saved_at || null,

                    submitted_at: submission.submitted_at,

                    answers: answerDetails

                };

            })

        );


        // ========================================
        // FINAL RESPONSE
        // ========================================

        return res.status(200).json({

            success: true,

            message: "Query and form details fetched successfully.",

            query,

            total_submissions: formDetails.length,

            forms: formDetails

        });


    } catch (error) {

        console.error(
            "Get Form Data By Query ID:",
            error
        );

        return res.status(500).json({

            success: false,

            message: "Failed to fetch query and form details."

        });

    }

};




// ========================================
// ADMIN GET USER GET QUERY DETAILS WITH FORM DATA
// ========================================

export const getFormDataByQueryIdForAdmin = async (req, res) => {

    try {

        const { query_id } = req.params;

        const { userId } = req.query;





        // ========================================
        // VALIDATE QUERY ID
        // ========================================

        if (
            !Number.isInteger(Number(query_id)) ||
            Number(query_id) <= 0
        ) {

            return res.status(400).json({
                success: false,
                message: "Invalid query ID."
            });

        }


        // ========================================
        // FETCH QUERY DETAILS
        // ========================================

        const [queries] = await db.execute(
            `
            SELECT
                q.id,
                q.user_id,
                q.employee_id,
                q.assignment_id,
                q.assigned_category,
                q.subcategory,
                q.search_target_region,
                q.ai_platform_one,
                q.ai_platform_two,
                q.query,
                q.status,
                q.created_at,
                q.updated_at

            FROM \`query\` q

            WHERE q.id = ?
            AND q.user_id = ?

            LIMIT 1
            `,
            [
                query_id,
                userId
            ]
        );


        if (!queries.length) {

            return res.status(404).json({
                success: false,
                message: "Query not found."
            });

        }


        const query = queries[0];


        // ========================================
        // FETCH FORM SUBMISSIONS
        // ========================================

        const [submissions] = await db.execute(
            `
            SELECT
                s.id AS submission_id,
                s.form_id,
                s.user_id,
                s.query_id,
                s.form_version,
                s.form_snapshot,
                s.status,
                s.draft_saved_at,
                s.submitted_at

            FROM dynamic_form_submissions s

            WHERE s.query_id = ?
            AND s.user_id = ?

            ORDER BY s.submitted_at DESC
            `,
            [
                query_id,
                userId
            ]
        );


        // ========================================
        // IF FORM NOT SUBMITTED
        // ========================================

        if (!submissions.length) {

            return res.status(200).json({

                success: true,

                message: "Query found, but no form submission exists.",

                query,

                total_submissions: 0,

                forms: []

            });

        }


        // ========================================
        // FETCH ANSWERS AND FILES
        // ========================================

        const formDetails = await Promise.all(

            submissions.map(async (submission) => {


                // FETCH ANSWERS

                const [answers] = await db.execute(
                    `
                    SELECT
                        a.id AS answer_id,
                        a.field_id,
                        a.field_snapshot,
                        a.answer_value

                    FROM dynamic_form_answers a

                    WHERE a.submission_id = ?

                    ORDER BY a.id ASC
                    `,
                    [
                        submission.submission_id
                    ]
                );


                // FETCH FILES FOR EACH ANSWER

                const answerDetails = await Promise.all(

                    answers.map(async (answer) => {

                        const [files] = await db.execute(
                            `
                            SELECT
                                id,
                                original_name,
                                stored_name,
                                mime_type,
                                file_size,
                                created_at

                            FROM dynamic_form_files

                            WHERE answer_id = ?
                            `,
                            [
                                answer.answer_id
                            ]
                        );


                        return {

                            answer_id: answer.answer_id,

                            field_id: answer.field_id,

                            field: parseJSON(
                                answer.field_snapshot,
                                {}
                            ),

                            value: parseJSON(
                                answer.answer_value,
                                answer.answer_value
                            ),

                            files: files.map(file => ({

                                id: file.id,

                                original_name: file.original_name,

                                mime_type: file.mime_type,

                                file_size: file.file_size,

                                download_endpoint:
                                    `/api/dynamic-forms/files/${file.id}/download`

                            }))

                        };

                    })

                );


                // RETURN FORM DETAILS

                return {

                    submission_id: submission.submission_id,

                    form_id: submission.form_id,

                    form_version: submission.form_version,

                    form: parseJSON(
                        submission.form_snapshot,
                        {}
                    ),

                    status: submission.status || "SUBMITTED",

                    draft_saved_at: submission.draft_saved_at || null,

                    submitted_at: submission.submitted_at,

                    answers: answerDetails

                };

            })

        );


        // ========================================
        // FINAL RESPONSE
        // ========================================

        return res.status(200).json({

            success: true,

            message: "Query and form details fetched successfully.",

            query,

            total_submissions: formDetails.length,

            forms: formDetails

        });


    } catch (error) {

        console.error(
            "Get Form Data By Query ID:",
            error
        );

        return res.status(500).json({

            success: false,

            message: "Failed to fetch query and form details."

        });

    }

};



// ========================================
// ADMIN UPDATE USER SUBMITTED FORM
// ========================================

export const updateSubmittedFormByAdmin = async (req, res) => {

    let connection;

    try {

        // ========================================
        // ADMIN CHECK
        // ========================================

        if (!isAdmin(req)) {
            return res.status(403).json({
                success: false,
                message: "Admin access required."
            });
        }


        // ========================================
        // VALIDATE SUBMISSION ID
        // ========================================

        const submissionId = Number(req.params.id);

        if (!Number.isInteger(submissionId) || submissionId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid submission ID."
            });
        }


        // ========================================
        // VALIDATE REQUEST BODY
        // ========================================

        const { answers } = req.body;

        if (!Array.isArray(answers) || !answers.length) {
            return res.status(400).json({
                success: false,
                message: "Answers array is required."
            });
        }


        connection = await db.getConnection();

        await connection.beginTransaction();


        // ========================================
        // CHECK SUBMISSION
        // ========================================

        const [submissions] = await connection.execute(
            `
            SELECT
                id,
                form_id,
                user_id,
                query_id,
                status
            FROM dynamic_form_submissions
            WHERE id = ?
            LIMIT 1
            FOR UPDATE
            `,
            [submissionId]
        );


        if (!submissions.length) {

            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Submission not found."
            });

        }


        const submission = submissions[0];


        // ========================================
        // ONLY SUBMITTED FORMS CAN BE UPDATED
        // ========================================

        if (submission.status !== "SUBMITTED") {

            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "Only submitted forms can be updated."
            });

        }


        // ========================================
        // VALIDATE ANSWER IDS
        // ========================================

        const answerIds = answers.map(item => Number(item.answer_id));

        if (
            answerIds.some(id => !Number.isInteger(id) || id <= 0) ||
            new Set(answerIds).size !== answerIds.length
        ) {

            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "Invalid or duplicate answer IDs."
            });

        }


        // ========================================
        // FETCH EXISTING ANSWERS
        // ========================================

        const placeholders = answerIds.map(() => "?").join(",");

        const [existingAnswers] = await connection.execute(
            `
            SELECT
                id,
                submission_id,
                field_id,
                field_snapshot,
                answer_value
            FROM dynamic_form_answers
            WHERE submission_id = ?
            AND id IN (${placeholders})
            FOR UPDATE
            `,
            [submissionId, ...answerIds]
        );


        if (existingAnswers.length !== answers.length) {

            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "One or more answer IDs do not belong to this submission."
            });

        }


        // ========================================
        // UPDATE ANSWERS
        // ========================================

        for (const item of answers) {

            const answerId = Number(item.answer_id);

            const existingAnswer = existingAnswers.find(
                answer => Number(answer.id) === answerId
            );


            if (!existingAnswer) {
                throw new Error("Invalid answer ID.");
            }


            // Get field configuration
            const field = parseJSON(
                existingAnswer.field_snapshot,
                {}
            );


            // File fields are not editable through this JSON API.
            // Existing uploaded files will remain unchanged.
            if (field.field_type === "file") {
                throw new Error(
                    `File field "${field.label}" cannot be updated through this API.`
                );
            }


            // Validate updated value using existing helper
            validateAnswerValue(
                field,
                item.value,
                true
            );


            // Save updated answer
            await connection.execute(
                `
                UPDATE dynamic_form_answers
                SET answer_value = ?
                WHERE id = ?
                AND submission_id = ?
                `,
                [
                    JSON.stringify(item.value),
                    answerId,
                    submissionId
                ]
            );

        }


        // ========================================
        // COMMIT
        // ========================================

        await connection.commit();


        return res.status(200).json({

            success: true,

            message: "Submitted form updated successfully.",

            submission_id: submissionId,

            form_id: submission.form_id,

            user_id: submission.user_id,

            query_id: submission.query_id,

            updated_answers: answers.length

        });


    } catch (error) {

        if (connection) {
            await connection.rollback();
        }

        console.error(
            "Admin Update Submitted Form:",
            error
        );


        const clientError =
            /required|Invalid|invalid|must be|email|number|date|selection|options|cannot be updated/i
                .test(error.message || "");


        return res.status(clientError ? 400 : 500).json({

            success: false,

            message: clientError
                ? error.message
                : "Failed to update submitted form."

        });


    } finally {

        if (connection) {
            connection.release();
        }

    }

};