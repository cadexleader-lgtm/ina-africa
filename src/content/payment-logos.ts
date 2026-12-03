/**
 * Logos des moyens de paiement affichés sous le formulaire de don.
 * Sources : MTN = Wikimedia Commons « MTN Logo.svg » (domaine public) ;
 * Visa (Simple Icons, CC0) et Mastercard (cercles officiels) redessinés en
 * SVG ; Moov Africa, Celtiis, Orange, Togocel et Wave = logos fournis par
 * l'utilisateur (01/12/2026). Ne lister que des moyens acceptés par la page
 * de paiement. Pour ajouter un logo : fichier dans public/images/paiement/.
 */
export type PaymentLogo = { key: string; label: string; src: string };

export const MOBILE_MONEY_LOGOS: PaymentLogo[] = [
  { key: "mtn", label: "MTN Mobile Money", src: "/images/paiement/mtn.svg" },
  { key: "moov", label: "Moov Money", src: "/images/paiement/moov.webp" },
  { key: "celtiis", label: "Celtiis Cash", src: "/images/paiement/celtiis.webp" },
  { key: "orange", label: "Orange Money", src: "/images/paiement/orange.webp" },
  { key: "togocel", label: "Togocel (T-Money)", src: "/images/paiement/togocel.webp" },
  { key: "wave", label: "Wave", src: "/images/paiement/wave.webp" },
];

export const CARD_LOGOS: PaymentLogo[] = [
  { key: "visa", label: "Visa", src: "/images/paiement/visa.svg" },
  { key: "mastercard", label: "Mastercard", src: "/images/paiement/mastercard.svg" },
];
