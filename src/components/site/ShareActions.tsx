"use client";

import { useState } from "react";
import { ExternalLink, Share2 } from "lucide-react";

import { CopyLinkButton } from "@/components/site/CopyLinkButton";
import { Button, LinkButton } from "@/components/ui/Button";

/** Ouvre la feuille de partage du téléphone, sinon copie le lien. Renvoie ce qui s'est passé. */
export async function shareOrCopy(url: string, title: string): Promise<"shared" | "copied" | "cancelled" | "failed"> {
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share({ title, url });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch {
    return "failed";
  }
}

/**
 * Lien public d'un contenu publié, prêt à partager : feuille de partage du
 * téléphone (WhatsApp, Facebook, SMS…), WhatsApp, Facebook, copie du lien et
 * ouverture de la page.
 */
export function ShareActions({ url, title }: { url: string; title: string }) {
  const [status, setStatus] = useState("");
  const text = `${title} ${url}`;
  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-field bg-ivory px-3 py-2 text-small break-all text-ink">{url}</p>
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          iconLeft={<Share2 />}
          onClick={async () => {
            const result = await shareOrCopy(url, title);
            setStatus(result === "copied" ? "Lien copié : collez-le où vous voulez." : result === "failed" ? "Impossible de partager : copiez le lien ci-dessus." : "");
          }}
        >
          Partager
        </Button>
        <LinkButton href={`https://wa.me/?text=${encodeURIComponent(text)}`} external size="sm" variant="secondary">
          WhatsApp
        </LinkButton>
        <LinkButton href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} external size="sm" variant="secondary">
          Facebook
        </LinkButton>
        <CopyLinkButton url={url} />
        <LinkButton href={url} external size="sm" variant="link" iconLeft={<ExternalLink />}>
          Voir la page
        </LinkButton>
      </div>
      <p role="status" className="text-small text-muted empty:hidden">
        {status}
      </p>
    </div>
  );
}
