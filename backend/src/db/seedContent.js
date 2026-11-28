import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Project } from "../models/project.model.js";
import { Blog } from "../models/blog.model.js";
import { SiteSection } from "../models/site-section.model.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SECTION_KEYS = ["services", "process", "pricing", "team", "testimonials", "stats"];

const seedContent = async () => {
  const seedPath = path.join(__dirname, "seedData.json");
  if (!fs.existsSync(seedPath)) return;

  const data = JSON.parse(fs.readFileSync(seedPath, "utf8"));

  if ((await Project.countDocuments()) === 0 && data.projects?.length > 0) {
    await Project.insertMany(data.projects.map((p, idx) => ({ ...p, order: idx })));
    console.log(`Seeded ${data.projects.length} projects into MongoDB.`);
  }

  if (data.blogs?.length > 0) {
    const existing = await Blog.find({}, { slug: 1 }).lean();
    const existingSlugs = new Set(existing.map((b) => b.slug));
    const missing = data.blogs
      .map((b, idx) => ({ ...b, order: idx }))
      .filter((b) => !existingSlugs.has(b.slug));
    if (missing.length > 0) {
      await Blog.insertMany(missing);
      console.log(`Seeded ${missing.length} new blog posts into MongoDB.`);
    }
    const imageUpdates = data.blogs
      .filter((b) => existingSlugs.has(b.slug))
      .map((b) => ({
        updateOne: {
          filter: { slug: b.slug },
          update: { $set: { image: b.image } },
        },
      }));
    if (imageUpdates.length > 0) {
      await Blog.bulkWrite(imageUpdates);
    }
  }

  for (const key of SECTION_KEYS) {
    const exists = await SiteSection.findOne({ key }).lean();
    if (!exists && Array.isArray(data[key])) {
      await SiteSection.create({ key, items: data[key] });
      console.log(`Seeded section "${key}" (${data[key].length} items) into MongoDB.`);
    }
  }
};

export { seedContent };
