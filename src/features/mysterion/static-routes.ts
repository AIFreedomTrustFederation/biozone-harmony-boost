import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Plugin } from "vite";
import { MYSTERION_PATHS } from "./routes.ts";

// GitHub Pages serves directory indexes with 200 before applying its 404
// fallback. Vite's generated shell already has basename-aware asset URLs.
export function mysterionStaticRoutes(): Plugin {
  return {
    name: "mysterion-static-route-shells",
    apply: "build",
    async writeBundle({ dir }) {
      if (!dir) throw new Error("Mysterion route shells require a Vite output directory.");
      const shell = await readFile(join(dir, "index.html"), "utf8");
      await Promise.all(MYSTERION_PATHS.map(async (route) => {
        const directory = join(dir, route.slice(1));
        await mkdir(directory, { recursive: true });
        await writeFile(join(directory, "index.html"), shell);
      }));
    },
  };
}
