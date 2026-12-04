import { cacheLife } from "next/cache";
import { CalendarDays, Heart, MapPin, Phone } from "lucide-react";

import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { ShareLinks } from "@/components/site/ShareLinks";
import { telHref } from "@/components/site/social";
import { EVENTS } from "@/content/fr/events";
import { absoluteUrl } from "@/lib/site-url";
import { listActiveCampaigns } from "@/server/data/campaigns";

/** Événements à venir (relu toutes les heures : le bloc disparaît le lendemain de l'événement). */
async function upcomingEvents() {
  "use cache";
  cacheLife("hours");
  const today = new Date().toISOString().slice(0, 10);
  return EVENTS.filter((event) => event.hideAfter > today);
}

/**
 * Accueil : annonce d'un événement de l'ONG avec son affiche, la date, le
 * lieu, un bouton de don (vers son appel aux dons s'il est en ligne, sinon la
 * page de don) et le partage.
 */
export async function HomeEvent() {
  const [events, campaigns] = await Promise.all([upcomingEvents(), listActiveCampaigns()]);
  const event = events[0];
  if (!event) return null;
  const campaignOnline = campaigns.some((campaign) => campaign.slug === event.campaignSlug);
  const href = campaignOnline ? `/faire-un-don/${event.campaignSlug}` : "/faire-un-don";

  return (
    <Section tone="ivory" labelledBy="accueil-evenement">
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-5">
            <div className="relative mx-auto aspect-square w-full max-w-[30rem] overflow-hidden rounded-panel shadow-overlay">
              <ResponsiveImage image={event.poster} fill sizes="(min-width: 1024px) 480px, 100vw" />
            </div>
          </Reveal>
          <Reveal delay={80} className="lg:col-span-7">
            <Eyebrow className="mb-4">Événement à venir</Eyebrow>
            <p className="font-heading text-small font-semibold tracking-[0.14em] text-link uppercase">{event.project}</p>
            <h2 id="accueil-evenement" className="mt-3 text-h2">
              {event.title}
            </h2>
            <ul className="mt-6 flex flex-col gap-3 text-body text-ink">
              <li className="flex items-center gap-3">
                <CalendarDays aria-hidden="true" className="size-5 shrink-0 text-link" />
                <span className="font-semibold">{event.dateLabel}</span>
              </li>
              <li className="flex items-center gap-3">
                <MapPin aria-hidden="true" className="size-5 shrink-0 text-link" />
                <span>{event.places}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone aria-hidden="true" className="size-5 shrink-0 text-link" />
                <a href={telHref(`+229${event.phone}`)} className="font-semibold text-link underline-offset-4 hover:text-link-strong hover:underline">
                  {event.phone}
                </a>
              </li>
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <LinkButton href={href} variant="donate" size="lg" iconLeft={<Heart aria-hidden="true" />}>
                <span className="flex flex-col items-start text-left">
                  <span>Je soutiens cette action</span>
                  <span className="mt-0.5 text-[0.8125rem] font-medium italic">« {event.slogan} »</span>
                </span>
              </LinkButton>
            </div>
            <div className="mt-6">
              <ShareLinks url={absoluteUrl(href)} message={event.shareMessage} label="Faire connaître l'événement" />
            </div>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
