// What the last page already loaded, so the next one can draw at once and the picture can travel between them. Lives only while the tab is open.
import type { Mockup } from "./pipeline/mockup-cards";

let leads: Mockup[] = [];
export const keepLeads = (l: Mockup[]) => { if (l.length) leads = l; };
export const keptLeads = () => leads;
export const keptFor = (contactId: string) => leads.find(l => l.contact_id === contactId) ?? null;
