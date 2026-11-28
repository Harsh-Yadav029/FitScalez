import mongoose, { Schema } from "mongoose";

const siteSectionSchema = new Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      enum: ["services", "process", "pricing", "team", "testimonials", "stats"],
      index: true,
    },
    items: {
      type: [Schema.Types.Mixed],
      default: [],
    },
  },
  { timestamps: true }
);

export const SiteSection = mongoose.model("SiteSection", siteSectionSchema);
