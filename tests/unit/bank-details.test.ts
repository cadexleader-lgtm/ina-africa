import { describe, expect, it } from "vitest";

import { DIRECT_DONATIONS } from "@/content/fr/ina-africa";

/** Contrôle ISO 13616 (mod 97) : une faute de frappe dans l'IBAN fait échouer le test. */
function isValidIban(value: string): boolean {
  const iban = value.replace(/\s+/g, "").toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(iban)) return false;
  const digits = (iban.slice(4) + iban.slice(0, 4)).replace(/[A-Z]/g, (letter) => String(letter.charCodeAt(0) - 55));
  let rest = 0;
  for (const digit of digits) rest = (rest * 10 + Number(digit)) % 97;
  return rest === 1;
}

describe("coordonnées bancaires de l'ONG", () => {
  const banks = DIRECT_DONATIONS.instructions.filter((item) => item.method === "bank_transfer");

  it("un virement bancaire est proposé, au nom de INA-AFRICA", () => {
    expect(banks).toHaveLength(1);
    expect(banks[0]).toMatchObject({ holder: "INA-AFRICA", label: "BANGE BANK Bénin" });
  });

  it("IBAN béninois complet (28 caractères) et clé de contrôle valide", () => {
    const iban = banks[0]!.number.replace(/\s+/g, "");
    expect(iban).toHaveLength(28);
    expect(iban.startsWith("BJ")).toBe(true);
    expect(isValidIban(iban)).toBe(true);
  });

  it("l'IBAN reprend exactement le RIB affiché en précision", () => {
    const rib = banks[0]!.note.match(/^RIB : ([A-Z0-9 ]+)$/m)?.[1]?.replace(/\s+/g, "");
    expect(rib).toBe("BJ1840100200012125100187");
    expect(banks[0]!.number.replace(/\s+/g, "").slice(4)).toBe(rib);
  });

  it("BIC/SWIFT de BANGE BANK Bénin", () => {
    expect(banks[0]!.note).toMatch(/^BIC\/SWIFT : CCEIBJBJ$/m);
  });

  it("le contrôle repère une faute de frappe", () => {
    expect(isValidIban("BJ66 BJ18 4010 0200 0121 2510 0178")).toBe(false);
  });
});
