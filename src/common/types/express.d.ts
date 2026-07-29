import { IUser } from "../interfaces";

declare module "express-serve-static-core" {
  //reopen interface
  interface Request {
    user: IUser & { _id: import("mongoose").Types.ObjectId };
  }
}
