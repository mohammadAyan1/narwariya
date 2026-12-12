import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";

const uploadDir = path.join(
    process.cwd(),
    "uploads",
    "observations"
);

// Create directory if not exists
fs.mkdirSync(uploadDir, { recursive: true });


// Storage configuration
const storage = multer.diskStorage({

    destination: (req, file, cb) => {

        cb(null, uploadDir);

    },

    filename: (req, file, cb) => {

        const extension = path.extname(
            file.originalname
        ).toLowerCase();

        const uniqueName =
            `${Date.now()}-${crypto.randomUUID()}${extension}`;

        cb(null, uniqueName);

    }

});


// Allowed image types
const allowedMimeTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

const allowedExtensions = [
    ".jpg",
    ".jpeg",
    ".png",
    ".webp"
];


// File filter
const fileFilter = (req, file, cb) => {

    const extension = path.extname(
        file.originalname
    ).toLowerCase();

    if (
        !allowedMimeTypes.includes(file.mimetype) ||
        !allowedExtensions.includes(extension)
    ) {

        return cb(
            new Error(
                "Only JPG, JPEG, PNG and WEBP images are allowed."
            )
        );

    }

    cb(null, true);

};


// Multer middleware
const observationUpload = multer({

    storage,

    fileFilter,

    limits: {

        fileSize: 5 * 1024 * 1024, // 5 MB

        files: 10

    }

});

export default observationUpload;