"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("../../common");
const user_repository_1 = require("../../DB/models/user/user.repository");
const common_2 = require("../../common");
class UserService {
    userRepository;
    constructor() {
        this.userRepository = new user_repository_1.UserRepository();
    }
    // GraphQL Resolvers
    async getUser(id) {
        return await this.userRepository.getOne({ _id: id });
    }
    async getUsers() {
        // Assuming getAll doesn't exist on standard abstract repo without query, 
        // we use a generic empty filter to get all users.
        return await this.userRepository.getAll({});
    }
    async createUser(args) {
        return await this.userRepository.create(args);
    }
    async updateUser(userId, args) {
        const user = await this.userRepository.updateOne({ _id: userId }, args);
        if (!user)
            throw new common_2.NotFoundException("User not found");
        return user;
    }
    async softDeleteUser(userId) {
        const user = await this.userRepository.getOne({ _id: userId });
        if (!user)
            throw new common_2.NotFoundException("User not found");
        await this.userRepository.updateOne({ _id: userId }, { isDeleted: true, deletedAt: new Date() });
    }
    async hardDeleteUser(userId) {
        const user = await this.userRepository.getOne({ _id: userId });
        if (!user)
            throw new common_2.NotFoundException("User not found");
        await this.userRepository.deleteOne({ _id: userId });
    }
    async uploadProfilePic(userId, file) {
        if (!file)
            throw new common_2.BadRequestException("No file provided");
        // 1. Upload new image directly to Local Storage
        const newKey = await common_1.localCloudProvider.upload(file);
        // 2. Update database and retrieve the old document using returnDocument: "before"
        const oldUser = await this.userRepository.updateOne({ _id: userId }, { profilePic: newKey }, { returnDocument: "before" });
        if (!oldUser)
            throw new common_2.NotFoundException("User not found");
        // 3. Delete old image from Local Storage if it exists
        if (oldUser.profilePic) {
            await common_1.localCloudProvider.delete(oldUser.profilePic);
        }
        return { key: newKey };
    }
    async getProfilePic(userId) {
        const user = await this.userRepository.getOne({ _id: userId });
        if (!user)
            throw new common_2.NotFoundException("User not found");
        if (!user.profilePic)
            throw new common_2.NotFoundException("User has no profile picture");
        // Get from Local Storage
        return await common_1.localCloudProvider.get(user.profilePic);
    }
    async deleteProfilePic(userId) {
        const user = await this.userRepository.getOne({ _id: userId });
        if (!user)
            throw new common_2.NotFoundException("User not found");
        if (!user.profilePic)
            throw new common_2.NotFoundException("User has no profile picture");
        // Delete from Local Storage
        await common_1.localCloudProvider.delete(user.profilePic);
        // Update DB
        await this.userRepository.updateOne({ _id: userId }, { $unset: { profilePic: "" } });
    }
}
exports.default = new UserService();
