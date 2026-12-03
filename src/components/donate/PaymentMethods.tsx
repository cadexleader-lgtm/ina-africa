import { Landmark } from "lucide-react";

import { DONATE_TEXT } from "@/content/fr/forms";
import { CARD_LOGOS, MOBILE_MONEY_LOGOS, type PaymentLogo } from "@/content/payment-logos";

function Logo({ logo }: { logo: PaymentLogo }) {
  if (logo.src) {
    // eslint-disable-next-line @next/next/no-img-element -- petit logo SVG statique
    return <img src={logo.src} alt={logo.label} className={`${logo.height} w-auto`} loading="lazy" decoding="async" />;
  }
  return (
    <span className="inline-flex h-9 items-center rounded-full border border-line-strong px-3 text-small font-semibold whitespace-nowrap text-brand">
      {logo.label}
    </span>
  );
}

/**
 * Moyens de paiement acceptés, avec leurs logos. Informatif : le choix se
 * fait dans la fenêtre de paiement (Mobile Money, carte) ; le virement
 * n'apparaît que si l'ONG a saisi ses coordonnées bancaires (dons hors ligne).
 * Ne lister ici que des moyens réellement acceptés.
 */
export function PaymentMethods({ bankTransfer = false }: { bankTransfer?: boolean }) {
  const O = DONATE_TEXT.online;
  const tile = "flex flex-col gap-3 rounded-field border border-line-strong bg-white p-4";
  return (
    <section aria-labelledby="moyens-de-paiement" className="flex flex-col gap-3">
      <h3 id="moyens-de-paiement" className="text-small font-semibold text-brand">
        {O.methodsTitle}
      </h3>
      <ul className="grid gap-3 sm:grid-cols-2">
        <li className={tile}>
          <span className="font-semibold text-brand">{O.methodMobile}</span>
          <span className="flex flex-wrap items-center gap-2">
            {MOBILE_MONEY_LOGOS.map((logo) => (
              <Logo key={logo.key} logo={logo} />
            ))}
          </span>
        </li>
        <li className={tile}>
          <span className="font-semibold text-brand">{O.methodCard}</span>
          <span className="flex flex-wrap items-center gap-4">
            {CARD_LOGOS.map((logo) => (
              <Logo key={logo.key} logo={logo} />
            ))}
          </span>
        </li>
        {bankTransfer && (
          <li className={`${tile} sm:col-span-2 sm:flex-row sm:items-center sm:justify-between`}>
            <span className="flex items-center gap-3">
              <Landmark aria-hidden="true" className="size-7 text-brand" strokeWidth={1.6} />
              <span className="font-semibold text-brand">{O.methodBank}</span>
            </span>
            <a href="#dons-hors-ligne" className="text-small font-semibold text-link underline-offset-4 hover:text-link-strong hover:underline">
              {O.methodBankLink}
            </a>
          </li>
        )}
      </ul>
      <p className="text-small text-muted">{O.methodsNote}</p>
    </section>
  );
}
