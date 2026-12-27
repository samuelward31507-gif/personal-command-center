// Which clip each page opens with, and the picture it is filmed from. Clips from scenes.js fill the whole card; the others fill a window whose title bar stays real.
const C = require('../macro/screens.js'), R = require('../black-pages/registry.js'), K = require('../macro/cc.js');
const WINDOW = ['search', 'posting', 'replies', 'referrals', 'answer', 'phone', 'inbox', 'fits', 'leads', 'due', 'quote', 'chase', 'week', 'billing', 'bills', 'dispatch', 'hiring', 'playbook', 'notes', 'report', 'callreview', 'sync', 'siteA', 'siteD', 'website', 'presence', 'pipeline', 'ops'];
const CLIPS = {}; for (const n of WINDOW) CLIPS[n] = C[n];
// four windows, one after the other: every kind of business, and every part of one
const deck = l => `<div class="stk">${l.map(n => C[n]).join('')}</div>`;
CLIPS.clients = deck(['playbook', 'hiring', 'week', 'today']); CLIPS.parts = deck(['presence', 'leads', 'pipeline', 'ops']);
CLIPS.fifteen = C.fifteen; CLIPS.launch = deck(['fifteen', 'rueda', 'website']);
const win = x => `<div class="win"><p class="win-b"><i></i><i></i><i></i><span></span></p><div class="win-c">${x}</div></div>`;
const DRAWN = ['jobs', 'life', 'ship']; const load = () => { DRAWN.forEach(n => { if (!R[n]) throw Error('no drawing ' + n); CLIPS[n] = win(R[n]); }); return CLIPS; };
module.exports = { CLIPS, load, FULL: ['day', 'pricing', 'consult', 'app', 'check'], WHOLE: ['clients', 'parts', 'launch', 'work'] };
