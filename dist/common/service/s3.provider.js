"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.s3Provider = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
const dev_config_1 = require("../../config/dev.config");
class S3Provider {
    client;
    bucketName;
    constructor() {
        this.client = new client_s3_1.S3Client({
            region: dev_config_1.AWS_REGION,
            credentials: {
                accessKeyId: dev_config_1.AWS_ACCESS_KEY_ID,
                secretAccessKey: dev_config_1.AWS_SECRET_ACCESS_KEY,
            },
        });
        this.bucketName = dev_config_1.AWS_S3_BUCKET_NAME;
    }
    async uploadFile(fileBuffer, fileName, mimetype) {
        const command = new client_s3_1.PutObjectCommand({
            Bucket: this.bucketName,
            Key: fileName,
            Body: fileBuffer,
            ContentType: mimetype,
        });
        await this.client.send(command);
        return fileName;
    }
    async getFileUrl(fileName, expiresIn = 3600) {
        const command = new client_s3_1.GetObjectCommand({
            Bucket: this.bucketName,
            Key: fileName,
        });
        return await (0, s3_request_presigner_1.getSignedUrl)(this.client, command, { expiresIn });
    }
    async deleteFile(fileName) {
        const command = new client_s3_1.DeleteObjectCommand({
            Bucket: this.bucketName,
            Key: fileName,
        });
        await this.client.send(command);
    }
}
exports.s3Provider = new S3Provider();
