"use client";

import { useEffect } from "react";
import { ExternalLink } from "lucide-react";

import { buttonClasses } from "@/components/ui/Button";
import { DONATE_TEXT } from "@/content/fr/forms";
import type { FedapayCheckout } from "@/lib/payments/checkout";
import { formatFcfa } from "@/lib/money";

/**
 * Paiement FedaPay : le serveur a créé le paiement, le navigateur ouvre la
 * page de paiement FedaPay. Le lien reste affiché si la redirection
 * automatique n'a pas lieu.
 */
export function FedapayRedirect({ checkout, editHref }: { checkout: FedapayCheckout; editHref: string }) {
  const T = DONATE_TEXT.fedapay;

  useEffect(() => {
    const timer = window.setTimeout(() => window.location.assign(checkout.url), 600);
    return () => window.clearTimeout(timer);
  }, [checkout.url]);

  return (
    <div className="flex flex-col gap-5" role="status">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-h3">{T.title}</h3>
          {checkout.sandbox && (
            <span className="inline-flex items-center rounded-full border border-gold bg-gold-50 px-3 py-0.5 text-small font-semibold text-brand">
              {DONATE_TEXT.checkout.testBadge}
            </span>
          )}
        </div>
        <p className="text-body text-ink">{T.intro(formatFcfa(checkout.amount))}</p>
        <p className="text-small text-muted">{T.redirecting}</p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <a
          href={checkout.url}
          rel="noopener"
          className={buttonClasses({ variant: "donate" })}
        >
          {T.continue}
          <ExternalLink aria-hidden="true" className="size-4" />
        </a>
        <a href={editHref} className="font-semibold text-link underline-offset-4 hover:text-link-strong hover:underline">
          {T.edit}
        </a>
      </div>
    </div>
  );
}
