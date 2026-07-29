import mongoose from "mongoose";
import { DB_URL } from "../config/dev.config";
export function connectDB() {
  mongoose
    .connect(DB_URL)
    .then(() => console.log("SB connected successfully"))
    .catch((err) => console.log("failed to connect to DB"));
}
