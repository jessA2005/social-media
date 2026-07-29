import { Router, Request, Response, NextFunction } from "express";
import { uploadFileToMemory } from "../../common/utils";
import userService from "./user.service";
import { authenticate } from "../../middleware";

const router = Router();
const upload = uploadFileToMemory();

router.use(authenticate);

router.get("/profile", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await userService.getUser((req.user._id as any));
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
});

router.patch("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await userService.updateUser((req.user._id as any), req.body);
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
});

router.delete("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    if ((req.query.hard as any) === "true") {
      await userService.hardDeleteUser((req.user._id as any));
      res.status(200).json({ success: true, message: "User hard deleted successfully" });
    } else {
      await userService.softDeleteUser((req.user._id as any));
      res.status(200).json({ success: true, message: "User soft deleted successfully" });
    }
  } catch (err) {
    next(err);
  }
});

router.post(
  "/profile-pic",
  upload.single("file"),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await userService.uploadProfilePic((req.user._id as any), req.file as Express.Multer.File);
      res.status(200).json({ success: true, message: "Profile picture uploaded", data: result });
    } catch (err) {
      next(err);
    }
  }
);

router.get(
  "/profile-pic",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { stream, contentType } = await userService.getProfilePic((req.user._id as any));
      res.setHeader('Content-Type', contentType || 'application/octet-stream'); 
      stream.pipe(res);
    } catch (err) {
      next(err);
    }
  }
);

router.delete(
  "/profile-pic",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await userService.deleteProfilePic((req.user._id as any));
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
);

export default router;
