import { Types } from "mongoose";
import { CreateCommentDTO } from "./comment.dto";
import { PostRepository } from "../../DB/models/post/post.repository";
import { IPost, NotFoundException, UnAuthorizedException } from "../../common";
import { CommentRepository } from "../../DB/models/comment/comment.repository";
import { Params } from "zod/v4/core";

class CommentService {
  constructor(
    private readonly postRepository: PostRepository,
    private readonly commentRepository: CommentRepository,
  ) {}
  async create(
    createCommentDTO: CreateCommentDTO,
    params: any,
    userId: Types.ObjectId,
  ) {
    if (params.postId) {
      const postExist = await this.postRepository.getOne({
        _id: params.postId,
      });
      if (!postExist) throw new NotFoundException("Post not found.");
    }
    // const postExist = await this.postRepository.getOne({ _id: params.postId });
    // if (!postExist) throw new NotFoundException("Post not found.");
    let parentCommentsExist = undefined;
    if (params.parentId) {
      parentCommentsExist = await this.commentRepository.getOne({
        _id: params.parentId,
      });
      if (!parentCommentsExist)
        throw new NotFoundException("Comment not found");
    }
    return await this.commentRepository.create({
      ...createCommentDTO,
      ...params,
      userId,
      postId: params.postId || parentCommentsExist?.postId,
    });
  }
  async getAll(params: any) {
    const comments = await this.commentRepository.getAll({
      postId: params.postId,
      parentId: params.parentId,
    });
    if (comments.length == 0) throw new NotFoundException("No comments");
    return comments;
  }

  // GraphQL Resolvers
  async getComment(id: string) {
    return await this.commentRepository.getOne(
      { _id: id },
      undefined,
      { 
        populate: [
          { path: 'userId' },
          { path: 'postId', populate: { path: 'userId' } },
          { path: 'parentId' }
        ] 
      }
    );
  }

  async update(id: Types.ObjectId, content: string, userId: Types.ObjectId) {
    const commentExist = await this.commentRepository.getOne({ _id: id });
    if (!commentExist) throw new NotFoundException("Comment not found.");
    if (commentExist.userId.toString() !== userId.toString())
      throw new UnAuthorizedException("You aren't allowed to edit this comment.");
    
    return await this.commentRepository.updateOne(
      { _id: id },
      { content },
      { returnDocument: "after" }
    );
  }

  async softDelete(id: Types.ObjectId, userId: Types.ObjectId) {
    const commentExist = await this.commentRepository.getOne(
      { _id: id },
      {},
      { populate: [{ path: "postId" }] },
    );
    if (!commentExist) throw new NotFoundException("Comment not found.");
    let commentAuthor = commentExist.userId.toString();
    // Use optional chaining carefully since postId might be populated object
    let postAuthor = (commentExist.postId as any)?.userId?.toString() || (commentExist.postId as any)?.[0]?.userId?.toString();
    if (![postAuthor, commentAuthor].includes(userId.toString()))
      throw new UnAuthorizedException(
        "You aren't allowed to delete this comment.",
      );
    await this.commentRepository.updateOne({ _id: id }, { isDeleted: true, deletedAt: new Date() });
  }

  async hardDelete(id: Types.ObjectId, userId: Types.ObjectId) {
    const commentExist = await this.commentRepository.getOne(
      { _id: id },
      {},
      { populate: [{ path: "postId" }] },
    );
    if (!commentExist) throw new NotFoundException("Comment not found.");
    let commentAuthor = commentExist.userId.toString();
    let postAuthor = (commentExist.postId as any)?.userId?.toString() || (commentExist.postId as any)?.[0]?.userId?.toString();
    if (![postAuthor, commentAuthor].includes(userId.toString()))
      throw new UnAuthorizedException(
        "You aren't allowed to delete this comment.",
      );
    await this.commentRepository.deleteOne({ _id: id });
  }
}

export default new CommentService(
  new PostRepository(),
  new CommentRepository(),
);
