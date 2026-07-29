"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const request_repository_1 = require("../../DB/models/request/request.repository");
const common_1 = require("../../common");
const user_friend_repository_1 = require("../../DB/models/user-friend/user-friend.repository");
class RequestService {
    requestRepository;
    userFriendRepository;
    constructor(requestRepository, userFriendRepository) {
        this.requestRepository = requestRepository;
        this.userFriendRepository = userFriendRepository;
    }
    async sendRequest(senderId, receiverId) {
        if (senderId.toString() == receiverId.toString())
            throw new common_1.BadRequestException("not allowed to send request to yourself");
        const userFriendExist = await this.requestRepository.getOne({
            $or: [
                { user: senderId, friend: receiverId },
                {
                    user: receiverId,
                    friend: senderId,
                },
            ],
        });
        if (userFriendExist)
            throw new common_1.BadRequestException("You are already friends.");
        const requestExist = await this.requestRepository.getOne({
            $or: [
                { sender: senderId, receiver: receiverId },
                {
                    sender: receiverId,
                    receiver: senderId,
                },
            ],
        });
        if (requestExist)
            throw new common_1.ConflictException("Request alreadt exists");
        await this.requestRepository.create({
            sender: senderId,
            receiver: receiverId,
        });
    }
    async acceptRequest(userId, id) {
        const requestExist = await this.requestRepository.getOne({ _id: id });
        if (!requestExist)
            throw new common_1.NotFoundException("Couldn't find request.");
        if (!requestExist.receiver.equals(userId))
            throw new common_1.UnAuthorizedException("You aren't allowed to accept this request.");
        await this.requestRepository.deleteOne({ _id: id });
        await this.userFriendRepository.create({
            user: userId,
            friend: requestExist.sender,
        });
    }
    async declineRequest(userId, id) {
        const requestExist = await this.requestRepository.getOne({ _id: id });
        if (!requestExist)
            throw new common_1.NotFoundException("Couldn't find request.");
        if (!requestExist.receiver.equals(userId))
            throw new common_1.UnAuthorizedException("You aren't allowed to decline this request.");
        await this.requestRepository.deleteOne({ _id: id });
    }
    async removeFriend(userId, friendId) {
        const userFriendExist = await this.userFriendRepository.getOne({
            $or: [
                { user: userId, friend: friendId },
                { user: friendId, friend: userId },
            ],
        });
        if (!userFriendExist)
            throw new common_1.NotFoundException("Couldn't find friend.");
        await this.userFriendRepository.deleteOne({
            $or: [
                { user: userId, friend: friendId },
                { user: friendId, friend: userId },
            ],
        });
    }
}
exports.default = new RequestService(request_repository_1.requestRepository, user_friend_repository_1.userFriendRepository);
