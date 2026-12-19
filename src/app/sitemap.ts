import type { MetadataRoute } from "next";
import { db } from "@/lib/db";

// Remplace l'ancien public/sitemap.xml : ajoute chaque bien publié (logement.html?id=…) dans toutes les langues.
export const revalidate = 3600;

const SITE = "https://lyzeconciergerie.com";
const LANGUES = ["", "en/", "ar/", "it/", "es/", "de/"];
const PAGES = ["index.html", "histoire.html", "faq.html", "mentions.html"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const biens = await db.property.findMany({ where: { published: true }, select: { id: true } });
  return LANGUES.flatMap((l) => [
    ...PAGES.map((p) => ({ url: l === "" && p === "index.html" ? `${SITE}/` : `${SITE}/${l}${p}` })),
    ...biens.map((b) => ({ url: `${SITE}/${l}logement.html?id=${encodeURIComponent(b.id)}` })),
  ]);
}
