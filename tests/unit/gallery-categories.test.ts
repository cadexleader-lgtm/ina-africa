import { describe, expect, it } from "vitest";

import {
  GALLERY_ALBUMS,
  GALLERY_CATEGORIES,
  galleryCategoryCount,
  parseGalleryCategory,
  POSTERS_CATEGORY,
} from "@/content/gallery-albums";
import { POSTERS } from "@/content/posters";

describe("catégories de la galerie", () => {
  it("chaque album est rangé dans une catégorie connue (jamais dans celle des affiches)", () => {
    const slugs = GALLERY_CATEGORIES.map((category) => category.slug as string);
    for (const album of GALLERY_ALBUMS) {
      expect(slugs).toContain(album.category);
      expect(album.category).not.toBe(POSTERS_CATEGORY);
    }
  });

  it("aucune catégorie vide ; les compteurs couvrent toutes les photos et affiches", () => {
    for (const category of GALLERY_CATEGORIES) expect(galleryCategoryCount(category.slug)).toBeGreaterThan(0);
    const total = GALLERY_CATEGORIES.reduce((sum, category) => sum + galleryCategoryCount(category.slug), 0);
    const photos = GALLERY_ALBUMS.reduce((sum, album) => sum + album.photos.length, 0);
    expect(total).toBe(photos + POSTERS.length);
  });

  it("lit la catégorie de l'adresse ; inconnue = toute la galerie", () => {
    expect(parseGalleryCategory("distributions")).toBe("distributions");
    expect(parseGalleryCategory(["affiches", "x"])).toBe("affiches");
    expect(parseGalleryCategory("inconnue")).toBeNull();
    expect(parseGalleryCategory(undefined)).toBeNull();
  });
});
