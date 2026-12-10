import { CLOTHING_KITS_2026_PHOTOS, LAUNCH_2023_PHOTOS, SCHOOL_KITS_2025_PHOTOS, WOMEN_DAY_2026_PHOTOS } from "@/content/action-photos";
import { POSTERS } from "@/content/posters";
import type { ImageRef } from "@/lib/types/content";

/**
 * Galerie : chaque album de vraies photos de l'ONG et chaque affiche est rangé
 * dans une catégorie (type d'action), filtrable sur /galerie?categorie=<slug>.
 * Pour un nouvel album : l'ajouter à GALLERY_ALBUMS avec sa catégorie.
 */
export const GALLERY_CATEGORIES = [
  { slug: "distributions", label: "Distributions et dons" },
  { slug: "journees", label: "Journées et célébrations" },
  { slug: "vie-de-l-ong", label: "Vie de l'ONG" },
  { slug: "affiches", label: "Affiches et messages" },
] as const;

export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number]["slug"];

/** Les affiches forment leur propre catégorie ; les albums photo vont dans les autres. */
export const POSTERS_CATEGORY = "affiches" satisfies GalleryCategory;

export type GalleryAlbum = {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, typeof POSTERS_CATEGORY>;
  photos: ImageRef[];
};

/** Albums des vraies photos de l'ONG (src/content/action-photos.ts), du plus récent au plus ancien. */
export const GALLERY_ALBUMS: GalleryAlbum[] = [
  {
    id: "kits-vestimentaires-2026",
    title: "Distribution de kits vestimentaires à Tanmey (21 mars 2026)",
    category: "distributions",
    photos: CLOTHING_KITS_2026_PHOTOS,
  },
  { id: "journee-femme-2026", title: "Journée internationale de la femme (8 mars 2026)", category: "journees", photos: WOMEN_DAY_2026_PHOTOS },
  {
    id: "kits-scolaires-2025",
    title: "Distribution de kits scolaires dans trois écoles (26 septembre 2025)",
    category: "distributions",
    photos: SCHOOL_KITS_2025_PHOTOS,
  },
  { id: "lancement-2023", title: "Lancement officiel des activités de l'ONG (26 août 2023)", category: "vie-de-l-ong", photos: LAUNCH_2023_PHOTOS },
];

export const GALLERY_CATEGORY_LABELS = Object.fromEntries(GALLERY_CATEGORIES.map((category) => [category.slug, category.label])) as Record<
  GalleryCategory,
  string
>;

/** Catégorie lue dans l'adresse ; inconnue ou absente = toute la galerie. */
export function parseGalleryCategory(value: string | string[] | undefined): GalleryCategory | null {
  const raw = Array.isArray(value) ? value[0] : value;
  return GALLERY_CATEGORIES.find((category) => category.slug === raw)?.slug ?? null;
}

/** Nombre de photos (ou d'affiches) d'une catégorie. */
export function galleryCategoryCount(category: GalleryCategory): number {
  if (category === POSTERS_CATEGORY) return POSTERS.length;
  return GALLERY_ALBUMS.filter((album) => album.category === category).reduce((total, album) => total + album.photos.length, 0);
}
