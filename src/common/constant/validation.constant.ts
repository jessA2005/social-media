import z from "zod";
import { SYS_GENDER } from "../enums";
export const generalFields = {
  email: z.email(),
  gender: z.enum(SYS_GENDER, { message: "must be a valid gender." }).optional(),
  password: z
    .string()
    .regex(/^(?=.*\d)(?=.*[A-Z])(?=.*[a-z])(?=.*[^\w\d\s:])([^\s]){8,16}$/gm),
  userName: z.string({ message: "username is required" }).min(2).max(20),
  phoneNumber: z.string().regex(/^(00201|\+201|01)[0-25]{1}[0-9]{8}$/),
};
