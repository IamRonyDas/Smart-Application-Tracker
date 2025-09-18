import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    refreshToken: { type: String }, // Store the latest refresh token
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model("User", UserSchema);
