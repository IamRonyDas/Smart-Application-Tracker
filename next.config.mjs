/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // allow pdf-parse to be bundled server-side
    serverComponentsExternalPackages: ["pdf-parse"],
  },
};

export default nextConfig;
