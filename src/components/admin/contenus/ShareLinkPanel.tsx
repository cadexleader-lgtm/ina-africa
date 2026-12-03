import { ShareActions } from "@/components/site/ShareActions";

import { Panel } from "./ui";

/** Lien public d'un contenu publié (appel aux dons, projet, actualité), prêt à partager. */
export function ShareLinkPanel({ url, title }: { url: string; title: string }) {
  return (
    <Panel title="Lien à partager">
      <ShareActions url={url} title={title} />
    </Panel>
  );
}
