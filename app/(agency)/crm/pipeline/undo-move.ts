// The one-tap way back after a card is dragged. Only between the open stages: paid, live and lost have their own steps.
import { stageName } from "../pro";
import { toast } from "../toast";

const OPEN = ["booked", "in_progress", "sent", "approved"];
type Card = { id: string; name: string; company: string; stage: string; stage_changed_at?: string; signed_at?: string | null; card_on_file_at?: string | null; paid_at?: string | null };
/** `m` is the card as it was before the move, `order` the column it left. */
export function undoMove(m: Card, to: string, order: string[], post: (b: Record<string, unknown>) => Promise<unknown>) {
  const can = OPEN.includes(m.stage) && to !== stageName("live") && to !== stageName("lost") && !m.card_on_file_at && !m.paid_at;
  toast(`${m.company || m.name} moved to ${to}`, can ? { act: "Undo", run: async () => { await post({ action: "move", id: m.id, stage: m.stage, order, undo: { at: m.stage_changed_at, signed: !!m.signed_at } }); } } : {});
}

/** Someone who has paid, gone live or saved a card is a client. A stray drag never sends them back to being a prospect. */
/** The same rule without saying anything, for moving many at once. */
export const locked = (m: Card, to: string) => !!(m.paid_at || m.card_on_file_at || m.stage === "paid" || m.stage === "live") && OPEN.includes(to) && to !== m.stage;
export const canUndo = (m: Card) => OPEN.includes(m.stage) && !m.card_on_file_at && !m.paid_at;
export function isLocked(m: Card, to: string): boolean {
  if (!(m.paid_at || m.card_on_file_at || m.stage === "paid" || m.stage === "live") || !OPEN.includes(to) || to === m.stage) return false;
  toast(`${m.company || m.name} is a client now. Change their stage from their own page.`, { bad: true }); return true;
}
