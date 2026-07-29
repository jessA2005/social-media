import { Types } from "mongoose";
import {
  requestRepository,
  RequestRepository,
} from "../../DB/models/request/request.repository";
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  UnAuthorizedException,
} from "../../common";
import {
  userFriendRepository,
  UserFriendRepository,
} from "../../DB/models/user-friend/user-friend.repository";

class RequestService {
  constructor(
    private readonly requestRepository: RequestRepository,
    private readonly userFriendRepository: UserFriendRepository,
  ) {}
  async sendRequest(senderId: Types.ObjectId, receiverId: Types.ObjectId) {
    if (senderId.toString() == receiverId.toString())
      throw new BadRequestException("not allowed to send request to yourself");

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
      throw new BadRequestException("You are already friends.");
    const requestExist = await this.requestRepository.getOne({
      $or: [
        { sender: senderId, receiver: receiverId },
        {
          sender: receiverId,
          receiver: senderId,
        },
      ],
    });
    if (requestExist) throw new ConflictException("Request alreadt exists");
    await this.requestRepository.create({
      sender: senderId,
      receiver: receiverId,
    });
  }
  async acceptRequest(userId: Types.ObjectId, id: Types.ObjectId) {
    const requestExist = await this.requestRepository.getOne({ _id: id });
    if (!requestExist) throw new NotFoundException("Couldn't find request.");
    if (!requestExist.receiver.equals(userId))
      throw new UnAuthorizedException(
        "You aren't allowed to accept this request.",
      );
    await this.requestRepository.deleteOne({ _id: id });
    await this.userFriendRepository.create({
      user: userId,
      friend: requestExist.sender,
    });
  }

  async declineRequest(userId: Types.ObjectId, id: Types.ObjectId) {
    const requestExist = await this.requestRepository.getOne({ _id: id });
    if (!requestExist) throw new NotFoundException("Couldn't find request.");
    if (!requestExist.receiver.equals(userId))
      throw new UnAuthorizedException(
        "You aren't allowed to decline this request.",
      );
    await this.requestRepository.deleteOne({ _id: id });
  }

  async removeFriend(userId: Types.ObjectId, friendId: Types.ObjectId) {
    const userFriendExist = await this.userFriendRepository.getOne({
      $or: [
        { user: userId, friend: friendId },
        { user: friendId, friend: userId },
      ],
    });
    if (!userFriendExist) throw new NotFoundException("Couldn't find friend.");
    await this.userFriendRepository.deleteOne({
      $or: [
        { user: userId, friend: friendId },
        { user: friendId, friend: userId },
      ],
    });
  }
}
export default new RequestService(requestRepository, userFriendRepository);
