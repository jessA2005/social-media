"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const comment_service_1 = __importDefault(require("./comment.service"));
const mongoose_1 = require("mongoose");
const common_1 = require("../../common");
const comment_repository_1 = require("../../DB/models/comment/comment.repository");
const middleware_1 = require("../../middleware");
const router = (0, express_1.Router)({ mergeParams: true });
router.use(middleware_1.authenticate);
router.post("/add-reaction", async (req, res, next) => {
    try {
        (0, common_1.addReaction)(req.body, req.user._id, comment_repository_1.commentRepository);
        res.sendStatus(204);
    }
    catch (err) {
        next(err);
    }
});
router.post("{/:parentId}", async (req, res, next) => {
    try {
        const createdComment = await comment_service_1.default.create(req.body, req.params, req.user._id);
        res.status(201).json({ data: createdComment });
    }
    catch (err) {
        next(err);
    }
});
router.get("/:postId{/:parentId}", async (req, res, next) => {
    try {
        const comments = await comment_service_1.default.getAll(req.params);
        res.status(200).json({ data: comments, success: true });
    }
    catch (err) {
        next(err);
    }
});
router.get("/:id/detail", async (req, res, next) => {
    try {
        const comment = await comment_service_1.default.getComment(req.params.id);
        res.status(200).json({ data: comment, success: true });
    }
    catch (err) {
        next(err);
    }
});
router.patch("/:id", async (req, res, next) => {
    try {
        const comment = await comment_service_1.default.update(new mongoose_1.Types.ObjectId(req.params.id), req.body.content, req.user._id);
        res.status(200).json({ data: comment, success: true });
    }
    catch (err) {
        next(err);
    }
});
router.delete("/:id", async (req, res, next) => {
    try {
        if (String(req.query.hard) === "true") {
            await comment_service_1.default.hardDelete(new mongoose_1.Types.ObjectId(req.params.id), req.user._id);
            res.status(200).json({ success: true, message: "Comment hard deleted successfully" });
        }
        else {
            await comment_service_1.default.softDelete(new mongoose_1.Types.ObjectId(req.params.id), req.user._id);
            res.status(200).json({ success: true, message: "Comment soft deleted successfully" });
        }
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
