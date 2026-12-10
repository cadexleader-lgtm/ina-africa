import { TEAM_GROUPS, type TeamGroup } from "@/lib/team";
import type { GalleryItem, TeamMember } from "@/lib/types/content";

/**
 * Range les photos publiées dans l'administration :
 *  - portrait d'un membre affiché sur le site (même image que sa fiche
 *    « Équipe ») → son instance, légende « Nom » puis « Poste » (2 lignes), dans l'ordre de l'équipe ;
 *  - autre photo du dossier « equipe/ » (membre non affiché) → « Autres membres
 *    de l'ONG », avec la légende saisie dans l'administration ;
 *  - tout le reste → « Autres photos ».
 * Aucune image n'est retirée : chaque photo publiée tombe dans un groupe.
 */
export type TeamPhotoGroup = { group: TeamGroup; label: string; items: GalleryItem[] };

export type ClassifiedGallery = {
  team: TeamPhotoGroup[];
  otherMembers: GalleryItem[];
  others: GalleryItem[];
};

const TEAM_FOLDER = "equipe/";

function imagePath(item: GalleryItem): string | null {
  return item.type === "photo" ? item.image.path : null;
}

export function classifyGalleryItems(items: GalleryItem[], members: TeamMember[]): ClassifiedGallery {
  const memberByPhoto = new Map<string, { member: TeamMember; order: number }>();
  members.forEach((member, order) => {
    if (member.photo?.path && !memberByPhoto.has(member.photo.path)) memberByPhoto.set(member.photo.path, { member, order });
  });

  const matched: { item: GalleryItem; member: TeamMember; order: number }[] = [];
  const otherMembers: GalleryItem[] = [];
  const others: GalleryItem[] = [];

  for (const item of items) {
    const path = imagePath(item);
    const match = path ? memberByPhoto.get(path) : undefined;
    if (match) {
      matched.push({ item, ...match });
    } else if (path?.startsWith(TEAM_FOLDER)) {
      otherMembers.push(item);
    } else {
      others.push(item);
    }
  }

  const team = TEAM_GROUPS.map((group) => ({
    group: group.value,
    label: group.label,
    items: matched
      .filter(({ member }) => member.group === group.value)
      .sort((a, b) => a.order - b.order)
      .map(({ item, member }) => ({ ...item, caption: `${member.fullName}\n${member.position}`, takenOn: null })),
  })).filter((group) => group.items.length > 0);

  return { team, otherMembers, others };
}

/** Nombre de portraits rangés dans « L'équipe » (instances + autres membres). */
export function teamPhotoCount(gallery: ClassifiedGallery): number {
  return gallery.team.reduce((total, group) => total + group.items.length, 0) + gallery.otherMembers.length;
}
