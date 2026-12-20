// GET /api/schedule -> the truck's next 14 days of stops, read from the owner's public Google Calendar.
// The owner adds, moves or cancels stops in the Google Calendar app on their phone; the site follows within 5 minutes.
// Set CALENDAR_ICS_URL in Vercel to the calendar's public address in iCal format (Google Calendar > Settings >
// the calendar > "Public address in iCal format"). TRUCK_TZ is the truck's time zone, e.g. America/Denver.
// Without CALENDAR_ICS_URL this answers 204 and the page uses schedule.json instead.
const { parseIcs, partsIn, addDays } = require("./_ics.js");

module.exports = async function handler(req, res) {
  const url = (process.env.CALENDAR_ICS_URL || "").trim();
  const tz = (process.env.TRUCK_TZ || "America/Denver").trim();
  if (!/^https:\/\/calendar\.google\.com\/calendar\/ical\//.test(url)) { res.statusCode = 204; return res.end(); }
  try {
    const r = await fetch(url, { headers: { "User-Agent": "truck-site-schedule" }, signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error("calendar " + r.status);
    const text = (await r.text()).slice(0, 2_000_000);
    const today = partsIn(new Date(), tz).date;
    const stops = parseIcs(text, tz, addDays(today, -1), addDays(today, 13)); // yesterday too, for stops that run past midnight
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=3600");
    res.end(JSON.stringify({ source: "calendar", timezone: tz, updated: new Date().toISOString(), stops }));
  } catch (e) {
    res.statusCode = 502;
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify({ error: "Couldn't read the calendar." }));
  }
};
