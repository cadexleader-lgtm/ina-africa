/**
 * « Précision » d'un moyen de don hors ligne (saisie dans l'administration),
 * découpée pour l'affichage : chaque ligne « Intitulé : valeur » devient un
 * champ (RIB, BIC/SWIFT, motif…), le reste reste du texte. L'ancien format
 * sur une seule ligne, « A : x · B : y », est aussi compris.
 */
export type NoteLine = { kind: "field"; key: string; value: string } | { kind: "text"; text: string };

// Intitulé court sans « : », puis « : » suivi d'une espace (une adresse https:// reste du texte).
const FIELD = /^([^:]{1,40}?)\s*:\s+(\S.*)$/;

export function parseInstructionNote(note: string | null | undefined): NoteLine[] {
  if (!note) return [];
  return note
    .split(/\n+/)
    .flatMap((line) => line.split(/\s+·\s+/))
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part): NoteLine => {
      const match = FIELD.exec(part);
      return match ? { kind: "field", key: match[1].trim(), value: match[2].trim() } : { kind: "text", text: part };
    });
}

/** Le motif à indiquer sur le virement : mis en avant à part. */
export function isMotifKey(key: string): boolean {
  return /^motif/i.test(key);
}

/** Codes bancaires que le donateur recopie : proposés avec un bouton « Copier ». */
export function isBankCodeKey(key: string): boolean {
  return /\b(rib|bic|swift|iban|compte)\b/i.test(key);
}
