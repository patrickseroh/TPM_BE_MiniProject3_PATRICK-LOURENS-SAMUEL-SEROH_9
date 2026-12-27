import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOAD_DIR = path.join(__dirname, "..", "uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
};

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOAD_DIR),
    filename: (req, file, cb) =>
        cb(null, `${crypto.randomUUID()}${ALLOWED[file.mimetype]}`),
});

const upload = multer({
    storage,
    limits: { fileSize: 2 * 1024 * 1024, files: 1 },
    fileFilter: (req, file, cb) => {
        if (ALLOWED[file.mimetype]) return cb(null, true);
        const err = new Error("Only JPG, PNG or WEBP images are allowed.");
        err.code = "INVALID_FILE_TYPE";
        cb(err);
    },
});


export function uploadImage(req, res, next) {
    upload.single("image")(req, res, (err) => {
        if (!err) return next();
        if (err.code === "LIMIT_FILE_SIZE") 
            return res.status(413).json({ message: "Image must be 2 MB or smaller." });
    
        if (err.code === "INVALID_FILE_TYPE") 
            return res.status(415).json({ message: err.message });
        
        if (err instanceof multer.MulterError) 
            return res.status(400).json({ message: err.message });
        
        console.error(err);
        res.status(500).json({ message: "Internal server error." });
    });
}


export async function removeFile(filename) {
    if (!filename) return;
    try {
        await fs.promises.unlink(path.join(UPLOAD_DIR, path.basename(filename)));
    } catch (error) {
        if (error.code !== "ENOENT") console.error("File cleanup failed:", error);
    }
}