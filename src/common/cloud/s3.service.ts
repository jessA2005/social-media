import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { Readable } from "stream";
import { ICloudProvider } from "./cloud.interface";
import {
  AWS_ACCESS_KEY_ID,
  AWS_REGION,
  AWS_S3_BUCKET_NAME,
  AWS_SECRET_ACCESS_KEY,
} from "../../config/dev.config";
import crypto from "crypto";
import { NotFoundException } from "../utils";

export interface S3Config {
  region: string;
  credentials: {
    accessKeyId: string;
    secretAccessKey: string;
  };
  bucketName: string;
}

export class S3CloudProvider implements ICloudProvider {
  private readonly client: S3Client;
  private readonly bucketName: string;

  constructor(config: S3Config) {
    this.client = new S3Client({
      region: config.region,
      credentials: config.credentials,
    });
    this.bucketName = config.bucketName;
  }

  async upload(file: Express.Multer.File): Promise<string> {
    const key = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}-${file.originalname}`;
    
    // OLD APPROACH:
    // const command = new PutObjectCommand({
    //   Bucket: this.bucketName,
    //   Key: key,
    //   Body: file.buffer,
    //   ContentType: file.mimetype,
    // });
    // await this.client.send(command);

    // NEW APPROACH: lib-storage Upload (supports large files & streams)
    const upload = new Upload({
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

  async getUploadUrl(fileName: string, mimetype: string, userId?: string): Promise<{ url: string, key: string }> {
    const randomHex = crypto.randomBytes(8).toString("hex");
    const key = userId 
      ? `users/${userId}/${Date.now()}-${randomHex}-${fileName}`
      : `${Date.now()}-${randomHex}-${fileName}`;
      
    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: key,
      ContentType: mimetype,
    });

    const url = await getSignedUrl(this.client, command, { expiresIn: 300 });
    return { url, key };
  }

  async get(key: string): Promise<{ stream: Readable; contentType?: string }> {
    const command = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: key,
    });

    try {
      const response = await this.client.send(command);
      
      // The Body is essentially a readable stream in Node.js for AWS SDK v3
      if (!response.Body) {
        throw new NotFoundException(`File not found for key: ${key}`);
      }

      const result: { stream: Readable; contentType?: string } = {
        stream: response.Body as Readable,
      };
      if (response.ContentType) {
        result.contentType = response.ContentType;
      }
      return result;
    } catch (error: any) {
      if (error.name === 'NoSuchKey' || error.name === 'NotFound') {
        throw new NotFoundException(`File not found for key: ${key}`);
      }
      throw error;
    }
  }

  async delete(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.bucketName,
      Key: key,
    });

    await this.client.send(command);
  }
}

// Export a default configured instance
export const s3CloudProvider = new S3CloudProvider({
  region: AWS_REGION,
  credentials: {
    accessKeyId: AWS_ACCESS_KEY_ID,
    secretAccessKey: AWS_SECRET_ACCESS_KEY,
  },
  bucketName: AWS_S3_BUCKET_NAME,
});
