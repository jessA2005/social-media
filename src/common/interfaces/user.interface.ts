import { SYS_ROLE, SYS_GENDER, SYS_PROVIDER } from "../enums";
import { Types } from "mongoose";

export interface IUser {
  _id?: Types.ObjectId;
  id?: string;
  userName: string;
  email: string;
  phoneNumber: string;
  password: string;
  role?: SYS_ROLE | undefined;
  gender?: SYS_GENDER | undefined;
  provider?: SYS_PROVIDER | undefined;
  profilePic?: string | undefined;
  isDeleted?: boolean;
  deletedAt?: Date;
}
