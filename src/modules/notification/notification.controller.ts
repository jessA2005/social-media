import { Router, Request, Response, NextFunction } from "express";
import { authenticate, authorize } from "../../middleware";
import { SYS_ROLE } from "../../common";
import notificationService from "./notification.service";

const router = Router();

router.use(authenticate);

// Admin-only route to create a notification
router.post(
  "/admin",
  authorize([SYS_ROLE.admin]),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { title, body, targetUserId, fcmToken } = req.body;
      const notification = await notificationService.sendAdminNotification(title, body, targetUserId, fcmToken);
      res.status(201).json({ success: true, data: notification });
    } catch (err) {
      next(err);
    }
  }
);

// Normal user route to get their own notifications
router.get(
  "/",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const notifications = await notificationService.getUserNotifications((req.user as any)._id);
      res.status(200).json({ success: true, data: notifications });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
