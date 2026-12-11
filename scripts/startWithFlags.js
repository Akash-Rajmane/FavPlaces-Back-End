import fs from "fs";
import path from "path";
import { spawn } from "child_process";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverDir = path.resolve(__dirname, "..");

const overrides = {};
for (const arg of process.argv.slice(2)) {
  const eqIndex = arg.indexOf("=");
  if (eqIndex > 0) {
    const key = arg.slice(0, eqIndex);
    const value = arg.slice(eqIndex + 1);
    overrides[key] = value;
  }
}

const env = { ...process.env, ...overrides };
const nodemonBin = path.join(serverDir, "node_modules", "nodemon", "bin", "nodemon.js");
const entryArgs = fs.existsSync(nodemonBin)
  ? [nodemonBin, "-r", "dotenv/config", "app.js"]
  : ["-r", "dotenv/config", "app.js"];

if (Object.keys(overrides).length > 0) {
  console.log("Starting FavPlaces server with overrides:", overrides);
}

const child = spawn(process.execPath, entryArgs, {
  cwd: serverDir,
  env,
  stdio: "inherit",
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    if (!child.killed) {
      child.kill(signal);
    }
  });
}

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
