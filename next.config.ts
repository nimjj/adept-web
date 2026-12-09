import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep the live site's URL shape (/index.php/<slug>/) for SEO continuity.
  trailingSlash: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
