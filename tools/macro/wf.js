/* Workflows, drawn the way a workflow builder draws them: cards with a title and one line of real detail, ports, elbowed
   connectors, and a status that goes Working then Done as each step finishes. Ink on warm paper: no accent color at all.
   One engine draws every diagram on the site, wide (left to right) and narrow (top to bottom). */
const ICO = require('./phosphor.json');
const ph = n => { const d = ICO['r:' + n]; if (!d) throw Error('no icon ' + n); return `<svg class="ph" viewBox="0 0 256 256" aria-hidden="true">${d}</svg>`; };
const W = 232, H = 78, MH = 46, R = 14;
const clean = p => p.filter((q, i) => !i || q[0] !== p[i - 1][0] || q[1] !== p[i - 1][1]).filter((q, i, a) => !(i && i < a.length - 1 && ((a[i - 1][0] === q[0] && q[0] === a[i + 1][0]) || (a[i - 1][1] === q[1] && q[1] === a[i + 1][1]))));
function route(p, r = 14) {
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 1; i < p.length - 1; i++) { const [x0, y0] = p[i - 1], [x, y] = p[i], [x1, y1] = p[i + 1], a = Math.min(r, Math.hypot(x - x0, y - y0) / 2, Math.hypot(x1 - x, y1 - y) / 2), ux = Math.sign(x - x0), uy = Math.sign(y - y0), vx = Math.sign(x1 - x), vy = Math.sign(y1 - y); d += ` L${x - ux * a} ${y - uy * a} Q${x} ${y} ${x + vx * a} ${y + vy * a}`; }
  const e = p[p.length - 1]; return d + ` L${e[0]} ${e[1]}`;
}
const head = p => { const [x, y] = p[p.length - 1], [x0, y0] = p[p.length - 2], h = y === y0, s = h ? Math.sign(x - x0) : Math.sign(y - y0); return h ? `M${x - 6 * s} ${y - 5} L${x} ${y} L${x - 6 * s} ${y + 5}` : `M${x - 5} ${y - 6 * s} L${x} ${y} L${x + 5} ${y - 6 * s}`; };
let uid = 0;
/* nodes: { id: { ic, t, d?, x, y, w?, h?, kind? ('mini' | 'hub' | 'off' | 'if'), tag?, outs? } }
   edges: [from, side, to, side, live(1|0), via?]   order: the ids that run, in order */
function stage(c, nodes, edges, order, SW, SH) {
  const k = 'w' + (++uid), T = 1.2, D = order.length * T + 3, pc = s => (Math.min(s, D * .9) / D * 100).toFixed(2) + '%';
  const box = id => { const n = nodes[id]; return [n.x, n.y, n.w || (n.kind === 'mini' ? 168 : W), n.h || (n.kind === 'mini' ? MH : H)]; };
  const port = (id, side, off) => { const [x, y, w, h] = box(id); return side === 'r' ? [x + w, y + (off || h / 2)] : side === 'l' ? [x, y + (off || h / 2)] : side === 't' ? [x + (off || w / 2), y] : [x + (off || w / 2), y + h]; };
  let css = '', svg = '', html = '';
  edges.forEach((e, i) => {
    const [f, fs, t, ts, live, via] = e, a = port(f, fs[0], +fs.slice(1) || 0), b = port(t, ts[0], +ts.slice(1) || 0);
    let p = via ? [a, ...via, b] : fs[0] === 'r' || fs[0] === 'l' ? (ts[0] === 't' || ts[0] === 'b' ? [a, [b[0], a[1]], b] : [a, [(a[0] + b[0]) / 2, a[1]], [(a[0] + b[0]) / 2, b[1]], b]) : (ts[0] === 'l' || ts[0] === 'r' ? [a, [a[0], b[1]], b] : [a, [a[0], (a[1] + b[1]) / 2], [b[0], (a[1] + b[1]) / 2], b]);
    p = clean(p); const d = route(p), hd = head(p);
    svg += `<path class="wf-e" d="${d}"/><path class="wf-e" d="${hd}"/>`; html += `<i class="wf-p${live ? '' : ' off'}" style="left:${a[0]}px;top:${a[1]}px"></i>`;
    if (live) { const s = Math.max(0, order.indexOf(f)) * T + T * .78, n = `${k}e${i}`; svg += `<path class="wf-g ${n}" pathLength="1" d="${d}"/><path class="wf-h ${n}h" d="${hd}"/>`;
      css += `@keyframes ${n}{0%,${pc(s)}{stroke-dashoffset:1;opacity:1}${pc(s + T * .24)},92%{stroke-dashoffset:0;opacity:1}97%,100%{stroke-dashoffset:0;opacity:0}}@keyframes ${n}h{0%,${pc(s + T * .2)}{opacity:0}${pc(s + T * .26)},92%{opacity:1}97%,100%{opacity:0}}`; }
  });
  for (const id of Object.keys(nodes)) {
    const n = nodes[id], [x, y, w, h] = box(id), run = order.includes(id), s = order.indexOf(id) * T, m = `${k}n${id}`, mini = n.kind === 'mini', hub = n.kind === 'hub';
    if (run) { svg += `<rect class="wf-b ${m}b" pathLength="1" x="${x + .75}" y="${y + .75}" width="${w - 1.5}" height="${h - 1.5}" rx="${R - .75}"/>`;
      css += `@keyframes ${m}b{0%,${pc(s + .05)}{stroke-dashoffset:1;opacity:1}${pc(s + T * .7)},92%{stroke-dashoffset:0;opacity:1}97%,100%{stroke-dashoffset:0;opacity:0}}` + (mini || hub ? '' : `@keyframes ${m}r{0%,${pc(s)}{opacity:0}${pc(s + .08)},${pc(s + T * .68)}{opacity:1}${pc(s + T * .74)},100%{opacity:0}}@keyframes ${m}d{0%,${pc(s + T * .7)}{opacity:0;transform:translateY(3px)}${pc(s + T * .78)},92%{opacity:1;transform:none}97%,100%{opacity:0;transform:none}}`); }
    html += `<div class="wf-n${n.kind ? ' ' + n.kind : ''}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${n.tag ? `<span class="wf-t">${ph('play')}${n.tag}</span>` : ''}${run && !mini && !hub ? `<span class="wf-s run ${m}r">${ph('circle-notch')}Working</span><span class="wf-s done ${m}d">${ph('check')}Done</span>` : ''}<p><i>${hub ? '<img src="/assets/cinder-logo.svg?v=2" alt="" width="15" height="15">' : ph(n.ic)}</i><b>${n.t}</b></p>${n.d ? `<p class="d">${n.d}</p>` : ''}${n.outs ? `<span class="wf-o">${n.outs.map(o => `<em>${o}</em>`).join('')}</span>` : ''}</div>`;
  }
  return { html: `<div class="wf-st wf-x${c}" style="width:${SW}px;height:${SH}px"><svg viewBox="0 0 ${SW} ${SH}" width="${SW}" height="${SH}" aria-hidden="true">${svg}</svg>${html}</div>`, css, D };
}
/* a figure: the same workflow laid out wide and narrow. Each layout is [nodes, edges, width, height] */
function fig(label, order, wide, narrow, cls = '') {
  const a = stage('w', ...wide.slice(0, 2), order, wide[2], wide[3]), b = stage('n', ...narrow.slice(0, 2), order, narrow[2], narrow[3]), all = a.css + b.css;
  const css = all + [...all.matchAll(/@keyframes (\w+)/g)].map(m => `.${m[1]}{animation-name:${m[1]};animation-duration:${a.D.toFixed(2)}s}`).join('');
  return `<figure class="wfw${cls ? ' ' + cls : ''}" style="--sw:${wide[2]}" role="img" aria-label="${label}"><p class="wf-c" aria-hidden="true"><img src="/assets/cinder-logo.svg?v=2" alt="" width="15" height="15">Cinder<span>Done for you</span></p><div class="wf" aria-hidden="true">${a.html}${b.html}</div><style>@media(prefers-reduced-motion:no-preference){${css}}</style></figure>`;
}
const place = (defs, pos) => { const o = {}; for (const id of Object.keys(pos)) o[id] = { ...defs[id], x: pos[id][0], y: pos[id][1], ...(pos[id][2] || {}) }; return o; };
const NW = 300, down = ids => ids.slice(1).map((id, i) => [ids[i], 'b', id, 't', 1]);
const stack = (defs, ids, y0 = 36, gap = 124) => place(defs, Object.fromEntries(ids.map((id, i) => [id, [0, y0 + i * gap, { w: NW }]])));
const HEY = '&ldquo;Hey, it&rsquo;s [Business]. Sorry we missed you. What can we help with?&rdquo;';

/* ---- the hero: one missed call, start to finish ---- */
const hero = (() => {
  const d = { call: { ic: 'phone-x', t: 'Missed call', d: '9:42 PM. No voicemail left.', tag: 'Starts here' }, text: { ic: 'chat-circle-text', t: 'Text back', d: HEY }, ask: { ic: 'question', t: 'Answer questions', d: 'In your words, at any hour.' },
    iff: { ic: 'git-branch', t: 'Ready to book?', d: 'Offer two open times', kind: 'if', outs: ['Yes', 'Not yet'] }, book: { ic: 'calendar-check', t: 'Job booked', d: 'Thu 9:00 AM, on your calendar' }, later: { ic: 'clock-counter-clockwise', t: 'Follow up', d: 'Check back tomorrow morning', kind: 'off' }, remind: { ic: 'bell', t: 'Send reminder', d: 'Wed 6:00 PM, the night before' } };
  const order = ['call', 'text', 'ask', 'iff', 'book', 'remind'];
  const wide = [place(d, { call: [16, 44], text: [322, 44], ask: [628, 44], iff: [16, 236, { h: 118 }], book: [322, 222], later: [322, 336], remind: [628, 222] }),
    [['call', 'r', 'text', 'l', 1], ['text', 'r', 'ask', 'l', 1], ['ask', 'r', 'iff', 'l', 1, [[872, 83], [872, 180], [4, 180], [4, 275]]], ['iff', 'r68', 'book', 'l', 1], ['iff', 'r96', 'later', 'l', 0], ['book', 'r', 'remind', 'l', 1]], 880, 430];
  const nd = { ...d, iff: { ...d.iff, kind: '', outs: null } };
  const narrow = [stack(nd, order), down(order), NW, 36 + 5 * 124 + H + 12];
  return fig('A missed call at 9:42 PM gets a text back, its questions answered and two open times offered. The job is booked for Thursday at 9:00 AM and a reminder goes out the night before, all done for you', order, wide, narrow, 'wf-hero');
})();

/* ---- a straight run of full cards: wide in one row, narrow in a stack ---- */
function chain(label, cards) {
  const ids = cards.map((c, i) => 'n' + i), d = Object.fromEntries(cards.map((c, i) => [ids[i], { ic: c[0], t: c[1], d: c[2], tag: i ? '' : 'Starts here' }]));
  const n = cards.length, X = [16, 322, 628];
  /* up to four sit on one line; five wrap onto a second line, the way a builder lays out a long run */
  const wide = n <= 4 ? (() => { const gap = 44, w = n === 4 ? 218 : W, SW = n * w + (n - 1) * gap + 8; return [place(d, Object.fromEntries(ids.map((id, i) => [id, [4 + i * (w + gap), 40, { w }]]))), ids.slice(1).map((id, i) => [ids[i], 'r', id, 'l', 1]), SW, 40 + H + 10]; })()
    : [place(d, Object.fromEntries(ids.map((id, i) => [id, [X[i % 3], 40 + Math.floor(i / 3) * 176]]))), ids.slice(1).map((id, i) => i === 2 ? [ids[2], 'r', ids[3], 'l', 1, [[872, 79], [872, 166], [4, 166], [4, 255]]] : [ids[i], 'r', id, 'l', 1]), 880, 40 + 176 + H + 10];
  return fig(label, ids, wide, [stack(d, ids), down(ids), NW, 36 + (n - 1) * 124 + H + 12]);
}
/* ---- many sources into Cinder, then a short run of results ---- */
function fanIn(label, srcs, outs) {
  const d = { hub: { t: 'Cinder', d: 'Done for you', kind: 'hub' } }, sid = srcs.map((s, i) => 's' + i), oid = outs.map((o, i) => 'o' + i);
  srcs.forEach((s, i) => d[sid[i]] = { ic: s[0], t: s[1], kind: 'mini' }); outs.forEach((o, i) => d[oid[i]] = { ic: o[0], t: o[1], d: o[2] });
  const n = srcs.length, colH = n * MH + (n - 1) * 12, top = 30, mid = top + colH / 2, order = [...sid, 'hub', ...oid];
  const pos = { hub: [264, mid - H / 2, { w: 176 }] }; sid.forEach((id, i) => pos[id] = [4, top + i * (MH + 12)]); const ow = outs.length === 1 ? 244 : 212; oid.forEach((id, i) => pos[id] = [520 + i * (ow + 40), mid - H / 2, { w: ow }]);
  const edges = [...sid.map(id => [id, 'r', 'hub', 'l', 1]), ['hub', 'r', oid[0], 'l', 1], ...oid.slice(1).map((id, i) => [oid[i], 'r', id, 'l', 1])];
  const SW = 520 + outs.length * ow + (outs.length - 1) * 40 + 4;
  /* narrow: sources two across, then down the middle */
  const np = {}, rows = Math.ceil(n / 2); sid.forEach((id, i) => np[id] = [(i % 2) * 154, 20 + Math.floor(i / 2) * (MH + 10), { w: n % 2 && i === n - 1 ? NW : 146 }]);
  const hy = 20 + rows * (MH + 10) + 36; np.hub = [50, hy, { w: 200 }]; oid.forEach((id, i) => np[id] = [0, hy + H + 46 + i * 124, { w: NW }]);
  const nedges = [...sid.map((id, i) => { const full = np[id][2].w === NW, cy = np[id][1] + MH / 2; return full ? [id, 'b', 'hub', 't', 1] : i % 2 ? [id, 'r', 'hub', 't', 1, [[310, cy], [310, hy - 18], [150, hy - 18]]] : [id, 'l', 'hub', 't', 1, [[-10, cy], [-10, hy - 18], [150, hy - 18]]]; }), ['hub', 'b', oid[0], 't', 1], ...oid.slice(1).map((id, i) => [oid[i], 'b', id, 't', 1])];
  return fig(label, order, [place(d, pos), edges, SW, top + colH + 14], [place(d, np), nedges, NW, hy + H + 46 + (outs.length - 1) * 124 + H + 12]);
}
/* ---- a question with two ways out: [start], [question, detail, [yes, no]], [[yes step], [yes result]], [no result] ---- */
function fork(label, start, q, yes, no) {
  const d = { a: { ic: start[0], t: start[1], d: start[2], tag: 'Starts here' }, q: { ic: 'git-branch', t: q[0], d: q[1], kind: 'if', outs: q[2] }, y1: { ic: yes[0][0], t: yes[0][1], d: yes[0][2] }, y2: { ic: yes[1][0], t: yes[1][1], d: yes[1][2] }, n1: { ic: no[0], t: no[1], d: no[2], kind: 'off' } };
  const order = ['a', 'q', 'y1', 'y2'];
  const wide = [place(d, { a: [4, 60], q: [292, 40, { h: 118 }], y1: [580, 26, { w: 200 }], y2: [824, 26, { w: 200 }], n1: [580, 140, { w: 200 }] }), [['a', 'r', 'q', 'l', 1], ['q', 'r68', 'y1', 'l', 1], ['q', 'r96', 'n1', 'l', 0], ['y1', 'r', 'y2', 'l', 1]], 1028, 232];
  const nd = { ...d, q: { ...d.q, kind: '', outs: null } };
  const narrow = [place(nd, { a: [0, 36, { w: NW }], q: [0, 160, { w: NW }], y1: [0, 284, { w: NW }], y2: [0, 408, { w: NW }], n1: [0, 532, { w: NW }] }), [['a', 'b', 'q', 't', 1], ['q', 'b', 'y1', 't', 1], ['y1', 'b', 'y2', 't', 1], ['y2', 'b', 'n1', 't', 0]], NW, 532 + H + 12];
  return fig(label, order, wide, narrow);
}
/* ---- four stops that come back to the start ---- */
function loop(label, c) {
  const d = Object.fromEntries(c.map((x, i) => ['n' + i, { ic: x[0], t: x[1], d: x[2] }])), order = ['n0', 'n1', 'n2', 'n3'];
  const wide = [place(d, { n0: [40, 36], n1: [488, 36], n2: [488, 220], n3: [40, 220] }), [['n0', 'r', 'n1', 'l', 1], ['n1', 'b', 'n2', 't', 1], ['n2', 'l', 'n3', 'r', 1], ['n3', 't', 'n0', 'b', 1]], 760, 220 + H + 12];
  const narrow = [place(d, { n0: [0, 36, { w: 252 }], n1: [0, 160, { w: 252 }], n2: [0, 284, { w: 252 }], n3: [0, 408, { w: 252 }] }), [['n0', 'b', 'n1', 't', 1], ['n1', 'b', 'n2', 't', 1], ['n2', 'b', 'n3', 't', 1], ['n3', 'r', 'n0', 'r', 1, [[288, 447], [288, 75]]]], NW, 408 + H + 12];
  return fig(label, order, wide, narrow);
}
/* ---- separate vendors against one system: the same lead, twice. Above, it dies in a gap. Below, every piece hands it on ---- */
const versus = (() => {
  const d = { a1: { ic: 'browsers', t: 'A web guy', d: 'Built it, then moved on', kind: 'off', tag: 'Separate vendors' }, a2: { ic: 'megaphone', t: 'An ads guy', d: 'Sends leads, then nothing', kind: 'off' }, a3: { ic: 'voicemail', t: 'A voicemail box', d: 'Nobody calls back', kind: 'off' }, a4: { ic: 'x-circle', t: 'Lead lost', d: 'It fell in a gap', kind: 'off' },
    b1: { ic: 'browsers', t: 'Your website', d: 'Turns a look into a call', tag: 'With Cinder' }, b2: { ic: 'phone-call', t: 'Calls &amp; messages', d: 'Answered in seconds' }, b3: { ic: 'paper-plane-tilt', t: 'Follow-up', d: 'Until you hear yes or no' }, b4: { ic: 'calendar-check', t: 'Job booked', d: 'One person answers for it' } };
  const A = ['a1', 'a2', 'a3', 'a4'], B = ['b1', 'b2', 'b3', 'b4'], x = [16, 294, 572, 850], row = (ids, y) => Object.fromEntries(ids.map((id, i) => [id, [x[i], y]])), across = (ids, on) => ids.slice(1).map((id, i) => [ids[i], 'r', id, 'l', on]);
  const wide = [place(d, { ...row(A, 44), ...row(B, 44 + H + 92) }), [...across(A, 0), ...across(B, 1)], 1098, 44 + H + 92 + H + 14];
  const col = (ids, y0) => Object.fromEntries(ids.map((id, i) => [id, [0, y0 + i * 124, { w: NW }]])), y2 = 36 + 4 * 124 + 40;
  const narrow = [place(d, { ...col(A, 36), ...col(B, y2) }), [...down(A).map(e => [e[0], e[1], e[2], e[3], 0]), ...down(B)], NW, y2 + 3 * 124 + H + 12];
  return fig('Separate vendors: a web guy, an ads guy and a voicemail box, with nothing joining them, and the lead is lost. With Cinder: your website, calls and messages and follow-up hand the lead on until the job is booked, and one person answers for it', B, wide, narrow, 'wf-vs');
})();
module.exports = {
  hero, versus,
  quotes: chain('A quote is sent, followed up, its questions handled, nudged once more, and signed', [['file-text', 'Quote sent', 'Mon 4:10 PM'], ['arrows-clockwise', 'Follow up', 'Wed 9:00 AM, in your words'], ['question', 'Handle questions', 'Timing, scope, what&rsquo;s included'], ['bell', 'One more nudge', '&ldquo;Any questions before we get you on the schedule?&rdquo;'], ['pencil-simple', 'Quote signed', 'Fri 2:15 PM']]),
  reviews: chain('After a job is finished a thank-you goes out, then a review ask, and the five-star review shows on Google', [['check-square', 'Job finished', '3:30 PM'], ['chat-circle-text', 'Thank-you text', '&ldquo;Thanks again for having us out.&rdquo;'], ['paper-plane-tilt', 'Ask for a review', 'Next day, 10:00 AM'], ['star', '5-star review', '&ldquo;On time, clean work, and they texted me right back.&rdquo;'], ['google-logo', 'Shows on Google', 'Reply drafted for you']]),
  calls: chain('A missed call gets a text back in seconds, a time picked, and a booking', [['phone-x', 'Missed call', '9:42 PM. No voicemail left.'], ['chat-circle-text', 'Text back', HEY], ['clock', 'Pick a time', 'Two open times offered'], ['calendar-check', 'Job booked', 'Thu 9:00 AM, on your calendar']]),
  crew: chain('The day is planned, the crew is told, a job runs long and the next customer hears about it before they have to ask', [['calendar-check', 'Day planned', '6:30 AM, in a sensible order'], ['users-three', 'Crew told', 'Where to be, and when'], ['clock', 'A job runs long', '11:15 AM'], ['chat-circle-text', 'Customer told', '&ldquo;Running a little late, see you soon.&rdquo;']]),
  found: fanIn('Maps, search, AI answers and your own website all show the same facts, checked every week', [['map-pin', 'Maps'], ['magnifying-glass', 'Search'], ['sparkle', 'AI answers'], ['browsers', 'Your website']], [['check-circle', 'Same facts everywhere', 'Hours, phone, services'], ['clock-counter-clockwise', 'Checked every week', 'You never log in']]),
  refer: loop('A happy customer is asked to pass your name along, a friend calls, we say thanks, and it comes back around', [['smiley', 'Happy customer', 'Job done, review left'], ['chat-circle-text', 'We ask', '&ldquo;Know anyone who needs this?&rdquo;'], ['user-plus', 'A friend calls', 'They mention the name'], ['heart', 'We say thanks', 'And it comes back around']]),
  team: fork('A crew question is checked against your playbook. If the answer is there they get it in seconds; if not it comes to you once and is written down', ['user', 'A crew question', '&ldquo;How do we price a rush job?&rdquo;'], ['In the playbook?', 'Your way, written down', ['Yes', 'No']], [['book-open', 'Your answer', 'In seconds, in your words'], ['check', 'Back to work', 'Nobody waited on you']], ['hand-palm', 'Comes to you', 'Once, then it&rsquo;s written down']),
  week: fanIn('Calls, bookings, open quotes and money owed are added up into one page on Monday, with what needs you at the top', [['phone-call', 'Calls'], ['calendar-check', 'Bookings'], ['file-text', 'Open quotes'], ['receipt', 'Money owed']], [['envelope-simple', 'One page on Monday', 'Two minutes to read'], ['flag', 'What needs you', 'Right at the top']]),
  odd: chain('The odd job gets something built just for it, joined to the tools you already use and tested on old work first', [['puzzle-piece', 'The odd job', 'The one no software fits'], ['wrench', 'Built for it', 'Just that, nothing more'], ['link-simple', 'Joined up', 'To the tools you already use'], ['check-circle', 'Tested first', 'On old work, before it goes live']]),
  who: fanIn('Food and drink, trades, health and care, professional offices, online stores and your business all run through Cinder: every inquiry gets answered and booked', [['fork-knife', 'Food &amp; drink'], ['wrench', 'Trades &amp; home'], ['scissors', 'Health &amp; care'], ['scales', 'Professional'], ['browsers', 'Online stores'], ['storefront', 'Your business']], [['check-circle', 'Answered', 'Every call and message'], ['calendar-check', 'Booked', 'On the calendar, no phone tag']]),
  time: fanIn('Booking, reminders, invoices and follow-ups all run through Cinder, and you just do the work', [['calendar-blank', 'Booking'], ['bell', 'Reminders'], ['receipt', 'Invoices'], ['arrows-clockwise', 'Follow-ups']], [['wrench', 'You just do the work', 'Your evenings back']]),
  leadMap: fanIn('Calls, forms, Facebook, Instagram and Google all run through Cinder, get answered and get booked', [['phone-incoming', 'Calls'], ['browser', 'Web forms'], ['facebook-logo', 'Facebook'], ['instagram-logo', 'Instagram'], ['google-logo', 'Google']], [['check-circle', 'Answered', 'In seconds, in your words'], ['calendar-check', 'Booked', 'On your calendar']]),
  leadInbox: fanIn('Texts, Instagram, Facebook, Google and website chat all land in one inbox and get answered', [['chat-circle-text', 'Texts'], ['instagram-logo', 'Instagram'], ['facebook-logo', 'Facebook'], ['google-logo', 'Google'], ['chat-circle', 'Website chat']], [['tray', 'One inbox', 'Every message in one place'], ['check-circle', 'Answered', '&ldquo;Yes, we cover your area. Want a time this week?&rdquo;']]),
  leadFit: fork('A new lead answers three questions. A good fit gets a booked visit, and anyone else gets a kind no', ['user-plus', 'New lead', '8:15 AM, from your web form'], ['Good fit?', 'Asks what, where and when', ['Yes', 'No']], [['check', 'Good fit', 'Right job, inside your area'], ['calendar-check', 'Visit booked', 'Thu 10:00 AM']], ['hand-palm', 'A kind no', 'Politely closed']),
  leadBack: loop('A past customer gets a timed check-in, replies, books a repeat job, and becomes a past customer again', [['users-three', 'Past customer', 'A year since the last job'], ['clock', 'Timed check-in', '&ldquo;Hi, it&rsquo;s [Business]. Want us to come by?&rdquo;'], ['chat-circle', 'They reply', '&ldquo;Yes please, Tuesday morning.&rdquo;'], ['arrows-clockwise', 'Repeat job', 'Tue 9:00 AM, on your calendar']])
};
