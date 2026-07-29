import { NotificationRepository } from "../../DB/models/notification/notification.repository";
import { firebaseNotificationProvider } from "../../common";
import { Types } from "mongoose";

class NotificationService {
  private repository: NotificationRepository;

  constructor() {
    this.repository = new NotificationRepository();
  }

  async sendAdminNotification(title: string, body: string, targetUserId: string | Types.ObjectId, fcmToken?: string) {
    // Save to database
    const notification = await this.repository.create({
      userId: new Types.ObjectId(targetUserId),
      title,
      body,
      isRead: false
    });

    // Send push notification
    const finalFcmToken = fcmToken || "mock_fcm_token"; 
    await firebaseNotificationProvider.send(finalFcmToken, { title, body });

    return notification;
  }

  async getUserNotifications(userId: string | Types.ObjectId) {
    return this.repository.getAll({ userId: new Types.ObjectId(userId) });
  }
}

export default new NotificationService();
