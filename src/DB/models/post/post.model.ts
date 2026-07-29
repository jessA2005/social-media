import { Schema, model } from "mongoose";
import { IPost } from "../../../common";
const schema = new Schema<IPost>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: String,
    attachments: [String],
    reactionsCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
    sharesCount: { type: Number, default: 0 },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
  },
  { timestamps: true },
);

schema.pre("updateOne", async function () {
  const update: any = this.getUpdate();
  if (update?.isDeleted === true) {
    const postId = this.getQuery()._id;
    await model("Comment").updateMany({ postId }, { isDeleted: true, deletedAt: new Date() });
  }
});

schema.pre("deleteOne", async function () {
  const postId = this.getQuery()._id;
  await model("Comment").deleteMany({ postId });
});
export const Post = model("Post", schema);
