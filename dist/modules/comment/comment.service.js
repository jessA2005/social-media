"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const post_repository_1 = require("../../DB/models/post/post.repository");
const common_1 = require("../../common");
const comment_repository_1 = require("../../DB/models/comment/comment.repository");
class CommentService {
    postRepository;
    commentRepository;
    constructor(postRepository, commentRepository) {
        this.postRepository = postRepository;
        this.commentRepository = commentRepository;
    }
    async create(createCommentDTO, params, userId) {
        if (params.postId) {
            const postExist = await this.postRepository.getOne({
                _id: params.postId,
            });
            if (!postExist)
                throw new common_1.NotFoundException("Post not found.");
        }
        // const postExist = await this.postRepository.getOne({ _id: params.postId });
        // if (!postExist) throw new NotFoundException("Post not found.");
        let parentCommentsExist = undefined;
        if (params.parentId) {
            parentCommentsExist = await this.commentRepository.getOne({
                _id: params.parentId,
            });
            if (!parentCommentsExist)
                throw new common_1.NotFoundException("Comment not found");
        }
        return await this.commentRepository.create({
            ...createCommentDTO,
            ...params,
            userId,
            postId: params.postId || parentCommentsExist?.postId,
        });
    }
    async getAll(params) {
        const comments = await this.commentRepository.getAll({
            postId: params.postId,
            parentId: params.parentId,
        });
        if (comments.length == 0)
            throw new common_1.NotFoundException("No comments");
        return comments;
    }
    // GraphQL Resolvers
    async getComment(id) {
        return await this.commentRepository.getOne({ _id: id }, undefined, {
            populate: [
                { path: 'userId' },
                { path: 'postId', populate: { path: 'userId' } },
                { path: 'parentId' }
            ]
        });
    }
    async update(id, content, userId) {
        const commentExist = await this.commentRepository.getOne({ _id: id });
        if (!commentExist)
            throw new common_1.NotFoundException("Comment not found.");
        if (commentExist.userId.toString() !== userId.toString())
            throw new common_1.UnAuthorizedException("You aren't allowed to edit this comment.");
        return await this.commentRepository.updateOne({ _id: id }, { content }, { returnDocument: "after" });
    }
    async softDelete(id, userId) {
        const commentExist = await this.commentRepository.getOne({ _id: id }, {}, { populate: [{ path: "postId" }] });
        if (!commentExist)
            throw new common_1.NotFoundException("Comment not found.");
        let commentAuthor = commentExist.userId.toString();
        // Use optional chaining carefully since postId might be populated object
        let postAuthor = commentExist.postId?.userId?.toString() || commentExist.postId?.[0]?.userId?.toString();
        if (![postAuthor, commentAuthor].includes(userId.toString()))
            throw new common_1.UnAuthorizedException("You aren't allowed to delete this comment.");
        await this.commentRepository.updateOne({ _id: id }, { isDeleted: true, deletedAt: new Date() });
    }
    async hardDelete(id, userId) {
        const commentExist = await this.commentRepository.getOne({ _id: id }, {}, { populate: [{ path: "postId" }] });
        if (!commentExist)
            throw new common_1.NotFoundException("Comment not found.");
        let commentAuthor = commentExist.userId.toString();
        let postAuthor = commentExist.postId?.userId?.toString() || commentExist.postId?.[0]?.userId?.toString();
        if (![postAuthor, commentAuthor].includes(userId.toString()))
            throw new common_1.UnAuthorizedException("You aren't allowed to delete this comment.");
        await this.commentRepository.deleteOne({ _id: id });
    }
}
exports.default = new CommentService(new post_repository_1.PostRepository(), new comment_repository_1.CommentRepository());
