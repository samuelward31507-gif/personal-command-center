// Inbox rotation: caps, warm-up, who sent what, which inbox goes next.
import assert from "node:assert/strict";
import { senderOf, countSends, pickInbox, mainOf, PER_INBOX_CAP } from "./lib/gmail-accounts.ts";
let n = 0; const ok = f => { f(); n++; };
const NOW = Date.parse("2026-11-20T12:00:00Z"), D = 86400000;
const main = { email: "sam@cinder.com", refresh_token_enc: "x", connected_at: "2026-11-01T00:00:00Z", ramp: false, is_main: true };
const a = { email: "sam@trycinder.com", refresh_token_enc: "x", connected_at: new Date(NOW - 2 * D).toISOString(), ramp: true, is_main: false };
const b = { email: "sam@getcinder.com", refresh_token_enc: "x", connected_at: new Date(NOW - 22 * D).toISOString(), ramp: true, is_main: false };
ok(() => assert.equal(senderOf("Email sent: intro via Gmail\nSubject: x\nThread: t\nFrom: Sam@TryCinder.com"), "sam@trycinder.com"));
ok(() => assert.equal(senderOf("Email sent: intro via Gmail\nSubject: x"), null));
const sent = countSends(["Email sent: intro via Gmail", "Email sent: intro via Gmail\nFrom: sam@trycinder.com"], [main, a, b]);
ok(() => assert.equal(sent.get("sam@cinder.com"), 1, "old logs belong to the main inbox"));
ok(() => assert.equal(sent.get("sam@trycinder.com"), 1));
ok(() => assert.equal(pickInbox([main, a, b], sent, NOW).email, "sam@getcinder.com", "most room left"));
ok(() => assert.equal(pickInbox([main, { ...b, is_main: false }], new Map([["sam@cinder.com", 0], ["sam@getcinder.com", 0]]), NOW).email, "sam@getcinder.com", "tie spares the main inbox"));
ok(() => assert.equal(pickInbox([main, a], new Map([["sam@cinder.com", 40], ["sam@trycinder.com", 40]]), NOW), null, "everyone at cap"));
ok(() => assert.equal(mainOf([a, main]).email, "sam@cinder.com"));
ok(() => assert.equal(pickInbox([a], new Map([[a.email, 10]]))?.email, a.email, "new inbox still available after ten sends"));
console.log(`Inbox rotation checks passed (${n} assertions).`);

{
  const { tally } = await import("./lib/gmail-accounts.ts");
  const t = tally([{ notes: "Email sent: intro via Gmail", sent_by: null }, { notes: "Email bounced: x", sent_by: "Email sent: intro via Gmail" }, { notes: "Email sent: intro via Gmail", sent_by: null }], "a@x.com", [{ email: "a@x.com" }]).get("a@x.com");
  assert.deepEqual(t, { sent: 2, bounced: 1 }, "bounce statistics still track the sender");
  console.log("Bounce reporting verified.");
}
