import { Router } from "express";
import {
  createBlog,
  createProject,
  deleteBlog,
  deleteProject,
  getAllContent,
  getBlogs,
  getProjects,
  updateBlog,
  updateProject,
  updateSiteSection,
} from "../controllers/content.controller.js";
import { requireAdmin, verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/all").get(getAllContent);

router.route("/projects").get(getProjects).post(verifyJWT, requireAdmin, createProject);
router
  .route("/projects/:slug")
  .patch(verifyJWT, requireAdmin, updateProject)
  .delete(verifyJWT, requireAdmin, deleteProject);

router.route("/blogs").get(getBlogs).post(verifyJWT, requireAdmin, createBlog);
router
  .route("/blogs/:slug")
  .patch(verifyJWT, requireAdmin, updateBlog)
  .delete(verifyJWT, requireAdmin, deleteBlog);

router.route("/sections/:key").put(verifyJWT, requireAdmin, updateSiteSection);

export default router;
