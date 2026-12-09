import devServer from "@hono/vite-dev-server";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  define: {
    "import.meta.env.AMPLIFY_BACKEND_URL": JSON.stringify(process.env.AMPLIFY_BACKEND_URL ?? ""),
    "import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY": JSON.stringify(process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ?? ""),
  },
  plugins: [
    react(),
    devServer({ entry: "server/app.ts", export: "app", exclude: [/^(?!\/api\/|\/article\/|\/sitemap\.xml$|\/robots\.txt$).*/] }),
    VitePWA({
      strategies: "injectManifest",
      srcDir: "src",
      filename: "sw.ts",
      registerType: "autoUpdate",
      injectRegister: false,
      devOptions: { enabled: true, type: "module" },
      manifest: false,
      injectManifest: { globPatterns: ["**/*.{js,css,html,svg,png}", "**/*-latin-{opsz,wght}-*.woff2"] },
    }),
  ],
});
