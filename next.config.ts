import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  /**
   * Biztonsági frissítés jelölése: a `next upgrade --agent=security` kérte,
   * hogy a 16.4.5-re való frissítés tényét a konfiguráció rögzítse.
   * Nem viselkedést állít be, csak dokumentálja az upgrade okát.
   */
  experimental: {
    agentUpgrade: "security",
  },
};

export default nextConfig;
