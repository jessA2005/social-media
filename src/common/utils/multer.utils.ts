import multer from "multer";

export const uploadFileToMemory = () => {
  return multer({ storage: multer.memoryStorage() });
};
