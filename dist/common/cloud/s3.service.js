"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.s3CloudProvider = exports.S3CloudProvider = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const lib_storage_1 = require("@aws-sdk/lib-storage");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
const dev_config_1 = require("../../config/dev.config");
const crypto_1 = __importDefault(require("crypto"));
const utils_1 = require("../utils");
class S3CloudProvider {
    client;
    bucketName;
    constructor(config) {
        this.client = new client_s3_1.S3Client({
            region: config.region,
            credentials: config.credentials,
        });
        this.bucketName = config.bucketName;
    }
    async upload(file) {
        const key = `${Date.now()}-${crypto_1.default.randomBytes(8).toString("hex")}-${file.originalname}`;
        // OLD APPROACH:
        // const command = new PutObjectCommand({
        //   Bucket: this.bucketName,
        //   Key: key,
        //   Body: file.buffer,
        //   ContentType: file.mimetype,
        // });
        // await this.client.send(command);
        // NEW APPROACH: lib-storage Upload (supports large files & streams)
        const upload = new lib_storage_1.Upload({
            client: this.client,
            params: {
                Bucket: this.bucketName,
                Key: key,
                Body: file.buffer,
                ContentType: file.mimetype,
            },
        });
        upload.on("httpUploadProgress", (progress) => {
            // Calculate and log the upload progress percentage
            if (progress.loaded && progress.total) {
                const percentage = Math.round((progress.loaded / progress.total) * 100);
                console.log(`Upload Progress for ${key}: ${percentage}% (${progress.loaded}/${progress.total} bytes)`);
            }
        });
        await upload.done();
        return key;
    }
    async getUploadUrl(fileName, mimetype, userId) {
        const randomHex = crypto_1.default.randomBytes(8).toString("hex");
        const key = userId
            ? `users/${userId}/${Date.now()}-${randomHex}-${fileName}`
            : `${Date.now()}-${randomHex}-${fileName}`;
        const command = new client_s3_1.PutObjectCommand({
            Bucket: this.bucketName,
            Key: key,
            ContentType: mimetype,
        });
        const url = await (0, s3_request_presigner_1.getSignedUrl)(this.client, command, { expiresIn: 300 });
        return { url, key };
    }
    async get(key) {
        const command = new client_s3_1.GetObjectCommand({
            Bucket: this.bucketName,
            Key: key,
        });
        try {
            const response = await this.client.send(command);
            // The Body is essentially a readable stream in Node.js for AWS SDK v3
            if (!response.Body) {
                throw new utils_1.NotFoundException(`File not found for key: ${key}`);
            }
            const result = {
                stream: response.Body,
            };
            if (response.ContentType) {
                result.contentType = response.ContentType;
            }
            return result;
        }
        catch (error) {
            if (error.name === 'NoSuchKey' || error.name === 'NotFound') {
                throw new utils_1.NotFoundException(`File not found for key: ${key}`);
            }
            throw error;
        }
    }
    async delete(key) {
        const command = new client_s3_1.DeleteObjectCommand({
            Bucket: this.bucketName,
            Key: key,
        });
        await this.client.send(command);
    }
}
exports.S3CloudProvider = S3CloudProvider;
// Export a default configured instance
exports.s3CloudProvider = new S3CloudProvider({
    region: dev_config_1.AWS_REGION,
    credentials: {
        accessKeyId: dev_config_1.AWS_ACCESS_KEY_ID,
        secretAccessKey: dev_config_1.AWS_SECRET_ACCESS_KEY,
    },
    bucketName: dev_config_1.AWS_S3_BUCKET_NAME,
});
