import type { Metadata } from "next";
import Link from "next/link";
import { SearchX } from "lucide-react";

import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { Section } from "@/components/ui/Section";
import { MediaGallery } from "@/components/pages/gallery/MediaGallery";
import {
  GALLERY_ALBUMS,
  GALLERY_CATEGORIES,
  GALLERY_CATEGORY_LABELS,
  galleryCategoryCount,
  parseGalleryCategory,
  POSTERS_CATEGORY,
  type GalleryCategory,
} from "@/content/gallery-albums";
import { cn } from "@/lib/cn";
import { PageCallToAction } from "@/components/pages/PageCallToAction";
import { Paragraphs } from "@/components/pages/Paragraphs";
import { getPageContent } from "@/server/data/page-sections";
import { GALLERY_PAGE } from "@/content/page-sections/galerie";
import { PageHeader } from "@/components/pages/PageHeader";
import { parsePage } from "@/components/pages/page-helpers";
import { PAGES } from "@/content/fr/pages";
import { ORG } from "@/content/fr/site";
import { listGalleryItems } from "@/server/data/site";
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
 * Galerie : photos et vidéos publiées, visionneuse accessible, pagination (?page=),
 * classement par catégorie (?categorie=, voir src/content/gallery-albums.ts).
 */
export default async function GalleryPage({ searchParams }: PageProps<"/galerie">) {
  const [params, content] = await Promise.all([searchParams, getPageContent(GALLERY_PAGE)]);
  const page = parsePage(params.page);
  const category = parseGalleryCategory(params.categorie);
  const header = content.section("en-tete");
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
        <Container className="flex flex-col gap-10">
          <GalleryCategories active={category} />
          {/* Photos publiées dans l'admin (sans catégorie) : seulement dans « Tout ». */}
          {category === null && <GalleryResults page={page} />}
        </Container>
      </Section>
      {category !== POSTERS_CATEGORY && <NgoAlbums category={category} />}
      {(category === null || category === POSTERS_CATEGORY) && <NgoPosters />}
      <PageCallToAction id="galerie-soutenir" explore="projects" flushTop />
    </>
  );
}

async function GalleryResults({ page }: { page: number }) {
  const result = await listGalleryItems(page);

  if (page > 1 && result.items.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        headingLevel="h2"
        title={T.pageMissingTitle}
        description={T.pageMissingText}
        action={
          <LinkButton href="/galerie" variant="secondary">
            {T.pageMissingLink}
          </LinkButton>
        }
      />
    );
  }

  // Rien de publié dans l'admin : les albums de l'ONG ci-dessous suffisent.
  if (result.items.length === 0) return null;

  return (
    <section aria-labelledby="galerie-elements" className="flex flex-col gap-8">
      <h2 id="galerie-elements" className="border-b border-line pb-5 text-h4">
        {T.count(result.total)}
      </h2>
      <MediaGallery items={result.items} />
      <Pagination page={result.page} pageCount={result.pageCount} basePath="/galerie" label={T.pagination} className="mt-4" />
    </section>
  );
}

const CHIP =
  "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-1.5 text-small font-semibold transition-colors duration-(--duration-fast)";

/** Barre des catégories : liens simples (marche sans JavaScript), la page reste à sa place. */
function GalleryCategories({ active }: { active: GalleryCategory | null }) {
  const total = GALLERY_CATEGORIES.reduce((sum, category) => sum + galleryCategoryCount(category.slug), 0);
  const items = [{ slug: null, label: "Tout", count: total }, ...GALLERY_CATEGORIES.map((c) => ({ ...c, count: galleryCategoryCount(c.slug) }))];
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
