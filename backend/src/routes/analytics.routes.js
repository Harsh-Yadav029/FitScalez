import { Router } from "express";
import {
  getAnalyticsSummary,
  getDeviceDossier,
  trackPageView,
} from "../controllers/analytics.controller.js";
import { requireAdmin, verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/track").post(trackPageView);
router.route("/summary").get(verifyJWT, requireAdmin, getAnalyticsSummary);
router.route("/devices/:deviceId").get(verifyJWT, requireAdmin, getDeviceDossier);

export default router;
