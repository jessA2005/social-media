"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.User = void 0;
const mongoose_1 = require("mongoose");
const common_1 = require("../../../common");
const schema = new mongoose_1.Schema({
    userName: { type: String, required: true, minLength: 2, maxLength: 20 },
    email: { type: String, required: true },
    phoneNumber: { type: String },
    password: {
        type: String,
        required: function () {
            if (this.provider == common_1.SYS_PROVIDER.google)
                return false;
            return true;
        },
    },
    role: { type: Number, enum: common_1.SYS_ROLE, default: common_1.SYS_ROLE.user },
    provider: {
        type: Number,
        enum: common_1.SYS_PROVIDER,
        default: common_1.SYS_PROVIDER.google,
    },
    gender: { type: Number, enum: common_1.SYS_GENDER, default: common_1.SYS_GENDER.male },
    profilePic: { type: String },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
}, { timestamps: true });
schema.pre("updateOne", async function () {
    const update = this.getUpdate();
    if (update?.isDeleted === true) {
        const userId = this.getQuery()._id;
        await (0, mongoose_1.model)("Post").updateMany({ userId }, { isDeleted: true, deletedAt: new Date() });
        await (0, mongoose_1.model)("Comment").updateMany({ userId }, { isDeleted: true, deletedAt: new Date() });
    }
});
schema.pre("deleteOne", async function () {
    const userId = this.getQuery()._id;
    await (0, mongoose_1.model)("Post").deleteMany({ userId });
    await (0, mongoose_1.model)("Comment").deleteMany({ userId });
});
exports.User = (0, mongoose_1.model)("User", schema);
