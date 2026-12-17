// The example business in another setup (/app?demo=1&niche=restaurant or barber): the same records,
// told the way that business talks. Text: [in/out, kind, body, minutes ago].
type Line = [ "in" | "out", "system" | "template" | "ai" | "customer", string, number ];
type Rec = { name: string; source: string; lines: Line[]; details: Record<string, string | number>; value?: number; notes: string };

const R: Record<string, Rec> = {
  t1: { name: "Tom Becker", source: "web form", value: 940, details: { order: "Catering, 120 empanadas + 2 trays", date: "Saturday" }, notes: "Office party. Wants a quote with delivery.",
    lines: [["in", "system", "New catering request: “120 empanadas for an office party Saturday”", 40], ["out", "template", "Hi Tom, this is Macita's. Thanks for asking. Pickup or delivery?", 40], ["in", "customer", "Delivery to 2210 Aspen Ct, about 11:30", 30], ["out", "ai", "We can do that. 120 empanadas with two sides usually runs $860 to $960 delivered. Want me to hold Saturday 11:30?", 29], ["in", "customer", "Yes please. Can I pay on delivery?", 12]] },
  t2: { name: "Dana Ruiz", source: "missed_call", value: 64, details: { order: "Phone order, 12 beef empanadas", pickup: "Kendall" }, notes: "Called during the lunch rush.",
    lines: [["in", "system", "Missed call from (305) 555-0148", 55], ["out", "template", "Hi, this is Macita's. Sorry we missed you during the rush. Want to order by text?", 55], ["in", "customer", "Yes, a dozen beef empanadas for pickup at 6", 52], ["out", "ai", "Done. 12 beef empanadas, ready at 6:00 PM at Kendall. $64.", 51]] },
  t3: { name: "Marcus Hill", source: "web chat", details: { order: "Asked about gluten-free options" }, notes: "",
    lines: [["in", "customer", "Do you have anything gluten free?", 20], ["out", "ai", "Yes. The corn empanadas are made without wheat. Want me to set some aside?", 20]] },
  t4: { name: "Priya Shah", source: "google", value: 380, details: { order: "Birthday, 60 empanadas", date: "Next Friday" }, notes: "Wants the mixed tray.",
    lines: [["in", "customer", "Can you do 60 empanadas for a birthday next Friday?", 90], ["out", "ai", "Yes. 60 mixed runs about $380. Pickup or delivery?", 89]] },
  t5: { name: "", source: "text", details: {}, notes: "", lines: [["in", "customer", "What time do you close Sunday?", 300], ["out", "ai", "We close at 8 PM on Sundays at both locations.", 300]] },
  q1: { name: "Lena Ortiz", source: "facebook", value: 1800, details: { order: "Wedding catering, 300 empanadas", date: "Jan 18" }, notes: "Quote sent. Waiting on her final count.",
    lines: [["out", "template", "Hi Lena, your catering quote for 300 empanadas is ready.", 2900], ["out", "template", "Any questions on the quote? We're holding Jan 18 for you.", 50]] },
  q2: { name: "Kyle Brandt", source: "google", value: 620, details: { order: "Church event, 100 empanadas" }, notes: "", lines: [["out", "template", "Hi Kyle, here's the quote for Sunday's event.", 4300]] },
  q3: { name: "Jen Park", source: "web form", value: 1100, details: { order: "Office lunch every Friday", note: "Standing order" }, notes: "Could become a weekly account.", lines: [["in", "customer", "Could you do lunch for 25 every Friday?", 3000], ["out", "template", "We'd love to. Quote's on the way.", 2990]] },
  w1: { name: "Café Colombia", source: "missed_call", value: 540, details: { order: "Wholesale, 300 empanadas a week", account: "Wholesale" }, notes: "Reorders by text every Monday.", lines: [["out", "template", "Hi! Same 300 this week?", 6000], ["in", "customer", "YES", 5990]] },
  w2: { name: "Carla Mendez", source: "google", value: 450, details: { order: "Catering, 80 empanadas" }, notes: "Left a 5-star review.", lines: [["in", "customer", "Everyone loved them, thank you!", 9000]] },
  w3: { name: "Panadería Delicias", source: "google", value: 360, details: { order: "Wholesale, 200 empanadas a week", account: "Wholesale" }, notes: "Nine days since the last order.", lines: [["out", "template", "Hi, ready for your usual 200?", 13000]] },
  w4: { name: "Grace Lee", source: "web form", value: 210, details: { order: "Party tray, 40 empanadas" }, notes: "", lines: [["in", "customer", "Picked up, thanks!", 14000]] },
  w5: { name: "Omar Diaz", source: "instagram", value: 720, details: { order: "Catering, 130 empanadas" }, notes: "Referred Dana.", lines: [["in", "customer", "Best empanadas in Miami", 20000]] },
  l2: { name: "Nate Brooks", source: "google", value: 900, details: { order: "Corporate catering" }, notes: "Went with a cheaper caterer.", lines: [["in", "customer", "We went another way this time.", 22000]] },
  l3: { name: "Ava Patel", source: "google", value: 300, details: { order: "Party tray" }, notes: "", lines: [["in", "customer", "Plans changed, sorry!", 23000]] },
};

const B: Record<string, Rec> = {
  t1: { name: "Tom Becker", source: "web form", value: 45, details: { service: "Skin fade + beard", barber: "Andre" }, notes: "First visit.",
    lines: [["in", "system", "New booking request: “Fade and beard this week”", 40], ["out", "template", "Hey Tom, this is Line Up. Any barber you prefer?", 40], ["in", "customer", "Whoever's free Thursday after work", 30], ["out", "ai", "Andre has 5:30 or 6:15 Thursday. Fade and beard is $45. Which works?", 29], ["in", "customer", "5:30", 12]] },
  t2: { name: "Dana Ruiz", source: "missed_call", value: 30, details: { service: "Kids cut" }, notes: "Called while Andre was cutting.",
    lines: [["in", "system", "Missed call from (720) 555-0148", 55], ["out", "template", "Hey, this is Line Up. Sorry we missed you, we were mid-cut. Want to book by text?", 55], ["in", "customer", "Kids cut Saturday morning?", 52], ["out", "ai", "Saturday 9:30 with Marco is open. $30. Want it?", 51]] },
  t3: { name: "Marcus Hill", source: "web chat", details: { service: "Asked about walk-ins" }, notes: "", lines: [["in", "customer", "Do you take walk-ins?", 20], ["out", "ai", "Yes, but Saturdays fill up. Want me to book you a time?", 20]] },
  t4: { name: "Priya Shah", source: "google", value: 120, details: { service: "Wedding party, 4 cuts" }, notes: "Groom plus three.", lines: [["in", "customer", "Can you do 4 cuts the morning of a wedding?", 90], ["out", "ai", "Yes. We can open early for a party. About $120 total.", 89]] },
  t5: { name: "", source: "text", details: {}, notes: "", lines: [["in", "customer", "Open Monday?", 300], ["out", "ai", "We're closed Mondays. Tuesday from 9.", 300]] },
  q1: { name: "Lena Ortiz", source: "instagram", value: 60, details: { service: "Monthly membership" }, notes: "Asked about the membership.", lines: [["out", "template", "Hi Lena, here's how the membership works: two cuts a month for $60.", 2900]] },
  q2: { name: "Kyle Brandt", source: "google", value: 35, details: { service: "Taper" }, notes: "", lines: [["out", "template", "Hey Kyle, it's been 4 weeks. Want your usual Friday?", 4300]] },
  q3: { name: "Jen Park", source: "web form", value: 35, details: { service: "Cut for her son" }, notes: "", lines: [["in", "customer", "Do you cut curly hair on kids?", 3000], ["out", "template", "Yes, Marco's great with curls.", 2990]] },
  w1: { name: "Henderson family", source: "missed_call", value: 90, details: { service: "Dad + 2 kids" }, notes: "Every 3 weeks.", lines: [["in", "customer", "See you Saturday", 6000]] },
  w2: { name: "Carla Mendez", source: "google", value: 35, details: { service: "Line up" }, notes: "Left a 5-star review.", lines: [["in", "customer", "Clean as always", 9000]] },
  w3: { name: "Bill Turner", source: "google", value: 40, details: { service: "Cut + hot towel" }, notes: "Overdue, last visit 7 weeks ago.", lines: [["out", "template", "Hey Bill, been a minute. Want your usual?", 13000]] },
  w4: { name: "Grace Lee", source: "web form", value: 30, details: { service: "Kids cut" }, notes: "", lines: [["in", "customer", "Thanks!", 14000]] },
  w5: { name: "Omar Diaz", source: "instagram", value: 45, details: { service: "Fade + beard" }, notes: "Referred Dana.", lines: [["in", "customer", "Best fade in town", 20000]] },
  l2: { name: "Nate Brooks", source: "google", value: 45, details: { service: "Fade" }, notes: "No-show twice.", lines: [["in", "customer", "Sorry, can't make it", 22000]] },
  l3: { name: "Ava Patel", source: "google", value: 30, details: { service: "Kids cut" }, notes: "", lines: [["in", "customer", "Rescheduling later", 23000]] },
};

/** Rewrites the example's threads and records in place for a restaurant or barbershop. */
export function applyNiche<T>(niche: string, threads: Record<string, { thread: { customer_name: string; source: string }; texts: T[] }>, crm: Record<string, { details: unknown; value?: number | null; notes: string; measure?: unknown }>, tx: (dir: Line[0], kind: Line[1], body: string, ago: number) => T) {
  const set = niche === "restaurant" ? R : niche === "barber" || niche === "salon" ? B : null;
  if (!set) return;
  for (const [id, r] of Object.entries(set)) {
    const t = threads[id]; if (t) { t.thread.customer_name = r.name; t.thread.source = r.source; t.texts = r.lines.map(l => tx(l[0], l[1], l[2], l[3])); }
    const c = crm[id]; if (c) { c.details = r.details; c.notes = r.notes; if (r.value !== undefined) c.value = r.value; delete c.measure; }
  }
  for (const id of Object.keys(threads)) if (!set[id]) delete threads[id];
}
