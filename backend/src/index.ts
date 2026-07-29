import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { backendRoot, uploadsDir } from "./lib/paths.js";
import authRoutes from "./routes/auth.js";
import settingsRoutes from "./routes/settings.js";
import pagesRoutes from "./routes/pages.js";
import propertiesRoutes from "./routes/properties.js";
import contactRoutes from "./routes/contact.js";
import mediaRoutes from "./routes/media.js";
import inquiryRoutes from "./routes/inquiries.js";
import leadRoutes from "./routes/leads.js";

dotenv.config({ path: path.join(backendRoot, ".env") });

const app = express();
const PORT = Number(process.env.PORT ?? 3001);
const CORS_ORIGIN = process.env.CORS_ORIGIN ?? "http://localhost:3000";

/** Comma-separated origins, e.g. https://hellobelay.com,https://www.hellobelay.com */
const allowedOrigins = CORS_ORIGIN.split(",").map((o) => o.trim()).filter(Boolean);

app.set("trust proxy", 1);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "10mb" }));
app.use("/uploads", express.static(uploadsDir));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/auth", authRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/pages", pagesRoutes);
app.use("/api/properties", propertiesRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/inquiries", inquiryRoutes);
app.use("/api/leads", leadRoutes);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: err.message || "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Belay API listening on port ${PORT}`);
});
