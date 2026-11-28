import { Router } from "express";
import {
  getAnalyticsSummary,
  getDeviceDossier,
  trackPageView,
} from "../controllers/analytics.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/track").post(trackPageView);
router.route("/summary").get(verifyJWT, getAnalyticsSummary);
router.route("/devices/:deviceId").get(verifyJWT, getDeviceDossier);

export default router;
