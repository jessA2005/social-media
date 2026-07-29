import { Router } from "express";
import { Request, Response, NextFunction } from "express";
import postService from "./post.service";
import { Types } from "mongoose";
import { isValid } from "../../middleware";
import { createPostSchema } from "./post.dto";
import { default as commentRouter } from "../comment/comment.controller";
import { authenticate } from "../../middleware";
const router = Router();
router.use(authenticate);

router.use("/:postId/comment", commentRouter);
router.post(
  "/",
  isValid(createPostSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const createPost = await postService.create(
        req.body,
        (req.user._id as any),
      );
      return res.status(201).json({
        message: "post created successfully",
        success: true,
        data: { createPost },
      });
    } catch (err) {
      next(err);
    }
  },
);

router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const posts = await postService.getPosts();
    res.status(200).json({ success: true, data: posts });
  } catch (err) {
    next(err);
  }
});

router.get("/feed", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const feed = await postService.getFeed((req.user._id as any));
    res.status(200).json({ success: true, data: feed });
  } catch (err) {
    next(err);
  }
});

router.get("/profile/:targetUserId", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profilePosts = await postService.getProfilePosts((req.params. as string));
    res.status(200).json({ success: true, data: profilePosts });
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const post = await postService.getPost((req.params. as string));
    res.status(200).json({ success: true, data: post });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const post = await postService.update((req.params. as string), req.body.content, (req.user._id as any));
    res.status(200).json({ success: true, data: post });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (((String(req.query.hard) as string) as any) === "true") {
      await postService.hardDelete((req.params. as string), (req.user._id as any));
      res.status(200).json({ success: true, message: "Post hard deleted successfully" });
    } else {
      await postService.softDelete((req.params. as string), (req.user._id as any));
      res.status(200).json({ success: true, message: "Post soft deleted successfully" });
    }
  } catch (err) {
    next(err);
  }
});

router.post(
  "/reaction",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await postService.addReaction(
        req.body,
        (req.user._id as any),
      );
      return res.sendStatus(204);
    } catch (err) {
      next(err);
    }
  },
);
export default router;
