"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Post = void 0;
const mongoose_1 = require("mongoose");
const schema = new mongoose_1.Schema({
    userId: { type: mongoose_1.Schema.Types.ObjectId, ref: "User", required: true },
    content: String,
    attachments: [String],
    reactionsCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
    sharesCount: { type: Number, default: 0 },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
}, { timestamps: true });
schema.pre("updateOne", async function () {
    const update = this.getUpdate();
    if (update?.isDeleted === true) {
        const postId = this.getQuery()._id;
        await (0, mongoose_1.model)("Comment").updateMany({ postId }, { isDeleted: true, deletedAt: new Date() });
    }
});
schema.pre("deleteOne", async function () {
    const postId = this.getQuery()._id;
    await (0, mongoose_1.model)("Comment").deleteMany({ postId });
});
exports.Post = (0, mongoose_1.model)("Post", schema);
