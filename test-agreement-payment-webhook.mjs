import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { POST } from "./app/api/stripe/agreements/route.ts";

test("agreement webhook rejects invalid and stale signatures", async () => {
  process.env.STRIPE_AGREEMENT_WEBHOOK_SECRET = "test-signing-secret";
  process.env.DATABASE_URL = "postgresql://test:test@localhost/test";
  const body = JSON.stringify({ type: "checkout.session.completed", data: { object: { payment_status: "paid" } } });
  const now = Math.floor(Date.now() / 1000);
  function send(timestamp, signedBody) {
    const signature = createHmac("sha256", process.env.STRIPE_AGREEMENT_WEBHOOK_SECRET)
      .update(`${timestamp}.${signedBody}`).digest("hex");
    return POST(new Request("https://example.test/api/stripe/agreements", {
      method: "POST", body, headers: { "stripe-signature": `t=${timestamp},v1=${signature}` },
    }));
  }
  assert.equal((await send(now, body + " ")).status, 400);
  assert.equal((await send(now - 310, body)).status, 400);
  assert.equal((await send(now, body)).status, 204);
});
