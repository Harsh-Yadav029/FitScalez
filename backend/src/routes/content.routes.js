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
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/all").get(getAllContent);

router.route("/projects").get(getProjects).post(verifyJWT, createProject);
router.route("/projects/:slug").patch(verifyJWT, updateProject).delete(verifyJWT, deleteProject);

router.route("/blogs").get(getBlogs).post(verifyJWT, createBlog);
router.route("/blogs/:slug").patch(verifyJWT, updateBlog).delete(verifyJWT, deleteBlog);

router.route("/sections/:key").put(verifyJWT, updateSiteSection);

export default router;
