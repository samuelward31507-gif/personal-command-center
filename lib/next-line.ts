// A first answer for Sam when Grok hasn't written one: worked out from what they said and where their site is. Plain rules, no guesses.
// Never makes up a price, a date or a promise. When it can't tell, it says nothing and Sam writes it.
export type Lineable = { stage?: string | null; link?: string | null; price?: number | string | null; said: string };
export type Line = { text: string; why: string };

const has = (s: string, r: RegExp) => r.test(s), none = (why: string): Line => ({ text: "", why });
const FOOD = /taco|grill|kitchen|diner|cafe|coffee|baker|cake|donut|pizza|restaurant|food|bbq|smokehouse|cantina|wings|burger|eats|cookie/i;

export function answerFor(name: string, p: Lineable): Line {
  const s = p.said.trim().toLowerCase().replace(/[’`]/g, "'"), seen = ["sent", "approved", "paid", "live"].includes(p.stage ?? ""), cost = Number(p.price) || 0;
  if (!s) return none("They wrote without any text. Open the conversation to see it.");
  // Bad news is never answered by a rule.
  if (has(s, /\b(hospital|surgery|cancer|passed away|funeral|died|death|sick|ill(ness)?|emergency|stroke|heart attack|family (issue|matter|situation)|accident)\b/) || has(s, /\b(mom|mum|mother|dad|father|wife|husband|son|daughter|brother|sister|grandma|grandpa|parent)('?s)?\b[^.!?]{0,20}\b(condition|health|diagnosis|treatment|chemo)\b/)) return none("This one's personal. Write it yourself, and don't sell.");
  if (has(s, /\b(stop|unsubscribe|remove me|don't (message|contact|email)|leave (me|us) alone|spam|report(ing|ed)? you)\b/)) return none("Sounds like they want you to stop. Mark it done and leave them be.");
  if (has(s, /\b(scam|legit|real person|a bot|is this ai)\b/)) return { text: "Fair question, I'd ask too. I'm Sam, I build websites for local spots. Happy to hop on a quick call so you know I'm real. Want to?", why: "They're not sure you're real" };
  if (has(s, /\b(how much|price|pricing|cost|charge|what do you want for|rates?)\b/)) {
    if (seen && cost > 0) return { text: `It'd be $${cost.toLocaleString("en-US")} for yours. Want me to send over the details?`, why: "They asked the price. This is the one saved on their deal" };
    return { text: "Depends what you want on it, so let me put the homepage together first. That part's free, and then you can see if it's even worth it to you. Sound good?", why: "They asked the price before seeing anything" };
  }
  if (has(s, /\b(wife|husband|partner|boss|owner|brother|family|think (about|on|it)|let me (talk|check|ask|see))\b/) && !has(s, /\bi'?m the owner\b/)) return { text: "Of course, no rush. If they want anything changed just tell me and I'll do it.", why: "They want to talk it over" };
  if (has(s, /\b(closed|vacation|holidays?|after (the )?(new year|christmas)|busy|not right now|not at the moment|later|next (week|month|year)|slow season|winter)\b/)) return { text: "Makes sense, enjoy the time off. I'll check back with you after. If you want, I can have a homepage ready to look at by then?", why: "Not right now, but not a no" };
  if (has(s, /\b(already (have|got)|have a (web)?site|got a (web)?site|have (someone|a guy))\b/)) return { text: "Nice, glad you've got one. Want me to show you what a new homepage could look like next to it? Free to look, and no hard feelings if you like yours better.", why: "They already have a site" };
  if (has(s, /\b(no thank|no thanks|not interested|no,? i'?m good|i'?m good|we'?re good|pass)\b/) || /^(no|nope|nah)[.! ]*$/.test(s)) return { text: "No problem at all, thanks for getting back to me. Good luck with everything!", why: "It's a no. Leave it on good terms" };
  if (has(s, /\b(place an order|to order|would you like|what can (we|i) get you|book(ing)? (a|an) (table|appointment))\b/)) return { text: "Not ordering this time haha. I build websites for local spots and wanted to make you a free homepage to look at. Want to see one?", why: "They thought you were a customer" };
  if (has(s, /\b(look like|example|see (some|your)|portfolio|your work|other sites|what (is|would) (it|that|this))\b/)) return { text: "I'd make you a real one with your own photos, so you can see it before you decide anything. Any pictures you'd want on it?", why: "They want to see it first" };
  if (has(s, /\b(yes|yeah|yea|yep|yup|sure|ok(ay)?|sounds good|send it|love (that|it|to)|let'?s do it|go ahead|interested|please|awesome|perfect|absolutely|for sure|down)\b/)) {
    if (seen) return { text: "Awesome. Anything you'd change on it before we get it live?", why: "They like the one they saw" };
    return { text: `Perfect. Send me 3 or 4 photos you like, your hours, and ${FOOD.test(name) ? "your menu" : "what you offer"}. I'll put it together and send it right here.`, why: "They want one. This gets you what you need to build it" };
  }
  return none("");
}

/** The next thing to say to someone who hasn't written, going by where their site is. */
export function nudgeFor(p: Lineable): Line {
  const link = p.link?.trim() ?? "";
  if ((p.stage === "booked" || p.stage === "in_progress") && link) return { text: `Hey, your homepage is ready to look at. It opens best on your phone: ${link}\n\nBe honest, I can change anything.`, why: "It's built and they haven't seen it" };
  if (p.stage === "sent") return { text: "Hey, did you get a chance to look at it? Be honest, happy to change anything you don't like.", why: "They've had it a few days" };
  if (p.stage === "approved") return { text: "Glad you like it. Want me to send the agreement here or to your email?", why: "They said yes" };
  return none("");
}
