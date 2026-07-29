"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const utils_1 = require("../../common/utils");
const user_service_1 = __importDefault(require("./user.service"));
const middleware_1 = require("../../middleware");
const router = (0, express_1.Router)();
const upload = (0, utils_1.uploadFileToMemory)();
router.use(middleware_1.authenticate);
router.get("/profile", async (req, res, next) => {
    try {
        const user = await user_service_1.default.getUser(req.user._id);
        res.status(200).json({ success: true, data: user });
    }
    catch (err) {
        next(err);
    }
});
router.patch("/", async (req, res, next) => {
    try {
        const user = await user_service_1.default.updateUser(req.user._id, req.body);
        res.status(200).json({ success: true, data: user });
    }
    catch (err) {
        next(err);
    }
});
router.delete("/", async (req, res, next) => {
    try {
        if (req.query.hard === "true") {
            await user_service_1.default.hardDeleteUser(req.user._id);
            res.status(200).json({ success: true, message: "User hard deleted successfully" });
        }
        else {
            await user_service_1.default.softDeleteUser(req.user._id);
            res.status(200).json({ success: true, message: "User soft deleted successfully" });
        }
    }
    catch (err) {
        next(err);
    }
});
router.post("/profile-pic", upload.single("file"), async (req, res, next) => {
    try {
        const result = await user_service_1.default.uploadProfilePic(req.user._id, req.file);
        res.status(200).json({ success: true, message: "Profile picture uploaded", data: result });
    }
    catch (err) {
        next(err);
    }
});
router.get("/profile-pic", async (req, res, next) => {
    try {
        const { stream, contentType } = await user_service_1.default.getProfilePic(req.user._id);
        res.setHeader('Content-Type', contentType || 'application/octet-stream');
        stream.pipe(res);
    }
    catch (err) {
        next(err);
    }
});
router.delete("/profile-pic", async (req, res, next) => {
    try {
        await user_service_1.default.deleteProfilePic(req.user._id);
        res.status(204).send();
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
