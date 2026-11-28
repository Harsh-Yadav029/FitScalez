import mongoose, { Schema } from "mongoose";

const careerApplicationSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    portfolioUrl: {
      type: String,
      trim: true,
      default: "",
    },
    coverNote: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["new", "reviewed", "shortlisted", "rejected"],
      default: "new",
      index: true,
    },
  },
  { timestamps: true }
);

export const CareerApplication = mongoose.model("CareerApplication", careerApplicationSchema);
