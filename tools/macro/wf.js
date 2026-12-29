/* The hero: one workflow, running. Built the way a workflow builder draws it: cards with a title and a line of real detail,
   ports, elbowed connectors, a status that goes Running then Completed as each step finishes. One accent: the green of "done". */
const ICO = require('./phosphor.json');
const ph = n => { const d = ICO['r:' + n]; if (!d) throw Error('no icon ' + n); return `<svg class="ph" viewBox="0 0 256 256" aria-hidden="true">${d}</svg>`; };
const W = 236, H = 78, R = 14;
/* id, icon, title, detail, then where it sits on the wide stage and on the narrow one (null = not shown) */
const NODES = [
  ['call', 'phone-x', 'Missed call', '9:42 PM. No voicemail left.', [16, 44], [0, 34]],
  ['text', 'chat-circle-text', 'Text back', '&ldquo;Hey, it&rsquo;s [Business]. Sorry we missed you. What can we help with?&rdquo;', [322, 44], [0, 158]],
  ['ask', 'question', 'Answer questions', 'In your words, at any hour.', [628, 44], [0, 282]],
  ['if', 'git-branch', 'Ready to book?', 'Offer two open times', [16, 236], [0, 406]],
  ['book', 'calendar-check', 'Job booked', 'Thu 9:00 AM, on your calendar', [322, 222], [0, 530]],
  ['later', 'clock-counter-clockwise', 'Follow up', 'Check back tomorrow morning', [322, 336], null],
  ['remind', 'bell', 'Send reminder', 'Wed 6:00 PM, the night before', [628, 222], [0, 654]]];
const IFH = 118; // the If card is taller: it has two ways out
/* a path through waypoints with rounded corners */
function route(p, r = 14) {
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 1; i < p.length - 1; i++) { const [x0, y0] = p[i - 1], [x, y] = p[i], [x1, y1] = p[i + 1], a = Math.min(r, Math.hypot(x - x0, y - y0) / 2, Math.hypot(x1 - x, y1 - y) / 2), ux = Math.sign(x - x0), uy = Math.sign(y - y0), vx = Math.sign(x1 - x), vy = Math.sign(y1 - y); d += ` L${x - ux * a} ${y - uy * a} Q${x} ${y} ${x + vx * a} ${y + vy * a}`; }
  const e = p[p.length - 1]; return d + ` L${e[0]} ${e[1]}`;
}
const head = (p) => { const [x, y] = p[p.length - 1], [x0, y0] = p[p.length - 2], h = x !== x0, s = h ? Math.sign(x - x0) : Math.sign(y - y0); return h ? `M${x - 6 * s} ${y - 5} L${x} ${y} L${x - 6 * s} ${y + 5}` : `M${x - 5} ${y - 6 * s} L${x} ${y} L${x + 5} ${y - 6 * s}`; };
function stage(wide) {
  const k = wide ? 4 : 5, at = {}, shown = NODES.filter(n => n[k]); shown.forEach(n => at[n[0]] = n[k]);
  const SW = wide ? 880 : 300, SH = wide ? 430 : 746, w = wide ? W : 300, hh = id => id === 'if' && wide ? IFH : H;
  const right = id => [at[id][0] + w, at[id][1] + H / 2], left = id => [at[id][0], at[id][1] + H / 2], bottom = id => [at[id][0] + w / 2, at[id][1] + hh(id)], top = id => [at[id][0] + w / 2, at[id][1]];
  /* the run: [from, to, waypoints, live?] in order */
  const E = wide ? [
    ['call', 'text', [right('call'), left('text')], 1], ['text', 'ask', [right('text'), left('ask')], 1],
    ['ask', 'if', [right('ask'), [872, 83], [872, 180], [4, 180], [4, 275], left('if')], 1],
    ['if', 'book', [[at.if[0] + w, at.if[1] + 68], [286, 304], [286, 261], left('book')], 1],
    ['if', 'later', [[at.if[0] + w, at.if[1] + 96], [286, 332], [286, 375], left('later')], 0],
    ['book', 'remind', [right('book'), left('remind')], 1]]
    : [['call', 'text'], ['text', 'ask'], ['ask', 'if'], ['if', 'book'], ['book', 'remind']].map(e => [e[0], e[1], [bottom(e[0]), top(e[1])], 1]);
  const order = ['call', 'text', 'ask', 'if', 'book', 'remind'], T = 1.25, D = order.length * T + 3.2, pc = s => (s / D * 100).toFixed(2) + '%', c = wide ? 'w' : 'n';
  let css = '', svg = '', html = '';
  for (const [i, e] of E.entries()) {
    const d = route(e[2]), hd = head(e[2]);
    svg += `<path class="wf-e" d="${d}"/><path class="wf-e" d="${hd}"/>`;
    if (e[3]) { const s = order.indexOf(e[0]) * T + T * .78; svg += `<path class="wf-g g-${c}${i}" pathLength="1" d="${d}"/><path class="wf-h g-${c}${i}h" d="${hd}"/>`;
      css += `@keyframes g-${c}${i}{0%,${pc(s)}{stroke-dashoffset:1;opacity:1}${pc(s + T * .24)},92%{stroke-dashoffset:0;opacity:1}97%,100%{stroke-dashoffset:0;opacity:0}}@keyframes g-${c}${i}h{0%,${pc(s + T * .2)}{opacity:0}${pc(s + T * .26)},92%{opacity:1}97%,100%{opacity:0}}`; }
  }
  for (const n of shown) {
    const [id, ic, title, detail] = n, [x, y] = at[id], h = hh(id), live = order.includes(id), s = order.indexOf(id) * T;
    if (live) { svg += `<rect class="wf-b b-${c}-${id}" pathLength="1" x="${x + .5}" y="${y + .5}" width="${w - 1}" height="${h - 1}" rx="${R}"/>`;
      css += `@keyframes b-${c}-${id}{0%,${pc(s + .05)}{stroke-dashoffset:1;opacity:1}${pc(s + T * .7)},92%{stroke-dashoffset:0;opacity:1}97%,100%{stroke-dashoffset:0;opacity:0}}@keyframes r-${c}-${id}{0%,${pc(s)}{opacity:0}${pc(s + .08)},${pc(s + T * .68)}{opacity:1}${pc(s + T * .74)},100%{opacity:0}}@keyframes d-${c}-${id}{0%,${pc(s + T * .7)}{opacity:0;transform:translateY(3px)}${pc(s + T * .78)},92%{opacity:1;transform:none}97%,100%{opacity:0;transform:none}}`; }
    html += `<div class="wf-n${live ? '' : ' off'}${id === 'if' && wide ? ' if' : ''}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${id === 'call' ? `<span class="wf-t">${ph('play')}Trigger</span>` : ''}${live ? `<span class="wf-s run r-${c}-${id}">${ph('circle-notch')}Running</span><span class="wf-s done d-${c}-${id}">${ph('check')}Completed</span>` : ''}<p><i>${ph(ic)}</i><b>${title}</b></p><p class="d">${detail}</p>${id === 'if' && wide ? '<span class="wf-o"><em>Yes</em><em>Not yet</em></span>' : ''}</div>`;
  }
  /* ports: a dot where a line leaves a card */
  for (const e of E) { const [x, y] = e[2][0]; html += `<i class="wf-p${e[3] ? '' : ' off'}" style="left:${x}px;top:${y}px"></i>`; }
  return { html: `<div class="wf-st wf-x${c}" style="width:${SW}px;height:${SH}px"><svg viewBox="0 0 ${SW} ${SH}" width="${SW}" height="${SH}" aria-hidden="true">${svg}</svg>${html}</div>`, css, D };
}
const a = stage(1), b = stage(0);
const css = (a.css + b.css) + `.wf-g,.wf-h,.wf-b,.wf-s{animation-duration:${a.D.toFixed(2)}s}` + [...(a.css + b.css).matchAll(/@keyframes ([\w-]+)/g)].map(m => `.${m[1]}{animation-name:${m[1]}}`).join('');
module.exports = `<figure class="wfw" role="img" aria-label="A missed call at 9:42 PM gets a text back, its questions answered and two open times offered. The job is booked for Thursday at 9:00 AM and a reminder goes out the night before, all done for you"><p class="wf-c" aria-hidden="true"><img src="/assets/cinder-logo.svg?v=2" alt="" width="16" height="16">Cinder<span>Done for you</span></p><div class="wf" aria-hidden="true">${a.html}${b.html}</div><style>@media(prefers-reduced-motion:no-preference){${css}}</style></figure>`;
