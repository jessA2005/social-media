import type { Request, Response, NextFunction } from "express";
import { Router } from "express";
import authService from "./auth.service";
import { isValid } from "../../middleware";
import { signupSchema } from "./auth.validation";
import { success } from "zod";
const router = Router();

router.post(
  "/signup",
  isValid(signupSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    await authService.signup(req.body);
    return res.status(201).json({
      message: "User created successfully",
      success: true,
    });
  },
);

router.post(
  "/verify-account",
  async (req: Request, res: Response, next: NextFunction) => {
    await authService.verifyAccount(req.body);
    return res
      .status(200)
      .json({ message: "user verified successfully", success: true });
  },
);

router.post(
  "/send-otp",
  async (req: Request, res: Response, next: NextFunction) => {
    await authService.sendOTP(req.body);
    return res
      .status(200)
      .json({ message: "resent otp successfully", success: true });
  },
);

router.post(
  "/login",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const response = await authService.login(req.body);
      return res.status(200).json({ ...response, success: true });
    } catch (err) {
      next(err);
    }
  },
);

router.patch(
  "/reset-password",
  async (req: Request, res: Response, next: NextFunction) => {
    await authService.resetPassword(req.body);
    return res
      .status(200)
      .json({ message: "Password reset was successful.", success: true });
  },
);
export default router;
