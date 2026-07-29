"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const notification_repository_1 = require("../../DB/models/notification/notification.repository");
const common_1 = require("../../common");
const mongoose_1 = require("mongoose");
class NotificationService {
    repository;
    constructor() {
        this.repository = new notification_repository_1.NotificationRepository();
    }
    async sendAdminNotification(title, body, targetUserId, fcmToken) {
        // Save to database
        const notification = await this.repository.create({
            userId: new mongoose_1.Types.ObjectId(targetUserId),
            title,
            body,
            isRead: false
        });
        // Send push notification
        const finalFcmToken = fcmToken || "mock_fcm_token";
        await common_1.firebaseNotificationProvider.send(finalFcmToken, { title, body });
        return notification;
    }
    async getUserNotifications(userId) {
        return this.repository.getAll({ userId: new mongoose_1.Types.ObjectId(userId) });
    }
}
exports.default = new NotificationService();
