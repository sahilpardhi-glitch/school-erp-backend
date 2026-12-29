const multer = require("multer");
const path = require("path");
const fs = require("fs"); // 👉 1. Import the built-in 'fs' module

const dynamicUpload = (folderName) => {
    const storage = multer.diskStorage({
        destination: function (req, file, cb) {
            const uploadPath = `uploads/${folderName}/`;

            // 👉 2. Automatically create the folder if it doesn't exist
            if (!fs.existsSync(uploadPath)) {
                fs.mkdirSync(uploadPath, { recursive: true });
            }
            cb(null, uploadPath);
        },
        // const uploadPath = path.join(__dirname, "../uploads", folderName);
        filename: function (req, file, cb) {
            const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
            const ext = path.extname(file.originalname);
            cb(null, file.fieldname + "-" + uniqueSuffix + ext);
        }
    });

    return multer({ storage: storage });
};

module.exports = dynamicUpload;