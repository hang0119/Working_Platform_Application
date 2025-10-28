/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: [
      "lh3.googleusercontent.com",
      "avatars.githubusercontent.com", // 👈 加这一行
    ],
  },
};

module.exports = nextConfig;
