import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { mysterionStaticRoutes } from "./src/features/mysterion/static-routes";

// https://vitejs.dev/config/
export default defineConfig(() => ({
  // Served from the root of biozoe.aifreedomtrust.com (GitHub Pages custom domain).
  base: "/",
  server: {
    host: "127.0.0.1",
    port: 8080,
  },
  plugins: [react(), mysterionStaticRoutes()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
