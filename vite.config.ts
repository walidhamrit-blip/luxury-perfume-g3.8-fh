import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, Plugin } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function absoluteSiteUrlPlugin(siteUrl: string): Plugin {
  const normalizedSiteUrl = (siteUrl || "https://la-dolce-maison.vercel.app").replace(/\/+$/, "");
  return {
    name: "inject-absolute-site-url",
    transformIndexHtml(html) {
      return html.replace(/__SITE_URL__/g, normalizedSiteUrl);
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const siteUrl = env.VITE_SITE_URL || process.env.VITE_SITE_URL || "https://la-dolce-maison.vercel.app";

  const isGitHubPages = process.env.GITHUB_ACTIONS === "true";
  return {
    base: isGitHubPages ? "/luxury-perfume-g3.8-fh/" : "/",
    plugins: [react(), tailwindcss(), absoluteSiteUrlPlugin(siteUrl)],
    server: {
      host: "0.0.0.0",
      allowedHosts: true,
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
      },
    },
  };
});
