import { Router } from "express";
import {
  createLead,
  deleteLead,
  exportLeadsCsv,
  getLeads,
  updateLeadStatus,
} from "../controllers/lead.controller.js";
import { requireAdmin, verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/").post(createLead).get(verifyJWT, requireAdmin, getLeads);
router.route("/export").get(verifyJWT, requireAdmin, exportLeadsCsv);
router.route("/:id/status").patch(verifyJWT, requireAdmin, updateLeadStatus);
router.route("/:id").delete(verifyJWT, requireAdmin, deleteLead);

export default router;
