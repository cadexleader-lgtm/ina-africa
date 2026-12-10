import { describe, expect, it } from "vitest";

import { classifyGalleryItems, teamPhotoCount } from "@/lib/gallery-classify";
import type { GalleryItem, TeamMember } from "@/lib/types/content";

const photo = (id: string, path: string, caption: string | null = null): GalleryItem => ({
  id,
  type: "photo",
  image: { path, alt: "Portrait" },
  caption,
  takenOn: "2026-11-26",
});

const member = (fullName: string, position: string, group: TeamMember["group"], path: string | null): TeamMember => ({
  id: fullName,
  fullName,
  position,
  group,
  bio: null,
  photo: path ? { path, alt: fullName } : null,
});

const team = [
  member("DJOSSOU Wilfried", "Président fondateur", "conseil_administration", "equipe/2026/11/a.webp"),
  member("AGBAHOUNDO Wilfrid", "Secrétaire général", "conseil_administration", "equipe/2026/11/b.webp"),
  member("CHETAN Biwegnon Raoul", "Président du conseil de surveillance", "conseil_surveillance", "equipe/2026/11/c.webp"),
  member("HOUNDO Koffi Zacharie", "Information et porte-parole", "conseil_communication", null),
];

describe("classement des photos de la galerie", () => {
  it("chaque portrait va dans l'instance de son membre, dans l'ordre de l'équipe, avec nom et poste", () => {
    const gallery = classifyGalleryItems(
      [photo("1", "equipe/2026/11/c.webp"), photo("2", "equipe/2026/11/b.webp"), photo("3", "equipe/2026/11/a.webp")],
      team,
    );
    expect(gallery.team.map((group) => group.group)).toEqual(["conseil_administration", "conseil_surveillance"]);
    expect(gallery.team[0]!.items.map((item) => item.caption)).toEqual([
      "DJOSSOU Wilfried\nPrésident fondateur",
      "AGBAHOUNDO Wilfrid\nSecrétaire général",
    ]);
    expect(gallery.team[0]!.items[0]!.takenOn).toBeNull();
  });

  it("aucune photo perdue : portraits non reliés et autres photos ont leur groupe", () => {
    const items = [
      photo("1", "equipe/2026/11/a.webp"),
      photo("2", "equipe/2026/11/inconnu.webp", "Membre de l'ONG"),
      photo("3", "galerie/2026/12/remise.webp"),
      { id: "4", type: "video" as const, provider: "youtube" as const, url: "https://youtu.be/x", poster: null, caption: null, takenOn: null },
    ];
    const gallery = classifyGalleryItems(items, team);
    expect(gallery.otherMembers.map((item) => item.id)).toEqual(["2"]);
    expect(gallery.others.map((item) => item.id)).toEqual(["3", "4"]);
    expect(teamPhotoCount(gallery) + gallery.others.length).toBe(items.length);
  });
});
