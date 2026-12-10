import type { Metadata } from "next";
import Link from "next/link";

import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { MediaGallery } from "@/components/pages/gallery/MediaGallery";
import {
  GALLERY_ALBUMS,
  GALLERY_CATEGORIES,
  GALLERY_CATEGORY_LABELS,
  ADMIN_PHOTO_CATEGORIES,
  galleryCategoryCount,
  parseGalleryCategory,
  POSTERS_CATEGORY,
  type GalleryCategory,
} from "@/content/gallery-albums";
import { cn } from "@/lib/cn";
import { classifyGalleryItems, teamPhotoCount, type ClassifiedGallery } from "@/lib/gallery-classify";
import { OtherPhotos, TeamPhotos } from "@/components/pages/gallery/TeamPhotos";
import { PageCallToAction } from "@/components/pages/PageCallToAction";
import { Paragraphs } from "@/components/pages/Paragraphs";
import { getPageContent } from "@/server/data/page-sections";
import { GALLERY_PAGE } from "@/content/page-sections/galerie";
import { PageHeader } from "@/components/pages/PageHeader";
import { PAGES } from "@/content/fr/pages";
import { ORG } from "@/content/fr/site";
import { listAllGalleryItems, listTeamMembers } from "@/server/data/site";
import { POSTERS, posterPath } from "@/content/posters";
import { formatDate } from "@/lib/format";

const T = PAGES.gallery;

export const metadata: Metadata = {
  title: T.metaTitle,
  description: T.metaDescription,
  alternates: { canonical: "/galerie" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: ORG.name,
    title: `${T.metaTitle} | ${ORG.name}`,
    description: T.metaDescription,
    url: "/galerie",
  },
};

/**
 * Rendu complet côté serveur (attente assumée) : la page est lue HORS
 * <Suspense> pour que la galerie soit dans le HTML même sans JavaScript.
 */
export const instant = false;

/**
 * Galerie : photos et vidéos, visionneuse accessible, classement par catégorie
 * (?categorie=, voir src/content/gallery-albums.ts). Les photos publiées dans
 * l'administration sont rangées par src/lib/gallery-classify.ts : portraits de
 * l'équipe par instance et par poste, le reste dans « Autres photos ».
 */
export default async function GalleryPage({ searchParams }: PageProps<"/galerie">) {
  const [params, content, items, team] = await Promise.all([searchParams, getPageContent(GALLERY_PAGE), listAllGalleryItems(), listTeamMembers()]);
  const category = parseGalleryCategory(params.categorie);
  const gallery = classifyGalleryItems(items, team);
  const header = content.section("en-tete");
  const show = (slug: GalleryCategory) => category === null || category === slug;
  return (
    <>
      <PageHeader
        backdrop={header.image("image") ?? undefined}
        id="galerie-titre"
        breadcrumbs={[{ label: PAGES.common.home, href: "/" }, { label: header.line("label") }]}
        label={header.line("label")}
        title={header.line("title")}
        intro={<Paragraphs items={header.paragraphs("intro")} />}
      />
      <Section spacing="compact">
        <Container>
          <GalleryCategories active={category} gallery={gallery} />
        </Container>
      </Section>
      {category !== POSTERS_CATEGORY && !isAdminCategory(category) && <NgoAlbums category={category} />}
      {show("equipe") && <TeamPhotos gallery={gallery} />}
      {show(POSTERS_CATEGORY) && <NgoPosters />}
      {show("autres") && <OtherPhotos items={gallery.others} />}
      <PageCallToAction id="galerie-soutenir" explore="projects" flushTop />
    </>
  );
}

function isAdminCategory(category: GalleryCategory | null): boolean {
  return category !== null && (ADMIN_PHOTO_CATEGORIES as readonly string[]).includes(category);
}

/** Nombre de photos d'une catégorie (albums et affiches dans le code, photos de l'administration lues en base). */
function categoryCount(slug: GalleryCategory, gallery: ClassifiedGallery): number {
  if (slug === "equipe") return teamPhotoCount(gallery);
  if (slug === "autres") return gallery.others.length;
  return galleryCategoryCount(slug);
}

const CHIP =
  "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-1.5 text-small font-semibold transition-colors duration-(--duration-fast)";

/** Barre des catégories : liens simples (marche sans JavaScript), la page reste à sa place. */
function GalleryCategories({ active, gallery }: { active: GalleryCategory | null; gallery: ClassifiedGallery }) {
  const categories = GALLERY_CATEGORIES.map((c) => ({ ...c, count: categoryCount(c.slug, gallery) })).filter((c) => c.count > 0);
  const total = categories.reduce((sum, category) => sum + category.count, 0);
  const items = [{ slug: null, label: "Tout", count: total }, ...categories];
  return (
    <nav aria-labelledby="galerie-categories" className="flex flex-col gap-3">
      <h2 id="galerie-categories" className="text-small font-semibold text-muted">
        Catégories
      </h2>
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => {
          const current = item.slug === active;
          return (
            <li key={item.slug ?? "tout"}>
              <Link
                href={item.slug ? `/galerie?categorie=${item.slug}` : "/galerie"}
                scroll={false}
                aria-current={current ? "page" : undefined}
                className={cn(
                  CHIP,
                  current ? "border-brand bg-brand text-white" : "border-line bg-white text-brand hover:border-brand hover:bg-brand-50",
                )}
              >
                {item.label}
                <span className={cn("tabular-nums", current ? "text-muted-inverse" : "text-muted")}>{item.count}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Affiches et messages de l'ONG, montrés en entier (sans recadrage) ; un clic ouvre l'affiche en grand. */
function NgoPosters() {
  return (
    <Section labelledBy="galerie-affiches">
      <Container>
        <h2 id="galerie-affiches" className="text-h2">
          Nos affiches et messages
        </h2>
        <p className="mt-3 max-w-measure text-lead text-muted">Les messages publiés par INA-AFRICA au fil de l&apos;année.</p>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {POSTERS.map((poster) => (
            <li key={poster.key}>
              <figure className="flex h-full flex-col overflow-hidden rounded-card border border-line bg-white shadow-card">
                <a href={posterPath(poster.key)} target="_blank" rel="noopener" className="flex aspect-square items-center justify-center bg-ivory p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- affiche entière, sans recadrage */}
                  <img src={posterPath(poster.key, true)} alt={poster.alt} loading="lazy" decoding="async" className="max-h-full max-w-full object-contain" />
                  <span className="sr-only"> (ouvrir l&apos;affiche en grand, nouvel onglet)</span>
                </a>
                <figcaption className="flex flex-col gap-1 p-4">
                  <span className="font-semibold text-brand">{poster.title}</span>
                  {poster.date && (
                    <time dateTime={poster.date} className="text-small text-muted">
                      {formatDate(poster.date)}
                    </time>
                  )}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}

function NgoAlbums({ category }: { category: GalleryCategory | null }) {
  const albums = category === null ? GALLERY_ALBUMS : GALLERY_ALBUMS.filter((album) => album.category === category);
  if (albums.length === 0) return null;
  return (
    <Section tone="ivory" labelledBy="galerie-albums">
      <Container>
        <h2 id="galerie-albums" className="text-h2">
          {category === null ? "Nos actions en images" : GALLERY_CATEGORY_LABELS[category]}
        </h2>
        <p className="mt-3 max-w-measure text-lead text-muted">Les photos prises par INA-AFRICA lors de ses actions sur le terrain.</p>
        <div className="mt-10 flex flex-col gap-14">
          {albums.map((album) => (
            <section key={album.id} aria-labelledby={`album-${album.id}`} className="flex flex-col gap-5">
              <div className="flex flex-col items-start gap-3 border-b border-line pb-3">
                {category === null && (
                  <Link
                    href={`/galerie?categorie=${album.category}`}
                    scroll={false}
                    className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-small font-semibold text-brand hover:bg-brand hover:text-white"
                  >
                    {GALLERY_CATEGORY_LABELS[album.category]}
                  </Link>
                )}
                <h3 id={`album-${album.id}`} className="text-h3">
                  {album.title} <span className="text-body font-normal text-muted">· {album.photos.length} photos</span>
                </h3>
              </div>
              <MediaGallery
                items={album.photos.map((photo, index) => ({
                  id: `${album.id}-${index}`,
                  type: "photo" as const,
                  image: photo,
                  caption: photo.alt,
                  takenOn: null,
                }))}
                showCaptions={false}
              />
            </section>
          ))}
        </div>
      </Container>
    </Section>
  );
}
