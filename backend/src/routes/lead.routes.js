import { Router } from "express";
import {
  createLead,
  deleteLead,
  exportLeadsCsv,
  getLeads,
  updateLeadStatus,
} from "../controllers/lead.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/").post(createLead).get(verifyJWT, getLeads);
router.route("/export").get(verifyJWT, exportLeadsCsv);
router.route("/:id/status").patch(verifyJWT, updateLeadStatus);
router.route("/:id").delete(verifyJWT, deleteLead);

export default router;
