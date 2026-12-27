// Short addresses for review links: /m/little-italy-7hk3m9q. The real token is worked out from the address with a server secret,
// so nothing that opens a page is stored, and guessing means guessing seven random characters on one business's name.
import { createHmac, randomInt } from "node:crypto";

const LETTERS = "23456789abcdefghjkmnpqrstuvwxyz"; // no 0, 1, i, l or o, so it can be read out loud
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*-[2-9a-hjkmnp-z]{7}$/;
const secret = () => process.env.NEON_AUTH_COOKIE_SECRET?.trim() || "";
export const isSlug = (v: unknown): v is string => typeof v === "string" && v.length <= 60 && SLUG.test(v);

export function newSlug(business: string): string {
  const name = business.normalize("NFKD").replace(/[\u0300-\u036f'’]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 32).replace(/-+$/, "") || "site";
  return `${name}-${Array.from({ length: 7 }, () => LETTERS[randomInt(LETTERS.length)]).join("")}`;
}
/** The same shape as every other link token, so the rest of the code can't tell the difference. */
export function slugToken(slug: string, key = secret()): string {
  if (key.length < 16) throw new Error("NEON_AUTH_COOKIE_SECRET is needed for short links.");
  return createHmac("sha256", key).update("cinder-review-link:" + slug).digest("base64url");
}
