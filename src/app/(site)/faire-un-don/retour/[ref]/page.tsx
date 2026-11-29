import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CircleX, Clock, SearchX } from "lucide-react";

import { DonationThanks } from "@/components/donate/DonationThanks";
import { FormCard, PageIntro } from "@/components/forms/PageParts";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { DONATE_TEXT } from "@/content/fr/forms";
import { TEST_REFERENCE_PREFIX } from "@/lib/payments/checkout";
import { absoluteUrl } from "@/lib/site-url";
import { MERCHANT_REFERENCE } from "@/lib/validation/forms";
import { FEDAPAY_TRANSACTION_ID, getFedapayConfig, isForReference, retrieveFedapayTransaction } from "@/server/payments/fedapay";
import { reconcileFedapayPayment } from "@/server/payments/reconcile";
import { getFormsBackend } from "@/server/security/forms-backend";

const T = DONATE_TEXT.fedapay;
const D = DONATE_TEXT.tracking;

// Lit l'adresse : rendu côté serveur à chaque visite, jamais mis en cache.
export const instant = false;

export const metadata: Metadata = {
  title: T.returnMetaTitle,
  robots: { index: false, follow: false },
  referrer: "same-origin",
};

const TEST_REFERENCE = new RegExp(`^${TEST_REFERENCE_PREFIX}[A-Za-z0-9_-]{24,100}$`);

function Status({ icon: Icon, tone, title, text, action }: { icon: typeof Clock; tone: string; title: string; text: string; action: React.ReactNode }) {
  return (
    <>
      <PageIntro title={D.title} breadcrumbs={[{ label: DONATE_TEXT.eyebrow, href: "/faire-un-don" }, { label: D.title }]} />
      <Section labelledBy="retour-statut">
        <Container size="reading">
          <FormCard>
            <div role="status" className="flex flex-col items-start gap-4">
              <Icon aria-hidden="true" className={`size-10 ${tone}`} strokeWidth={1.75} />
              <h2 id="retour-statut" className="text-h3">
                {title}
              </h2>
              <p className="text-body text-ink">{text}</p>
              <div className="mt-2 flex flex-wrap gap-3">{action}</div>
            </div>
          </FormCard>
        </Container>
      </Section>
    </>
  );
}

/**
 * Retour de la page de paiement FedaPay : /faire-un-don/retour/<notre référence>?id=…&status=…
 *
 *  - don RÉEL : le paiement est relu chez FedaPay à partir de l'identifiant
 *    gardé sur notre transaction (jamais de celui de l'adresse), puis le
 *    donateur est envoyé sur la page de suivi ;
 *  - paiement d'ESSAI : rien n'est enregistré ; le paiement est relu chez
 *    FedaPay et doit avoir été créé pour cette adresse de retour.
 */
export default async function FedapayReturnPage({ params, searchParams }: PageProps<"/faire-un-don/retour/[ref]">) {
  const { ref } = await params;
  const query = await searchParams;
  const config = getFedapayConfig();
  const reference = typeof ref === "string" ? ref.trim() : "";

  if (config?.mode === "live" && MERCHANT_REFERENCE.test(reference)) {
    const backend = getFormsBackend();
    if (backend) await reconcileFedapayPayment(backend, config, reference);
    redirect(`/faire-un-don/suivi?tx=${encodeURIComponent(reference)}`);
  }

  const id = typeof query.id === "string" ? query.id.trim() : "";
  const retry = (
    <LinkButton href="/faire-un-don" variant="donate">
      {T.retry}
    </LinkButton>
  );
  if (config?.mode !== "sandbox" || !TEST_REFERENCE.test(reference) || !FEDAPAY_TRANSACTION_ID.test(id)) {
    return <Status icon={SearchX} tone="text-muted" title={D.notFoundTitle} text={D.notFoundText} action={retry} />;
  }

  const verified = await retrieveFedapayTransaction(config, id);
  if (verified.kind !== "found" || !isForReference(verified.callbackUrl, reference)) {
    return <Status icon={SearchX} tone="text-muted" title={D.notFoundTitle} text={T.testNotFoundText} action={retry} />;
  }
  if (verified.status === "succeeded") {
    return (
      <>
        <PageIntro title={D.title} breadcrumbs={[{ label: DONATE_TEXT.eyebrow, href: "/faire-un-don" }, { label: D.title }]} />
        <Section labelledBy="retour-merci">
          <Container size="reading">
            <FormCard>
              <div role="status">
                <DonationThanks amount={verified.amount} cause={null} shareUrl={absoluteUrl("/faire-un-don")} test titleId="retour-merci" />
              </div>
            </FormCard>
          </Container>
        </Section>
      </>
    );
  }
  if (verified.status === "pending") {
    return (
      <Status
        icon={Clock}
        tone="text-link"
        title={T.testPendingTitle}
        text={T.testPendingText}
        action={
          <LinkButton href={`/faire-un-don/retour/${reference}?id=${encodeURIComponent(id)}`} variant="primary" prefetch={false}>
            {T.refresh}
          </LinkButton>
        }
      />
    );
  }
  return <Status icon={CircleX} tone="text-danger" title={T.testFailedTitle} text={T.testFailedText} action={retry} />;
}
