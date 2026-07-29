import { Types } from "mongoose";
import { localCloudProvider } from "../../common";
import { UserRepository } from "../../DB/models/user/user.repository";
import { NotFoundException, BadRequestException } from "../../common";
import { Readable } from "stream";

class UserService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  // GraphQL Resolvers
  async getUser(id: string) {
    return await this.userRepository.getOne({ _id: id });
  }

  async getUsers() {
    // Assuming getAll doesn't exist on standard abstract repo without query, 
    // we use a generic empty filter to get all users.
    return await this.userRepository.getAll({});
  }

  async createUser(args: any) {
    return await this.userRepository.create(args);
  }

  async updateUser(userId: Types.ObjectId, args: any) {
    const user = await this.userRepository.updateOne({ _id: userId }, args);
    if (!user) throw new NotFoundException("User not found");
    return user;
  }

  async softDeleteUser(userId: Types.ObjectId) {
    const user = await this.userRepository.getOne({ _id: userId });
    if (!user) throw new NotFoundException("User not found");
    await this.userRepository.updateOne({ _id: userId }, { isDeleted: true, deletedAt: new Date() });
  }

  async hardDeleteUser(userId: Types.ObjectId) {
    const user = await this.userRepository.getOne({ _id: userId });
    if (!user) throw new NotFoundException("User not found");
    await this.userRepository.deleteOne({ _id: userId });
  }

  async uploadProfilePic(userId: Types.ObjectId, file: Express.Multer.File) {
    if (!file) throw new BadRequestException("No file provided");

    // 1. Upload new image directly to Local Storage
    const newKey = await localCloudProvider.upload(file);

    // 2. Update database and retrieve the old document using returnDocument: "before"
    const oldUser = await this.userRepository.updateOne(
      { _id: userId },
      { profilePic: newKey },
      { returnDocument: "before" }
    );
    
    if (!oldUser) throw new NotFoundException("User not found");

    // 3. Delete old image from Local Storage if it exists
    if (oldUser.profilePic) {
      await localCloudProvider.delete(oldUser.profilePic);
    }

    return { key: newKey };
  }

  async getProfilePic(userId: Types.ObjectId): Promise<{ stream: Readable; contentType?: string }> {
    const user = await this.userRepository.getOne({ _id: userId });
    if (!user) throw new NotFoundException("User not found");
    if (!user.profilePic) throw new NotFoundException("User has no profile picture");

    // Get from Local Storage
    return await localCloudProvider.get(user.profilePic);
  }

  async deleteProfilePic(userId: Types.ObjectId) {
    const user = await this.userRepository.getOne({ _id: userId });
    if (!user) throw new NotFoundException("User not found");
    if (!user.profilePic) throw new NotFoundException("User has no profile picture");

    // Delete from Local Storage
    await localCloudProvider.delete(user.profilePic);

    // Update DB
    await this.userRepository.updateOne(
      { _id: userId },
      { $unset: { profilePic: "" } }
    );
  }
}

export default new UserService();
