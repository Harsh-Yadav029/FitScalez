import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Project } from "../models/project.model.js";
import { Blog } from "../models/blog.model.js";
import { SiteSection } from "../models/site-section.model.js";

const SECTION_KEYS = ["services", "process", "pricing", "team", "testimonials", "stats"];

const getAllContent = asyncHandler(async (_, res) => {
  const [projects, blogs, sections] = await Promise.all([
    Project.find().sort({ order: 1, createdAt: 1 }).lean(),
    Blog.find().sort({ order: 1, createdAt: 1 }).lean(),
    SiteSection.find().lean(),
  ]);

  const sectionMap = {};
  for (const sec of sections) {
    sectionMap[sec.key] = sec.items || [];
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        projects,
        blogs,
        services: sectionMap.services || [],
        process: sectionMap.process || [],
        pricing: sectionMap.pricing || [],
        team: sectionMap.team || [],
        testimonials: sectionMap.testimonials || [],
        stats: sectionMap.stats || [],
      },
      "All studio content fetched"
    )
  );
});

const getProjects = asyncHandler(async (req, res) => {
  const { category } = req.query;
  const filter = {};
  if (typeof category === "string" && category && category !== "All") {
    filter.category = category.trim();
  }
  const projects = await Project.find(filter).sort({ order: 1, createdAt: 1 }).lean();
  return res.status(200).json(new ApiResponse(200, projects, "Projects fetched successfully"));
});

const createProject = asyncHandler(async (req, res) => {
  const { id, slug, title, category, image } = req.body;
  if (!id || !slug || !title || !category || !image) {
    throw new ApiError(400, "id, slug, title, category, and image are required");
  }
  const project = await Project.create(req.body);
  return res.status(201).json(new ApiResponse(201, project, "Project created successfully"));
});

const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findOneAndUpdate(
    { slug: req.params.slug.toLowerCase() },
    req.body,
    { new: true }
  );
  if (!project) {
    throw new ApiError(404, "Project not found");
  }
  return res.status(200).json(new ApiResponse(200, project, "Project updated successfully"));
});

const deleteProject = asyncHandler(async (req, res) => {
  const deleted = await Project.findOneAndDelete({ slug: req.params.slug.toLowerCase() });
  if (!deleted) {
    throw new ApiError(404, "Project not found");
  }
  return res.status(200).json(new ApiResponse(200, { slug: req.params.slug }, "Project deleted"));
});

const getBlogs = asyncHandler(async (req, res) => {
  const { category } = req.query;
  const filter = {};
  if (typeof category === "string" && category && category !== "All") {
    filter.category = category.trim();
  }
  const blogs = await Blog.find(filter).sort({ order: 1, createdAt: 1 }).lean();
  return res.status(200).json(new ApiResponse(200, blogs, "Blogs fetched successfully"));
});

const createBlog = asyncHandler(async (req, res) => {
  const { id, slug, title, category, date, image } = req.body;
  if (!id || !slug || !title || !category || !date || !image) {
    throw new ApiError(400, "id, slug, title, category, date, and image are required");
  }
  const blog = await Blog.create(req.body);
  return res.status(201).json(new ApiResponse(201, blog, "Blog post created successfully"));
});

const updateBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findOneAndUpdate(
    { slug: req.params.slug.toLowerCase() },
    req.body,
    { new: true }
  );
  if (!blog) {
    throw new ApiError(404, "Blog post not found");
  }
  return res.status(200).json(new ApiResponse(200, blog, "Blog post updated successfully"));
});

const deleteBlog = asyncHandler(async (req, res) => {
  const deleted = await Blog.findOneAndDelete({ slug: req.params.slug.toLowerCase() });
  if (!deleted) {
    throw new ApiError(404, "Blog post not found");
  }
  return res.status(200).json(new ApiResponse(200, { slug: req.params.slug }, "Blog post deleted"));
});

const updateSiteSection = asyncHandler(async (req, res) => {
  const { key } = req.params;
  const { items } = req.body;

  if (!SECTION_KEYS.includes(key)) {
    throw new ApiError(400, `Invalid section key. Must be one of: ${SECTION_KEYS.join(", ")}`);
  }
  if (!Array.isArray(items)) {
    throw new ApiError(400, "items must be an array");
  }

  const updated = await SiteSection.findOneAndUpdate(
    { key },
    { key, items },
    { new: true, upsert: true }
  );

  return res
    .status(200)
    .json(new ApiResponse(200, updated, `Section "${key}" updated successfully`));
});

export {
  getAllContent,
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  getBlogs,
  createBlog,
  updateBlog,
  deleteBlog,
  updateSiteSection,
};
