import { defineConfig } from "drizzle-kit";
import dotenv from "dotenv";
import { resolve } from "path";
import { fileURLToPath } from "url";

const serverRoot = fileURLToPath(new URL(".", import.meta.url));

dotenv.config({ path: resolve(serverRoot, ".env") });

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.js",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
  verbose: true,
  strict: true,
});
