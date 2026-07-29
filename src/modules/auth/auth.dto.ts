import { SYS_GENDER } from "../../common";
import { signupSchema } from "./auth.validation";
import z from "zod";
// export interface SignupDTO {
//   email: string;
//   password: string;
//   userName: string;
//   phoneNumber: string;
//   gender: SYS_GENDER;
// }

export type SignupDTO = z.infer<typeof signupSchema>;

export interface LoginDTO {
  email: string;
  password: string;
}

export interface VerifyAccountDTO {
  otp: string;
  email: string;
}

export interface SendOtpDTO {
  email: string;
}

// export interface forgetPasswordDTO {
//   otp: string;
//   email: string;

// }
export interface ResetPasswordDTO {
  otp: string;
  email: string;
  newPassword: string;
}
