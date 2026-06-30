/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Produce a minimal, self-contained server bundle for containerized
  // deployment on Google Cloud Run (.next/standalone/server.js).
  output: "standalone",
};

export default nextConfig;
