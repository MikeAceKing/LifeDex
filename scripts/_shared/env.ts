import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export function loadLocalEnv() {
  const root = process.cwd();
  for (const filename of [".env.local", ".env.example"]) {
    const filePath = path.join(root, filename);
    if (!existsSync(filePath)) {
      continue;
    }

    const content = readFileSync(filePath, "utf8");
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) {
        continue;
      }

      const separator = trimmed.indexOf("=");
      if (separator < 0) {
        continue;
      }

      const key = trimmed.slice(0, separator).trim();
      const value = trimmed.slice(separator + 1).trim();
      if (!(key in process.env) || !process.env[key]) {
        process.env[key] = value;
      }
    }
  }
}
