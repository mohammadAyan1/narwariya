
import multer from "multer";
import path from "path";
import fs from "fs"
import crypto from "crypto"

const uploadDir = path.join(process.cwd(), "uploads");

// Create folder if not exists
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {

        const uniqueName =
            Date.now() +
            "-" +
            crypto.randomBytes(8).toString("hex") +
            path.extname(file.originalname);

        cb(null, uniqueName);
    }

});

const upload = multer({

    storage,

    limits: {
        fileSize: 50 * 1024 * 1024, // 50 MB per file
        files: 10 // Maximum 10 files per request
    }

});

export default upload;