import type { MetadataRoute } from "next";
import { db } from "@/lib/db";

// Remplace l'ancien public/sitemap.xml : ajoute chaque bien publié (logement.html?id=…) dans toutes les langues.
export const revalidate = 3600;

const SITE = "https://lyzeconciergerie.com";
const LANGUES = { fr: "", en: "en/", ar: "ar/", it: "it/", es: "es/", de: "de/" };
const PAGES = ["index.html", "histoire.html", "faq.html", "mentions.html"];
const VILLES = ["casablanca", "el-jadida", "marrakech"]; // en français seulement

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const biens = await db.property.findMany({ where: { published: true }, select: { id: true } });
  const pages = [...PAGES, ...biens.map((b) => `logement.html?id=${encodeURIComponent(b.id)}`)];
  return [
    ...pages.flatMap((p) => {
      const languages = Object.fromEntries(
        Object.entries(LANGUES).map(([l, dossier]) => [l, l === "fr" && p === "index.html" ? `${SITE}/` : `${SITE}/${dossier}${p}`]),
      );
      return Object.values(languages).map((url) => ({ url, alternates: { languages } }));
    }),
    ...VILLES.map((v) => ({ url: `${SITE}/conciergerie-${v}.html` })),
  ];
}
