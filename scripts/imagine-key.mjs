// Copies IMAGINE_API_KEY from .env.local to the Convex deployment, where the sticker
// generator (convex/imagine.ts) reads it. Run `bun run imagine:key` after adding or changing
// the key in .env.local. The key is never printed.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const envFile = fileURLToPath(new URL("../.env.local", import.meta.url));
if (!existsSync(envFile)) {
  console.error("No .env.local found. Create it in the project folder with a line: IMAGINE_API_KEY=your-key");
  process.exit(1);
}
const line = readFileSync(envFile, "utf8").split(/\r?\n/).find((l) => /^\s*IMAGINE_API_KEY\s*=/.test(l));
const key = line?.slice(line.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "");
if (!key) {
  console.error("IMAGINE_API_KEY isn't set in .env.local. Add a line: IMAGINE_API_KEY=your-key");
  process.exit(1);
}

// Runs the Convex CLI through the same Bun that runs this script, so it works on Windows too.
const run = spawnSync(process.execPath, ["x", "convex", "env", "set", "IMAGINE_API_KEY", key], {
  stdio: ["inherit", "ignore", "inherit"],
});
if (run.status !== 0) {
  console.error("Couldn't set the key on Convex. Run `bunx convex dev` once to sign in, then try again.");
  process.exit(run.status ?? 1);
}
console.log("IMAGINE_API_KEY is set on your Convex deployment.");
