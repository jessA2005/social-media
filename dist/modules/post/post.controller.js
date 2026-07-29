"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const post_service_1 = __importDefault(require("./post.service"));
const middleware_1 = require("../../middleware");
const post_dto_1 = require("./post.dto");
const comment_controller_1 = __importDefault(require("../comment/comment.controller"));
const middleware_2 = require("../../middleware");
const router = (0, express_1.Router)();
router.use(middleware_2.authenticate);
router.use("/:postId/comment", comment_controller_1.default);
router.post("/", (0, middleware_1.isValid)(post_dto_1.createPostSchema), async (req, res, next) => {
    try {
        const createPost = await post_service_1.default.create(req.body, req.user._id);
        return res.status(201).json({
            message: "post created successfully",
            success: true,
            data: { createPost },
        });
    }
    catch (err) {
        next(err);
    }
});
router.get("/", async (req, res, next) => {
    try {
        const posts = await post_service_1.default.getPosts();
        res.status(200).json({ success: true, data: posts });
    }
    catch (err) {
        next(err);
    }
});
router.get("/feed", async (req, res, next) => {
    try {
        const feed = await post_service_1.default.getFeed(req.user._id);
        res.status(200).json({ success: true, data: feed });
    }
    catch (err) {
        next(err);
    }
});
router.get("/profile/:targetUserId", async (req, res, next) => {
    try {
        const profilePosts = await post_service_1.default.getProfilePosts((req.params.as), string);
    }
    finally { }
});
res.status(200).json({ success: true, data: profilePosts });
try { }
catch (err) {
    next(err);
}
;
router.get("/:id", async (req, res, next) => {
    try {
        const post = await post_service_1.default.getPost((req.params.as), string);
    }
    finally { }
});
res.status(200).json({ success: true, data: post });
try { }
catch (err) {
    next(err);
}
;
router.patch("/:id", async (req, res, next) => {
    try {
        const post = await post_service_1.default.update((req.params.as), string), req, body, content;
        req.user._id;
    }
    finally { }
});
res.status(200).json({ success: true, data: post });
try { }
catch (err) {
    next(err);
}
;
router.delete("/:id", async (req, res, next) => {
    try {
        if (String(req.query.hard) === "true") {
            await post_service_1.default.hardDelete((req.params.as), string), req.user._id;
        }
    }
    finally { }
});
res.status(200).json({ success: true, message: "Post hard deleted successfully" });
{
    await post_service_1.default.softDelete((req.params.as), string), req.user._id;
    ;
    res.status(200).json({ success: true, message: "Post soft deleted successfully" });
}
try { }
catch (err) {
    next(err);
}
;
router.post("/reaction", async (req, res, next) => {
    try {
        await post_service_1.default.addReaction(req.body, req.user._id);
        return res.sendStatus(204);
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
