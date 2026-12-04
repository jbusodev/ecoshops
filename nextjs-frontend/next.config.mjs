import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

// Served from https://<user>.github.io/ecoshops in production (see .github/workflows/deploy.yml).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  basePath,
  images: {
    // GitHub Pages has no image optimization server.
    unoptimized: true,
  },
};

export default withNextIntl(nextConfig);
