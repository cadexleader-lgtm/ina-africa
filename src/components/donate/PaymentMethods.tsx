import { CreditCard, Smartphone } from "lucide-react";

import { DONATE_TEXT } from "@/content/fr/forms";

const ICONS = { mobile: Smartphone, card: CreditCard } as const;

/**
 * Moyens de paiement acceptés par la fenêtre KKiaPay, en tuiles (icône,
 * nom, opérateurs). Informatif : le choix se fait dans la fenêtre de paiement.
 * Ne lister ici que des moyens réellement acceptés.
 */
export function PaymentMethods() {
  const O = DONATE_TEXT.online;
  return (
    <section aria-labelledby="moyens-de-paiement" className="flex flex-col gap-3">
      <h3 id="moyens-de-paiement" className="text-small font-semibold text-brand">
        {O.methodsTitle}
      </h3>
      <ul className="grid grid-cols-2 gap-3">
        {O.methods.map((method) => {
          const Icon = ICONS[method.key];
          return (
            <li key={method.key} className="flex flex-col items-center gap-2 rounded-field border border-line-strong bg-white px-3 py-4 text-center">
              <Icon aria-hidden="true" className="size-8 text-brand" strokeWidth={1.6} />
              <span className="font-semibold text-brand">{method.label}</span>
              <span className="text-small text-muted">{method.detail}</span>
            </li>
          );
        })}
      </ul>
      <p className="text-small text-muted">{O.methodsNote}</p>
    </section>
  );
}
