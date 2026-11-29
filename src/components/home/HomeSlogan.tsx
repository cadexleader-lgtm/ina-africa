import { SloganBanner } from "@/components/site/SloganBanner";
import type { ResolvedSection } from "@/lib/page-content/resolve";

/** Accueil : bandeau du slogan de l'ONG (textes et photo : Pages du site → Accueil). */
export function HomeSlogan({ s }: { s: ResolvedSection }) {
  const action = s.line("action");
  return (
    <SloganBanner
      id="accueil-slogan"
      slogan={s.line("slogan")}
      kicker={s.line("kicker")}
      text={s.text("text")}
      image={s.image("image")}
      action={action ? { label: action, href: "/faire-un-don" } : null}
    />
  );
}
