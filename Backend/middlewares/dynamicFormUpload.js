
// import multer from "multer";
// import path from "path";
// import fs from "fs";
// import crypto from "crypto";


// // ========================================
// // PRIVATE UPLOAD DIRECTORY
// // ========================================

// const uploadDir = path.join(
//     process.cwd(),
//     "private_uploads",
//     "dynamic_forms"
// );

// fs.mkdirSync(uploadDir, {
//     recursive: true
// });


// // ========================================
// // ALLOWED FILE TYPES
// // ========================================

// const allowedMimeTypes = [

//     // Images
//     "image/jpeg",
//     "image/png",
//     "image/webp",
//     "image/gif",

//     // PDF
//     "application/pdf",

//     // Word
//     "application/msword",
//     "application/vnd.openxmlformats-officedocument.wordprocessingml.document",

//     // Excel
//     "application/vnd.ms-excel",
//     "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",

//     // PowerPoint
//     "application/vnd.ms-powerpoint",
//     "application/vnd.openxmlformats-officedocument.presentationml.presentation",

//     // Text
//     "text/plain",
//     "text/csv"

// ];

// const allowedExtensions = [

//     ".jpg",
//     ".jpeg",
//     ".png",
//     ".webp",
//     ".gif",

//     ".pdf",

//     ".doc",
//     ".docx",

//     ".xls",
//     ".xlsx",

//     ".ppt",
//     ".pptx",

//     ".txt",
//     ".csv"

// ];


// // ========================================
// // STORAGE
// // ========================================

// const storage = multer.diskStorage({

//     destination: (req, file, cb) => {

//         cb(null, uploadDir);

//     },

//     filename: (req, file, cb) => {

//         const extension = path.extname(
//             file.originalname
//         ).toLowerCase();

//         const uniqueName =
//             `${crypto.randomUUID()}${extension}`;

//         cb(null, uniqueName);

//     }

// });


// // ========================================
// // FILE FILTER
// // ========================================

// const fileFilter = (req, file, cb) => {

//     const extension = path.extname(
//         file.originalname
//     ).toLowerCase();

//     if (
//         !allowedMimeTypes.includes(file.mimetype) ||
//         !allowedExtensions.includes(extension)
//     ) {

//         return cb(
//             new Error("Unsupported file type.")
//         );

//     }

//     cb(null, true);

// };


// // ========================================
// // MULTER
// // ========================================

// const dynamicFormUpload = multer({

//     storage,

//     fileFilter,

//     limits: {

//         fileSize: 20 * 1024 * 1024,

//         files: 20,

//         fields: 200,

//         parts: 250

//     }

// }).any();


// export default dynamicFormUpload;




import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";

const uploadDir = path.join(process.cwd(), "private_uploads", "dynamic_forms");
fs.mkdirSync(uploadDir, { recursive: true });

const allowedMimeTypes = [
    "image/jpeg", "image/png", "image/webp", "image/gif",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "text/plain", "text/csv"
];

const allowedExtensions = [
    ".jpg", ".jpeg", ".png", ".webp", ".gif", ".pdf",
    ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".txt", ".csv"
];

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        cb(null, `${crypto.randomUUID()}${extension}`);
    }
});

const fileFilter = (_req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (!allowedMimeTypes.includes(file.mimetype) || !allowedExtensions.includes(extension)) {
        return cb(new Error("Unsupported file type."));
    }
    cb(null, true);
};

// .any() is intentional: normal and repeatable-group file field names are dynamic.
const dynamicFormUpload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 20 * 1024 * 1024, files: 100, fields: 300, parts: 450 }
}).any();

export default dynamicFormUpload;
