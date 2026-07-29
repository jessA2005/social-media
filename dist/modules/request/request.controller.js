"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const request_service_1 = __importDefault(require("./request.service"));
const mongoose_1 = require("mongoose");
const middleware_1 = require("../../middleware");
const router = (0, express_1.Router)();
router.use(middleware_1.authenticate);
router.post("/:receiverId", async (req, res, next) => {
    try {
        await request_service_1.default.sendRequest(req.user._id, new mongoose_1.Types.ObjectId(req.params.receiverId));
        return res.sendStatus(204);
    }
    catch (err) {
        next(err);
    }
});
router.post("/accept/:id", async (req, res, next) => {
    try {
        await request_service_1.default.acceptRequest(req.user._id, new mongoose_1.Types.ObjectId(req.params.id));
        return res.sendStatus(204);
    }
    catch (err) {
        next(err);
    }
});
router.post("/decline/:id", async (req, res, next) => {
    try {
        await request_service_1.default.declineRequest(req.user._id, new mongoose_1.Types.ObjectId(req.params.id));
        return res.sendStatus(204);
    }
    catch (err) {
        next(err);
    }
});
router.post("/remove/:id", async (req, res, next) => {
    try {
        await request_service_1.default.removeFriend(req.user._id, new mongoose_1.Types.ObjectId(req.params.id));
        return res.sendStatus(204);
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
