import { NextFunction, Request, Response, Router } from "express";
import commentService from "./comment.service";
import { Types } from "mongoose";
import { addReaction } from "../../common";
import { commentRepository } from "../../DB/models/comment/comment.repository";
import { authenticate } from "../../middleware";
const router = Router({ mergeParams: true });

router.use(authenticate);

router.post(
  "/add-reaction",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      addReaction(
        req.body,
        (req.user._id as any),
        commentRepository,
      );
      res.sendStatus(204);
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  "{/:parentId}",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const createdComment = await commentService.create(
        req.body,
        req.params,
        (req.user._id as any),
      );
      res.status(201).json({ data: createdComment });
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  "/:postId{/:parentId}",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const comments = await commentService.getAll(req.params);
      res.status(200).json({ data: comments, success: true });
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  "/:id/detail",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const comment = await commentService.getComment((req.params.id as string));
      res.status(200).json({ data: comment, success: true });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  "/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const comment = await commentService.update(
        new Types.ObjectId((req.params.id as string) as string),
        req.body.content,
        (req.user._id as any)
      );
      res.status(200).json({ data: comment, success: true });
    } catch (err) {
      next(err);
    }
  }
);

router.delete(
  "/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (((String(req.query.hard) as string) as any) === "true") {
        await commentService.hardDelete(
          new Types.ObjectId((req.params.id as string) as string),
          (req.user._id as any),
        );
        res.status(200).json({ success: true, message: "Comment hard deleted successfully" });
      } else {
        await commentService.softDelete(
          new Types.ObjectId((req.params.id as string) as string),
          (req.user._id as any),
        );
        res.status(200).json({ success: true, message: "Comment soft deleted successfully" });
      }
    } catch (err) {
      next(err);
    }
  },
);
export default router;
