import { satteri } from "@astrojs/markdown-satteri";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { headingIds } from "./src/lib/heading-ids.ts";
import { largeText } from "./src/lib/large-text.ts";

export default defineConfig({
  site: "https://parkingparents.com",
  trailingSlash: "always",
  build: { format: "directory" },
  integrations: [react(), mdx()],
  markdown: {
    processor: satteri({
      features: { smartPunctuation: false },
      hastPlugins: [headingIds, largeText],
    }),
  },
  vite: {
    plugins: [
      tailwindcss(),
      {
        // The mode of the command. `import.meta.env.MODE` can come from the shell or from `.env`.
        name: "newsletter",
        config: (_, { mode }) => ({ define: { __NEWSLETTER__: JSON.stringify(mode !== "preview") } }),
      },
    ],
  },
});
