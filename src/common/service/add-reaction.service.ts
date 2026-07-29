import { Types } from "mongoose";
import { AddReactionDTO } from "../dto";
import { ON_MODEL } from "../enums";
import { BadRequestException, NotFoundException } from "../utils";
import { UserReactionRepository } from "../../DB/models/user-reaction/user-reaction.repository";
import { PostRepository } from "../../DB/models/post/post.repository";
import { CommentRepository } from "../../DB/models/comment/comment.repository";

function toModel(collectionName: string) {
  switch (collectionName) {
    case "posts":
      return ON_MODEL.Post;
      break;
    case "comments":
      return ON_MODEL.Comment;
      break;
    default:
      throw new BadRequestException("invalid collection.");
  }
}

export const addReaction = async (
  addReactionDTO: AddReactionDTO,
  userId: Types.ObjectId,
  repo: PostRepository | CommentRepository,
) => {
  const docExist = await repo.getOne({
    _id: addReactionDTO.id,
  });
  if (!docExist) throw new NotFoundException("Post not found.");
  const collectionName = docExist.collection.name;
  const userReactionRepository = new UserReactionRepository();
  const userReaction = await userReactionRepository.getOne({
    onModel: toModel(collectionName),
    refId: addReactionDTO.id,
    userId,
  });
  if (!userReaction) {
    await userReactionRepository.create({
      onModel: toModel(collectionName),
      refId: addReactionDTO.id,
      userId,
      reaction: addReactionDTO.reaction,
    });
    await repo.updateOne(
      { _id: addReactionDTO.id },
      { $inc: { reactionsCount: 1 } },
    );
    return;
  }
  if (userReaction.reaction == addReactionDTO.reaction) {
    await userReactionRepository.deleteOne({ _id: userReaction._id });
    await repo.updateOne(
      { _id: addReactionDTO.id },
      { $inc: { reactionsCount: -1 } },
    );
    return;
  }
  await userReactionRepository.updateOne(
    { _id: userReaction._id },
    { reaction: addReactionDTO.reaction },
  );
  return;
};
