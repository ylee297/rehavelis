import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static Export (D-02): `next build` writes plain HTML/CSS/JS to `out/`.
  // No Next.js server runs in production.
  output: "export",
  // Emit `/en/assess/index.html` instead of `/en/assess.html`, which works on
  // plain static hosting (S3 + CloudFront) without rewrite rules.
  trailingSlash: true,

  // create-next-app 16.4.6 enabled `cacheComponents` and `partialPrefetching`.
  // Both rely on Partial Prerendering, which needs a server and is not allowed
  // with `output: "export"`, so they are turned off.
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
