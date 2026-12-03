import type { ImageRef } from "@/lib/types/content";

/**
 * Événements annoncés sur l'accueil (informations et affiche transmises par
 * l'ONG). Chaque événement renvoie vers son appel aux dons ; le bloc
 * disparaît tout seul après `hideAfter`.
 */
export type SiteEvent = {
  key: string;
  /** Appel aux dons lié (/faire-un-don/<slug>), créé par le fichier SQL de l'événement. */
  campaignSlug: string;
  project: string;
  title: string;
  slogan: string;
  dateLabel: string;
  places: string;
  phone: string;
  poster: ImageRef;
  /** Date (AAAA-MM-JJ) à partir de laquelle le bloc n'est plus affiché. */
  hideAfter: string;
  shareMessage: string;
};

export const EVENTS: SiteEvent[] = [
  {
    // Transmis le 01/12/2026.
    key: "xwenafa-3",
    campaignSlug: "xwenafa-3-dons-de-vivres",
    project: "Projet XWENAFA · 3e édition",
    title: "Appel aux dons de vivres aux populations vulnérables",
    slogan: "Ensemble, écrivons une nouvelle page",
    dateLabel: "Samedi 26 décembre 2026",
    places: "Zinvié et Tori-Bossito",
    phone: "01 94 34 04 55",
    poster: {
      path: "/images/actions/2026-12-26-xwenafa-3/affiche.webp",
      alt: "Affiche du projet XWENAFA, 3e édition : appel aux dons de vivres aux populations vulnérables, samedi 26 décembre 2026 à Zinvié et Tori-Bossito, ONG INA-AFRICA.",
    },
    hideAfter: "2026-12-27",
    shareMessage:
      "Projet XWENAFA, 3e édition : INA-AFRICA lance un appel aux dons de vivres pour les populations vulnérables de Zinvié et Tori-Bossito, le samedi 26 décembre 2026. Ensemble, écrivons une nouvelle page :",
  },
];

/** Affiche d'un appel aux dons lié à un événement (tant que l'admin n'a pas choisi d'image). */
export function eventPosterFor(campaignSlug: string): ImageRef | null {
  return EVENTS.find((event) => event.campaignSlug === campaignSlug)?.poster ?? null;
}
