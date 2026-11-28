import { Router } from "express";
import {
  deleteApplication,
  getApplications,
  submitApplication,
  updateApplicationStatus,
} from "../controllers/career.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/apply").post(submitApplication);
router.route("/applications").get(verifyJWT, getApplications);
router.route("/applications/:id/status").patch(verifyJWT, updateApplicationStatus);
router.route("/applications/:id").delete(verifyJWT, deleteApplication);

export default router;
