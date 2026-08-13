import { defineConfig } from "vite";

const repoName = "revelacion-cate-cristian";
const publicUrl = process.env.VITE_PUBLIC_URL || `http://localhost:5173/${repoName}`;

export default defineConfig({
  base: `/${repoName}/`,
  plugins: [{
    name: "inject-public-url",
    transformIndexHtml(html) {
      return html.replaceAll("__PUBLIC_URL__", publicUrl);
    },
  }],
});
