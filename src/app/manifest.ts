import type { MetadataRoute } from "next";

/** Manifeste : nom et icônes de INA-AFRICA (onglets, écran d'accueil des téléphones, moteurs de recherche). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "INA-AFRICA : Initiative pour un Nouvel Avenir en Afrique",
    short_name: "INA-AFRICA",
    description: "ONG béninoise : éducation, formation, autonomisation des femmes, protection de l'enfance et de l'environnement.",
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#17465a",
    lang: "fr",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
      { src: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
    ],
  };
}
