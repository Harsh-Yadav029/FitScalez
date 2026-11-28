import mongoose, { Schema } from "mongoose";

const blogSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    date: { type: String, required: true },
    category: { type: String, required: true },
    author: { type: String, default: "Atlas Studio" },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: "" },
    readTime: { type: String, default: "5 min read" },
    image: { type: String, required: true },
    inlineImage: { type: String, default: "" },
    inlineImageAlt: { type: String, default: "" },
    excerpt: { type: String, default: "" },
    leadStatement: { type: String, default: "" },
    introParagraphs: [{ type: String }],
    sections: [
      {
        heading: { type: String },
        headingLevel: { type: Number, default: 2 },
        paragraphs: [{ type: String }],
        bullets: [{ type: String }],
      },
    ],
    paragraphs: [{ type: String }],
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Blog = mongoose.model("Blog", blogSchema);
