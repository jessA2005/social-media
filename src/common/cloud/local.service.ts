import { Readable } from "stream";
import { ICloudProvider } from "./cloud.interface";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { NotFoundException } from "../utils";

export class LocalCloudProvider implements ICloudProvider {
  private uploadDir: string;

  constructor() {
    this.uploadDir = path.join(process.cwd(), "uploads");
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async upload(file: Express.Multer.File): Promise<string> {
    const key = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}-${file.originalname}`;
    const filePath = path.join(this.uploadDir, key);
    
    await fs.promises.writeFile(filePath, file.buffer);
    return key;
  }

  async getUploadUrl(fileName: string, mimetype: string, userId?: string): Promise<{ url: string, key: string }> {
    // Presigned URLs don't make sense for local storage, but we implement the interface.
    // In a real local scenario, the backend would handle the upload.
    const randomHex = crypto.randomBytes(8).toString("hex");
    const key = userId 
      ? `users/${userId}/${Date.now()}-${randomHex}-${fileName}`
      : `${Date.now()}-${randomHex}-${fileName}`;
      
    return { url: `http://localhost:3000/uploads/${key}`, key };
  }

  async get(key: string): Promise<{ stream: Readable; contentType?: string }> {
    const filePath = path.join(this.uploadDir, key);
    
    if (!fs.existsSync(filePath)) {
      throw new NotFoundException(`File not found for key: ${key}`);
    }

    const stream = fs.createReadStream(filePath);
    
    // Attempt to determine content type from extension
    const ext = path.extname(key).toLowerCase();
    let contentType = "application/octet-stream";
    if (ext === ".jpg" || ext === ".jpeg") contentType = "image/jpeg";
    if (ext === ".png") contentType = "image/png";
    if (ext === ".gif") contentType = "image/gif";
    if (ext === ".webp") contentType = "image/webp";

    return { stream, contentType };
  }

  async delete(key: string): Promise<void> {
    const filePath = path.join(this.uploadDir, key);
    
    if (fs.existsSync(filePath)) {
      await fs.promises.unlink(filePath);
    }
  }
}

export const localCloudProvider = new LocalCloudProvider();
