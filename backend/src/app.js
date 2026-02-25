import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import helmet from "helmet";
import path from "node:path";
import { fileURLToPath } from "node:url";
import rateLimit from "express-rate-limit";
import v1Routes from "./routes/v1/index.js";
import authRoutes from "./routes/auth.routes.js";
import masterRoutes from "./routes/master.routes.js";
import usersRoutes from "./modules/users/users.routes.js";
import lovRoutes from "./modules/lov/lov.routes.js";
import { requestContext } from "./middlewares/requestContext.js";
import { requestLogger } from "./middlewares/requestLogger.js";
import { createApiRateLimiter } from "./middlewares/rateLimit.js";
import { verifyClerkJwt } from "./middlewares/auth.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";
import inboundRoutes from './routes/inbound.js';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendEnvPath = path.resolve(__dirname, "../../.env");
dotenv.config({ path: backendEnvPath });

function parseCorsAllowlist() {
  const raw =
    process.env.CORS_ALLOWLIST ||
    process.env.CORS_ORIGIN ||
    process.env.FRONTEND_ORIGIN ||
    "http://localhost:5173";

  return raw
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

function buildCorsOptions() {
  const allowlist = parseCorsAllowlist();

  return {
    credentials: true,
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, true);
        return;
      }

      if (allowlist.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("CORS_ORIGIN_NOT_ALLOWED"));
    },
  };
}

function createApp() {
  const app = express();

  app.use(requestContext);
  app.use(helmet());
  app.use(cors(buildCorsOptions()));
  app.use(rateLimit({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
    max: Number(process.env.RATE_LIMIT_MAX_REQUESTS || 200),
    standardHeaders: true,
    legacyHeaders: false,
  }));
  app.use(express.json({ limit: "1mb" }));
  app.use((req, _res, next) => {
    const scrub = (value) => {
      if (Array.isArray(value)) return value.map(scrub);
      if (value && typeof value === "object") {
        const clean = {};
        for (const [key, nested] of Object.entries(value)) {
          clean[key] = scrub(nested);
        }
        return clean;
      }
      if (typeof value === "string") {
        return value.replace(/<[^>]*>/g, "").trim();
      }
      return value;
    };
    if (req.body && typeof req.body === "object") {
      req.body = scrub(req.body);
    }
    next();
  });
  app.use(createApiRateLimiter());
  app.use(requestLogger);

  app.get("/", (_req, res) => {
    res.json({
      service: "warehouse-backend",
      message: "Warehouse backend stub API is running",
      version: "v1",
    });
  });

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "warehouse-backend",
      timestamp: new Date().toISOString(),
    });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/master", verifyClerkJwt, masterRoutes);
  app.use("/api/users", verifyClerkJwt, usersRoutes);
  app.use("/api/lov", verifyClerkJwt, lovRoutes);
  app.use("/api/v1", verifyClerkJwt, v1Routes);
  app.use("/api", verifyClerkJwt, v1Routes);
  app.use('/api/inbound', inboundRoutes);


  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export { createApp };
