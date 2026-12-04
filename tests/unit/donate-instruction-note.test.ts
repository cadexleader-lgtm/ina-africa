import { describe, expect, it } from "vitest";

import { DIRECT_DONATIONS } from "@/content/fr/ina-africa";
import { mobileMoneyLogo } from "@/content/payment-logos";
import { isBankCodeKey, isMotifKey, parseInstructionNote } from "@/lib/donate/instruction-note";

describe("précision d'un moyen de don hors ligne", () => {
  it("une ligne « Intitulé : valeur » devient un champ", () => {
    expect(parseInstructionNote("RIB : BJ184 01002 000121251001 87\nBIC/SWIFT : CCEIBJBJ\nMotif du virement : « Don » et votre nom.")).toEqual([
      { kind: "field", key: "RIB", value: "BJ184 01002 000121251001 87" },
      { kind: "field", key: "BIC/SWIFT", value: "CCEIBJBJ" },
      { kind: "field", key: "Motif du virement", value: "« Don » et votre nom." },
    ]);
  });

  it("comprend l'ancien format sur une ligne et garde le texte libre", () => {
    expect(parseInstructionNote("BIC/SWIFT : CCEIBJBJ · Indiquez « Don » et votre nom en motif.")).toEqual([
      { kind: "field", key: "BIC/SWIFT", value: "CCEIBJBJ" },
      { kind: "text", text: "Indiquez « Don » et votre nom en motif." },
    ]);
  });

  it("une adresse web n'est pas prise pour un champ ; vide = rien", () => {
    expect(parseInstructionNote("https://ina-africa.org")).toEqual([{ kind: "text", text: "https://ina-africa.org" }]);
    expect(parseInstructionNote(undefined)).toEqual([]);
    expect(parseInstructionNote("  \n ")).toEqual([]);
  });

  it("motif mis à part, codes bancaires copiables", () => {
    expect(isMotifKey("Motif du virement")).toBe(true);
    expect(isBankCodeKey("RIB")).toBe(true);
    expect(isBankCodeKey("BIC/SWIFT")).toBe(true);
    expect(isBankCodeKey("Agence")).toBe(false);
  });

  it("la précision officielle du virement se découpe en RIB, BIC/SWIFT et motif", () => {
    const bank = DIRECT_DONATIONS.instructions.find((item) => item.method === "bank_transfer");
    const keys = parseInstructionNote(bank?.note).map((line) => (line.kind === "field" ? line.key : line.text));
    expect(keys).toEqual(["RIB", "BIC/SWIFT", "Motif du virement"]);
  });
});

describe("logo de l'opérateur Mobile Money", () => {
  it("retrouve le logo d'après l'intitulé saisi", () => {
    expect(mobileMoneyLogo("MTN Mobile Money")?.src).toBe("/images/paiement/mtn.svg");
    expect(mobileMoneyLogo("Moov Money")?.src).toBe("/images/paiement/moov.webp");
    expect(mobileMoneyLogo("Celtiis Cash")?.src).toBe("/images/paiement/celtiis.webp");
    expect(mobileMoneyLogo("T-Money")?.key).toBe("togocel");
  });

  it("aucun logo inventé : opérateur inconnu ou sans logo = null", () => {
    expect(mobileMoneyLogo("Wave")).toBeNull();
    expect(mobileMoneyLogo("Free Money")).toBeNull();
    expect(mobileMoneyLogo("Moovement")).toBeNull();
  });
});
