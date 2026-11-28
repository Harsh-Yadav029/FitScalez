import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { CareerApplication } from "../models/career-application.model.js";

const VALID_STATUSES = ["new", "reviewed", "shortlisted", "rejected"];

const submitApplication = asyncHandler(async (req, res) => {
  const { name, email, phone, role, portfolioUrl, coverNote } = req.body;

  if (!name?.trim() || !email?.trim() || !phone?.trim() || !role?.trim() || !coverNote?.trim()) {
    throw new ApiError(400, "Name, email, phone, role, and cover note are required");
  }

  const application = await CareerApplication.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    role: role.trim(),
    portfolioUrl: portfolioUrl?.trim() || "",
    coverNote: coverNote.trim(),
  });

  return res
    .status(201)
    .json(new ApiResponse(201, application, "Application submitted successfully"));
});

const getApplications = asyncHandler(async (_, res) => {
  const applications = await CareerApplication.find().sort({ createdAt: -1 }).lean();
  return res
    .status(200)
    .json(new ApiResponse(200, applications, "Applications fetched successfully"));
});

const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!VALID_STATUSES.includes(status)) {
    throw new ApiError(400, `Status must be one of: ${VALID_STATUSES.join(", ")}`);
  }
  const updated = await CareerApplication.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  );
  if (!updated) {
    throw new ApiError(404, "Application not found");
  }
  return res.status(200).json(new ApiResponse(200, updated, "Application status updated"));
});

const deleteApplication = asyncHandler(async (req, res) => {
  const deleted = await CareerApplication.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new ApiError(404, "Application not found");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, { id: req.params.id }, "Application deleted"));
});

export { submitApplication, getApplications, updateApplicationStatus, deleteApplication };
