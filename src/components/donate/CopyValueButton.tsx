"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { DONATE_TEXT } from "@/content/fr/forms";

type CopiedField = "number" | "iban" | "code";

/**
 * Copie un numéro Mobile Money, un IBAN ou un code bancaire dans le
 * presse-papiers, annoncé aux lecteurs d'écran. `compact` : libellé visible
 * court (« Copier »), l'intitulé complet reste dans aria-label.
 */
export function CopyValueButton({
  value,
  label,
  field = "number",
  compact = false,
}: {
  value: string;
  label: string;
  field?: CopiedField;
  compact?: boolean;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const D = DONATE_TEXT.offline;
  const O = {
    number: { copy: D.copy, copied: D.copied, announce: D.copiedAnnounce, failed: D.copyFailed },
    iban: { copy: D.copyIban, copied: D.copiedIban, announce: D.copiedIbanAnnounce, failed: D.copyIbanFailed },
    code: { copy: D.copyShort, copied: D.copiedShort, announce: D.copiedGeneric, failed: D.copyGenericFailed },
  }[field];

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.setTimeout(() => setState("idle"), 2500);
  }

  const copied = state === "copied";
  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        onClick={copy}
        aria-label={`${O.copy} : ${label}`}
        iconLeft={copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        className="shrink-0"
      >
        {compact ? (copied ? D.copiedShort : D.copyShort) : copied ? O.copied : O.copy}
      </Button>
      <span role="status" className="sr-only">
        {copied ? O.announce : state === "failed" ? O.failed : ""}
      </span>
    </>
  );
}
