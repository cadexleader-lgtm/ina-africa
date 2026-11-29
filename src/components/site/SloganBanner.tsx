import { Heart } from "lucide-react";

import { LinkButton } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { ResponsiveImage, type ImageSource } from "@/components/ui/ResponsiveImage";

/**
 * Grand bandeau photo avec le slogan de l'ONG en très gros, posé sur la
 * photo (comme les pages de don des grandes ONG). Zoom lent sur la photo,
 * voile sombre en bas : le texte blanc reste lisible sur toute image.
 *
 * `headingAs="p"` quand le bandeau précède le titre (h1) de la page.
 */
export function SloganBanner({
  id,
  slogan,
  kicker,
  text,
  image,
  action,
  headingAs: Heading = "h2",
  priority = false,
}: {
  id: string;
  slogan: string;
  kicker?: string | null;
  text?: string | null;
  image: ImageSource | null;
  action?: { label: string; href: string } | null;
  headingAs?: "h2" | "p";
  priority?: boolean;
}) {
  if (!slogan) return null;
  return (
    <section
      id={id}
      aria-label={Heading === "p" ? slogan : undefined}
      aria-labelledby={Heading === "h2" ? `${id}-titre` : undefined}
      className="relative isolate overflow-hidden bg-brand"
    >
      {image && (
        <div className="absolute inset-0 -z-10 motion-safe:animate-[kenburns-a_20s_ease-in-out_infinite_alternate]">
          <ResponsiveImage image={image} fill priority={priority} sizes="100vw" focus="50% 40%" labelPosition="top-left" />
        </div>
      )}
      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/45 to-black/5" />
      <span aria-hidden="true" className="absolute inset-y-0 left-0 -z-10 hidden w-2/3 bg-gradient-to-r from-black/45 to-transparent md:block" />

      <div className="mx-auto flex min-h-[24rem] w-full max-w-[75rem] flex-col justify-end px-gutter pt-24 pb-12 sm:min-h-[28rem] lg:min-h-[34rem] lg:pb-16">
        <Reveal>
          {kicker && <p className="text-outline font-heading text-small font-semibold tracking-[0.18em] text-white uppercase">{kicker}</p>}
          <Heading
            id={`${id}-titre`}
            className="text-outline mt-3 max-w-[16ch] font-heading text-[clamp(2.25rem,1.1rem+4.6vw,4.75rem)] leading-[1.04] font-bold text-white"
          >
            {slogan}
          </Heading>
          <span aria-hidden="true" className="mt-6 block h-1.5 w-24 rounded-full bg-gold" />
          {text && <p className="text-outline mt-5 max-w-[38rem] text-lead text-white">{text}</p>}
          {action && (
            <div className="mt-8">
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
