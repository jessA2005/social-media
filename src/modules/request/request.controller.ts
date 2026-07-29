import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import requestService from "./request.service";
import { Types } from "mongoose";
import { authenticate } from "../../middleware";
const router = Router();

router.use(authenticate);

router.post(
  "/:receiverId",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await requestService.sendRequest(
        req.user._id,
        new Types.ObjectId(req.params.receiverId as string),
      );
      return res.sendStatus(204);
    } catch (err) {
      next(err);
    }
  },
);
router.post(
  "/accept/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await requestService.acceptRequest(
        req.user._id,
        new Types.ObjectId(req.params.id as string),
      );
      return res.sendStatus(204);
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  "/decline/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await requestService.declineRequest(
        req.user._id,
        new Types.ObjectId(req.params.id as string),
      );
      return res.sendStatus(204);
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  "/remove/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await requestService.removeFriend(
        req.user._id,
        new Types.ObjectId(req.params.id as string),
      );
      return res.sendStatus(204);
    } catch (err) {
      next(err);
    }
  },
);
export default router;
