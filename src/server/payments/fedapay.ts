import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import type { TransactionStatus } from "@/server/payments/provider";

/**
 * FedaPay : configuration, création d'un paiement et vérification côté serveur.
 *
 * Parcours : le serveur crée la transaction chez FedaPay (clé SECRÈTE, jamais
 * envoyée au navigateur), le donateur est redirigé vers la page de paiement
 * FedaPay, puis revient sur /faire-un-don/retour/<notre référence>. Le
 * paiement est alors RELU auprès de l'API FedaPay : ni l'adresse de retour ni
 * une notification ne suffisent à le croire.
 *
 * Deux modes, déduits de la clé secrète (sk_sandbox_… / sk_live_…), sinon de
 * FEDAPAY_MODE (« live » ; tout le reste = test) :
 *  - « sandbox » : paiements de TEST, rien n'est enregistré dans la base ;
 *  - « live » : vrais dons (dons et transactions enregistrés).
 *
 * Adresses et formats : SDK officiel fedapay-node (Requestor, Transaction,
 * WebhookSignature) — https://github.com/fedapay/fedapay-node
 */

export type FedapayMode = "sandbox" | "live";

export type FedapayConfig = {
  mode: FedapayMode;
  secretKey: string;
  /** Secret des notifications (webhook), facultatif. */
  webhookSecret?: string;
};

const API_BASE: Record<FedapayMode, string> = {
  sandbox: "https://sandbox-api.fedapay.com/v1",
  live: "https://api.fedapay.com/v1",
};

const KEY = /^[A-Za-z0-9_-]{16,200}$/;
/** Identifiant d'une transaction FedaPay (nombre entier dans l'API). */
export const FEDAPAY_TRANSACTION_ID = /^[A-Za-z0-9]{1,40}$/;

function readKey(value: string | undefined): string | undefined {
  const key = value?.trim();
  return key && KEY.test(key) ? key : undefined;
}

/** Mode d'une clé : son préfixe l'emporte (une clé réelle ne marche pas sur l'API de test, et inversement). */
export function fedapayModeOf(secretKey: string, declared: string | undefined): FedapayMode {
  if (secretKey.startsWith("sk_live_")) return "live";
  if (secretKey.startsWith("sk_sandbox_")) return "sandbox";
  return declared?.trim().toLowerCase() === "live" ? "live" : "sandbox";
}

/** Configuration active, ou null si FedaPay n'est pas configuré. */
export function getFedapayConfig(): FedapayConfig | null {
  const secretKey = readKey(process.env.FEDAPAY_SECRET_KEY);
  if (!secretKey) return null;
  return {
    mode: fedapayModeOf(secretKey, process.env.FEDAPAY_MODE),
    secretKey,
    webhookSecret: readKey(process.env.FEDAPAY_WEBHOOK_SECRET),
  };
}

/** Statut FedaPay → statut de nos transactions. Seuls « approved » et « transferred » valent paiement reçu. */
export function mapFedapayStatus(value: unknown): TransactionStatus {
  const status = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (status === "approved" || status === "transferred") return "succeeded";
  if (status === "declined") return "failed";
  if (status === "canceled" || status === "cancelled") return "cancelled";
  if (status.includes("refunded")) return "refunded";
  return "pending";
}

/** Moyen de paiement (champ `mode` de FedaPay : mtn, moov, card…) → valeur enregistrée sur le don. */
export function fedapayMethodLabel(mode: unknown): string | null {
  if (typeof mode !== "string" || !mode.trim()) return null;
  const value = mode.trim().toLowerCase();
  if (value.includes("card") || value.includes("visa") || value.includes("mastercard")) return "card";
  return "mobile_money";
}

function headers(config: FedapayConfig): Record<string, string> {
  return {
    Authorization: `Bearer ${config.secretKey}`,
    "content-type": "application/json",
    accept: "application/json",
  };
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  try {
    const data: unknown = await response.json();
    return data && typeof data === "object" ? (data as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** L'API renvoie la transaction sous la clé « v1/transaction ». */
function transactionOf(body: Record<string, unknown>): Record<string, unknown> | null {
  const candidate = body["v1/transaction"] ?? body.transaction ?? (body.klass === "v1/transaction" ? body : null);
  return candidate && typeof candidate === "object" ? (candidate as Record<string, unknown>) : null;
}

function idOf(value: unknown): string | null {
  const id = typeof value === "number" && Number.isSafeInteger(value) ? String(value) : typeof value === "string" ? value.trim() : "";
  return FEDAPAY_TRANSACTION_ID.test(id) ? id : null;
}

export type FedapayCustomer = { firstname?: string; lastname?: string; email?: string };

/** Nom saisi en un seul champ → prénom + nom (FedaPay les veut séparés). */
export function splitName(fullName: string | undefined): { firstname?: string; lastname?: string } {
  const parts = (fullName ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return {};
  if (parts.length === 1) return { lastname: parts[0].slice(0, 100) };
  return { firstname: parts.slice(0, -1).join(" ").slice(0, 100), lastname: parts[parts.length - 1].slice(0, 100) };
}

export type FedapayPayment = { kind: "created"; transactionId: string; url: string } | { kind: "error" };

/**
 * Crée la transaction puis l'adresse de la page de paiement FedaPay.
 * Ne lève jamais d'exception. Si FedaPay refuse les coordonnées du donateur,
 * un second essai est fait sans elles (le donateur les saisira chez FedaPay).
 */
export async function createFedapayPayment(
  config: FedapayConfig,
  payment: { amount: number; description: string; callbackUrl: string; customer?: FedapayCustomer },
  fetcher: typeof fetch = fetch,
): Promise<FedapayPayment> {
  const base = {
    description: payment.description.slice(0, 250),
    amount: payment.amount,
    currency: { iso: "XOF" },
    callback_url: payment.callbackUrl,
  };
  const customer = payment.customer && Object.values(payment.customer).some(Boolean) ? payment.customer : undefined;

  async function create(body: Record<string, unknown>): Promise<{ status: number; transaction: Record<string, unknown> | null }> {
    const response = await fetcher(`${API_BASE[config.mode]}/transactions`, {
      method: "POST",
      headers: headers(config),
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    return { status: response.status, transaction: response.ok ? transactionOf(await readJson(response)) : null };
  }

  try {
    let created = await create(customer ? { ...base, customer } : base);
    // Coordonnées refusées (format) : nouvel essai sans elles, jamais sur un refus de clé.
    if (!created.transaction && customer && created.status >= 400 && created.status < 500 && created.status !== 401 && created.status !== 403) {
      created = await create(base);
    }
    const transactionId = idOf(created.transaction?.id);
    if (!transactionId) {
      console.error("[ina-africa] création du paiement FedaPay refusée", created.status);
      return { kind: "error" };
    }

    const tokenResponse = await fetcher(`${API_BASE[config.mode]}/transactions/${transactionId}/token`, {
      method: "POST",
      headers: headers(config),
      body: "{}",
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    const token = tokenResponse.ok ? await readJson(tokenResponse) : {};
    const url = typeof token.url === "string" ? token.url.trim() : "";
    if (!url.startsWith("https://")) {
      console.error("[ina-africa] page de paiement FedaPay indisponible", tokenResponse.status);
      return { kind: "error" };
    }
    return { kind: "created", transactionId, url };
  } catch {
    console.error("[ina-africa] FedaPay injoignable pendant la création d'un paiement");
    return { kind: "error" };
  }
}

export type FedapayVerification =
  | {
      kind: "found";
      transactionId: string;
      status: TransactionStatus;
      amount: number;
      /** Adresse de retour enregistrée chez FedaPay : relie le paiement à NOTRE référence. */
      callbackUrl: string | null;
      method: string | null;
      raw: Record<string, unknown>;
    }
  | { kind: "not_found" }
  | { kind: "error" };

/** Réponse conservée pour le support : sans les coordonnées du payeur. */
function keepForSupport(tx: Record<string, unknown>): Record<string, unknown> {
  const kept: Record<string, unknown> = {};
  for (const key of ["id", "reference", "status", "amount", "fees", "mode", "description", "callback_url", "approved_at", "declined_at", "canceled_at", "created_at"]) {
    if (key in tx) kept[key] = tx[key];
  }
  return kept;
}

/** Relit une transaction auprès de FedaPay. Ne lève jamais d'exception. */
export async function retrieveFedapayTransaction(
  config: FedapayConfig,
  transactionId: string,
  fetcher: typeof fetch = fetch,
): Promise<FedapayVerification> {
  if (!FEDAPAY_TRANSACTION_ID.test(transactionId)) return { kind: "not_found" };
  let response: Response;
  try {
    response = await fetcher(`${API_BASE[config.mode]}/transactions/${transactionId}`, {
      method: "GET",
      headers: headers(config),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    console.error("[ina-africa] FedaPay injoignable pendant la vérification d'un paiement");
    return { kind: "error" };
  }
  if (response.status === 404) return { kind: "not_found" };
  if (!response.ok) {
    console.error("[ina-africa] vérification FedaPay refusée", response.status);
    return { kind: "error" };
  }
  const tx = transactionOf(await readJson(response));
  const id = idOf(tx?.id);
  const amount = Number(tx?.amount);
  if (!tx || id !== transactionId || !Number.isSafeInteger(amount)) {
    console.error("[ina-africa] réponse FedaPay inattendue pendant la vérification");
    return { kind: "error" };
  }
  return {
    kind: "found",
    transactionId: id,
    status: mapFedapayStatus(tx.status),
    amount,
    callbackUrl: typeof tx.callback_url === "string" ? tx.callback_url : null,
    method: fedapayMethodLabel(tx.mode),
    raw: keepForSupport(tx),
  };
}

/** Chemin de retour après paiement, propre à chaque référence (FedaPay y ajoute ?id=…&status=…). */
export function fedapayReturnPath(reference: string): string {
  return `/faire-un-don/retour/${reference}`;
}

/** La transaction FedaPay a-t-elle bien été créée pour CETTE référence ? */
export function isForReference(callbackUrl: string | null, reference: string): boolean {
  if (!callbackUrl) return false;
  try {
    return new URL(callbackUrl).pathname === fedapayReturnPath(reference);
  } catch {
    return false;
  }
}

/**
 * Signature d'une notification FedaPay : en-tête « t=<horodatage>,s=<signature> »,
 * signature = HMAC-SHA256 (hexadécimal) de « <horodatage>.<contenu brut> »
 * avec le secret du webhook ; refusée au-delà de 5 minutes d'écart.
 */
export function verifyFedapaySignature(
  payload: string,
  header: string | null,
  secret: string,
  nowSeconds = Math.floor(Date.now() / 1000),
  toleranceSeconds = 300,
): boolean {
  if (!header) return false;
  let timestamp = -1;
  const signatures: string[] = [];
  for (const item of header.split(",")) {
    const [key, value] = item.split("=", 2).map((part) => part?.trim() ?? "");
    if (key === "t" && /^\d{1,12}$/.test(value)) timestamp = Number(value);
    if (key === "s" && /^[a-f0-9]{64}$/i.test(value)) signatures.push(value.toLowerCase());
  }
  if (timestamp < 0 || signatures.length === 0) return false;
  if (Math.abs(nowSeconds - timestamp) > toleranceSeconds) return false;
  const expected = createHmac("sha256", secret).update(`${timestamp}.${payload}`, "utf8").digest();
  return signatures.some((signature) => {
    const received = Buffer.from(signature, "hex");
    return received.length === expected.length && timingSafeEqual(received, expected);
  });
}
