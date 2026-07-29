"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const middleware_1 = require("../../middleware");
const common_1 = require("../../common");
const notification_service_1 = __importDefault(require("./notification.service"));
const router = (0, express_1.Router)();
router.use(middleware_1.authenticate);
// Admin-only route to create a notification
router.post("/admin", (0, middleware_1.authorize)([common_1.SYS_ROLE.admin]), async (req, res, next) => {
    try {
        const { title, body, targetUserId, fcmToken } = req.body;
        const notification = await notification_service_1.default.sendAdminNotification(title, body, targetUserId, fcmToken);
        res.status(201).json({ success: true, data: notification });
    }
    catch (err) {
        next(err);
    }
});
// Normal user route to get their own notifications
router.get("/", async (req, res, next) => {
    try {
        const notifications = await notification_service_1.default.getUserNotifications(req.user._id);
        res.status(200).json({ success: true, data: notifications });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
