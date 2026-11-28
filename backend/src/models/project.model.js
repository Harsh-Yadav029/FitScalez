import mongoose, { Schema } from "mongoose";

const projectSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["Web Design", "Digital Marketing", "Search Growth", "Branding", "Digital Platforms"],
      required: true,
    },
    metrics: [{ type: String }],
    outcomeMetrics: [{ type: String }],
    heroMetric: { type: String, default: "" },
    image: { type: String, required: true },
    galleryImages: [
      {
        src: { type: String, required: true },
        alt: { type: String, default: "" },
      },
    ],
    client: { type: String, default: "" },
    industry: { type: String, default: "" },
    date: { type: String, default: "" },
    year: { type: String, default: "" },
    testimonial: {
      quote: { type: String, default: "" },
      author: { type: String, default: "" },
      role: { type: String, default: "" },
    },
    summary: { type: String, default: "" },
    overview: { type: String, default: "" },
    problemParagraphs: [{ type: String }],
    whatWeDidParagraphs: [{ type: String }],
    outcomeParagraphs: [{ type: String }],
    challenge: { type: String, default: "" },
    solution: { type: String, default: "" },
    deliverables: [{ type: String }],
    accentHex: { type: String, default: "#FF3D00" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Project = mongoose.model("Project", projectSchema);
