// Every icon in Cinder. One set (Phosphor), regular weight: 18px in the narrow sidebar, 16px beside words. The place you're in is the only one drawn solid. Never draw one by hand: add its Phosphor name here.
import { ArrowCounterClockwise, ArrowRight, ArrowUp, ArrowUpRight, Briefcase, Buildings, CalendarBlank, CaretLeft, CaretRight, ChartBar, ChatCircle, Check, Clock, Copy, CurrencyDollar, Desktop, DeviceMobile, EnvelopeSimple, Eye, FacebookLogo, FileText, Flag, Gauge, GitBranch, GitFork, Globe, House, Image, Info, InstagramLogo, Layout, Lightning, LinkedinLogo, List, MagnifyingGlass, MapPin, Microphone, Minus, NotePencil, PaperPlaneTilt, PencilSimple, Phone, Play, Plus, SealCheck, ShieldCheck, ShareNetwork, SidebarSimple, SlidersHorizontal, Snowflake, Sparkle, Star, Stop, Storefront, TiktokLogo, User, Users, Warning, X, FunnelSimple, HandTap, HourglassMedium, PushPin, SunHorizon, SquaresFour, Robot, Kanban, UsersThree, Newspaper, GearSix, Columns, DotsSixVertical, CaretDown } from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";

const SET: Record<string, Icon> = {
  home: House, today: SquaresFour, chat: ChatCircle, deals: Kanban, phone: Phone, site: Layout, news: Newspaper, flow: Lightning, clients: UsersThree, people: Users, num: ChartBar, bot: Robot, set: GearSix, case: Briefcase, hand: HandTap, hour: HourglassMedium, pin2: PushPin, sun: SunHorizon, sms: ChatCircle, slide: SlidersHorizontal, fold: SidebarSimple,
  cal: CalendarBlank, money: CurrencyDollar, find: MagnifyingGlass, filter: FunnelSimple, cols: Columns, grip: DotsSixVertical, open: CaretDown, plus: Plus, minus: Minus, x: X, mail: EnvelopeSimple, doc: FileText, link: ArrowUpRight, clock: Clock, eye: Eye, share: ShareNetwork, pin: MapPin, next: CaretRight, back: CaretLeft, go: ArrowRight, up: ArrowUp, ok: Check, pen: PencilSimple, write: NotePencil,
  desk: Desktop, mobile: DeviceMobile, mic: Microphone, photo: Image, send: PaperPlaneTilt, branch: GitBranch, snow: Snowflake, info: Info, shield: ShieldCheck, seal: SealCheck, gauge: Gauge, split: GitFork,
  warn: Warning, list: List, copy: Copy, retry: ArrowCounterClockwise, play: Play, stop: Stop, star: Star, ai: Sparkle, globe: Globe, person: User, store: Storefront, company: Buildings, status: Flag, instagram: InstagramLogo, facebook: FacebookLogo, linkedin: LinkedinLogo, tiktok: TiktokLogo,
};
/** An icon by name. `side` leaves room when it sits inside a line of text. `on` is for the sidebar: 16px, and solid when it's where he is. */
export function I({ n, side, on }: { n: string; side?: "l" | "r"; on?: boolean }) {
  const G = SET[n] ?? FileText;
  return <G className={"pi ph" + (side ? ` is-${side}` : "")} data-i={n} size={16} weight={on ? "fill" : "regular"} aria-hidden="true" focusable="false" />;
}
