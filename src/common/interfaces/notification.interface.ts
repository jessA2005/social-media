import { Types } from "mongoose";

export interface INotification {
  userId: Types.ObjectId;
  title: string;
  body: string;
  isRead: boolean;
}
