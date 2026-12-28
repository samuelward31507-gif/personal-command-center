// Diagrams that play: one story, one focal point, under 60 words. The last frame is what's in the HTML, so it reads without scripts or motion; site/assets/plays.js runs it.
const { ph } = require('./cc.js');
const step = (n, t, h, s) => `<li data-at="${n}"><time>${t}</time><b>${h}</b><span>${s}</span></li>`;
const missed = `<div class="py" data-play="missed" data-s="7"><div class="py-b"><em>MH</em>Mesa HVAC<i>Sample</i></div><div class="py-m">
<ol class="py-l">${step(0, '3:12 PM', 'Missed call', 'You&rsquo;re on a job.')}${step(1, '<span class="py-n">6</span> seconds later', 'She gets a text', 'Your words, sent for you.')}${step(7, '3:14 PM', 'Job booked', 'You never put your tools down.')}</ol>
<div class="py-t"><p class="py-w">Rosa Delgado</p>
<div class="py-o"><p class="me" data-at="2">Sorry we missed you. What&rsquo;s going on?</p><span class="py-d" aria-hidden="true"><i></i><i></i><i></i></span></div>
<p class="th" data-at="3">AC&rsquo;s blowing warm air</p>
<p class="me" data-at="4">We can fix that. Friday at 8:00 or 1:30?</p>
<div class="py-k" data-at="5" role="group" aria-label="Pick Rosa&rsquo;s answer"><button type="button" aria-pressed="true" data-t="8:00 AM">8 works</button><button type="button" aria-pressed="false" data-t="1:30 PM">1:30 works</button></div>
<div class="py-e" data-at="7">${ph('calendar-check')}<p><b>Friday, <span class="py-h">8:00 AM</span></b><span>AC repair, on your calendar</span></p></div></div></div></div>`.replace(/\n/g, '');
module.exports = { missed };
