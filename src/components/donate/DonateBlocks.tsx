import Link from "next/link";
import { ArrowRight, Clock, HandCoins, Info, Landmark, Smartphone } from "lucide-react";

import { Alert } from "@/components/ui/Alert";
import { LinkButton } from "@/components/ui/Button";
import { ContactAlternatives, hasContacts, type OrgContacts } from "@/components/forms/ContactAlternatives";
import { CopyValueButton } from "@/components/donate/CopyValueButton";
import { DONATE_TEXT } from "@/content/fr/forms";
import { mobileMoneyLogo } from "@/content/payment-logos";
import { isBankCodeKey, isMotifKey, parseInstructionNote, type NoteLine } from "@/lib/donate/instruction-note";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import { formatFcfa, progressPercent } from "@/lib/money";
import type { CampaignProgress, DonationCampaign, OfflineDonationInstruction } from "@/lib/types/content";

/*
 * Briques des pages de don (composants serveur, sans état). Tout ce qui est
 * affiché vient de l'administration : instructions de don hors ligne,
 * montants suggérés, appels aux dons, jauge. Rien n'est inventé ; un bloc
 * vide est masqué ou remplacé par un message honnête.
 */

const D = DONATE_TEXT;

// ---------------------------------------------------------------------------
// Paiement en ligne : honnête tant qu'aucun prestataire n'est actif
// ---------------------------------------------------------------------------

export function OnlinePaymentSoon({ hasOffline, contacts }: { hasOffline: boolean; contacts: OrgContacts }) {
  return (
    <Alert tone="info" title={D.online.soonTitle} role="none">
      <p>{D.online.soonText}</p>
      <p className="mt-1">{hasOffline ? D.online.soonWithOffline : D.online.soonWithoutOffline}</p>
      {!hasOffline && hasContacts(contacts) && <ContactAlternatives contacts={contacts} className="mt-3" />}
    </Alert>
  );
}

// ---------------------------------------------------------------------------
// Dons hors ligne (Mobile Money, virement)
// ---------------------------------------------------------------------------

const O = D.offline;

/** Valeur recopiée par le donateur : sans espaces pour un IBAN ou un code bancaire. */
function compact(value: string): string {
  return value.replace(/\s+/g, "");
}

export function OfflineInstructions({
  instructions,
  contacts,
  headingLevel: Heading = "h2",
  compact: inSidebar = false,
}: {
  instructions: OfflineDonationInstruction[];
  contacts: OrgContacts;
  headingLevel?: "h2" | "h3";
  compact?: boolean;
}) {
  if (instructions.length === 0) {
    return (
      <div className="rounded-card border border-line bg-ivory p-6">
        <Heading className="text-h4">{O.emptyTitle}</Heading>
        <p className="mt-2 text-muted">{O.emptyText}</p>
        {hasContacts(contacts) && (
          <>
            <p className="mt-4 text-ink">{O.emptyContact}</p>
            <ContactAlternatives contacts={contacts} className="mt-2" />
          </>
        )}
        <LinkButton href="/contact" variant="secondary" size="sm" className="mt-5">
          {O.emptyAction}
        </LinkButton>
      </div>
    );
  }

  const mobileMoney = instructions.filter((item) => item.method === "mobile_money");
  const banks = instructions.filter((item) => item.method === "bank_transfer");

  return (
    <div
      id="dons-hors-ligne"
      className={cn("flex scroll-mt-24 flex-col gap-5", !inSidebar && "rounded-panel border border-line bg-white p-5 shadow-card sm:p-8")}
    >
      <div className="flex flex-col gap-2">
        <Heading className={inSidebar ? "text-h4" : "text-h2"}>{O.title}</Heading>
        {!inSidebar && <p className="text-body text-muted">{O.intro}</p>}
      </div>

      {mobileMoney.length > 0 && (
        <ul className={cn("grid gap-4", !inSidebar && mobileMoney.length > 1 && "sm:grid-cols-2")}>
          {mobileMoney.map((item, index) => (
            <MobileMoneyCard key={`mobile-${index}`} item={item} />
          ))}
        </ul>
      )}

      {banks.map((item, index) => (
        <BankCard key={`bank-${index}`} item={item} inSidebar={inSidebar} />
      ))}

      <div className="flex gap-3 rounded-card bg-ivory p-5">
        <HandCoins aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand-2" />
        <div>
          <p className="font-semibold text-brand">{O.afterTitle}</p>
          <p className="mt-1 text-muted">{O.afterText}</p>
          <Link href="/contact" className="mt-2 inline-flex items-center gap-1.5 font-semibold text-link underline-offset-4 hover:underline">
            {O.afterAction}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

/** Carte d'un numéro Mobile Money : logo de l'opérateur, numéro en grand, copie. */
function MobileMoneyCard({ item }: { item: OfflineDonationInstruction }) {
  const logo = mobileMoneyLogo(item.label);
  const lines = parseInstructionNote(item.note);
  return (
    <li className="flex flex-col gap-4 rounded-card border border-line bg-white p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-field border border-line bg-white p-1">
          {logo?.src ? (
            // eslint-disable-next-line @next/next/no-img-element -- petit logo statique ; le nom est écrit à côté
            <img src={logo.src} alt="" className="max-h-full max-w-full object-contain" loading="lazy" decoding="async" />
          ) : (
            <Smartphone aria-hidden="true" className="size-5 text-brand-2" strokeWidth={1.75} />
          )}
        </span>
        <div className="min-w-0">
          <p className="text-small text-muted">{O.methods.mobile_money}</p>
          <p className="font-semibold text-brand" translate="no">
            {item.label}
          </p>
        </div>
      </div>

      {item.number && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-field bg-brand-50 px-4 py-3">
          <div className="min-w-0">
            <p className="text-small text-muted">{O.number}</p>
            <p className="text-h4 tracking-wide break-words text-brand tabular-nums" translate="no">
              {item.number}
            </p>
          </div>
          <CopyValueButton value={item.number} label={item.label} field="number" compact />
        </div>
      )}

      {(item.holder || lines.length > 0) && (
        <div className="flex flex-col gap-1 text-small">
          {item.holder && <NoteField term={O.holder} value={item.holder} />}
          {lines.map((line, index) =>
            line.kind === "field" ? (
              <NoteField key={index} term={line.key} value={line.value} />
            ) : (
              <p key={index} className="text-muted">
                {line.text}
              </p>
            ),
          )}
        </div>
      )}
    </li>
  );
}

function NoteField({ term, value }: { term: string; value: string }) {
  return (
    <p>
      <span className="text-muted">{term} : </span>
      <span className="font-medium text-ink">{value}</span>
    </p>
  );
}

/** Carte du virement bancaire : en-tête de la banque, IBAN en évidence, codes à copier, motif. */
function BankCard({ item, inSidebar }: { item: OfflineDonationInstruction; inSidebar: boolean }) {
  const lines = parseInstructionNote(item.note);
  const fields = lines.filter((line) => line.kind === "field" && !isMotifKey(line.key)) as Extract<NoteLine, { kind: "field" }>[];
  const motif = lines.find((line) => line.kind === "field" && isMotifKey(line.key)) as Extract<NoteLine, { kind: "field" }> | undefined;
  const texts = lines.filter((line) => line.kind === "text") as Extract<NoteLine, { kind: "text" }>[];

  return (
    <section aria-label={`${O.methods.bank_transfer} : ${item.label}`} className="overflow-hidden rounded-card border border-line bg-white">
      <div className="flex items-center gap-3 bg-brand px-4 py-4 sm:px-5">
        <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/10">
          <Landmark className="size-5 text-brand-2-light" strokeWidth={1.75} />
        </span>
        <div className="min-w-0">
          <p className="text-small text-muted-inverse">{O.methods.bank_transfer}</p>
          <p className="font-semibold text-white" translate="no">
            {item.label}
          </p>
        </div>
      </div>
      <div aria-hidden="true" className="h-1 bg-gold" />

      <div className="flex flex-col gap-4 p-4 sm:p-5">
        {item.number && (
          <div className="rounded-field bg-brand-50 p-4">
            <p className="text-small text-muted">{O.iban}</p>
            <div className={cn("mt-1 flex flex-col items-start gap-3", !inSidebar && "sm:flex-row sm:items-center sm:justify-between")}>
              <p className="text-h4 tracking-wide break-words text-brand tabular-nums" translate="no">
                {item.number}
              </p>
              <CopyValueButton value={compact(item.number)} label={item.label} field="iban" compact />
            </div>
          </div>
        )}

        {(item.holder || fields.length > 0) && (
          <dl className={cn("grid gap-3", !inSidebar && "sm:grid-cols-2")}>
            {item.holder && <BankField term={O.holder} value={item.holder} wide={isWide(item.holder)} />}
            {/* Valeurs courtes côte à côte d'abord, les longues (RIB…) sur toute la largeur ensuite. */}
            {[...fields.filter((field) => !isWide(field.value)), ...fields.filter((field) => isWide(field.value))].map((field) => (
              <BankField
                key={field.key}
                term={field.key}
                value={field.value}
                copyable={isBankCodeKey(field.key)}
                wide={isWide(field.value) && !inSidebar}
              />
            ))}
          </dl>
        )}

        {motif && (
          <div className="flex gap-3 rounded-field bg-ivory p-4">
            <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand-2" strokeWidth={1.75} />
            <p className="text-small text-ink">
              <span className="font-semibold text-brand">{motif.key} : </span>
              {motif.value}
            </p>
          </div>
        )}

        {texts.map((line, index) => (
          <p key={index} className="text-small text-muted">
            {line.text}
          </p>
        ))}
      </div>
    </section>
  );
}

/** Au-delà de 16 caractères (RIB…), la valeur prend toute la largeur pour ne pas se couper en morceaux. */
function isWide(value: string): boolean {
  return value.length > 16;
}

function BankField({ term, value, copyable = false, wide = false }: { term: string; value: string; copyable?: boolean; wide?: boolean }) {
  return (
    <div
      className={cn(
        "flex justify-between gap-3 rounded-field border border-line px-4 py-3",
        wide ? "flex-col items-start sm:col-span-2 sm:flex-row sm:items-center" : "items-center",
      )}
    >
      <div className="min-w-0">
        <dt className="text-small text-muted">{term}</dt>
        <dd className={cn("font-semibold break-words text-ink", copyable && "tabular-nums")} translate="no">
          {value}
        </dd>
      </div>
      {copyable && <CopyValueButton value={compact(value)} label={term} field="code" compact />}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Montants suggérés par l'administration (repères, non cliquables sans paiement en ligne)
// ---------------------------------------------------------------------------

export function SuggestedAmounts({ amounts, headingLevel: Heading = "h2" }: { amounts: number[]; headingLevel?: "h2" | "h3" }) {
  const valid = amounts.filter((amount) => Number.isSafeInteger(amount) && amount > 0);
  if (valid.length === 0) return null;
  return (
    <div>
      <Heading className="text-h4">{D.amounts.title}</Heading>
      <p className="mt-2 text-small text-muted">{D.amounts.text}</p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {valid.map((amount) => (
          <li
            key={amount}
            className="rounded-full border border-gold bg-gold-50 px-4 py-1.5 font-semibold text-brand tabular-nums"
          >
            {formatFcfa(amount)}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Appels aux dons
// ---------------------------------------------------------------------------

/** Période d'un appel aux dons (« Du 1 novembre 2026 au 31 décembre 2026 »), ou null. */
export function campaignPeriod(campaign: Pick<DonationCampaign, "startsOn" | "endsOn">): string | null {
  const start = formatDate(campaign.startsOn);
  const end = formatDate(campaign.endsOn);
  if (start && end) return D.campaign.between(start, end);
  if (end) return `${D.campaign.until} ${end}`;
  if (start) return `${D.campaign.from} ${start}`;
  return null;
}

/**
 * Jauge d'un appel aux dons : seulement si la base la renvoie (l'admin a
 * choisi de l'afficher). En ligne et hors ligne toujours distingués.
 */
export function CampaignProgressBar({ progress }: { progress: CampaignProgress }) {
  const P = D.progress;
  const percent = progressPercent(progress.totalAmount, progress.goalAmount);
  return (
    <section aria-labelledby="collecte-titre" className="rounded-card border border-line bg-white p-6">
      <h2 id="collecte-titre" className="text-h4">
        {P.title}
      </h2>
      <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
        <span className="font-heading text-h2 text-brand tabular-nums">{formatFcfa(progress.totalAmount)}</span>
        <span className="text-muted">
          {P.collected}
          {progress.goalAmount ? ` ${P.goal(formatFcfa(progress.goalAmount))}` : ""}
        </span>
      </p>
      {percent !== null && (
        <>
          <div
            role="progressbar"
            aria-label={P.barLabel}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-valuetext={P.percent(percent)}
            className="mt-4 h-3 overflow-hidden rounded-full bg-brand-50"
          >
            <div className="h-full rounded-full bg-gold" style={{ width: `${percent}%` }} />
          </div>
          <p className="mt-2 text-small font-semibold text-brand">{P.percent(percent)}</p>
        </>
      )}
      <p className="mt-3 text-small text-ink">{P.count(progress.donationsCount)}</p>
      <p className="mt-1 text-small text-muted">{P.split(formatFcfa(progress.onlineAmount), formatFcfa(progress.offlineAmount))}</p>
      <p className="mt-3 flex gap-2 text-small text-muted">
        <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        {P.note}
      </p>
    </section>
  );
}
