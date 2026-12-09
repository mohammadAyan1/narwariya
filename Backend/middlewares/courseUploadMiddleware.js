import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";

const publicDir = path.join(process.cwd(), "uploads", "courses");

const privateDir = path.join(
    process.cwd(),
    "private_uploads",
    "courses"
);

fs.mkdirSync(publicDir, { recursive: true });
fs.mkdirSync(privateDir, { recursive: true });

const storage = multer.diskStorage({

    destination: (req, file, cb) => {

        if (file.fieldname === "files") {
            cb(null, publicDir);
        }
        else if (file.fieldname === "pdf") {
            cb(null, privateDir);
        }
        else {
            cb(new Error("Invalid file field."));
        }

    },

    filename: (req, file, cb) => {

        const extension = path.extname(file.originalname).toLowerCase();

        const uniqueName = `${crypto.randomUUID()}${extension}`;

        cb(null, uniqueName);

    }

});


const fileFilter = (req, file, cb) => {

    if (file.fieldname === "files") {

        if (!file.mimetype.startsWith("image/")) {
            return cb(new Error("Only image files are allowed."));
        }

        return cb(null, true);

    }

    if (file.fieldname === "pdf") {

        if (
            file.mimetype !== "application/pdf" ||
            path.extname(file.originalname).toLowerCase() !== ".pdf"
        ) {
            return cb(new Error("Only PDF files are allowed."));
        }

        return cb(null, true);

    }

    return cb(new Error("Invalid file field."));

};


const courseUpload = multer({

    storage,

    fileFilter,

    limits: {
        fileSize: 20 * 1024 * 1024,
        files: 2
    }

}).fields([
    {
        name: "files",
        maxCount: 1
    },
    {
        name: "pdf",
        maxCount: 1
    }
]);

export default courseUpload;