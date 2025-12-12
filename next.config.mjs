/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    AUTH_SERVICE_URL: process.env.AUTH_SERVICE_URL || "http://localhost:5001",
    APPOINTMENT_SERVICE_URL:
      process.env.APPOINTMENT_SERVICE_URL || "http://localhost:5002",
    NOTIFICATION_SERVICE_URL:
      process.env.NOTIFICATION_SERVICE_URL || "http://localhost:5003",
  },
};

export default nextConfig;
