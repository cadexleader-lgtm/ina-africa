import { Landmark } from "lucide-react";

import { DONATE_TEXT } from "@/content/fr/forms";
import { CARD_LOGOS, MOBILE_MONEY_LOGOS, type PaymentLogo } from "@/content/payment-logos";

/** Petite vignette, même taille pour tous les logos. */
function LogoTile({ logo }: { logo: PaymentLogo }) {
  return (
    <li className="flex h-8 w-12 items-center justify-center overflow-hidden rounded-field border border-line bg-white p-0.5" title={logo.label}>
      {logo.src ? (
        // eslint-disable-next-line @next/next/no-img-element -- petit logo statique
        <img src={logo.src} alt={logo.label} className="max-h-full max-w-full object-contain" loading="lazy" decoding="async" />
      ) : (
        <span className="text-[0.7rem] leading-none font-bold text-brand">{logo.label}</span>
      )}
    </li>
  );
}

/**
 * Moyens de paiement acceptés, en petites vignettes sous le bouton de don.
 * Informatif : le choix se fait dans la page de paiement (Mobile Money,
 * carte) ; le virement n'apparaît que si l'ONG a saisi ses coordonnées.
 */
export function PaymentMethods({ bankTransfer = false }: { bankTransfer?: boolean }) {
  const O = DONATE_TEXT.online;
  return (
    <section aria-labelledby="moyens-de-paiement" className="flex flex-col gap-2.5 border-t border-line pt-5">
      <h3 id="moyens-de-paiement" className="text-small font-semibold text-muted">
        {O.methodsTitle}
      </h3>
      <ul className="flex flex-wrap items-center gap-2">
        {[...MOBILE_MONEY_LOGOS, ...CARD_LOGOS].map((logo) => (
          <LogoTile key={logo.key} logo={logo} />
        ))}
        {bankTransfer && (
          <li>
            <a
              href="#dons-hors-ligne"
              className="flex h-8 items-center gap-1.5 rounded-field border border-line bg-white px-2.5 text-small font-semibold text-brand hover:border-line-strong"
            >
              <Landmark aria-hidden="true" className="size-4" />
              {O.methodBank}
            </a>
          </li>
        )}
      </ul>
      <p className="text-small text-muted">{O.methodsNote}</p>
    </section>
  );
}
