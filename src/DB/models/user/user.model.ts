import { model, Schema, StringSchemaDefinition } from "mongoose";
import { IUser, SYS_GENDER, SYS_ROLE, SYS_PROVIDER } from "../../../common";

const schema = new Schema<IUser>(
  {
    userName: { type: String, required: true, minLength: 2, maxLength: 20 },
    email: { type: String, required: true },
    phoneNumber: { type: String },
    password: {
      type: String,
      required: function () {
        if (this.provider == SYS_PROVIDER.google) return false;
        return true;
      },
    },
    role: { type: Number, enum: SYS_ROLE, default: SYS_ROLE.user },
    provider: {
      type: Number,
      enum: SYS_PROVIDER,
      default: SYS_PROVIDER.google,
    },
    gender: { type: Number, enum: SYS_GENDER, default: SYS_GENDER.male },
    profilePic: { type: String },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
  },
  { timestamps: true },
);

schema.pre("updateOne", async function () {
  const update: any = this.getUpdate();
  if (update?.isDeleted === true) {
    const userId = this.getQuery()._id;
    await model("Post").updateMany({ userId }, { isDeleted: true, deletedAt: new Date() });
    await model("Comment").updateMany({ userId }, { isDeleted: true, deletedAt: new Date() });
  }
});

schema.pre("deleteOne", async function () {
  const userId = this.getQuery()._id;
  await model("Post").deleteMany({ userId });
  await model("Comment").deleteMany({ userId });
});
export const User = model("User", schema);
