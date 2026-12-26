// Names every film frame on the site in site/assets/video/manifest.json, with the page it is on and its film if there is one.
// Run after adding or replacing files, or after adding a frame to a page:  node tools/films.mjs
// Needs ffprobe (comes with ffmpeg) to read each film's real shape and length.
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs"; import { execFileSync } from "node:child_process"; import { createHash } from "node:crypto"; import { dirname, resolve } from "node:path"; import { fileURLToPath } from "node:url";
const DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../site/assets/video"), files = new Set(readdirSync(DIR)), slots = {};
const SITE = resolve(DIR, "../.."), pages = readdirSync(SITE, { recursive: true }).map(String).filter(f => /^(sites\/)?[a-z0-9-]+\.html$/.test(f)), stop = m => { console.error(m); process.exit(1); };
for (const f of pages.sort((a, b) => (b === "index.html") - (a === "index.html") || a.localeCompare(b))) for (const m of readFileSync(SITE + "/" + f, "utf8").matchAll(/data-video-slot="([^"]+)"/g)) {
  const page = "/" + f.replace(/\.html$/, "").replace(/(^|\/)index$/, ""); if (slots[m[1]]) stop(`${m[1]} is on ${slots[m[1]].page} and ${page}. Every frame needs its own film.`); slots[m[1]] = { page };
}
const seen = {}, probe = f => { const s = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,width,height:format=duration", "-of", "json", DIR + "/" + f])); const v = s.streams.find(x => x.codec_type === "video"); return { w: v.width, h: v.height, d: +s.format.duration, sound: s.streams.some(x => x.codec_type === "audio") }; };
const cut = n => { const { w, h, sound } = probe(n + ".mp4"); return { w, h, sound, webm: files.has(n + ".webm"), poster: files.has(n + ".webp") }; };
for (const f of [...files].sort()) {
  const n = f.match(/^([a-z0-9-]+)\.mp4$/)?.[1]; if (!n || /-(mobile|watch)$/.test(n)) continue; if (!slots[n]) { console.log(n + ": no frame on the site has this name"); continue; }
  const h = createHash("md5").update(readFileSync(DIR + "/" + f)).digest("hex"); if (seen[h]) stop(`${n} and ${seen[h]} are the same film.`); seen[h] = n; Object.assign(slots[n], cut(n), { v: Math.round(statSync(DIR + "/" + f).mtimeMs / 1000).toString(36) });
  if (files.has(n + "-mobile.mp4")) slots[n].mobile = cut(n + "-mobile"); else console.log(n + ": no " + n + "-mobile.mp4, so phones keep the working screen");
  if (files.has(n + "-watch.mp4")) slots[n].watch = probe(n + "-watch.mp4").d;
  if (slots[n].w <= slots[n].h) console.log(n + ": this one is portrait. The desktop film should be wide."); if (!slots[n].poster) console.log(n + ": no " + n + ".webp still");
}
writeFileSync(DIR + "/manifest.json", JSON.stringify({ slots }, null, 1) + "\n"); console.log(Object.keys(slots).length + " frames named, " + Object.values(slots).filter(s => s.w).length + " with a film file");
