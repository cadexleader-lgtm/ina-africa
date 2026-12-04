import type { CSSProperties } from "react";

import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import { T } from "@/content/fr/site";
import type { Partner } from "@/lib/types/content";

/** Nombre minimal de logos par passage, pour que la ligne remplisse toujours l'écran. */
const MIN_PER_LOOP = 8;

/** Une tuile de logo. `hidden` : copie décorative (répétition du défilement), ignorée des lecteurs d'écran et absente sans animation. */
function PartnerTile({ partner, hidden = false }: { partner: Partner; hidden?: boolean }) {
  const content = partner.logo ? (
    <ResponsiveImage
      image={{ path: partner.logo.path, alt: hidden ? "" : partner.logo.alt || `Logo de ${partner.name}` }}
      aspect="3/2"
      fit="contain"
      sizes="192px"
      className="bg-white"
    />
  ) : (
    <span className="flex aspect-[3/2] items-center justify-center px-3 text-center font-heading text-h4 text-brand">{partner.name}</span>
  );
  return (
    <li
      className={`mr-4 w-40 shrink-0 rounded-card border border-line bg-white p-4 sm:w-48 ${hidden ? "motion-reduce:hidden" : ""}`}
      aria-hidden={hidden || undefined}
    >
      {partner.websiteUrl ? (
        <a href={partner.websiteUrl} target="_blank" rel="noopener noreferrer" className="block rounded-field" tabIndex={hidden ? -1 : undefined}>
          {content}
          {!hidden && <span className="sr-only"> {T.a11y.newTab}</span>}
        </a>
      ) : (
        content
      )}
    </li>
  );
}

/**
 * Logos des partenaires et soutiens ACTIVÉS dans l'administration, sur UNE
 * ligne qui défile sans fin (la liste est répétée pour remplir l'écran, puis
 * doublée pour boucler sans saut). Pause au survol et au focus ; sans
 * animation (préférence du visiteur), ligne fixe que l'on fait glisser.
 */
export function PartnersStrip({ partners }: { partners: Partner[] }) {
  if (partners.length === 0) return null;
  const loop = Array.from({ length: Math.ceil(MIN_PER_LOOP / partners.length) }, () => partners).flat();
  const style = { "--marquee-duration": `${Math.max(24, loop.length * 4)}s` } as CSSProperties;
  return (
    <div className="group relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] motion-reduce:overflow-x-auto motion-reduce:[mask-image:none]">
      <ul
        style={style}
        className="flex w-max py-1 motion-safe:animate-[partners-marquee_var(--marquee-duration)_linear_infinite] group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused]"
      >
        {partners.map((partner) => (
          <PartnerTile key={partner.id} partner={partner} />
        ))}
        {/* Répétitions pour remplir la ligne, puis une seconde moitié identique : la boucle revient au début sans saut. */}
        {[...loop.slice(partners.length), ...loop].map((partner, index) => (
          <PartnerTile key={`copie-${partner.id}-${index}`} partner={partner} hidden />
        ))}
      </ul>
    </div>
  );
}
