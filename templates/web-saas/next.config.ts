import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@template/contracts", "@template/api-client"],
};

export default nextConfig;
