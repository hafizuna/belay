import path from "path";
import { fileURLToPath } from "url";

/** Backend package root (works from both `src/` via tsx and `dist/` in production). */
export const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export const uploadsDir = path.join(backendRoot, "uploads");
