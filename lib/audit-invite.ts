// Gmail previews can include the quoted sales email. Judge only the prospect's own words.
export function wantsAudit(snippet: string, category: string): boolean {
  const text = snippet.split(/\sOn\s.{0,220}?wrote:|\s-{2,}\s*Original Message|\sFrom:\s|(?:^|\n)>/i)[0].trim();
  if (!text || /\b(no|not|stop|unsubscribe|remove|cancel|reschedule|already booked|out of (the )?office|wrong person|later|don't|don’t)\b/i.test(text)) return false;
  if (["not_interested", "out_of_office"].includes(category)) return false;
  return /^(yes|sure|sounds good|absolutely|interested|please do|let['’]s do it)\b/i.test(text)
    || /\b(send (me |over )?(the |your |a |some )?(times|link|calendar)|when (are you free|can we meet)|how (can|do) I book|I'd like (to book|the consultation)|I’d like (to book|the consultation))\b/i.test(text)
    || category === "interested";
}
