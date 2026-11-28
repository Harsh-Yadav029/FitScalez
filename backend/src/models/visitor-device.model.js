import mongoose, { Schema } from "mongoose";

const visitorDeviceSchema = new Schema(
  {
    deviceId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    os: {
      type: String,
      default: "Unknown",
    },
    browser: {
      type: String,
      default: "Unknown",
    },
    deviceType: {
      type: String,
      default: "Desktop",
    },
    screenResolution: {
      type: String,
      default: "",
    },
    userAgent: {
      type: String,
      default: "",
    },
    location: {
      city: { type: String, default: "" },
      region: { type: String, default: "" },
      country: { type: String, default: "" },
      ip: { type: String, default: "" },
    },
    visitCount: {
      type: Number,
      default: 1,
    },
    lastPath: {
      type: String,
      default: "/",
    },
    lastVisitAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export const VisitorDevice = mongoose.model("VisitorDevice", visitorDeviceSchema);
