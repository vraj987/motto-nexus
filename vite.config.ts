// import { defineConfig } from "@lovable.dev/vite-tanstack-config";
// export default defineConfig({
//   tanstackStart: {
//     server: { entry: "server" },
//   },
// });

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { TanStackRouterVite } from "@tanstack/router-plugin/vite";
import tsconfigPaths from "vite-tsconfig-paths";
import path from "path";

export default defineConfig({
  plugins: [
    TanStackRouterVite({ routesDirectory: "./src/routes" }),
    react(),
    tailwindcss(),
    tsconfigPaths(),
  ],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  // base: "/",
  base: "/mottogroup/motto_project/",
  build: {
    outDir: "dist",
  },
});