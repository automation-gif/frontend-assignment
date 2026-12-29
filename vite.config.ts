import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

/**
 * Serves the root `data/` JSON files directly in dev and copies them into
 * `dist/data/` on production builds so the original `data/` directory remains
 * the single source of truth without duplicating files into `public/`.
 */
function serveAssignmentData(): Plugin {
  const dataDir = path.resolve(rootDir, "data");

  return {
    name: "serve-assignment-data",
    configureServer(server) {
      server.middlewares.use("/data", (req, res, next) => {
        const cleanPath = (req.url ?? "").split("?")[0].replace(/^\/+/, "");
        const target = path.resolve(dataDir, cleanPath);
        if (
          !target.startsWith(dataDir + path.sep) ||
          !fs.existsSync(target) ||
          fs.statSync(target).isDirectory()
        ) {
          next();
          return;
        }
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        fs.createReadStream(target).pipe(res);
      });
    },
    generateBundle() {
      if (!fs.existsSync(dataDir)) return;
      for (const fileName of fs.readdirSync(dataDir)) {
        const fullPath = path.join(dataDir, fileName);
        if (fs.statSync(fullPath).isFile()) {
          this.emitFile({
            type: "asset",
            fileName: `data/${fileName}`,
            source: fs.readFileSync(fullPath, "utf-8"),
          });
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), serveAssignmentData()],
  resolve: {
    alias: {
      "@": path.resolve(rootDir, "src"),
    },
  },
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, "/");
          if (!normalized.includes("node_modules")) return;
          if (
            normalized.includes("/node_modules/react-dom/") ||
            normalized.includes("/node_modules/react/") ||
            normalized.includes("/node_modules/scheduler/")
          ) {
            return "react-vendor";
          }
          if (normalized.includes("/node_modules/@radix-ui/")) {
            return "radix-vendor";
          }
          if (normalized.includes("/node_modules/@tanstack/")) {
            return "table-vendor";
          }
          if (
            normalized.includes("/node_modules/lucide-react/") ||
            normalized.includes("/node_modules/date-fns/") ||
            normalized.includes("/node_modules/sonner/")
          ) {
            return "ui-vendor";
          }
        },
      },
    },
  },
});
