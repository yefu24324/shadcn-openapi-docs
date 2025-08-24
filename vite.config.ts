import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import solid from "vite-plugin-solid";
import tsconfigPaths from "vite-tsconfig-paths";

// https://vitejs.dev/config/
export default defineConfig(async () => ({
  clearScreen: false,
  optimizeDeps: {
    include: ["@codemirror/state", "@codemirror/view"],
  },
  plugins: [solid(), tailwindcss(), tsconfigPaths()],
  server: {
    allowedHosts: ["0.0.0.0"],
    proxy: {},
  },
}));
