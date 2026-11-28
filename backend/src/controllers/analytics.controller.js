import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { VisitorDevice } from "../models/visitor-device.model.js";
import { PageView } from "../models/page-view.model.js";
import { Lead } from "../models/lead.model.js";

const parseUserAgent = (ua = "") => {
  let os = "Unknown";
  if (/Windows/i.test(ua)) os = "Windows";
  else if (/Mac OS X|Macintosh/i.test(ua)) os = "macOS";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  let browser = "Unknown";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/Chrome\//i.test(ua)) browser = "Chrome";
  else if (/Firefox\//i.test(ua)) browser = "Firefox";
  else if (/Safari\//i.test(ua)) browser = "Safari";

  const deviceType = /Mobi|Android|iPhone|iPad/i.test(ua) ? "Mobile" : "Desktop";
  return { os, browser, deviceType };
};

const trackPageView = asyncHandler(async (req, res) => {
  const { deviceId, sessionId, path, title, referrer, screenResolution, location } = req.body;

  if (!deviceId?.trim() || !path?.trim()) {
    throw new ApiError(400, "deviceId and path are required");
  }

  const normalizedDeviceId = deviceId.trim().toUpperCase();
  const userAgent = req.headers["user-agent"] || "";
  const { os, browser, deviceType } = parseUserAgent(userAgent);
  const clientIp =
    req.headers["x-forwarded-for"]?.toString().split(",")[0].trim() ||
    req.socket?.remoteAddress ||
    "";

  const geo = {
    city: location?.city || "",
    region: location?.region || "",
    country: location?.country || "",
    ip: location?.ip || clientIp,
  };

  const existing = await VisitorDevice.findOne({ deviceId: normalizedDeviceId });
  if (existing) {
    existing.visitCount += 1;
    existing.lastPath = path.trim();
    existing.lastVisitAt = new Date();
    existing.os = os;
    existing.browser = browser;
    existing.deviceType = deviceType;
    if (screenResolution) existing.screenResolution = screenResolution;
    if (geo.city || geo.country) existing.location = geo;
    await existing.save();
  } else {
    await VisitorDevice.create({
      deviceId: normalizedDeviceId,
      os,
      browser,
      deviceType,
      screenResolution: screenResolution || "",
      userAgent,
      location: geo,
      visitCount: 1,
      lastPath: path.trim(),
      lastVisitAt: new Date(),
    });
  }

  const pageView = await PageView.create({
    deviceId: normalizedDeviceId,
    sessionId: sessionId || "",
    path: path.trim(),
    title: title || "",
    referrer: referrer || "",
    location: geo,
  });

  return res.status(201).json(new ApiResponse(201, { pageViewId: pageView._id }, "Page view tracked"));
});

const getAnalyticsSummary = asyncHandler(async (_, res) => {
  const [totalViews, uniqueDevices, totalSessionsAgg, topPages, recentDevices, totalLeads] =
    await Promise.all([
      PageView.countDocuments(),
      VisitorDevice.countDocuments(),
      PageView.distinct("sessionId", { sessionId: { $ne: "" } }),
      PageView.aggregate([
        { $group: { _id: "$path", views: { $sum: 1 } } },
        { $sort: { views: -1 } },
        { $limit: 10 },
        { $project: { _id: 0, path: "$_id", views: 1 } },
      ]),
      VisitorDevice.find().sort({ lastVisitAt: -1 }).limit(30).lean(),
      Lead.countDocuments(),
    ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        totalViews,
        uniqueDevices,
        totalSessions: totalSessionsAgg.length,
        totalLeads,
        topPages,
        recentDevices,
      },
      "Analytics summary fetched"
    )
  );
});

const getDeviceDossier = asyncHandler(async (req, res) => {
  const normalizedDeviceId = req.params.deviceId.trim().toUpperCase();
  const [device, views, leads] = await Promise.all([
    VisitorDevice.findOne({ deviceId: normalizedDeviceId }).lean(),
    PageView.find({ deviceId: normalizedDeviceId }).sort({ createdAt: -1 }).limit(50).lean(),
    Lead.find({ deviceId: normalizedDeviceId }).sort({ createdAt: -1 }).lean(),
  ]);

  if (!device) {
    throw new ApiError(404, "Device not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { device, views, leads }, "Device dossier fetched"));
});

export { trackPageView, getAnalyticsSummary, getDeviceDossier };
