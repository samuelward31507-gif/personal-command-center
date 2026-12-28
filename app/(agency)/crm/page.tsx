"use client";
import { Pill, toneForStatus } from "../ui/logo";
import { I, isClient } from "./pro";
import { Head } from "./head";
import { Table, type Bulk, type Col, type Done } from "./table";
import type { FlowLead } from "../../api/flow/route";
import { useSearchParams } from "next/navigation";
import { DomainChip, FavButton, Nudge, daysSince } from "../ui/parts";
import AuditCard from "../ui/audit-card";
import ContactDeals from "./contact-deals";
import ProspectReportCard from "./prospect-report-card";
import Link from "next/link";
import { Suspense, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Logo } from "../ui/logo";
import { reportSection } from "@/lib/business-audit";
import { CALL_MODE_GROUPS, OUTCOME_LABELS, type CallOutcome } from "@/lib/call-outcomes";
import SuggestedDeal, { type SuggestedDealData } from "../suggested-deal";
import "./crm.css";
import "./contacts.css";
import ImportModal from "./import-modal";
import InfoKit from "./info-kit";
import DiscoveryPanel from "./discovery-panel";
import TextDraft, { type TextContext } from "./text-draft";
type Contact={id:string;name:string;company:string;role:string;email:string;phone:string;website:string;instagram:string;facebook:string;linkedin?:string;niche?:string;location:string;timeZone:string;status:"Lead"|"Contact"|"Customer"|"Partner";source:string;lastContact:string;lastTouchAt?:string;lastNote?:string;lastTouchOutcome?:string;nextFollowUp:string;notes:string;createdAt:string};
type Activity={id:string;contact_id:string;channel:"call"|"text"|"note";action:string;outcome:string;notes:string;sequence_step:number|null;occurred_at:string};
const KEY="cinder.crm.contacts.v1";
const blank={name:"",company:"",role:"",email:"",phone:"",website:"",instagram:"",facebook:"",linkedin:"",location:"",timeZone:"",status:"Lead" as Contact["status"],source:"",lastContact:"",nextFollowUp:"",notes:""};
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");};
const localDay=(iso:string)=>{const d=new Date(iso);return Number.isNaN(d.getTime())?"":d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");};
const touchedToday=(c:Contact)=>!!c.lastTouchAt&&localDay(c.lastTouchAt)===today();
const outcomeText=(o?:string)=>{const t=String(o||"").replaceAll("_"," ").trim();return t?t.charAt(0).toUpperCase()+t.slice(1):"Logged";};
const timeText=(iso:string)=>{const d=new Date(iso);return Number.isNaN(d.getTime())?"":d.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});};
const dateLabel=(v:string)=>v?new Date(/^\d{4}-\d{2}-\d{2}$/.test(v)?v+"T12:00:00":v).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"}):"—";

type Row=Contact&{flow?:FlowLead};
const STATUSES=["Lead","Prospect","Contact","Customer","Partner"];
const STAGE:Record<FlowLead["stage"],string>={new:"Not started",sequence:"In touch",call:"Call today",replied:"Replied",booked:"In a deal",done:"Closed"};
const STAGE_TAB:Record<string,string>={call:"Call today",replied:"Replied",new:"Not started",sequence:"In touch"};
const PRESETS=[{name:"All",view:{}},...(["call","replied","new"] as const).map(k=>({name:STAGE[k],view:{rules:[{col:"stage",op:"is",value:k}]}}))];
/** Someone with a deal is in a deal, whatever the call sequence says. */
const stageOf=(c:Row)=>c.flow?c.flow.next.label==="In Deals"?"booked" as const:c.flow.stage:null;
const nameOf=(c:Row)=>c.company||c.name,hrefOf=(c:Row)=>`/crm/client/${c.id}`,searchOf=(c:Row)=>[c.company,c.name,c.phone,c.email,c.location,c.niche,c.notes].join(" ");
const personOf=(c:Row)=>c.company&&c.name&&c.name!==c.company?c.name:"";
const who=(c:Row):ReactNode=><><Logo name={nameOf(c)} website={c.website} size={22} biz={isClient(c.status==="Customer"?"paid":"")} /><b>{nameOf(c)}</b>{personOf(c)&&<span>{personOf(c)}</span>}</>;
const callOf=(c:Row)=>c.phone?<a className="pbt" href={"tel:"+c.phone.replace(/[^+\d]/g,"")}>Call</a>:null;
const short=(v?:string|null)=>v?new Date(v.length===10?v+"T12:00:00":v).toLocaleDateString("en-US",{month:"short",day:"numeric"}):"";
const site=(v?:string)=>(v||"").replace(/^https?:\/\/(www\.)?/,"").replace(/\/$/,"");
const out=(v:string|undefined,base:string)=>v?<a className="tb-l" href={/^https?:/.test(v)?v:"https://"+base+v.replace(/^@/,"")} target="_blank" rel="noreferrer" onClick={e=>e.stopPropagation()}>{site(v).replace(/^(instagram|facebook)\.com\//,"")}</a>:null;
const lastOf=(c:Row)=>c.flow?.touches.at(-1)?.at??c.lastTouchAt??null;
const COLS:Col<Row>[]=[
 {key:"stage",label:"Where it is",kind:"pick",w:112,get:stageOf,options:Object.entries(STAGE),show:c=>{const s=stageOf(c);return s&&<span className={"tb-pill"+(s==="replied"||s==="call"?" is-hot":"")}>{STAGE[s]}</span>},phone:true},
 {key:"next",label:"Next",kind:"text",w:142,get:c=>c.flow?.next.label??null},
 {key:"phone",label:"Phone",kind:"text",w:128,get:c=>c.phone,edit:"tel"},
 {key:"location",label:"Where",kind:"text",w:128,get:c=>c.location,edit:"text",phone:true},
 {key:"last",label:"Last contact",kind:"date",w:100,get:lastOf,show:c=>short(lastOf(c))},
 {key:"nextFollowUp",label:"Follow up",kind:"date",w:92,get:c=>c.nextFollowUp||null,edit:"date",show:c=><span className={c.nextFollowUp<=today()?"tb-now":""}>{short(c.nextFollowUp)}</span>},
 {key:"email",label:"Email",kind:"text",w:166,get:c=>c.email,edit:"email"},
 {key:"instagram",label:"Instagram",kind:"text",w:142,get:c=>c.instagram,edit:"text",show:c=>out(c.instagram,"instagram.com/"),off:true},
 {key:"facebook",label:"Facebook",kind:"text",w:142,get:c=>c.facebook,edit:"text",show:c=>out(c.facebook,"facebook.com/"),off:true},
 {key:"website",label:"Website",kind:"text",w:172,get:c=>c.website,edit:"url",show:c=>out(c.website,""),off:true},
 {key:"person",label:"Person",kind:"text",w:140,get:personOf,edit:"text",off:true},
 {key:"niche",label:"Kind of business",kind:"pick",w:150,get:c=>c.niche??"",edit:"text",off:true},
 {key:"status",label:"Status",kind:"pick",w:112,get:c=>c.status,edit:"pick",options:STATUSES.map(x=>[x,x]),off:true},
 {key:"touches",label:"Times contacted",kind:"number",w:122,end:true,get:c=>c.flow?.touches.length??0,off:true},
 {key:"source",label:"Came from",kind:"pick",w:130,get:c=>c.source,edit:"text",off:true},
 {key:"notes",label:"Notes",kind:"text",w:260,get:c=>c.notes,edit:"text",off:true},
 {key:"createdAt",label:"Added",kind:"date",w:100,get:c=>c.createdAt,show:c=>short(c.createdAt),off:true},
];
const BULK:Bulk<Row>["fields"]=[{key:"nextFollowUp",label:"Follow up",type:"date"},{key:"status",label:"Status",type:"pick",options:STATUSES.map(x=>[x,x])},{key:"niche",label:"Kind of business",type:"text"},{key:"location",label:"Where",type:"text"},{key:"source",label:"Came from",type:"text"}];
const copyMany=async(list:string[],one:string,many:string):Promise<Done>=>{const v=[...new Set(list.map(x=>x.trim()).filter(Boolean))];if(!v.length)return{bad:`None of them have ${one==="email"?"an email":"a phone number"}.`};try{await navigator.clipboard.writeText(v.join(one==="email"?", ":"\n"))}catch{return{bad:"Your browser didn't allow copying. Try again."}}return{say:`${v.length.toLocaleString("en-US")} ${v.length===1?one:many} copied`}};
function exportCsv(list:Contact[]){const cols:(keyof Contact)[]=["name","company","role","email","phone","website","instagram","facebook","location","status","source","lastContact","nextFollowUp","notes","createdAt"];const q=(v:unknown)=>'"'+String(v??"").replaceAll('"','""')+'"';const csv=[cols.join(","),...list.map(c=>cols.map(k=>q(c[k])).join(","))].join("\r\n");const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="cinder-contacts.csv";a.click();URL.revokeObjectURL(url)}
export default function CompaniesPage(){return <Suspense fallback={null}><Companies/></Suspense>}
function Companies(){
 const stage=useSearchParams().get("stage")??"",[flow,setFlow]=useState<Map<string,FlowLead>>(new Map());
 useEffect(()=>{let on=true;fetch("/api/flow",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(d=>{if(on&&d?.leads)setFlow(new Map((d.leads as FlowLead[]).map(l=>[l.id,l])))}).catch(()=>{});return()=>{on=false}},[]);
 const [contacts,setContacts]=useState<Contact[]>([]),[loaded,setLoaded]=useState(false),[show,setShow]=useState(false),[selected,setSelected]=useState<string|null>(null),[editing,setEditing]=useState<string|null>(null),[draft,setDraft]=useState(blank),[saved,setSaved]=useState(true),[activities,setActivities]=useState<Activity[]>([]),[activityLoading,setActivityLoading]=useState(false),[showImport,setShowImport]=useState(false),[sheet,setSheet]=useState(false);
 useEffect(()=>{const p=new URLSearchParams(window.location.search);const c=p.get("contact");if(c&&/^[0-9a-f-]{36}$/i.test(c)){setSelected(c);setSheet(true)}if(p.get("new")==="1"){setDraft(blank);setEditing(null);setShow(true)}},[]);
 useEffect(()=>{let active=true;fetch("/api/contacts",{cache:"no-store"}).then(async r=>{if(!r.ok)throw new Error("Could not load contacts");return r.json()}).then(data=>{if(active)setContacts(Array.isArray(data.contacts)?data.contacts:[]);if(active)setSaved(true)}).catch(()=>{if(active)setSaved(false)}).finally(()=>{if(active)setLoaded(true)});return()=>{active=false}},[]);
 const [tab,setTab]=useState<"activity"|"fields"|"work">("activity");
 const [outcomeNote,setOutcomeNote]=useState(""),[outcomeBusy,setOutcomeBusy]=useState<CallOutcome|null>(null),[outcomeResult,setOutcomeResult]=useState<{ok:boolean;text:string;deal?:SuggestedDealData|null;textCtx?:TextContext|null;contactId?:string;who?:string}|null>(null),[callFor,setCallFor]=useState<string|null>(null);
 useEffect(()=>{setOutcomeNote("");setOutcomeResult(null)},[selected]);
 async function logOutcome(contact:Contact,outcome:CallOutcome){
  if(outcome==="do_not_contact"&&!confirm("Mark "+contact.name+" do not contact? This stops all outreach and suppresses the number and email."))return;
  setOutcomeBusy(outcome);setOutcomeResult(null);
  try{
   const r=await fetch("/api/contacts/outcome",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contactId:contact.id,outcome,notes:outcomeNote})});
   const data=await r.json().catch(()=>({}));
   if(!r.ok)throw new Error(data.error||"Could not log this outcome.");
   const parts=["Logged: "+data.label];
   parts.push(data.nextFollowUp?"follow-up "+dateLabel(data.nextFollowUp):"follow-up cleared");
   if(data.sequenceStopped)parts.push("sequence stopped");
   if(data.suppressed)parts.push("suppressed");
   for(const d of data.deals||[])parts.push("“"+d.title+"” → "+d.to);
   setOutcomeResult({ok:true,text:parts.join(" · "),deal:data.suggestedDeal||null,textCtx:data.text&&(data.text.template||data.text.notice||data.text.tasks?.length||data.text.closed)?data.text:null,contactId:contact.id,who:contact.company||contact.name});setOutcomeNote("");setCallFor(null);
   if(data.activity)setActivities(old=>[data.activity,...old.filter(a=>a.id!==data.activity.id)].slice(0,100));
   setContacts(old=>old.map(c=>c.id===contact.id?{...c,nextFollowUp:data.nextFollowUp||"",lastContact:new Date().toISOString(),lastTouchAt:new Date().toISOString(),lastTouchOutcome:outcome}:c));
  }catch(e){setOutcomeResult({ok:false,text:e instanceof Error?e.message:"Could not log this outcome."})}
  finally{setOutcomeBusy(null)}
 }
 const [latestAudit,setLatestAudit]=useState<{id:string;title:string;content:string;confidence:string;createdAt:string}|null>(null),[auditLoading,setAuditLoading]=useState(false);
 useEffect(()=>{if(!selected){setLatestAudit(null);return}let active=true;setAuditLoading(true);fetch("/api/research-artifacts?type=audit_prep&contactId="+encodeURIComponent(selected),{cache:"no-store"}).then(async r=>{if(!r.ok)throw new Error("Could not load audits");return r.json()}).then(data=>{const list=Array.isArray(data.artifacts)?data.artifacts.filter((a:{status:string})=>a.status!=="archived"):[];list.sort((a:{createdAt:string},b:{createdAt:string})=>String(b.createdAt).localeCompare(String(a.createdAt)));if(active)setLatestAudit(list[0]??null)}).catch(()=>{if(active)setLatestAudit(null)}).finally(()=>{if(active)setAuditLoading(false)});return()=>{active=false}},[selected]);
 useEffect(()=>{if(!selected){setActivities([]);return}let active=true;setActivityLoading(true);fetch("/api/call-logs?contactId="+encodeURIComponent(selected),{cache:"no-store"}).then(async r=>{if(!r.ok)throw new Error("Could not load activity");return r.json()}).then(data=>{if(active)setActivities(Array.isArray(data.activities)?data.activities:[])}).catch(()=>{if(active)setActivities([])}).finally(()=>{if(active)setActivityLoading(false)});return()=>{active=false}},[selected]);
 async function logActivity(contact:Contact){try{const response=await fetch("/api/call-logs",{method:"POST",keepalive:true,headers:{"Content-Type":"application/json"},body:JSON.stringify({contactId:contact.id,channel:"call",action:"outbound_call",outcome:"initiated",notes:"Call launched from Cinder CRM."})});if(!response.ok)return;const data=await response.json();if(selected===contact.id&&data.activity)setActivities(old=>[data.activity,...old].slice(0,100))}catch{/* Call launch should not be blocked by activity logging. */}}
 function callContact(contact:Contact){if(!contact.phone)return;if(touchedToday(contact)&&!confirm("You already called "+contact.name+" today at "+timeText(contact.lastTouchAt||"")+" ("+outcomeText(contact.lastTouchOutcome).toLowerCase()+"). Call again?"))return;void logActivity(contact);setSelected(contact.id);setCallFor(contact.id);window.location.href="tel:"+contact.phone.replace(/[^+\d]/g,"")}
 const visible=contacts;
 const current=contacts.find(c=>c.id===selected);
 const idx=current?visible.findIndex(c=>c.id===current.id):-1,nextContact=idx>=0?visible[idx+1]:undefined,prevContact=idx>0?visible[idx-1]:undefined;
 const go=(c?:Contact)=>{if(!c)return;setSelected(c.id);setSheet(true);setTimeout(()=>{document.querySelector(".ct-table tr.is-on")?.scrollIntoView({block:"nearest"});document.querySelector(".ct-drawer")?.scrollTo({top:0})},0)};
 useEffect(()=>{if(!sheet)return;const k=(e:KeyboardEvent)=>{if(e.metaKey||e.ctrlKey||e.altKey||(e.target as HTMLElement)?.closest?.("input,textarea,select,[contenteditable='true']"))return;if(e.key==="ArrowDown"||e.key==="j"){e.preventDefault();go(nextContact)}else if(e.key==="ArrowUp"||e.key==="k"){e.preventDefault();go(prevContact)}};window.addEventListener("keydown",k);return()=>window.removeEventListener("keydown",k)});
 useEffect(()=>{if(!sheet)return;const k=(e:KeyboardEvent)=>{if(e.key==="Escape"&&!(e.target as HTMLElement)?.closest?.("input,textarea,select"))setSheet(false)};window.addEventListener("keydown",k);return()=>window.removeEventListener("keydown",k)},[sheet]);
 const calledToday=contacts.filter(touchedToday).length;
 const due=contacts.filter(c=>c.nextFollowUp&&c.nextFollowUp<=today()).length;
 function add(){setDraft(blank);setEditing(null);setShow(true)}
 function edit(c:Contact){const {id,createdAt,...fields}=c;setDraft({...fields,linkedin:fields.linkedin??""});setEditing(id);setShow(true)}
 async function save(e:React.FormEvent){e.preventDefault();if(!draft.name.trim())return;setSaved(false);try{const send=(allowDuplicate:boolean)=>fetch("/api/contacts",{method:editing?"PATCH":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...draft,name:draft.name.trim(),...(editing?{id:editing}:{}),...(allowDuplicate?{allowDuplicate:true}:{})})});let response=await send(false);if(response.status===409&&!editing){const dup=await response.json().catch(()=>({}));if(dup.duplicateId){if(confirm(`${dup.duplicateName||"This person"} is already in Cinder (same ${dup.matchedOn||"email or phone"}). Open that contact instead?\n\nCancel adds a separate contact anyway.`)){setSelected(dup.duplicateId);setShow(false);return}response=await send(true)}}if(!response.ok)throw new Error("Save failed");const result=await response.json();const id=editing||result.id;const listResponse=await fetch("/api/contacts",{cache:"no-store"});if(!listResponse.ok)throw new Error("Could not refresh contacts");const data=await listResponse.json();setContacts(data.contacts||[]);setSelected(id||null);setSaved(true);setShow(false)}catch{setSaved(false);alert("Could not save this contact. Check that you are signed in and try again.")}}

 const href=(v:string,base="")=>v.startsWith("http")?v:"https://"+base+v.replace(/^@/,"");
 const saveCell=useCallback(async(id:string,col:string,value:string):Promise<string|true>=>{
  const r=await fetch("/api/contacts",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,set:{[col]:value}})}).catch(()=>null),j=await r?.json().catch(()=>({}));
  if(!r?.ok)return j?.error||"That didn't save. Try again.";
  setContacts(l=>l.map(c=>c.id!==id?c:{...c,...(col==="person"?{name:value||c.company}:{[col]:value})}));return true;
 },[]);
 // Many at once. Every change goes in one request, and undo is the same request with what was there before.
 const setMany=useCallback(async(rows:Row[],col:string,value:string):Promise<Done>=>{
  const key=col as "nextFollowUp"|"status"|"niche"|"location"|"source",label=BULK.find(f=>f.key===col)!.label,was=rows.map(r=>({id:r.id,value:String(r[key]??"").slice(0,col==="nextFollowUp"?10:300)})),to=new Set(rows.map(r=>r.id));
  const send=async(list:{id:string;value:string}[])=>{const r=await fetch("/api/contacts",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({many:{col,rows:list}})}).catch(()=>null),j=await r?.json().catch(()=>({})) as {error?:string}|undefined;return r?.ok?true:j?.error||"That didn't save. Try again."};
  const ok=await send(rows.map(r=>({id:r.id,value})));if(ok!==true)return{bad:ok};setContacts(l=>l.map(c=>to.has(c.id)?{...c,[key]:value}:c));
  return{say:`${label} ${value?"changed":"cleared"} on ${rows.length.toLocaleString("en-US")} ${rows.length===1?"company":"companies"}`,undo:async()=>{const b=await send(was);if(b===true){const m=new Map(was.map(w=>[w.id,w.value]));setContacts(l=>l.map(c=>m.has(c.id)?{...c,[key]:m.get(c.id)!}:c))}return b}};
 },[]);
 const bulk=useMemo(():Bulk<Row>=>({fields:BULK,set:setMany,acts:[{label:"Follow up today",run:r=>setMany(r,"nextFollowUp",today())},{label:"Copy emails",run:r=>copyMany(r.map(c=>c.email),"email","emails")},{label:"Copy phones",run:r=>copyMany(r.map(c=>c.phone),"phone number","phone numbers")},{label:"Export",run:r=>{exportCsv(r);return{say:`${r.length.toLocaleString("en-US")} exported`}}}]}),[setMany]);
 const table=useMemo(()=>contacts.map(c=>({...c,flow:flow.get(c.id)})),[contacts,flow]);
 return <div className="one ct-page" role="region" aria-label="Companies">
  <Head icon="company" title="Companies" sub={contacts.length?`${contacts.length.toLocaleString("en-US")} in all${due?`, ${due} due a follow-up`:""}`:""}>
   <button type="button" className="pbt hide-s" onClick={()=>exportCsv(contacts)} disabled={!contacts.length}>Export</button>
   <button type="button" className="pbt" onClick={()=>setShowImport(true)}>Import</button>
   <button type="button" className="pbt is-p" onClick={add}><I n="plus" />Add</button>
  </Head>
  {loaded&&!saved&&<p className="cs-err pin" role="alert">Couldn&apos;t reach your workspace. Changes may not save. Refresh to try again.</p>}
  {loaded?<Table<Row> of="companies" rows={table} cols={COLS} nameLabel="Company" nameOf={nameOf} name={who} search={searchOf} href={hrefOf} many={["company","companies"]} presets={PRESETS} start={STAGE_TAB[stage]??null} onSave={saveCell} act={callOf} bulk={bulk} none={<>No companies yet. <button type="button" onClick={()=>setShowImport(true)}>Import a list</button></>} />:<div className="tb-wait" aria-busy="true" />}

  {sheet&&current&&<div className="ct-scrim" onMouseDown={e=>{if(e.target===e.currentTarget)setSheet(false)}}>
   <div className="ct-drawer" role="dialog" aria-modal="true" aria-label={current.company||current.name}>
    <div className="ct-dtop">
     <span className="u-note">{idx>=0?`${idx+1} of ${visible.length}`:""}</span>
     <div style={{display:"flex",gap:4}}>
      <button type="button" className="u-btn u-btn-bare" disabled={!prevContact} onClick={()=>go(prevContact)} aria-label="Previous contact">Previous</button>
      <button type="button" className="u-btn u-btn-bare" disabled={!nextContact} onClick={()=>go(nextContact)} aria-label="Next contact">Next</button>
      <button type="button" className="u-btn u-btn-bare" onClick={()=>setSheet(false)} aria-label="Close">Close</button>
     </div>
    </div>
    <div className="rp-head">
     <Logo name={current.company||current.name} website={current.website} size={44} />
     <div className="rp-id">
      <h2 className="ct-name">{current.company||current.name}</h2>
      <p className="ct-sub">{[current.company?current.name:"",current.role].filter(Boolean).join(", ")||"No role on file"}</p>
      <div className="rp-meta"><Pill tone={toneForStatus(current.status)}>{current.status}</Pill><DomainChip website={current.website}/>{current.location&&<span>{current.location}</span>}{current.source&&<span>from {current.source}</span>}</div>
     </div>
     <FavButton fav={{id:current.id,name:current.company||current.name,website:current.website,href:"/crm?contact="+current.id}}/>
    </div>
    <div className="ct-actions">
     {current.phone&&<button type="button" className="u-btn u-btn-light" onClick={()=>callContact(current)}>Call {current.phone}</button>}
     {current.email&&<a className="u-btn" href={"mailto:"+current.email}>Email</a>}
     <button type="button" className="u-btn" onClick={()=>edit(current)}>Edit</button>
    </div>
    {touchedToday(current)?<p className="u-flash" role="status" style={{marginTop:16}}>Called today at {timeText(current.lastTouchAt||"")}, {outcomeText(current.lastTouchOutcome).toLowerCase()}. Don&apos;t call again unless they asked.</p>:null}
    {(()=>{const facts=[current.niche?current.niche+" business":"",current.location?"in "+current.location:""].filter(Boolean).join(" ");const last=current.lastNote||current.notes?.split("\n")[0]||"";const s=[facts?facts.charAt(0).toUpperCase()+facts.slice(1)+".":"",last?"Last note: "+last.slice(0,140)+(last.length>140?"…":""):""].filter(Boolean).join(" ");return s?<p className="rp-sum">{s}</p>:null})()}
    {!touchedToday(current)&&(()=>{const d=daysSince(current.lastTouchAt);if(d===null)return <Nudge action={current.phone?"Call":undefined} onAction={()=>callContact(current)}>You haven&apos;t talked yet.</Nudge>;if(current.nextFollowUp&&current.nextFollowUp<=today())return <Nudge tone="warn" action={current.phone?"Call":undefined} onAction={()=>callContact(current)}>Follow-up is due{current.nextFollowUp<today()?" since "+dateLabel(current.nextFollowUp).replace(/, \d{4}$/,""):" today"}.</Nudge>;return d>=7?<Nudge tone="warn" action={current.phone?"Call":undefined} onAction={()=>callContact(current)}>{d} days since you last talked.</Nudge>:null})()}
    {!auditLoading&&<AuditCard content={latestAudit?.content} auditId={latestAudit?.id} contactId={current.id} compact/>}
    <div className="rp-tabs" role="tablist" aria-label="Record">
     {([["activity","Activity",activities.length],["fields","Details",null],["work","Deals & research",null]] as const).map(([k,l,n])=><button key={k} type="button" role="tab" aria-selected={tab===k} className={tab===k?"is-on":""} onClick={()=>setTab(k)}>{l}{n?<span>{n}</span>:null}</button>)}
    </div>
    {tab==="activity"&&<>

    <div className="ct-sec">
     <h3 className="u-h2">{callFor===current.id?"How did the call go?":"Log a call"}</h3>
     <div className="ct-outs">{CALL_MODE_GROUPS.flatMap(g=>g.outcomes).map(o=><button key={o} type="button" disabled={outcomeBusy!==null} className={"ct-out"+(o==="meeting_booked"?" is-win":o==="do_not_contact"?" is-stop":"")} onClick={()=>logOutcome(current,o)}>{outcomeBusy===o?"Saving…":OUTCOME_LABELS[o]}</button>)}</div>
     <textarea className="u-field" value={outcomeNote} onChange={e=>setOutcomeNote(e.target.value)} maxLength={3000} rows={2} placeholder="Note, saved with the outcome (optional)" style={{marginTop:10}}/>
     {outcomeResult&&<p className={"u-flash"+(outcomeResult.ok?"":" is-bad")} role="status" style={{marginTop:10}}>{outcomeResult.text}</p>}
     {outcomeResult?.deal&&<SuggestedDeal key={outcomeResult.text} deal={outcomeResult.deal}/>}
     {outcomeResult?.textCtx&&outcomeResult.contactId&&<TextDraft key={outcomeResult.contactId+outcomeResult.textCtx.callAt} ctx={outcomeResult.textCtx} contactId={outcomeResult.contactId} who={outcomeResult.who||""} primaryClass="u-btn u-btn-light" quietClass="u-btn"/>}
     {outcomeResult?.ok&&nextContact&&<button type="button" className="u-btn" style={{marginTop:10}} onClick={()=>go(nextContact)}>Next: {nextContact.company||nextContact.name}</button>}
    </div>

    <div className="ct-sec">
     <h3 className="u-h2">Activity</h3>
     {activityLoading?<p className="u-note">Loading…</p>:activities.length?<ol className="ct-log">{activities.map(a=><li key={a.id}><span className="ct-log-t">{new Date(a.occurred_at).toLocaleString(undefined,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})}</span><div><strong>{a.action==="outbound_call"?"Call":a.action==="outbound_text"?"Text sent":a.action==="inbound_text"?"They replied":"Note"}<span className="u-quiet">, {a.outcome.replaceAll("_"," ")}</span></strong>{a.notes&&<p>{a.notes}</p>}</div></li>)}</ol>:<p className="u-note">Nothing logged yet.</p>}
    </div>
    </>}
    {tab==="fields"&&<>
    <dl className="ct-facts">
     <div><dt><I n="phone" />Phone</dt><dd>{current.phone?<a href={"tel:"+current.phone}>{current.phone}</a>:"—"}</dd></div>
     <div><dt><I n="mail" />Email</dt><dd>{current.email?<a href={"mailto:"+current.email}>{current.email}</a>:"—"}</dd></div>
     <div><dt><I n="company" />Website</dt><dd>{current.website?<a href={href(current.website)} target="_blank" rel="noreferrer">{current.website.replace(/^https?:\/\//,"")}</a>:"—"}</dd></div>
     <div><dt><I n="pin" />Location</dt><dd>{current.location||"—"}</dd></div>
     <div><dt><I n="person" />Instagram</dt><dd>{current.instagram?<a href={href(current.instagram,"instagram.com/")} target="_blank" rel="noreferrer">{current.instagram}</a>:"—"}</dd></div>
     <div><dt><I n="person" />Facebook</dt><dd>{current.facebook?<a href={href(current.facebook,"facebook.com/")} target="_blank" rel="noreferrer">Page</a>:"—"}</dd></div>
     <div><dt><I n="person" />LinkedIn</dt><dd>{current.linkedin?<a href={href(current.linkedin,"linkedin.com/in/")} target="_blank" rel="noreferrer">Profile</a>:"—"}</dd></div>
     <div><dt><I n="clock" />Last call</dt><dd>{current.lastTouchAt?`${dateLabel(localDay(current.lastTouchAt))}, ${outcomeText(current.lastTouchOutcome).toLowerCase()}`:"Never"}</dd></div>
     <div><dt><I n="cal" />Next follow-up</dt><dd>{dateLabel(current.nextFollowUp)}</dd></div>
    </dl>
    {current.notes&&<div className="ct-sec"><h3 className="u-h2">Notes</h3><p className="ct-notes">{current.notes}</p></div>}
    </>}
    {tab==="work"&&<>
    <div className="ct-sec ct-legacy">
     {(()=>{if(auditLoading)return <><h3 className="u-h2">Research</h3><p className="u-note">Loading…</p></>;if(!latestAudit)return <><h3 className="u-h2">Research</h3><p className="u-note">No research yet. <Link href={`/crm/audit?contact=${current.id}`} style={{textDecoration:"underline"}}>Research this business</Link></p></>;const plain=(t:string)=>t.replace(/\*\*/g,"").replace(/^[-*•]\s+/gm,"- ").trim();const verdict=plain(reportSection(latestAudit.content,"Verdict")).replace(/^- /,""),next=plain(reportSection(latestAudit.content,"Next CRM action")).replace(/^- /,"");return <><div className="u-h2-row"><h3 className="u-h2">Research</h3><Link className="u-note" href={`/crm/audits/${latestAudit.id}`} style={{textDecoration:"underline"}}>Full report</Link></div>{verdict&&<p className="ct-notes">{verdict}</p>}{next&&<p className="ct-notes" style={{marginTop:8}}><span className="u-quiet">Next step: </span>{next}</p>}<p className="u-note" style={{marginTop:8}}>{new Date(latestAudit.createdAt).toLocaleDateString(undefined,{month:"short",day:"numeric"})}, {latestAudit.confidence} confidence. Written by AI, verify before quoting.</p></>})()}
    </div>

    <div className="ct-legacy"><ContactDeals contactId={current.id} name={current.name} company={current.company}/></div>
    <div className="ct-legacy"><InfoKit key={current.id} id={current.id} name={current.name} company={current.company||""} notes={current.notes||""} onReply={a=>{setActivities(old=>[a,...old].slice(0,100))}}/></div>
    <details className="ct-more"><summary>Discovery notes and report card</summary><div className="ct-legacy"><div className="crm-detail-section"><DiscoveryPanel key={"disc-"+current.id} contactId={current.id}/></div><ProspectReportCard contactId={current.id} company={current.company||current.name}/></div></details>
    </>}

    <div className="ct-foot"><span className="u-note">Added {dateLabel(current.createdAt.slice(0,10))}</span><button className="u-btn u-btn-bare" onClick={()=>{if(confirm("Park this contact? Their follow-up is cleared and any sequence stops. Nothing is deleted.")){fetch("/api/contacts?id="+encodeURIComponent(current.id),{method:"DELETE"}).then(response=>{if(response.ok){setContacts(old=>old.map(c=>c.id===current.id?{...c,nextFollowUp:""}:c));setSelected(null);setSheet(false)}else alert("Could not park this contact. Please try again.")}).catch(()=>alert("Could not park this contact. Please try again."))}}}>Park</button></div>
   </div>
  </div>}

  {showImport&&<div className="crm-page" style={{display:"contents"}}><ImportModal existingContacts={contacts.map(c=>({email:c.email,phone:c.phone}))} onClose={()=>setShowImport(false)} onImported={()=>{fetch("/api/contacts",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(data=>{if(data)setContacts(data.contacts||[])})}}/></div>}

  {show&&<div className="u-scrim" onMouseDown={e=>{if(e.target===e.currentTarget)setShow(false)}}>
   <form className="u-dialog" style={{width:"min(640px,100%)",maxHeight:"calc(100vh - 36px)",overflowY:"auto"}} onSubmit={save} role="dialog" aria-modal="true" aria-labelledby="ct-form-title">
    <h3 id="ct-form-title">{editing?"Edit contact":"Add contact"}</h3>
    <div className="ct-form">
     <label className="u-lab ct-full">Full name<input className="u-field" required autoFocus maxLength={120} value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})} placeholder="Jordan Smith"/></label>
     <label className="u-lab">Company<input className="u-field" maxLength={160} value={draft.company} onChange={e=>setDraft({...draft,company:e.target.value})} placeholder="Ridgeline Fence Co."/></label>
     <label className="u-lab">Role<input className="u-field" maxLength={120} value={draft.role} onChange={e=>setDraft({...draft,role:e.target.value})} placeholder="Owner"/></label>
     <label className="u-lab">Phone<input className="u-field" type="tel" maxLength={40} value={draft.phone} onChange={e=>setDraft({...draft,phone:e.target.value})} placeholder="(720) 555-0148"/></label>
     <label className="u-lab">Email<input className="u-field" type="email" maxLength={254} value={draft.email} onChange={e=>setDraft({...draft,email:e.target.value})} placeholder="name@company.com"/></label>
     <label className="u-lab">Website<input className="u-field" maxLength={500} value={draft.website} onChange={e=>setDraft({...draft,website:e.target.value})} placeholder="company.com"/></label>
     <label className="u-lab">Location<input className="u-field" maxLength={300} value={draft.location} onChange={e=>setDraft({...draft,location:e.target.value})} placeholder="Denver, CO"/></label>
     <label className="u-lab">Instagram<input className="u-field" maxLength={500} value={draft.instagram} onChange={e=>setDraft({...draft,instagram:e.target.value})} placeholder="instagram.com/handle"/></label>
     <label className="u-lab">Facebook<input className="u-field" maxLength={500} value={draft.facebook} onChange={e=>setDraft({...draft,facebook:e.target.value})} placeholder="facebook.com/page"/></label>
     <label className="u-lab">LinkedIn<input className="u-field" maxLength={500} value={draft.linkedin??""} onChange={e=>setDraft({...draft,linkedin:e.target.value})} placeholder="linkedin.com/in/name"/></label>
     <label className="u-lab">Status<select className="u-field" value={draft.status} onChange={e=>setDraft({...draft,status:e.target.value as Contact["status"]})}><option>Lead</option><option>Contact</option><option>Customer</option><option>Partner</option></select></label>
     <label className="u-lab">Time zone<select className="u-field" value={draft.timeZone||""} onChange={e=>setDraft({...draft,timeZone:e.target.value})}><option value="">Auto, from state or area code</option><option value="America/New_York">Eastern</option><option value="America/Chicago">Central</option><option value="America/Denver">Mountain</option><option value="America/Phoenix">Arizona</option><option value="America/Los_Angeles">Pacific</option><option value="America/Anchorage">Alaska</option><option value="Pacific/Honolulu">Hawaii</option></select></label>
     <label className="u-lab">Source<input className="u-field" maxLength={100} value={draft.source} onChange={e=>setDraft({...draft,source:e.target.value})} placeholder="Cold call, referral"/></label>
     <label className="u-lab">Next follow-up<input className="u-field" type="date" value={draft.nextFollowUp} onChange={e=>setDraft({...draft,nextFollowUp:e.target.value})}/></label>
     <label className="u-lab ct-full">Notes<textarea className="u-field" rows={4} maxLength={5000} value={draft.notes} onChange={e=>setDraft({...draft,notes:e.target.value})} placeholder="Context, last conversation, next step"/></label>
    </div>
    <div style={{display:"flex",justifyContent:"flex-end",gap:8,marginTop:20}}><button type="button" className="u-btn" onClick={()=>setShow(false)}>Cancel</button><button type="submit" className="u-btn u-btn-light">{editing?"Save changes":"Add contact"}</button></div>
   </form>
  </div>}
 </div>;
}
