import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Lead } from "../models/lead.model.js";
import { VisitorDevice } from "../models/visitor-device.model.js";

const VALID_STATUSES = ["new", "contacted", "closed"];

const escapeCsvValue = (value) => {
  let str = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const createLead = asyncHandler(async (req, res) => {
  const { name, email, phone, company, service, plan, budget, message, deviceId, location, sourcePath } = req.body;

  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    throw new ApiError(400, "Name, email, and message are required");
  }

  // Enrich lead with stored device location if client didn't send one
  let resolvedLocation = location || {};
  if ((!resolvedLocation.city && !resolvedLocation.country) && deviceId) {
    const knownDevice = await VisitorDevice.findOne({ deviceId: deviceId.toUpperCase() }).lean();
    if (knownDevice?.location) {
      resolvedLocation = knownDevice.location;
    }
  }

  const lead = await Lead.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: phone?.trim() || "",
    company: company?.trim() || "",
    service: (service || plan || "Growth").trim(),
    budget: budget?.trim() || "",
    message: message.trim(),
    deviceId: deviceId ? deviceId.trim().toUpperCase() : "",
    location: resolvedLocation,
    sourcePath: sourcePath || "/contact",
  });

  return res.status(201).json(new ApiResponse(201, lead, "Inquiry submitted successfully"));
});

const getLeads = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const filter = {};

  if (status && VALID_STATUSES.includes(String(status))) {
    filter.status = String(status);
  }

  if (typeof search === "string" && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [
      { name: regex },
      { email: regex },
      { company: regex },
      { service: regex },
      { message: regex },
      { deviceId: regex },
    ];
  }

  const [leads, total, newCount, contactedCount, closedCount] = await Promise.all([
    Lead.find(filter).sort({ createdAt: -1 }).lean(),
    Lead.countDocuments(),
    Lead.countDocuments({ status: "new" }),
    Lead.countDocuments({ status: "contacted" }),
    Lead.countDocuments({ status: "closed" }),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        leads,
        counts: {
          total,
          new: newCount,
          contacted: contactedCount,
          closed: closedCount,
        },
      },
      "Leads fetched successfully"
    )
  );
});

const updateLeadStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!VALID_STATUSES.includes(status)) {
    throw new ApiError(400, "Status must be one of: new, contacted, closed");
  }

  const lead = await Lead.findByIdAndUpdate(id, { status }, { new: true });
  if (!lead) {
    throw new ApiError(404, "Lead not found");
  }

  return res.status(200).json(new ApiResponse(200, lead, "Lead status updated"));
});

const deleteLead = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const deleted = await Lead.findByIdAndDelete(id);

  if (!deleted) {
    throw new ApiError(404, "Lead not found");
  }

  return res.status(200).json(new ApiResponse(200, { id }, "Lead deleted"));
});

const exportLeadsCsv = asyncHandler(async (_, res) => {
  const leads = await Lead.find().sort({ createdAt: -1 }).lean();
  const headers = [
    "ID",
    "Name",
    "Email",
    "Phone",
    "Company",
    "Service",
    "Budget",
    "Status",
    "DeviceID",
    "City",
    "Country",
    "Message",
    "CreatedAt",
  ];

  const rows = leads.map((lead) =>
    [
      lead._id,
      lead.name,
      lead.email,
      lead.phone,
      lead.company,
      lead.service,
      lead.budget,
      lead.status,
      lead.deviceId,
      lead.location?.city || "",
      lead.location?.country || "",
      lead.message,
      lead.createdAt ? new Date(lead.createdAt).toISOString() : "",
    ]
      .map(escapeCsvValue)
      .join(",")
  );

  const csv = [headers.join(","), ...rows].join("\n");

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="atlas-leads.csv"');
  return res.status(200).send(csv);
});

export { createLead, getLeads, updateLeadStatus, deleteLead, exportLeadsCsv };
