import mongoose, { Schema } from "mongoose";

const pageViewSchema = new Schema(
  {
    deviceId: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    sessionId: {
      type: String,
      trim: true,
      default: "",
    },
    path: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    title: {
      type: String,
      trim: true,
      default: "",
    },
    referrer: {
      type: String,
      trim: true,
      default: "",
    },
    location: {
      city: { type: String, default: "" },
      region: { type: String, default: "" },
      country: { type: String, default: "" },
      ip: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

export const PageView = mongoose.model("PageView", pageViewSchema);
