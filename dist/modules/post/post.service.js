"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostService = void 0;
const mongoose_1 = require("mongoose");
const post_repository_1 = require("../../DB/models/post/post.repository");
const common_1 = require("../../common");
const user_reaction_repository_1 = require("../../DB/models/user-reaction/user-reaction.repository");
class PostService {
    postRepository;
    userReactionRepository;
    constructor(postRepository, userReactionRepository) {
        this.postRepository = postRepository;
        this.userReactionRepository = userReactionRepository;
    }
    // GraphQL Resolvers
    async getPost(id) {
        return await this.postRepository.getOne({ _id: id }, undefined, { populate: 'userId' });
    }
    async getPosts() {
        return await this.postRepository.getAll({}, undefined, { populate: 'userId' });
    }
    async create(createPostDTO, userId) {
        return await this.postRepository.create({ ...createPostDTO, userId });
    }
    async getFeed(userId) {
        const friends = await (0, mongoose_1.model)("UserFriend").find({ user: userId });
        const friendIds = friends.map((f) => f.friend);
        friendIds.push(new mongoose_1.Types.ObjectId(userId));
        return await this.postRepository.getAll({ userId: { $in: friendIds }, isDeleted: { $ne: true } }, undefined, { populate: 'userId', sort: { createdAt: -1 } });
    }
    async getProfilePosts(targetUserId) {
        return await this.postRepository.getAll({ userId: targetUserId, isDeleted: { $ne: true } }, undefined, { populate: 'userId', sort: { createdAt: -1 } });
    }
    async update(postId, content, userId) {
        const postExist = await this.postRepository.getOne({ _id: postId });
        if (!postExist)
            throw new common_1.NotFoundException("Post not found.");
        if (postExist.userId.toString() !== userId)
            throw new common_1.UnAuthorizedException("You don't own this post.");
        const post = await this.postRepository.updateOne({ _id: postId }, { content }, { returnDocument: 'after' });
        return post;
    }
    async softDelete(postId, userId) {
        const postExist = await this.postRepository.getOne({ _id: postId });
        if (!postExist)
            throw new common_1.NotFoundException("Post not found.");
        if (postExist.userId.toString() !== userId)
            throw new common_1.UnAuthorizedException("You don't own this post.");
        const result = await this.postRepository.updateOne({ _id: postId }, { isDeleted: true, deletedAt: new Date() });
        return !!result;
    }
    async hardDelete(postId, userId) {
        const postExist = await this.postRepository.getOne({ _id: postId });
        if (!postExist)
            throw new common_1.NotFoundException("Post not found.");
        if (postExist.userId.toString() !== userId)
            throw new common_1.UnAuthorizedException("You don't own this post.");
        const result = await this.postRepository.deleteOne({ _id: postId });
        return result.deletedCount > 0;
    }
    async addReaction(addReactionDTO, userId) {
        const postExist = await this.postRepository.getOne({
            _id: addReactionDTO.postId,
        });
        if (!postExist)
            throw new common_1.NotFoundException("Post not found.");
        const userReaction = await this.userReactionRepository.getOne({
            onModel: common_1.ON_MODEL.Post,
            refId: addReactionDTO.postId,
            userId,
        });
        if (!userReaction) {
            await this.userReactionRepository.create({
                onModel: common_1.ON_MODEL.Post,
                refId: addReactionDTO.postId,
                userId,
                reaction: addReactionDTO.reaction,
            });
            await this.postRepository.updateOne({ _id: addReactionDTO.postId }, { $inc: { reactionsCount: 1 } });
            return;
        }
        if (userReaction.reaction == addReactionDTO.reaction) {
            await this.userReactionRepository.deleteOne({ _id: userReaction._id });
            await this.postRepository.updateOne({ _id: addReactionDTO.postId }, { $inc: { reactionsCount: -1 } });
            return;
        }
        await this.userReactionRepository.updateOne({ _id: userReaction._id }, { reaction: addReactionDTO.reaction });
        return;
    }
}
exports.PostService = PostService;
exports.default = new PostService(new post_repository_1.PostRepository(), new user_reaction_repository_1.UserReactionRepository());
