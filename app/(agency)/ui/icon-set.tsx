// Every icon in Cinder. One set (Lucide), one size (15px, 16px in the narrow sidebar), one line weight (1.5). Never draw one by hand: add its Lucide name here.
import { AppWindow, ArrowDownToLine, ArrowRight, ArrowUp, ArrowUpRight, Banknote, Bot, Building2, Calendar, ChartNoAxesColumn, Check, ChevronLeft, ChevronRight, CircleAlert, CircleDot, Clock, Copy, Ellipsis, Eye, Facebook, FileText, Globe, House, Instagram, Linkedin, List, Mail, MapPin, MessageSquare, Minus, Music2, Newspaper, PanelLeft, PanelLeftClose, Pencil, Phone, Play, Plus, RotateCcw, Search, Settings2, Share2, Sparkles, Square, SquareKanban, SquarePen, Star, Target, TriangleAlert, User, Users, Workflow, X, type LucideIcon } from "lucide-react";

const SET: Record<string, LucideIcon> = {
  home: House, today: Target, chat: MessageSquare, deals: SquareKanban, phone: Phone, site: AppWindow, news: Newspaper, flow: Workflow, people: Users, num: ChartNoAxesColumn, bot: Bot, set: Settings2, panel: PanelLeft, fold: PanelLeftClose,
  cal: Calendar, money: Banknote, find: Search, plus: Plus, minus: Minus, x: X, mail: Mail, doc: FileText, link: ArrowUpRight, clock: Clock, eye: Eye, pin: MapPin, next: ChevronRight, back: ChevronLeft, go: ArrowRight, up: ArrowUp, ok: Check, pen: Pencil, write: SquarePen,
  warn: TriangleAlert, alert: CircleAlert, list: List, more: Ellipsis, share: Share2, copy: Copy, save: ArrowDownToLine, retry: RotateCcw, play: Play, stop: Square, star: Star, ai: Sparkles, globe: Globe, person: User, company: Building2, status: CircleDot,
  instagram: Instagram, facebook: Facebook, linkedin: Linkedin, tiktok: Music2,
};
/** An icon by name. `side` leaves room when it sits inside a line of text. */
export function I({ n, side }: { n: string; side?: "l" | "r" }) {
  const G = SET[n] ?? FileText;
  return <G className={"pi" + (side ? ` is-${side}` : "")} size={15} strokeWidth={1.5} aria-hidden="true" focusable="false" />;
}
