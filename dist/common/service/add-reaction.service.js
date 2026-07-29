"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addReaction = void 0;
const enums_1 = require("../enums");
const utils_1 = require("../utils");
const user_reaction_repository_1 = require("../../DB/models/user-reaction/user-reaction.repository");
function toModel(collectionName) {
    switch (collectionName) {
        case "posts":
            return enums_1.ON_MODEL.Post;
            break;
        case "comments":
            return enums_1.ON_MODEL.Comment;
            break;
        default:
            throw new utils_1.BadRequestException("invalid collection.");
    }
}
const addReaction = async (addReactionDTO, userId, repo) => {
    const docExist = await repo.getOne({
        _id: addReactionDTO.id,
    });
    if (!docExist)
        throw new utils_1.NotFoundException("Post not found.");
    const collectionName = docExist.collection.name;
    const userReactionRepository = new user_reaction_repository_1.UserReactionRepository();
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
        await repo.updateOne({ _id: addReactionDTO.id }, { $inc: { reactionsCount: 1 } });
        return;
    }
    if (userReaction.reaction == addReactionDTO.reaction) {
        await userReactionRepository.deleteOne({ _id: userReaction._id });
        await repo.updateOne({ _id: addReactionDTO.id }, { $inc: { reactionsCount: -1 } });
        return;
    }
    await userReactionRepository.updateOne({ _id: userReaction._id }, { reaction: addReactionDTO.reaction });
    return;
};
exports.addReaction = addReaction;
