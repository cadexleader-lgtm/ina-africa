"use client";

import { Share2 } from "lucide-react";

import { shareOrCopy } from "@/components/site/ShareActions";
import { Button } from "@/components/ui/Button";
import { absoluteUrl } from "@/lib/site-url";

import { announce } from "./RowActions";

/** Bouton « Partager » d'une ligne de liste (contenu publié) : feuille de partage du téléphone, sinon copie du lien. */
export function ShareRowButton({ path, title }: { path: string; title: string }) {
  return (
    <Button
      size="sm"
      variant="ghost"
      iconLeft={<Share2 />}
      aria-label={`Partager : ${title}`}
      onClick={async () => {
        const result = await shareOrCopy(absoluteUrl(path), title);
        if (result === "copied") announce(`Lien copié : ${title}`);
        if (result === "failed") announce("Impossible de copier le lien.", "error");
      }}
    >
      Partager
    </Button>
  );
}
