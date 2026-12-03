/**
 * Affiches et messages publiés par INA-AFRICA (transmis le 03/12/2026),
 * montrés dans la galerie (section « Nos affiches et messages »). Ce sont des
 * messages de l'ONG, pas des comptes rendus d'actions : ne pas les présenter
 * comme des projets réalisés. Fichiers : public/images/affiches/<nom>.webp (+ -sm).
 */
export type Poster = { key: string; title: string; date: string | null; alt: string };

export const POSTERS: Poster[] = [
  {
    key: "2025-03-08-journee-droits-des-femmes",
    title: "Journée internationale des droits des femmes",
    date: "2025-03-08",
    alt: "Affiche de INA-AFRICA : « INA AFRICA souhaite à toutes les femmes une belle Journée internationale des droits des femmes », 8 mars 2025.",
  },
  {
    key: "bonne-rentree-apprenants",
    title: "Bonne rentrée aux apprenants",
    date: null,
    alt: "Affiche de INA-AFRICA : « Bonne rentrée aux apprenants ». INA-AFRICA, aide à la femme, à l'enfant et aux personnes en situation de handicap.",
  },
  {
    key: "inclusion-equite-resilience",
    title: "Inclusion, équité, résilience",
    date: null,
    alt: "Visuel de INA-AFRICA : « Œuvrer à l'inclusion et à la participation active des femmes, des jeunes et des personnes en situation de handicap dans les initiatives de développement durable ».",
  },
];

export const posterPath = (key: string, small = false) => `/images/affiches/${key}${small ? "-sm" : ""}.webp`;
