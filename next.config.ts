import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Menu item images uploaded through ImgBB
      { protocol: "https", hostname: "*.ibb.co" },
      { protocol: "https", hostname: "ibb.co" },
      // Google profile avatars
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      // Editorial photography (hero)
      { protocol: "https", hostname: "images.unsplash.com" },
      // Placeholder images used by seeded/test menu items
      { protocol: "https", hostname: "placehold.co" },
    ],
  },
}

export default nextConfig
