"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Comment = void 0;
const mongoose_1 = require("mongoose");
const schema = new mongoose_1.Schema({
    userId: { type: mongoose_1.Schema.Types.ObjectId, ref: "User", required: true },
    postId: { type: mongoose_1.Schema.Types.ObjectId, ref: "Post", required: true },
    parentId: { type: mongoose_1.Schema.Types.ObjectId, ref: "Comment" },
    mentions: [{ type: mongoose_1.Schema.Types.ObjectId, ref: "User" }],
    content: String,
    attachment: String,
    reactionsCount: { type: Number, default: 0 },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
}, { timestamps: true });
schema.pre("updateOne", async function () {
    const update = this.getUpdate();
    if (update?.isDeleted === true) {
        const parentId = this.getQuery()._id;
        await (0, mongoose_1.model)("Comment").updateMany({ parentId }, { isDeleted: true, deletedAt: new Date() });
    }
});
schema.pre("deleteOne", async function () {
    const parentId = this.getQuery()._id;
    await (0, mongoose_1.model)("Comment").deleteMany({ parentId });
});
exports.Comment = (0, mongoose_1.model)("Comment", schema);
