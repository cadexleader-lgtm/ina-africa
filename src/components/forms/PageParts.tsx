import type { ReactNode } from "react";

import { Breadcrumbs, type BreadcrumbItem } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { HeaderBackdrop } from "@/components/ui/HeaderBackdrop";
import type { ImageSource } from "@/components/ui/ResponsiveImage";
import { Eyebrow } from "@/components/ui/SectionHeading";
import type { OrgContacts } from "@/components/forms/ContactAlternatives";
import { cn } from "@/lib/cn";
import type { SiteSettings } from "@/lib/types/content";

/** Coordonnées publiques de l'ONG, à partir des paramètres du site. */
export function contactsFrom(settings: SiteSettings): OrgContacts {
  return { email: settings.contactEmail, phone: settings.contactPhone, whatsapp: settings.whatsappNumber };
}

type PageIntroProps = {
  title: ReactNode;
  eyebrow?: string;
  intro?: ReactNode;
  /** Fil d'Ariane APRÈS « Accueil » ; le dernier élément est la page courante. */
  breadcrumbs: BreadcrumbItem[];
  /** id du titre (h1). */
  id?: string;
  /** Photo d'illustration en fond (à droite, fondue dans l'ivoire). */
  backdrop?: ImageSource;
  /** Cadrage de la photo de fond (voir HeaderBackdrop). */
  backdropFocus?: { mobile?: string; desktop?: string };
  /** Bandeau photo plus haut sur téléphone (photo en hauteur). */
  backdropTall?: boolean;
  /** Sans photo : grand logo officiel à droite (page Contact). */
  logoBackdrop?: boolean;
  children?: ReactNode;
};

/** En-tête des pages formulaires et dons : fil d'Ariane, libellé, titre, introduction. */
export function PageIntro({
  title,
  eyebrow,
  intro,
  breadcrumbs,
  id = "page-titre",
  backdrop,
  backdropFocus,
  backdropTall = false,
  logoBackdrop = false,
  children,
}: PageIntroProps) {
  return (
    <section aria-labelledby={id} className="relative isolate overflow-hidden border-b border-line bg-ivory">
      {backdrop ? (
        <HeaderBackdrop image={backdrop} focus={backdropFocus} tallOnMobile={backdropTall} />
      ) : logoBackdrop ? (
        <div aria-hidden="true" className="absolute inset-y-0 right-0 -z-10 hidden w-[42%] items-center justify-center md:flex">
          {/* Logo officiel, jamais recoloré. */}
          {/* eslint-disable-next-line @next/next/no-img-element -- image locale, taille fixe */}
          <img
            src="/brand/ina-africa-logo.webp"
            alt=""
            width={800}
            height={594}
            className="h-auto w-[min(22rem,80%)] drop-shadow-xl motion-safe:animate-[backdrop-zoom_1.2s_ease-out_both]"
          />
        </div>
      ) : null}
      <Container className="py-section-sm">
        <Breadcrumbs items={[{ label: "Accueil", href: "/" }, ...breadcrumbs]} className="mb-8 md:mb-10" />
        <div className="max-w-reading">
          {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
          <h1 id={id} className="text-h1">
            {title}
          </h1>
          <span aria-hidden="true" className="mt-6 block h-1 w-16 rounded-full bg-gold" />
          {intro && <div className="mt-6 text-lead text-ink">{intro}</div>}
          {children}
        </div>
      </Container>
    </section>
  );
}

/** Panneau blanc qui accueille un formulaire. */
export function FormCard({
  title,
  titleId,
  description,
  children,
  className,
}: {
  title?: ReactNode;
  titleId?: string;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-panel border border-line bg-white p-5 shadow-card sm:p-8 lg:p-10", className)}>
      {title && (
        <h2 id={titleId} className="text-h3">
          {title}
        </h2>
      )}
      {description && <div className="mt-3 text-muted">{description}</div>}
      <div className={title || description ? "mt-8" : undefined}>{children}</div>
    </div>
  );
}

/** Encadré latéral (étapes, coordonnées, liens). */
export function AsideCard({
  title,
  children,
  tone = "ivory",
  className,
}: {
  title: ReactNode;
  children: ReactNode;
  tone?: "ivory" | "white";
  className?: string;
}) {
  return (
    <div className={cn("rounded-card border border-line p-6 sm:p-7", tone === "ivory" ? "bg-ivory" : "bg-white", className)}>
      <h2 className="text-h4">{title}</h2>
      <div className="mt-4">{children}</div>
    </div>
  );
}

/** Étapes numérotées (« Comment ça se passe ? »). */
export function StepList({ steps }: { steps: readonly string[] }) {
  return (
    <ol className="flex flex-col gap-4">
      {steps.map((step, index) => (
        <li key={step} className="flex gap-3">
          <span
            aria-hidden="true"
            className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-small font-bold text-white"
          >
            {index + 1}
          </span>
          <span className="pt-0.5 text-ink">
            <span className="sr-only">Étape {index + 1} : </span>
            {step}
          </span>
        </li>
      ))}
    </ol>
  );
}
