const quoteFields = [
  "Service name", "Scope", "Setup fee", "Monthly fee", "Term", "Monthly billing starts",
  "Included usage", "Usage limits or overages", "Launch commitments", "Service commitments",
] as const;
type QuoteField = typeof quoteFields[number];

export function customProposal(company: string, setupFee: number, monthlyFee: number): string {
  const usd = (value: number) => value.toLocaleString("en-US", { style: "currency", currency: "USD" });
  const values: Partial<Record<QuoteField, string>> = { "Setup fee": usd(setupFee), "Monthly fee": usd(monthlyFee) };
  return [`# Proposal for ${company}`, "", "## Quote terms", "", ...quoteFields.map(label =>
    `- **${label}:** ${values[label] ?? `[${label}]`}`
  )].join("\n");
}

export function quoteTerms(content: string) {
  const values = new Map<string, string>();
  for (const match of content.matchAll(/^- \*\*([^\n]+?):\*\*[ \t]+([^\n]+)$/gm)) {
    const name = match[1];
    const value = match[2].trim();
    if (values.has(name)) values.set(name, "");
    else values.set(name, value);
  }
  const missing = quoteFields.filter(label => {
    const value = values.get(label);
    return !value || /\[[^\]]*\]|\{\{/.test(value);
  });
  return { values, missing };
}

export function applyQuoteTerms(draft: string, values: Map<string, string>): string {
  const fields: Record<string, QuoteField> = {
    "Service name from quote": "Service name",
    "Approved scope from the quote": "Scope",
    "Term from the quote": "Term",
    "Billing date or event from the quote": "Monthly billing starts",
    "Included usage from quote": "Included usage",
    "Any limits or overage rates from the quote. Enter None if none apply.": "Usage limits or overages",
    "Any launch dates or commitments from the quote. Enter None if none apply.": "Launch commitments",
    "Any service commitments from the quote. Enter None if none apply.": "Service commitments",
  };
  return draft.replace(/\[([^\]\n]+)\]/g, (whole, key) => {
    const field = fields[key];
    return field ? values.get(field) ?? whole : whole;
  });
}

/** Compare the contract fields we populate from the accepted quote before issuing a link. */
export function changedQuoteTerms(agreement: string, quote: ReturnType<typeof quoteTerms>): string[] {
  const sections = agreement.replace(/\r\n/g, "\n").split(/(?=^## )/m);
  const section = (title: string) => sections.find(part => part.startsWith(title + "\n"))?.trim() ?? "";
  const lines = (title: string) => section(title).split("\n").slice(1).filter(line => line.trim());
  const schedule = lines("## Schedule A — Scope of work");
  const usage = lines("## 7. Usage");
  const unwrap = (line: string | undefined, prefix: string, suffix = "") => {
    if (!line?.startsWith(prefix) || !line.endsWith(suffix)) return "";
    return line.slice(prefix.length, suffix ? -suffix.length : undefined);
  };
  const actual: Partial<Record<QuoteField, string>> = {
    "Service name": unwrap(lines("## 1. Services")[0], "Cinder will provide the **", '** system described in Schedule A (the "System").'),
    Scope: schedule.length === 3 ? schedule[0] : "",
    Term: unwrap(schedule[1], "- Term: **", "**"),
    "Monthly billing starts": unwrap(schedule[2], "**Monthly billing starts:** "),
    "Included usage": unwrap(usage[0], "Included usage: **", "**"),
    "Usage limits or overages": usage.length === 2 ? usage[1] : "",
    "Launch commitments": lines("## 3. Launch terms").join("\n"),
    "Service commitments": lines("## 8. Service commitments").join("\n"),
  };
  return [...new Set([...quote.missing, ...Object.entries(actual)
    .filter(([key, value]) => value !== quote.values.get(key))
    .map(([key]) => key)])];
}
