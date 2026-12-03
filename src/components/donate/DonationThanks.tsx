import { ArrowRight, Backpack, Heart, Shirt, Wheat } from "lucide-react";

import { LinkButton } from "@/components/ui/Button";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import { ShareLinks } from "@/components/site/ShareLinks";
import { REAL_PHOTOS } from "@/content/action-photos";
import { DONATE_TEXT } from "@/content/fr/forms";
import { formatFcfa } from "@/lib/money";

const T = DONATE_TEXT.thanks;
const IMPACT_ICONS = { kits: Backpack, clothes: Shirt, food: Wheat } as const;

/** Éclats de couleur autour du cœur (petite fête, rien si les animations sont réduites). */
const BURST = [
  { x: "-4.5rem", y: "-3.5rem", color: "bg-gold" },
  { x: "4.5rem", y: "-3.5rem", color: "bg-brand-2" },
  { x: "-5.5rem", y: "0.5rem", color: "bg-brand-2" },
  { x: "5.5rem", y: "0.5rem", color: "bg-gold" },
  { x: "-3rem", y: "3.5rem", color: "bg-gold" },
  { x: "3rem", y: "3.5rem", color: "bg-brand-2" },
  { x: "0rem", y: "-5rem", color: "bg-gold" },
  { x: "-1.5rem", y: "4.8rem", color: "bg-brand-2" },
];

/**
 * Remerciement après un don CONFIRMÉ (vérifié auprès du prestataire), ou
 * après un paiement de test (avec la mention « mode test »). Vraie photo de
 * l'ONG, actions réellement menées, invitation à partager. Aucune promesse
 * d'impact chiffré.
 */
export function DonationThanks({
  amount,
  cause,
  shareUrl,
  test = false,
  headingLevel: Heading = "h2",
  titleId,
}: {
  amount: number;
  /** Titre du besoin soutenu (appel aux dons), sinon don général. */
  cause: string | null;
  /** Adresse ABSOLUE à partager (page du besoin ou page de don). */
  shareUrl: string;
  test?: boolean;
  headingLevel?: "h1" | "h2" | "h3";
  /** id du titre (pour aria-labelledby). */
  titleId?: string;
}) {
  const SubHeading = Heading === "h1" ? "h2" : Heading === "h2" ? "h3" : "h4";
  return (
    <div className="flex flex-col items-center gap-7 text-center">
      <div className="w-full">
        <div className="relative aspect-[16/7] w-full overflow-hidden rounded-card bg-brand">
          <ResponsiveImage image={{ ...REAL_PHOTOS.kitsGroup, alt: T.photoAlt }} fill focus="50% 45%" sizes="(min-width: 768px) 640px, 100vw" />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
        </div>

        <span aria-hidden="true" className="relative mx-auto -mt-12 flex size-24 items-center justify-center">
          {BURST.map((dot, index) => (
            <span
              key={index}
              className={`absolute top-1/2 left-1/2 size-2.5 rounded-full opacity-0 ${dot.color} motion-safe:animate-[thanks-burst_1.4s_ease-out_forwards]`}
              style={{ "--burst-x": dot.x, "--burst-y": dot.y, animationDelay: `${300 + index * 40}ms` } as React.CSSProperties}
            />
          ))}
          <span className="absolute inset-0 rounded-full bg-gold-50 motion-safe:animate-ping motion-safe:[animation-duration:2.4s] motion-safe:[animation-iteration-count:2]" />
          <span className="relative flex size-24 items-center justify-center rounded-full border-4 border-white bg-gold shadow-overlay motion-safe:animate-[thanks-pop_700ms_cubic-bezier(0.34,1.56,0.64,1)_both]">
            <Heart className="size-11 fill-brand text-brand" strokeWidth={1.5} />
          </span>
        </span>
      </div>

      <div className="flex flex-col items-center gap-3">
        <Heading id={titleId} className="text-h2">
          {T.title}
        </Heading>
        <p className="font-heading text-lead font-semibold text-link">{T.lead}</p>
        <p className="inline-flex items-center rounded-full border border-gold bg-gold-50 px-5 py-1.5 text-h4 font-semibold text-brand tabular-nums">
          {formatFcfa(amount)}
        </p>
        <p className="max-w-measure text-lead text-ink">{T.text(formatFcfa(amount), cause)}</p>
        <p className="max-w-measure text-body text-muted">{T.heart}</p>
        {test ? (
          <p className="max-w-measure rounded-card bg-ivory px-4 py-2 text-small text-muted">{T.testNote}</p>
        ) : (
          <p className="max-w-measure text-small text-muted">{T.receipt}</p>
        )}
      </div>

      <section aria-labelledby="merci-actions" className="w-full rounded-card border border-line bg-white p-5 text-left sm:p-6">
        <SubHeading id="merci-actions" className="text-h4">
          {T.impactTitle}
        </SubHeading>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {T.impact.map((item) => {
            const Icon = IMPACT_ICONS[item.key];
            return (
              <li key={item.key} className="flex items-start gap-3 rounded-field bg-ivory p-3 sm:flex-col sm:items-center sm:text-center">
                <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand">
                  <Icon className="size-5" />
                </span>
                <span className="text-small text-ink">{item.text}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="merci-partage" className="w-full rounded-card border border-line bg-ivory p-5 text-left sm:p-6">
        <SubHeading id="merci-partage" className="text-h4">
          {T.shareTitle}
        </SubHeading>
        <p className="mt-1 mb-4 text-small text-muted">{T.shareText}</p>
        <ShareLinks url={shareUrl} message={T.shareMessage(cause)} />
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
        <LinkButton href="/nos-besoins" variant="primary" iconRight={<ArrowRight aria-hidden="true" />}>
          {T.needs}
        </LinkButton>
        <LinkButton href="/projets#actions-documentees" variant="secondary">
          {T.next}
        </LinkButton>
        <LinkButton href="/nous-rejoindre/benevole" variant="secondary">
          {T.volunteer}
        </LinkButton>
      </div>
    </div>
  );
}
