"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.localCloudProvider = exports.LocalCloudProvider = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const crypto_1 = __importDefault(require("crypto"));
const utils_1 = require("../utils");
class LocalCloudProvider {
    uploadDir;
    constructor() {
        this.uploadDir = path_1.default.join(process.cwd(), "uploads");
        if (!fs_1.default.existsSync(this.uploadDir)) {
            fs_1.default.mkdirSync(this.uploadDir, { recursive: true });
        }
    }
    async upload(file) {
        const key = `${Date.now()}-${crypto_1.default.randomBytes(8).toString("hex")}-${file.originalname}`;
        const filePath = path_1.default.join(this.uploadDir, key);
        await fs_1.default.promises.writeFile(filePath, file.buffer);
        return key;
    }
    async getUploadUrl(fileName, mimetype, userId) {
        // Presigned URLs don't make sense for local storage, but we implement the interface.
        // In a real local scenario, the backend would handle the upload.
        const randomHex = crypto_1.default.randomBytes(8).toString("hex");
        const key = userId
            ? `users/${userId}/${Date.now()}-${randomHex}-${fileName}`
            : `${Date.now()}-${randomHex}-${fileName}`;
        return { url: `http://localhost:3000/uploads/${key}`, key };
    }
    async get(key) {
        const filePath = path_1.default.join(this.uploadDir, key);
        if (!fs_1.default.existsSync(filePath)) {
            throw new utils_1.NotFoundException(`File not found for key: ${key}`);
        }
        const stream = fs_1.default.createReadStream(filePath);
        // Attempt to determine content type from extension
        const ext = path_1.default.extname(key).toLowerCase();
        let contentType = "application/octet-stream";
        if (ext === ".jpg" || ext === ".jpeg")
            contentType = "image/jpeg";
        if (ext === ".png")
            contentType = "image/png";
        if (ext === ".gif")
            contentType = "image/gif";
        if (ext === ".webp")
            contentType = "image/webp";
        return { stream, contentType };
    }
    async delete(key) {
        const filePath = path_1.default.join(this.uploadDir, key);
        if (fs_1.default.existsSync(filePath)) {
            await fs_1.default.promises.unlink(filePath);
        }
    }
}
exports.LocalCloudProvider = LocalCloudProvider;
exports.localCloudProvider = new LocalCloudProvider();
