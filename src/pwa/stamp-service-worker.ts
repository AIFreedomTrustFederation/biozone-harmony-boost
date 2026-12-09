import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Plugin } from "vite";

export const SERVICE_WORKER_BUILD_TOKEN = "__BIOZOE_BUILD__";

// Gives every release's service worker a unique build id, so installed copies
// of Biozoe notice the new release and offer "update available".
export function stampServiceWorker(buildId?: string): Plugin {
  return {
    name: "biozoe-stamp-service-worker",
    apply: "build",
    async writeBundle({ dir }) {
      if (!dir) throw new Error("The Biozoe service worker stamp requires a Vite output directory.");
      const stamp = buildId || (process.env.GITHUB_SHA ?? "").slice(0, 12) || Date.now().toString(36);
      const file = join(dir, "sw.js");
      const source = await readFile(file, "utf8");
      if (!source.includes(SERVICE_WORKER_BUILD_TOKEN)) {
        throw new Error("sw.js is missing its build token; the installed app could not detect updates.");
      }
      await writeFile(file, source.split(SERVICE_WORKER_BUILD_TOKEN).join(stamp));
    },
  };
}
