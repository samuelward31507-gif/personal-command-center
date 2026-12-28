// Writes the one file Sam runs on his Mac: every line of scripts.json, read by ElevenLabs with his own key, zipped on his Desktop.  node tools/hero/voice/mac.js > make-voice.sh
// It needs nothing but what a Mac already has (bash, curl, zip). The key is typed in, never shown, never saved.
const S = require('./scripts.json'), V = S.voice, L = [], NEXT = ['Lawrence', 'ktkP7Nsj67dw2zcplQYt']; // ElevenLabs' own replacement for Liam, who goes away on 31 December 2026
for (const [n, c] of Object.entries(S.clips)) c.beats.forEach(([x], i) => L.push([n, String(i + 1).padStart(2, '0'), JSON.stringify({ text: x, model_id: V.model_id, voice_settings: V.voice_settings, previous_text: c.beats.slice(0, i).map(b => b[0]).join(' ').slice(-600), next_text: c.beats.slice(i + 1).map(b => b[0]).join(' ').slice(0, 600) })]));
const T = L.length, chars = Object.values(S.clips).flatMap(c => c.beats).reduce((a, b) => a + b[0].length, 0);
console.log(`#!/bin/bash
# Makes the Cinder voiceovers with your own ElevenLabs key: ${T} short lines, ${chars} characters. Safe to run again: it picks up where it stopped.
#   bash make-voice.sh            ${V.name}
#   bash make-voice.sh lawrence   ${NEXT[0]}, his replacement at ElevenLabs
API="\${CINDER_API:-https://api.elevenlabs.io}"
case "$1" in lawrence) NAME=${NEXT[0]}; ID=${NEXT[1]};; *) NAME=${V.name}; ID=${V.voice_id};; esac
OUT="$HOME/Desktop/cinder-voice-$NAME"; mkdir -p "$OUT" || exit 1
printf 'Paste your ElevenLabs API key and press Return (nothing will show): '; read -rs KEY; echo; KEY=$(printf %s "$KEY" | tr -d '[:space:]')
[ -z "$KEY" ] && { echo 'No key, so nothing was made.'; exit 1; }
N=0
line() { # clip, number, voice id, folder; the words come in as JSON
  local d="$4/$1" f b c try; f="$d/$2.mp3"; b=$(cat); mkdir -p "$d"; N=$((N+1)); [ -s "$f" ] && return 0
  for try in 1 2 3; do
    c=$(printf 'header = "xi-api-key: %s"\\n' "$KEY" | curl -sS -K - -m 90 -o "$f.part" -w '%{http_code}' -H 'Content-Type: application/json' --data-raw "$b" "$API/v1/text-to-speech/$3?output_format=${V.output_format}")
    if [ "$c" = 200 ] && [ -s "$f.part" ]; then mv "$f.part" "$f"; echo "$N of ${T}  $1 $2"; return 0; fi
    case "$c" in 429|5*|000) sleep $((try * 4));; *) break;; esac
  done
  echo; echo "ElevenLabs stopped at $1 $2 (code $c):"; head -c 400 "$f.part" 2>/dev/null; echo; rm -f "$f.part"
  [ "$c" = 401 ] && echo 'That usually means the key is wrong, or it is not allowed to use text to speech.'
  [ "$NAME" = ${V.name} ] && echo 'If it says the voice cannot be used, run the same command with the word lawrence at the end.'
  echo 'Send Claude the message above.'; exit 1
}`);
for (const [n, i, j] of L) console.log(`line ${n} ${i} "$ID" "$OUT" <<'JSON'\n${j}\nJSON`);
console.log(`cd "$HOME/Desktop" && rm -f "cinder-voice-$NAME.zip" && zip -qr "cinder-voice-$NAME.zip" "cinder-voice-$NAME" -x '*.DS_Store' && echo && echo "Done. Send Claude the file cinder-voice-$NAME.zip from your Desktop."
command -v open >/dev/null && open -R "$HOME/Desktop/cinder-voice-$NAME.zip"; true`);
