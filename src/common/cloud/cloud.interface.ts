import { Readable } from "stream";

export interface ICloudProvider {
  upload(file: Express.Multer.File): Promise<string>;
  getUploadUrl(fileName: string, mimetype: string, userId?: string): Promise<{ url: string, key: string }>;
  delete(key: string): Promise<void>;
  get(key: string): Promise<{ stream: Readable; contentType?: string }>;
}
