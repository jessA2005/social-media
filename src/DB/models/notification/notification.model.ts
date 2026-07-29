import { model, Schema } from "mongoose";
import { INotification } from "../../../common";

const schema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true },
);
export const Notification = model("Notification", schema);
