import { createHmac } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  createFedapayPayment,
  fedapayModeOf,
  getFedapayConfig,
  isForReference,
  mapFedapayStatus,
  retrieveFedapayTransaction,
  splitName,
  verifyFedapaySignature,
  type FedapayConfig,
} from "@/server/payments/fedapay";
import { reconcileFedapayPayment } from "@/server/payments/reconcile";
import type { FormsBackend } from "@/server/security/forms-backend";

const REFERENCE = "AbCdEfGhIjKlMnOpQrStUvWxYz012345";
const CALLBACK = `https://ina-africa.org/faire-un-don/retour/${REFERENCE}`;
const sandbox: FedapayConfig = { mode: "sandbox", secretKey: "sk_sandbox_0123456789abcdef" };
const live: FedapayConfig = { mode: "live", secretKey: "sk_live_0123456789abcdef" };

function replies(...responses: [number, unknown][]): typeof fetch {
  const fn = vi.fn();
  for (const [status, body] of responses) fn.mockResolvedValueOnce(new Response(JSON.stringify(body), { status }));
  return fn as unknown as typeof fetch;
}

function transaction(fields: Record<string, unknown>) {
  return { "v1/transaction": { klass: "v1/transaction", id: 42, amount: 5000, status: "pending", callback_url: CALLBACK, ...fields } };
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("configuration FedaPay", () => {
  it("aucune clé : FedaPay n'est pas proposé", () => {
    vi.stubEnv("FEDAPAY_SECRET_KEY", "");
    expect(getFedapayConfig()).toBeNull();
  });

  it("le préfixe de la clé décide du mode, sinon FEDAPAY_MODE (test par défaut)", () => {
    expect(fedapayModeOf("sk_live_abc", undefined)).toBe("live");
    expect(fedapayModeOf("sk_sandbox_abc", "live")).toBe("sandbox");
    expect(fedapayModeOf("cle_sans_prefixe", "live")).toBe("live");
    expect(fedapayModeOf("cle_sans_prefixe", undefined)).toBe("sandbox");
    vi.stubEnv("FEDAPAY_SECRET_KEY", " sk_sandbox_0123456789abcdef ");
    expect(getFedapayConfig()).toMatchObject({ mode: "sandbox", secretKey: "sk_sandbox_0123456789abcdef" });
  });

  it("refuse une clé mal formée", () => {
    vi.stubEnv("FEDAPAY_SECRET_KEY", "pas une clé !");
    expect(getFedapayConfig()).toBeNull();
  });
});

describe("statuts et noms", () => {
  it("seuls approved et transferred valent paiement reçu", () => {
    expect(mapFedapayStatus("approved")).toBe("succeeded");
    expect(mapFedapayStatus("transferred")).toBe("succeeded");
    expect(mapFedapayStatus("declined")).toBe("failed");
    expect(mapFedapayStatus("canceled")).toBe("cancelled");
    expect(mapFedapayStatus("approved_partially_refunded")).toBe("refunded");
    expect(mapFedapayStatus("pending")).toBe("pending");
    expect(mapFedapayStatus(undefined)).toBe("pending");
  });

  it("sépare prénom et nom", () => {
    expect(splitName("Awa Marie DOSSOU")).toEqual({ firstname: "Awa Marie", lastname: "DOSSOU" });
    expect(splitName("Koffi")).toEqual({ lastname: "Koffi" });
    expect(splitName(undefined)).toEqual({});
  });

  it("relie le paiement à sa référence par l'adresse de retour", () => {
    expect(isForReference(CALLBACK, REFERENCE)).toBe(true);
    expect(isForReference(`${CALLBACK}?id=42&status=approved`, REFERENCE)).toBe(true);
    expect(isForReference("https://ina-africa.org/faire-un-don/retour/AUTRE", REFERENCE)).toBe(false);
    expect(isForReference(null, REFERENCE)).toBe(false);
  });
});

describe("création d'un paiement", () => {
  it("crée la transaction puis la page de paiement, avec la clé secrète", async () => {
    const fetcher = replies([200, transaction({})], [200, { token: "TOKEN", url: "https://process.fedapay.com/TOKEN" }]);
    const result = await createFedapayPayment(
      sandbox,
      { amount: 5000, description: "Don à INA-AFRICA", callbackUrl: CALLBACK, customer: { lastname: "DOSSOU", email: "a@b.bj" } },
      fetcher,
    );
    expect(result).toEqual({ kind: "created", transactionId: "42", url: "https://process.fedapay.com/TOKEN" });
    const calls = vi.mocked(fetcher).mock.calls;
    expect(calls[0]![0]).toBe("https://sandbox-api.fedapay.com/v1/transactions");
    expect((calls[0]![1]?.headers as Record<string, string>).Authorization).toBe(`Bearer ${sandbox.secretKey}`);
    expect(JSON.parse(String(calls[0]![1]?.body))).toEqual({
      description: "Don à INA-AFRICA",
      amount: 5000,
      currency: { iso: "XOF" },
      callback_url: CALLBACK,
      customer: { lastname: "DOSSOU", email: "a@b.bj" },
    });
    expect(calls[1]![0]).toBe("https://sandbox-api.fedapay.com/v1/transactions/42/token");
  });

  it("réessaie sans les coordonnées si FedaPay les refuse", async () => {
    const fetcher = replies([422, { message: "invalid" }], [200, transaction({})], [200, { url: "https://process.fedapay.com/T" }]);
    const result = await createFedapayPayment(sandbox, { amount: 5000, description: "Don", callbackUrl: CALLBACK, customer: { email: "x" } }, fetcher);
    expect(result).toMatchObject({ kind: "created" });
    expect(JSON.parse(String(vi.mocked(fetcher).mock.calls[1]![1]?.body))).not.toHaveProperty("customer");
  });

  it("clé refusée ou page de paiement absente : échec, sans exception", async () => {
    expect(await createFedapayPayment(live, { amount: 5000, description: "Don", callbackUrl: CALLBACK }, replies([401, {}]))).toEqual({ kind: "error" });
    expect(
      await createFedapayPayment(live, { amount: 5000, description: "Don", callbackUrl: CALLBACK }, replies([200, transaction({})], [200, { url: "http://x" }])),
    ).toEqual({ kind: "error" });
    const broken = vi.fn(async () => {
      throw new Error("réseau");
    }) as unknown as typeof fetch;
    expect(await createFedapayPayment(live, { amount: 5000, description: "Don", callbackUrl: CALLBACK }, broken)).toEqual({ kind: "error" });
  });
});

describe("vérification d'un paiement", () => {
  it("relit la transaction sur l'API réelle", async () => {
    const fetcher = replies([200, transaction({ status: "approved", mode: "mtn" })]);
    const result = await retrieveFedapayTransaction(live, "42", fetcher);
    expect(result).toMatchObject({ kind: "found", status: "succeeded", amount: 5000, method: "mobile_money", callbackUrl: CALLBACK });
    expect(vi.mocked(fetcher).mock.calls[0]![0]).toBe("https://api.fedapay.com/v1/transactions/42");
  });

  it("introuvable, réponse incohérente ou identifiant invalide", async () => {
    expect(await retrieveFedapayTransaction(live, "42", replies([404, {}]))).toEqual({ kind: "not_found" });
    expect(await retrieveFedapayTransaction(live, "42", replies([200, transaction({ id: 7 })]))).toEqual({ kind: "error" });
    expect(await retrieveFedapayTransaction(live, "../x", replies([200, {}]))).toEqual({ kind: "not_found" });
  });
});

describe("signature des notifications", () => {
  const secret = "wh_sandbox_secret_0123456789";
  const payload = JSON.stringify({ entity: "transaction", object_id: 42 });
  const sign = (t: number, body = payload) => createHmac("sha256", secret).update(`${t}.${body}`).digest("hex");

  it("accepte une signature valide et récente", () => {
    expect(verifyFedapaySignature(payload, `t=1000,s=${sign(1000)}`, secret, 1100)).toBe(true);
  });

  it("refuse une signature fausse, ancienne ou absente", () => {
    expect(verifyFedapaySignature(payload, `t=1000,s=${sign(1000, "{}")}`, secret, 1100)).toBe(false);
    expect(verifyFedapaySignature(payload, `t=1000,s=${sign(1000)}`, secret, 2000)).toBe(false);
    expect(verifyFedapaySignature(payload, null, secret, 1100)).toBe(false);
    expect(verifyFedapaySignature(payload, "t=1000", secret, 1100)).toBe(false);
  });
});

describe("rapprochement d'un vrai paiement FedaPay avec le don", () => {
  function fakeBackend(tx: Record<string, unknown> | null) {
    const rpc = vi.fn(async () => ({ data: "ok", error: null }));
    const query = { select: () => query, eq: () => query, maybeSingle: async () => ({ data: tx, error: null }) };
    return { backend: { db: { from: () => query, rpc }, env: {} } as unknown as FormsBackend, rpc };
  }
  const pendingTx = { id: "tx-1", status: "pending", amount: 5000, provider: "fedapay", provider_transaction_id: "42" };

  it("confirme un paiement approuvé au bon montant", async () => {
    const { backend, rpc } = fakeBackend(pendingTx);
    expect(await reconcileFedapayPayment(backend, live, REFERENCE, replies([200, transaction({ status: "approved", mode: "moov" })]))).toBe("succeeded");
    expect(rpc).toHaveBeenCalledWith(
      "confirm_payment_transaction",
      expect.objectContaining({ p_transaction_id: "tx-1", p_provider_transaction_id: "42", p_amount: 5000, p_payment_method: "mobile_money" }),
    );
  });

  it("refuse un autre montant ou une autre référence", async () => {
    const { backend, rpc } = fakeBackend(pendingTx);
    expect(await reconcileFedapayPayment(backend, live, REFERENCE, replies([200, transaction({ status: "approved", amount: 100 })]))).toBe("error");
    expect(
      await reconcileFedapayPayment(backend, live, REFERENCE, replies([200, transaction({ status: "approved", callback_url: "https://x.org/autre" })])),
    ).toBe("error");
    expect(rpc).not.toHaveBeenCalled();
  });

  it("clôt la transaction si FedaPay a refusé le paiement", async () => {
    const { backend, rpc } = fakeBackend(pendingTx);
    expect(await reconcileFedapayPayment(backend, live, REFERENCE, replies([200, transaction({ status: "declined" })]))).toBe("failed");
    expect(rpc).toHaveBeenCalledWith("fail_payment_transaction", expect.objectContaining({ p_transaction_id: "tx-1", p_status: "failed" }));
  });

  it("jamais en mode test, ni pour une transaction d'un autre prestataire", async () => {
    const { backend } = fakeBackend({ ...pendingTx, provider: "kkiapay" });
    expect(await reconcileFedapayPayment(backend, sandbox, REFERENCE)).toBe("error");
    expect(await reconcileFedapayPayment(backend, live, REFERENCE)).toBe("not_found");
  });
});
