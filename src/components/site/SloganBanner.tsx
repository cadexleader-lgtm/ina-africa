import { Heart } from "lucide-react";

import { LinkButton } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

/** Fin du slogan mise en valeur (les 3 derniers mots : « une nouvelle page »). */
function splitSlogan(slogan: string): [string, string] {
  const words = slogan.trim().split(/\s+/);
  if (words.length < 5) return ["", slogan];
  return [words.slice(0, -3).join(" ") + " ", words.slice(-3).join(" ")];
}

/** Rayons du soleil du logo, en filigrane. */
function SunRays({ className }: { className: string }) {
  const rays = Array.from({ length: 24 }, (_, index) => (index * 360) / 24);
  return (
    <svg aria-hidden="true" viewBox="-100 -100 200 200" className={className}>
      <circle r="26" fill="currentColor" />
      {rays.map((angle) => (
        <line key={angle} x1="0" y1="-38" x2="0" y2={angle % 30 === 0 ? -96 : -78} stroke="currentColor" strokeWidth="5" strokeLinecap="round" transform={`rotate(${angle})`} />
      ))}
    </svg>
  );
}

/**
 * Bandeau du slogan de l'ONG, sans photo : fond bleu nuit, rayons dorés du
 * logo en filigrane, slogan en grand avec sa fin en or, trait souligné et
 * bouton de don. Textes modifiables dans Pages du site (section « Slogan »).
 *
 * `headingAs="p"` quand le bandeau précède le titre (h1) de la page.
 */
export function SloganBanner({
  id,
  slogan,
  kicker,
  text,
  action,
  headingAs: Heading = "h2",
}: {
  id: string;
  slogan: string;
  kicker?: string | null;
  text?: string | null;
  action?: { label: string; href: string } | null;
  headingAs?: "h2" | "p";
}) {
  if (!slogan) return null;
  const [start, highlight] = splitSlogan(slogan);
  return (
    <section
      id={id}
      aria-label={Heading === "p" ? slogan : undefined}
      aria-labelledby={Heading === "h2" ? `${id}-titre` : undefined}
      className="relative isolate overflow-hidden bg-brand"
    >
      <SunRays className="absolute -top-28 -right-28 -z-10 size-[22rem] text-gold/15 motion-safe:animate-[spin_120s_linear_infinite] sm:size-[30rem]" />
      <SunRays className="absolute -bottom-40 -left-32 -z-10 hidden size-[24rem] text-brand-2/15 md:block" />
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-1.5 bg-gold" />

      <div className="mx-auto w-full max-w-[60rem] px-gutter py-9 text-center sm:py-14 lg:py-20">
        <Reveal>
          {kicker && <p className="font-heading text-small font-semibold tracking-[0.22em] text-gold-light uppercase">{kicker}</p>}
          <Heading
            id={`${id}-titre`}
            className="mt-3 font-heading text-[clamp(1.7rem,1rem+4vw,3.75rem)] leading-[1.08] font-bold text-balance text-white sm:mt-4"
          >
            {start}
            <span className="relative inline-block text-gold-light">
              {highlight}
              <svg aria-hidden="true" viewBox="0 0 300 16" preserveAspectRatio="none" className="absolute -bottom-3 left-0 h-3 w-full text-gold">
                <path d="M3 11 C 70 3, 150 3, 297 9" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
              </svg>
            </span>
          </Heading>
          {text && <p className="mx-auto mt-8 max-w-[38rem] text-lead text-muted-inverse">{text}</p>}
          {action && (
            <div className="mt-7 flex justify-center sm:mt-9">
              <LinkButton href={action.href} variant="donate" size="lg" iconLeft={<Heart aria-hidden="true" />}>
                {action.label}
              </LinkButton>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
