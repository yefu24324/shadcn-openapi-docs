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
    proxy: {
      "/api": {
        changeOrigin: true,
        debug: true,
        target: "http://localhost:8080", // 本地环境
        // target: "http://8.138.127.249:8081", // 开发环境
      },
      "/beta/api": {
        changeOrigin: true,
        debug: true,
        rewrite: (path: string) => path.replace(/^\/beta/, ""),
        target: "http://localhost:8080", // 本地环境
      },
    },
  },
}));
