/**
 * Logos des moyens de paiement affichés sous le formulaire de don.
 * Sources : MTN = Wikimedia Commons « MTN Logo.svg » (domaine public) ;
 * Visa (Simple Icons, CC0) et Mastercard (cercles officiels) redessinés en
 * SVG ; Airtel (Simple Icons, CC0) ; Moov Africa, Celtiis, Orange et Togocel
 * = logos fournis par l'utilisateur (01/12/2026). Free : nom écrit en clair
 * en attendant son logo. Ne lister que des moyens proposés par la page de
 * paiement FedaPay (Wave n'y figure pas). Pour ajouter un logo : fichier dans
 * public/images/paiement/ et renseigner `src`.
 */
export type PaymentLogo = { key: string; label: string; src: string | null };

export const MOBILE_MONEY_LOGOS: PaymentLogo[] = [
  { key: "mtn", label: "MTN Mobile Money", src: "/images/paiement/mtn.svg" },
  { key: "moov", label: "Moov Money", src: "/images/paiement/moov.webp" },
  { key: "celtiis", label: "Celtiis Cash", src: "/images/paiement/celtiis.webp" },
  { key: "orange", label: "Orange Money", src: "/images/paiement/orange.webp" },
  { key: "togocel", label: "Togocel (T-Money)", src: "/images/paiement/togocel.webp" },
  { key: "airtel", label: "Airtel Money", src: "/images/paiement/airtel.svg" },
  { key: "free", label: "Free", src: null },
];

/** Logo de l'opérateur d'après l'intitulé saisi dans l'administration (« MTN Mobile Money », « Moov Money »…). */
export function mobileMoneyLogo(label: string): PaymentLogo | null {
  const text = label.toLowerCase();
  if (/t-?money/.test(text)) return MOBILE_MONEY_LOGOS.find((logo) => logo.key === "togocel") ?? null;
  return MOBILE_MONEY_LOGOS.find((logo) => logo.src && new RegExp(`\\b${logo.key}\\b`).test(text)) ?? null;
}

export const CARD_LOGOS: PaymentLogo[] = [
  { key: "visa", label: "Visa", src: "/images/paiement/visa.svg" },
  { key: "mastercard", label: "Mastercard", src: "/images/paiement/mastercard.svg" },
];
