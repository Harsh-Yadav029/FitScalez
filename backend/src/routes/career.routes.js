import { Router } from "express";
import {
  deleteApplication,
  getApplications,
  submitApplication,
  updateApplicationStatus,
} from "../controllers/career.controller.js";
import { requireAdmin, verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/apply").post(submitApplication);
router.route("/applications").get(verifyJWT, requireAdmin, getApplications);
router.route("/applications/:id/status").patch(verifyJWT, requireAdmin, updateApplicationStatus);
router.route("/applications/:id").delete(verifyJWT, requireAdmin, deleteApplication);

export default router;
