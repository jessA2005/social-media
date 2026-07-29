import { Types, model } from "mongoose";
import { AddReactionDTO, CreatePostDTO } from "./post.dto";
import { PostRepository } from "../../DB/models/post/post.repository";
import { NotFoundException, ON_MODEL, UnAuthorizedException } from "../../common";
import { UserReactionRepository } from "../../DB/models/user-reaction/user-reaction.repository";

export class PostService {
  constructor(
    private readonly postRepository: PostRepository,
    private readonly userReactionRepository: UserReactionRepository,
  ) {}

  // GraphQL Resolvers
  async getPost(id: string) {
    return await this.postRepository.getOne({ _id: id }, undefined, { populate: 'userId' });
  }

  async getPosts() {
    return await this.postRepository.getAll({}, undefined, { populate: 'userId' });
  }

  async create(createPostDTO: CreatePostDTO, userId: Types.ObjectId) {
    return await this.postRepository.create({ ...createPostDTO, userId });
  }

  async getFeed(userId: string) {
    const friends = await model("UserFriend").find({ user: userId });
    const friendIds = friends.map((f: any) => f.friend);
    friendIds.push(new Types.ObjectId(userId));

    return await this.postRepository.getAll(
      { userId: { $in: friendIds }, isDeleted: { $ne: true } },
      undefined,
      { populate: 'userId', sort: { createdAt: -1 } }
    );
  }

  async getProfilePosts(targetUserId: string) {
    return await this.postRepository.getAll(
      { userId: targetUserId, isDeleted: { $ne: true } },
      undefined,
      { populate: 'userId', sort: { createdAt: -1 } }
    );
  }

  async update(postId: string, content: string, userId: string) {
    const postExist = await this.postRepository.getOne({ _id: postId });
    if (!postExist) throw new NotFoundException("Post not found.");
    if (postExist.userId.toString() !== userId) throw new UnAuthorizedException("You don't own this post.");

    const post = await this.postRepository.updateOne(
      { _id: postId },
      { content },
      { returnDocument: 'after' }
    );
    return post;
  }

  async softDelete(postId: string, userId: string): Promise<boolean> {
    const postExist = await this.postRepository.getOne({ _id: postId });
    if (!postExist) throw new NotFoundException("Post not found.");
    if (postExist.userId.toString() !== userId) throw new UnAuthorizedException("You don't own this post.");

    const result = await this.postRepository.updateOne(
      { _id: postId },
      { isDeleted: true, deletedAt: new Date() }
    );
    return !!result;
  }

  async hardDelete(postId: string, userId: string): Promise<boolean> {
    const postExist = await this.postRepository.getOne({ _id: postId });
    if (!postExist) throw new NotFoundException("Post not found.");
    if (postExist.userId.toString() !== userId) throw new UnAuthorizedException("You don't own this post.");

    const result = await this.postRepository.deleteOne({ _id: postId });
    return result.deletedCount > 0;
  }
  async addReaction(addReactionDTO: AddReactionDTO, userId: Types.ObjectId) {
    const postExist = await this.postRepository.getOne({
      _id: addReactionDTO.postId,
    });
    if (!postExist) throw new NotFoundException("Post not found.");
    const userReaction = await this.userReactionRepository.getOne({
      onModel: ON_MODEL.Post,
      refId: addReactionDTO.postId,
      userId,
    });
    if (!userReaction) {
      await this.userReactionRepository.create({
        onModel: ON_MODEL.Post,
        refId: addReactionDTO.postId,
        userId,
        reaction: addReactionDTO.reaction,
      });
      await this.postRepository.updateOne(
        { _id: addReactionDTO.postId },
        { $inc: { reactionsCount: 1 } },
      );
      return;
    }
    if (userReaction.reaction == addReactionDTO.reaction) {
      await this.userReactionRepository.deleteOne({ _id: userReaction._id });
      await this.postRepository.updateOne(
        { _id: addReactionDTO.postId },
        { $inc: { reactionsCount: -1 } },
      );
      return;
    }
    await this.userReactionRepository.updateOne(
      { _id: userReaction._id },
      { reaction: addReactionDTO.reaction },
    );
    return;
  }
}

export default new PostService(
  new PostRepository(),
  new UserReactionRepository(),
);
