import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import authRouter from "./routes/auth.routes.js";
import leadRouter from "./routes/lead.routes.js";
import analyticsRouter from "./routes/analytics.routes.js";
import contentRouter from "./routes/content.routes.js";
import careerRouter from "./routes/career.routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();

app.set("trust proxy", 1);
app.use(helmet());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { statusCode: 429, success: false, message: "Too many auth requests, please try again later." },
});

const publicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 150,
  standardHeaders: true,
  legacyHeaders: false,
  message: { statusCode: 429, success: false, message: "Too many requests, please slow down." },
});

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3001",
    credentials: true,
  })
);
app.use(express.json({ limit: "32kb" }));
app.use(express.urlencoded({ extended: true, limit: "32kb" }));
app.use(cookieParser());

app.get("/api/v1/health", (_, res) => {
  res.status(200).json({ status: "ok", service: "atlas-studio-backend" });
});

app.use("/api/v1/auth", authLimiter, authRouter);
app.use("/api/v1/leads", publicLimiter, leadRouter);
app.use("/api/v1/analytics", publicLimiter, analyticsRouter);
app.use("/api/v1/content", contentRouter);
app.use("/api/v1/careers", publicLimiter, careerRouter);

app.use(errorHandler);

export { app };
