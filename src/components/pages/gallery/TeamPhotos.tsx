import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { MediaGallery } from "@/components/pages/gallery/MediaGallery";
import { teamPhotoCount, type ClassifiedGallery } from "@/lib/gallery-classify";

/** Portraits des membres, rangés par instance ; légende « Nom » puis « Poste ». */
export function TeamPhotos({ gallery }: { gallery: ClassifiedGallery }) {
  if (teamPhotoCount(gallery) === 0) return null;
  const groups: { key: string; label: string; items: ClassifiedGallery["others"] }[] = gallery.team.map((group) => ({
    key: group.group,
    label: group.label,
    items: group.items,
  }));
  if (gallery.otherMembers.length > 0) groups.push({ key: "autres-membres", label: "Autres membres de l'ONG", items: gallery.otherMembers });
  return (
    <Section labelledBy="galerie-equipe">
      <Container>
        <h2 id="galerie-equipe" className="text-h2">
          L&apos;équipe en photos
        </h2>
        <p className="mt-3 max-w-measure text-lead text-muted">Les membres de INA-AFRICA, rangés par instance et par poste.</p>
        <div className="mt-10 flex flex-col gap-14">
          {groups.map((group) => (
            <section key={group.key} aria-labelledby={`equipe-${group.key}`} className="flex flex-col gap-5">
              <h3 id={`equipe-${group.key}`} className="flex items-center gap-3 border-b border-line pb-3 text-h3">
                <span aria-hidden="true" className="h-1 w-8 shrink-0 rounded-full bg-gold" />
                {group.label} <span className="text-body font-normal text-muted">· {group.items.length}</span>
              </h3>
              <MediaGallery items={group.items} portraits />
            </section>
          ))}
        </div>
      </Container>
    </Section>
  );
}

/** Photos publiées dans l'administration qui ne sont pas des portraits de l'équipe. */
export function OtherPhotos({ items }: { items: ClassifiedGallery["others"] }) {
  if (items.length === 0) return null;
  return (
    <Section tone="ivory" labelledBy="galerie-autres">
      <Container>
        <h2 id="galerie-autres" className="text-h2">
          Autres photos
        </h2>
        <MediaGallery items={items} className="mt-10" />
      </Container>
    </Section>
  );
}
