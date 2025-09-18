// // import mongoose from "mongoose";

// // const ApplicationSchema = new mongoose.Schema(
// //   {
// //     company: { type: String, required: true },
// //     role: { type: String, required: true },
// //     appliedAt: { type: Date, default: Date.now },
// //     userId: {
// //       type: mongoose.Schema.Types.ObjectId,
// //       ref: "User",
// //       required: true,
// //     },
// //   },
// //   { timestamps: true }
// // );

// // export default mongoose.models.Application ||
// //   mongoose.model("Application", ApplicationSchema);

// import mongoose from "mongoose";

// const ApplicationSchema = new mongoose.Schema(
//   {
//     company: { type: String, required: true },
//     role: { type: String, required: true },
//     status: {
//       type: String,
//       enum: ["ongoing", "accepted", "rejected"],
//       default: "ongoing",
//     },
//     appliedAt: { type: Date, default: Date.now },
//     userId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true,
//     },
//   },
//   { timestamps: true }
// );

// export default mongoose.models.Application ||
//   mongoose.model("Application", ApplicationSchema);

import mongoose from "mongoose";

const ApplicationSchema = new mongoose.Schema(
  {
    company: { type: String, required: true },
    role: { type: String, required: true },
    appliedAt: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ["ongoing", "accepted", "rejected"],
      default: "ongoing",
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Application ||
  mongoose.model("Application", ApplicationSchema);
