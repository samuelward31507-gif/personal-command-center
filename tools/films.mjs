// Lists the films in site/assets/video/ so the site knows which frames have one. Run after adding or replacing files:  node tools/films.mjs
// Needs ffprobe (comes with ffmpeg) to read each film's real shape and length.
import { readdirSync, statSync, writeFileSync } from "node:fs"; import { execFileSync } from "node:child_process"; import { dirname, resolve } from "node:path"; import { fileURLToPath } from "node:url";
const DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../site/assets/video"), files = new Set(readdirSync(DIR)), slots = {};
const probe = f => { const s = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,width,height:format=duration", "-of", "json", DIR + "/" + f])); const v = s.streams.find(x => x.codec_type === "video"); return { w: v.width, h: v.height, d: +s.format.duration, sound: s.streams.some(x => x.codec_type === "audio") }; };
const cut = n => { const { w, h, sound } = probe(n + ".mp4"); return { w, h, sound, webm: files.has(n + ".webm"), poster: files.has(n + ".webp") }; };
for (const f of [...files].sort()) {
  const n = f.match(/^([a-z0-9-]+)\.mp4$/)?.[1]; if (!n || /-(mobile|watch)$/.test(n)) continue; slots[n] = { ...cut(n), v: Math.round(statSync(DIR + "/" + f).mtimeMs / 1000).toString(36) };
  if (files.has(n + "-mobile.mp4")) slots[n].mobile = cut(n + "-mobile"); else console.log(n + ": no " + n + "-mobile.mp4, so phones keep the working screen");
  if (files.has(n + "-watch.mp4")) slots[n].watch = probe(n + "-watch.mp4").d;
  if (slots[n].w <= slots[n].h) console.log(n + ": this one is portrait. The desktop film should be wide."); if (!slots[n].poster) console.log(n + ": no " + n + ".webp still");
}
writeFileSync(DIR + "/manifest.json", JSON.stringify({ slots }) + "\n"); console.log(Object.keys(slots).length + " films listed");
