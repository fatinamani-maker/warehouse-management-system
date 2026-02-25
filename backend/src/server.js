import dotenv from "dotenv";

// 1️⃣ Load environment variables FIRST
dotenv.config();

import path from "node:path";
import { fileURLToPath } from "node:url";
import { createApp } from "./app.js";

console.log("JWKS URL:", process.env.CLERK_JWKS_URL);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function startServer(port = Number(process.env.BACKEND_PORT || 5000)) {
  const app = createApp();
  return app.listen(port, () => {
    console.log(`Backend running on http://localhost:${port}`);
  });
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isDirectRun) {
  startServer();
}

export { createApp, startServer };