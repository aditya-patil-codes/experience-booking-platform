import { execSync } from "node:child_process";
import { DATABASE_URL } from "../playwright.config";

// Fresh sample data before every run: the same seed as the live demo.
export default function globalSetup() {
  const env = { ...process.env, DATABASE_URL };
  const run = (command: string) => execSync(command, { cwd: "../api", env, stdio: "inherit" });
  run("npx prisma migrate deploy");
  run("npm run seed");
}
