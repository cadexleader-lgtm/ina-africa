/**
 * Logos des moyens de paiement affichés sur le formulaire de don.
 * Sources : MTN = Wikimedia Commons « MTN Logo.svg » (domaine public) ;
 * Visa (Simple Icons, CC0) et Mastercard (cercles officiels) redessinés en SVG.
 * Moov Money et Celtiis Cash : en attente des logos officiels (nom écrit en
 * clair d'ici là). Pour ajouter un logo : déposer le fichier dans
 * public/images/paiement/ et renseigner `src`.
 */
export type PaymentLogo = { key: string; label: string; src: string | null; height: string };

export const MOBILE_MONEY_LOGOS: PaymentLogo[] = [
  { key: "mtn", label: "MTN Mobile Money", src: "/images/paiement/mtn.svg", height: "h-9" },
  { key: "moov", label: "Moov Money", src: null, height: "h-9" },
  { key: "celtiis", label: "Celtiis Cash", src: null, height: "h-9" },
];

export const CARD_LOGOS: PaymentLogo[] = [
  { key: "visa", label: "Visa", src: "/images/paiement/visa.svg", height: "h-5" },
  { key: "mastercard", label: "Mastercard", src: "/images/paiement/mastercard.svg", height: "h-7" },
];
