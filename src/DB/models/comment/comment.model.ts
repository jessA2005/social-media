import { model, Schema } from "mongoose";
import { IComment } from "../../../common";

const schema = new Schema<IComment>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    postId: { type: Schema.Types.ObjectId, ref: "Post", required: true },
    parentId: { type: Schema.Types.ObjectId, ref: "Comment" },
    mentions: [{ type: Schema.Types.ObjectId, ref: "User" }],
    content: String,
    attachment: String,
    reactionsCount: { type: Number, default: 0 },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
  },
  { timestamps: true },
);

schema.pre("updateOne", async function () {
  const update: any = this.getUpdate();
  if (update?.isDeleted === true) {
    const parentId = this.getQuery()._id;
    await model("Comment").updateMany({ parentId }, { isDeleted: true, deletedAt: new Date() });
  }
});

schema.pre("deleteOne", async function () {
  const parentId = this.getQuery()._id;
  await model("Comment").deleteMany({ parentId });
});

export const Comment = model("Comment", schema);
