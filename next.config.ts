import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Le site vitrine est en HTML statique dans public/ ; l'accueil est servi à la racine.
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/index.html" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  // Anciennes adresses de la démo (site GitHub Pages).
  async redirects() {
    return [
      // Une seule adresse pour Google. /api exclu : les pages encore ouvertes sur l'ancienne adresse finissent leurs envois.
      {
        source: "/:chemin((?!api/).*)",
        has: [{ type: "host", value: "lyze-conciergerie.vercel.app" }],
        destination: "https://lyzeconciergerie.com/:chemin",
        permanent: true,
      },
      { source: "/connexion.html", destination: "/connexion", permanent: true },
      { source: "/espace.html", destination: "/espace", permanent: true },
      // /en, /ar, /it, /es, /de : redirection (et non réécriture), sinon les liens relatifs des pages partent vers les pages françaises.
      { source: "/en", destination: "/en/index.html", permanent: false },
      { source: "/ar", destination: "/ar/index.html", permanent: false },
      { source: "/it", destination: "/it/index.html", permanent: false },
      { source: "/es", destination: "/es/index.html", permanent: false },
      { source: "/de", destination: "/de/index.html", permanent: false },
    ];
  },
};

export default nextConfig;
