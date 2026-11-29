import { FEDAPAY_TRANSACTION_ID, getFedapayConfig, verifyFedapaySignature } from "@/server/payments/fedapay";
import { reconcileFedapayPayment } from "@/server/payments/reconcile";
import { getFormsBackend } from "@/server/security/forms-backend";

/**
 * Notifications (webhook) de FedaPay : POST /api/paiements/fedapay
 *
 *  1. authentifiée par l'en-tête de signature (x-fedapay-signature :
 *     « t=…,s=… », HMAC-SHA256 avec FEDAPAY_WEBHOOK_SECRET, 5 min max) ;
 *  2. son contenu n'est PAS cru : on n'en garde que l'identifiant FedaPay de
 *     la transaction, on retrouve NOTRE transaction par cet identifiant, puis
 *     le paiement est relu chez FedaPay (reconcileFedapayPayment) ;
 *  3. mode test : rien n'est enregistré, la notification est simplement acquittée.
 */

const MAX_BODY = 50_000;

function json(status: number, body: Record<string, unknown>) {
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}

function transactionIdOf(payload: Record<string, unknown>): string {
  const object = payload.object && typeof payload.object === "object" ? (payload.object as Record<string, unknown>) : {};
  const entity = typeof payload.entity === "string" ? payload.entity : typeof object.klass === "string" ? object.klass : "";
  if (entity && !entity.includes("transaction")) return "";
  const raw = payload.object_id ?? object.id;
  const id = typeof raw === "number" ? String(raw) : typeof raw === "string" ? raw.trim() : "";
  return FEDAPAY_TRANSACTION_ID.test(id) ? id : "";
}

export async function POST(request: Request) {
  const config = getFedapayConfig();
  if (!config?.webhookSecret) return json(503, { ok: false });

  const raw = await request.text();
  if (raw.length > MAX_BODY) return json(413, { ok: false });
  if (!verifyFedapaySignature(raw, request.headers.get("x-fedapay-signature"), config.webhookSecret)) {
    return json(401, { ok: false });
  }

  let payload: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object") payload = parsed as Record<string, unknown>;
  } catch {
    return json(200, { ok: true, ignored: "body" });
  }

  const backend = getFormsBackend();
  if (config.mode !== "live" || !backend) return json(200, { ok: true, ignored: "mode" });

  const transactionId = transactionIdOf(payload);
  if (!transactionId) return json(200, { ok: true, ignored: "object" });

  const { data: tx, error } = await backend.db
    .from("payment_transactions")
    .select("merchant_reference")
    .eq("provider", "fedapay")
    .eq("provider_transaction_id", transactionId)
    .maybeSingle<{ merchant_reference: string }>();
  if (error) return json(503, { ok: false });
  if (!tx) return json(200, { ok: true, ignored: "unknown" });

  const outcome = await reconcileFedapayPayment(backend, config, tx.merchant_reference);
  // Erreur passagère (FedaPay ou base injoignable) : 503 pour que FedaPay réessaie.
  if (outcome === "error") return json(503, { ok: false });
  return json(200, { ok: true, outcome });
}
