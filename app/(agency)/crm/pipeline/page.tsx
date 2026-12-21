"use client";
import { Logo } from "../../ui/logo";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { STAGE_PROBABILITY, weightedPipeline, stagesFor, stageLabel, isStale, followUpDue, daysSince, HAS_WEBSITE, HAS_WEBSITE_LABELS, TRACK_LABELS, WEBSITE_SERVICE, type DealStage, type Track, type WebsiteInfo } from "@/lib/offers";
import { offersFrom } from "@/lib/workspace";
import { SOURCE_CHOICES } from "@/lib/lead-source";
import { useWorkspace } from "../../use-workspace";
import "./board.css";
import { ClientLinksPanel } from "./client-links-panel";

type Stage=DealStage;
type Deal={id:string;contactId:string|null;title:string;serviceType:string;stage:Stage;setupFee:number;monthlyFee:number;expectedCloseDate:string;source:string;notes:string;lostReason:string;contactName:string;company:string;agreementStatus?:string;endedAt?:string|null;probability?:number|null;updatedAt?:string;track?:Track;website?:WebsiteInfo};
type Contact={id:string;name:string;company:string};
type ExistingProject={id:string;dealId:string|null};
const blankWeb={niche:"",city:"",hasWebsite:"",websiteUrl:"",googleRating:"",reviewCount:"",instagram:"",phoneType:"",mockupUrl:"",option:"",revisionRound:"",partner:""};
type WebDraft=typeof blankWeb;
const blank={title:"",contactId:"",serviceType:"tier1_speed_to_lead",stage:"new" as Stage,setupFee:"",monthlyFee:"",expectedCloseDate:"",probability:"",source:"",notes:"",lostReason:"",track:"website" as Track,web:blankWeb as WebDraft};
const webDraft=(w?:WebsiteInfo):WebDraft=>({...blankWeb,...Object.fromEntries(Object.entries(w||{}).map(([k,v])=>[k,v==null?"":String(v)]))});
const webBody=(w:WebDraft)=>({...w,googleRating:w.googleRating===""?null:Number(w.googleRating),reviewCount:w.reviewCount===""?null:Number(w.reviewCount),revisionRound:w.revisionRound===""?0:Number(w.revisionRound)});
const NICHES=["Restaurant","Food truck","Bakery","Café","Barbershop","Salon","Mobile detailing","Pressure washing","Lawn care","Cleaning","Other"];
const money=(n:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0}).format(n||0);
export default function PipelinePage(){
 const wsp=useWorkspace();
 const offers=useMemo(()=>offersFrom(wsp),[wsp]);
 const services=[{id:offers.tier1.serviceType,label:offers.tier1.label},{id:offers.tier2.serviceType,label:offers.tier2.label},{id:"ai_voice_agent",label:"AI voice agent"},{id:"speed_to_lead",label:"Speed-to-lead"},{id:"lead_follow_up",label:"Lead follow-up"},{id:"appointment_booking",label:"Appointment booking"},{id:"workflow_automation",label:"Workflow automation"},{id:"custom_ai_implementation",label:"Custom AI implementation"}];
 const priced=(serviceType:string)=>{const o=Object.values(offers).find(x=>x.serviceType===serviceType);return o?{setupFee:String(o.setupFee),monthlyFee:String(o.monthlyFee)}:{}};
 const [deals,setDeals]=useState<Deal[]>([]),[contacts,setContacts]=useState<Contact[]>([]),[projects,setProjects]=useState<ExistingProject[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[notice,setNotice]=useState(""),[show,setShow]=useState(false),[editing,setEditing]=useState<string|null>(null),[draft,setDraft]=useState(blank),[busy,setBusy]=useState(false),[creatingProject,setCreatingProject]=useState<string|null>(null),[filter,setFilter]=useState("open"),[view,setView]=useState<"board"|"list">("board"),[dragging,setDragging]=useState<string|null>(null),[over,setOver]=useState<Stage|null>(null),[track,setTrackState]=useState<Track>("website");
 function setTrack(t:Track){setTrackState(t);setFilter("open");try{localStorage.setItem("cinder.track",t)}catch{}const u=new URL(window.location.href);u.searchParams.set("track",t);window.history.replaceState(null,"",u.toString())}
 async function load(){setLoading(true);setError("");try{const [a,b,p]=await Promise.all([fetch("/api/deals",{cache:"no-store"}),fetch("/api/contacts",{cache:"no-store"}),fetch("/api/projects",{cache:"no-store"})]);if(!a.ok||!b.ok)throw new Error("Could not load pipeline. Make sure you're signed in.");const [ad,bd,pd]=await Promise.all([a.json(),b.json(),p.ok?p.json():Promise.resolve({projects:[]})]);setDeals(Array.isArray(ad.deals)?ad.deals:[]);setContacts(Array.isArray(bd.contacts)?bd.contacts:[]);setProjects(Array.isArray(pd.projects)?pd.projects:[])}catch(e){setError(e instanceof Error?e.message:"Could not load pipeline.")}finally{setLoading(false)}}
 useEffect(()=>{const tp=new URLSearchParams(window.location.search).get("track");let saved:string|null=null;try{saved=localStorage.getItem("cinder.track")}catch{}const t0=(tp==="contractor"||tp==="website")?tp:(saved==="contractor"?"contractor":"website");setTrackState(t0);const dealParam=new URLSearchParams(window.location.search).get("deal");if(dealParam&&/^[0-9a-f-]{36}$/i.test(dealParam)){window.location.replace("/crm/deals/"+dealParam);return}void load();if(new URLSearchParams(window.location.search).get("new")==="1"){setDraft({...blank,track:t0,serviceType:t0==="website"?WEBSITE_SERVICE:blank.serviceType,...(t0==="website"?{}:priced(blank.serviceType))});setEditing(null);setShow(true)}},[]);
 const trackDeals=useMemo(()=>deals.filter(d=>(d.track||"contractor")===track),[deals,track]);
 const allDeals=deals;
 const shown=useMemo(()=>trackDeals.filter(d=>filter==="all"||filter==="open"?!((filter==="open")&&(d.stage==="won"||d.stage==="lost")):d.stage===filter),[trackDeals,filter]);
 const active=trackDeals.filter(d=>!["won","lost"].includes(d.stage));
 const pipelineValue=active.reduce((s,d)=>s+d.setupFee,0),monthly=active.reduce((s,d)=>s+d.monthlyFee,0);
 const won=trackDeals.filter(d=>d.stage==="won");
 function startNew(){setDraft({...blank,track,serviceType:track==="website"?WEBSITE_SERVICE:blank.serviceType,...(track==="website"?{}:priced(blank.serviceType))});setEditing(null);setShow(true)}
 function startEdit(d:Deal){setDraft({title:d.title,contactId:d.contactId||"",serviceType:d.serviceType,stage:d.stage,probability:d.probability==null?"":String(d.probability),setupFee:String(d.setupFee),monthlyFee:String(d.monthlyFee),expectedCloseDate:d.expectedCloseDate,source:d.source,notes:d.notes,lostReason:d.lostReason,track:d.track||"contractor",web:webDraft(d.website)});setEditing(d.id);setShow(true)}
 async function save(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");try{const {web,...rest}=draft;const body={...rest,serviceType:draft.track==="website"?WEBSITE_SERVICE:draft.serviceType,website:webBody(web),setupFee:Number(draft.setupFee||0),monthlyFee:Number(draft.monthlyFee||0),contactId:draft.contactId||null};const r=await fetch("/api/deals",{method:editing?"PATCH":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(editing?{...body,id:editing}:body)});const data=await r.json().catch(()=>({}));if(!r.ok)throw new Error(data.error||"Couldn't save deal.");if(draft.stage==="won"&&data.handoff)setNotice(data.handoff.ok?"Won! Onboarding project, delivery checklist and expected receivables are ready. No payment was recorded.":"Deal saved as won, but delivery setup failed: "+data.handoff.error);setShow(false);await load()}catch(e){setError(e instanceof Error?e.message:"Couldn't save deal.")}finally{setBusy(false)}}
 async function quickStage(d:Deal,stage:Stage){setNotice("");if(stage==="lost"&&!d.lostReason){const why=window.prompt("Why was "+(d.company||d.title)+" lost? Lost needs a reason. \"Not now\" comes back on its date.");if(!why||!why.trim())return;d={...d,lostReason:why.trim()}}const r=await fetch("/api/deals",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({...d,stage,contactId:d.contactId||null})});const data=await r.json().catch(()=>({}));if(!r.ok){setError(data.error||"Couldn't update deal stage.");return}if(stage==="won"&&data.handoff)setNotice(data.handoff.ok?"Won! Onboarding project, 9-step delivery checklist and expected receivables are ready in Delivery and Money. No payment was recorded.":"Deal marked won, but delivery setup failed: "+data.handoff.error);await load()}
 async function endAgreement(d:Deal){
  if(!window.confirm("End the recurring agreement for "+d.title+"? This removes it from contracted MRR and records today's end date."))return;
  setError("");setNotice("");
  try{
   const r=await fetch("/api/deals",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({...d,stage:d.stage,contactId:d.contactId||null,agreementStatus:"ended",endedAt:new Date().toISOString().slice(0,10)})});
   const data=await r.json().catch(()=>({}));
   if(!r.ok)throw new Error(data.error||"Could not end agreement.");
   setNotice("Agreement ended. Contracted MRR has been updated; historical deal and delivery records remain.");
   await load();
  }catch(e){setError(e instanceof Error?e.message:"Could not end agreement.");}
 }
 async function startDelivery(d:Deal){
  const existing=projects.find(p=>p.dealId===d.id);
  setCreatingProject(d.id);setError("");setNotice("");
  try{
   // The server owns the onboarding template; retries never duplicate projects, milestones or receivables.
   const r=await fetch("/api/deals/convert",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({dealId:d.id})});
   const data=await r.json().catch(()=>({}));
   if(!r.ok)throw new Error(data.error||"Could not hand off the signed deal.");
   setNotice(existing?"Delivery project is up to date"+(data.milestonesAdded?" ("+data.milestonesAdded+" missing milestone(s) added).":"."):"Onboarding project, checklist and expected receivables created from "+d.title+". No payment was recorded.");
   await load();
   window.location.assign("/crm/projects");
  }catch(e){setError(e instanceof Error?e.message:"Could not start or resume delivery.");await load();}
  finally{setCreatingProject(null)}
 }
 const OPEN:Stage[]=stagesFor(track).filter(s=>!["won","lost","nurture"].includes(s)) as Stage[];
 const trackStages=stagesFor(track).map(id=>({id:id as Stage,label:stageLabel(id,track)}));
 const stale=active.filter(d=>isStale(d));
 const lbl=(st:Stage)=>stageLabel(st,track);
 const weighted=weightedPipeline(active.filter(d=>d.stage!=="nurture").map(d=>({stage:d.stage,setupFee:d.setupFee,monthlyFee:d.monthlyFee,probability:d.probability??null})));
 const live=won.filter(d=>d.agreementStatus==="active");
 const liveMrr=live.reduce((s,d)=>s+d.monthlyFee,0);
 const svc=(id:string)=>services.find(s=>s.id===id)?.label||"";
 const closeLabel=(d:Deal)=>d.expectedCloseDate&&/^\d{4}-\d{2}-\d{2}$/.test(d.expectedCloseDate)?new Date(d.expectedCloseDate+"T12:00:00").toLocaleDateString(undefined,{month:"short",day:"numeric"}):"";
 const late=(d:Deal)=>!!d.expectedCloseDate&&d.expectedCloseDate<new Date().toISOString().slice(0,10)&&!["won","lost"].includes(d.stage);
 const listRows=filter==="open"?trackDeals.filter(d=>!["won","lost","nurture"].includes(d.stage)):trackDeals.filter(d=>d.stage===filter);
 const ago=(iso?:string|null)=>{if(!iso)return "";const n=Math.max(0,Math.floor((Date.now()-Date.parse(iso))/86400000));return n===0?"today":n+"d"};
 const card=(d:Deal)=><div key={d.id} className={"pb-deal"+(dragging===d.id?" is-drag":"")+(late(d)?" is-late":"")} draggable onDragStart={e=>{setDragging(d.id);e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",d.id)}} onDragEnd={()=>{setDragging(null);setOver(null)}}>
  <div className="pb-deal-top"><Logo name={d.company||d.contactName||d.title} size={20} /><Link className="pb-deal-co" href={"/crm/deals/"+d.id}>{d.company||d.contactName||d.title}</Link></div>
  <div className="pb-deal-rows">
   {!(d.track==="website"&&!d.monthlyFee&&!d.setupFee)&&<span className="pb-deal-row"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M16.5 7.5c-.7-1.3-2.1-2-4.2-2C9.8 5.5 8 6.8 8 8.8s1.6 2.8 4.2 3.3 4.3 1.3 4.3 3.4-1.7 3.5-4.3 3.5c-2 0-3.7-.7-4.6-2.1"/></svg><b className="u-num">{money(d.monthlyFee)}</b><em>/mo</em>{d.setupFee>0&&<em>+ {money(d.setupFee)} setup</em>}</span>}
   {svc(d.serviceType)&&<span className="pb-deal-row"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12V4h8l9 9-8 8-9-9Z"/><circle cx="7.5" cy="7.5" r="1.2"/></svg><span className="lg-pill" data-tone="grey">{svc(d.serviceType)}</span></span>}
   {d.track==="website"&&(d.website?.niche||d.website?.city)&&<span className="pb-deal-row"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/></svg>{[d.website?.niche,d.website?.city].filter(Boolean).join(" · ")}</span>}
   {d.track==="website"&&(d.website?.googleRating!=null||d.website?.hasWebsite)&&<span className="pb-deal-row pb-web">{d.website?.googleRating!=null&&<span className="pb-star">★ {Number(d.website.googleRating).toFixed(1)}{d.website?.reviewCount!=null&&<em> ({d.website.reviewCount})</em>}</span>}{d.website?.hasWebsite&&<span className="lg-pill" data-tone={d.website.hasWebsite==="good"?"grey":"red"}>{HAS_WEBSITE_LABELS[d.website.hasWebsite]}</span>}</span>}
   {d.contactName&&d.company&&<span className="pb-deal-row"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.6-3.8 3.2-5.8 7-5.8s6.4 2 7 5.8"/></svg>{d.contactName}</span>}
  </div>
  {(()=>{if(isStale(d))return <div className="pb-flag is-stale" role="note">Quiet {daysSince(d.updatedAt)} days. Nudge them or move it.</div>;const f=followUpDue(d);return f?<div className="pb-flag" role="note">Day-{f} follow-up due</div>:null})()}
  <div className="pb-deal-foot">
   <span className="pb-dot" aria-hidden="true" />
   <span className="pb-foot-k">{d.track==="website"&&!d.expectedCloseDate?<>{d.website?.option?"Option: "+d.website.option:"Last touched "+(ago(d.updatedAt)==="today"?"today":ago(d.updatedAt)+" ago")}</>:d.expectedCloseDate?<>{late(d)?"Overdue, was due ":"Closes "}{closeLabel(d)}</>:"No close date"}</span>
   <span className="pb-foot-v u-num">{Math.round(d.probability!=null?d.probability:(STAGE_PROBABILITY[d.stage]??0)*100)}%{d.updatedAt?<i title="Last updated"> · {ago(d.updatedAt)}</i>:null}</span>
  </div>
 </div>;
 const STAGE_SHORT:Record<string,string>={new:"New",meeting_booked:"Booked",meeting_held:"Held",negotiation:"Negotiation"};
 const stageTone:Record<string,string>={messaged:"#0ea5e9",mockup_sent:"#8b5cf6",options_sent:"#ec4899",new:"#9aa3b0",qualified:"#3b82f6",contacted:"#0ea5e9",interested:"#e3a008",meeting_booked:"#8b5cf6",meeting_held:"#d946ef",proposal:"#f2752b",negotiation:"#ec4899",won:"#16a34a",lost:"#9aa3b0",nurture:"#14b8a6"};
 return <div className="u-page pb-page" role="region" aria-label="Deals">
  <div className="u-head">
   <h1 className="u-title">Deals{(()=>{const n=trackDeals.filter(d=>!["won","lost","nurture"].includes(d.stage)).length;return trackDeals.length?<span className="u-dim"> {n} open {n===1?"deal":"deals"}</span>:null})()}</h1>
   <div className="u-head-actions">
    <div className="u-seg pb-track" role="group" aria-label="Sales track">{(["website","contractor"] as Track[]).map(t=><button key={t} type="button" aria-pressed={track===t} onClick={()=>setTrack(t)}>{TRACK_LABELS[t]} <span className="u-quiet">{allDeals.filter(d=>(d.track||"contractor")===t&&!["won","lost","nurture"].includes(d.stage)).length}</span></button>)}</div>
    <div className="u-seg" role="group" aria-label="Layout"><button type="button" aria-pressed={view==="board"} onClick={()=>{setView("board");setFilter("open")}}>Board</button><button type="button" aria-pressed={view==="list"} onClick={()=>setView("list")}>List</button></div>
    <Link className="u-btn u-btn-light" href="/crm/pipeline/compare">Both tracks</Link>
    <button className="u-btn u-btn-dark" onClick={startNew}>New deal</button>
   </div>
  </div>
  {error&&<p className="u-flash is-bad" role="alert" style={{marginBottom:16}}>{error}<button className="u-btn u-btn-bare" style={{marginLeft:"auto"}} onClick={()=>setError("")}>Dismiss</button></p>}
  {notice&&<p className="u-flash" role="status" style={{marginBottom:16}}>{notice}</p>}

  {track==="website"?<div className="u-figs">
   <div className="u-fig"><span className="u-fig-k">Open website leads</span><div className="u-fig-v">{loading?"—":active.filter(d=>d.stage!=="nurture").length}</div><div className="u-fig-sub">{active.filter(d=>d.stage==="messaged").length} messaged, {active.filter(d=>d.stage==="nurture").length} in nurture</div></div>
   <div className="u-fig"><span className="u-fig-k">Mockups out</span><div className="u-fig-v">{loading?"—":active.filter(d=>d.stage==="mockup_sent").length}</div><div className="u-fig-sub"><b>{active.filter(d=>d.stage==="options_sent").length}</b> waiting on a yes to their options</div></div>
   <div className="u-fig"><span className="u-fig-k">Need a nudge</span><div className={"u-fig-v"+(stale.length?" pb-warn":"")}>{loading?"—":stale.length}</div><div className="u-fig-sub">open {stale.length===1?"lead":"leads"} quiet for 5+ days</div></div>
   <div className="u-fig"><span className="u-fig-k">Paid sites</span><div className="u-fig-v">{won.length}</div><div className="u-fig-sub"><b>{money(won.reduce((a,d)=>a+d.setupFee,0))}</b> setup · <b>{money(liveMrr)}</b>/mo live</div></div>
  </div>:<div className="u-figs">
   <div className="u-fig"><span className="u-fig-k">Open deals</span><div className="u-fig-v">{loading?"—":active.filter(d=>d.stage!=="nurture").length}</div><div className="u-fig-sub">{active.filter(d=>d.stage==="nurture").length} in nurture</div></div>
   <div className="u-fig"><span className="u-fig-k">If they all close</span><div className="u-fig-v">{money(monthly)}<small>/mo</small></div><div className="u-fig-sub">plus <b>{money(pipelineValue)}</b> in setup fees</div></div>
   <div className="u-fig"><span className="u-fig-k">Weighted by likelihood</span><div className="u-fig-v">{money(weighted.monthly)}<small>/mo</small></div><div className="u-fig-sub">plus <b>{money(weighted.setup)}</b> setup</div></div>
   <div className="u-fig"><span className="u-fig-k">Signed and live</span><div className="u-fig-v">{money(liveMrr)}<small>/mo</small></div><div className="u-fig-sub">{live.length} client{live.length===1?"":"s"}, {won.length} won all time</div></div>
  </div>}

  {loading?<p className="u-note" role="status">Loading your pipeline…</p>
  :trackDeals.length===0?<div className="u-void"><h2>{track==="website"?"No website leads yet":"No contractor deals yet"}</h2><p>{track==="website"?"Add a business you've messaged about a website. It moves from Messaged to Mockup sent to Options sent to Paid.":"A deal starts when a call goes well. Book a meeting in Call mode and it shows up here, or add one by hand."}</p><button className="u-btn u-btn-light" onClick={startNew}>New deal</button></div>
  :view==="board"?<>
   <div className={"pb-rail"+(dragging?" is-dragging":"")} role="list" aria-label="Stages" style={{gridTemplateColumns:`repeat(${OPEN.length+2},minmax(0,1fr))`}}>{([...OPEN,"won","lost"] as Stage[]).map(st=>{const col=trackDeals.filter(d=>d.stage===st);return <div key={st} role="listitem" className={"pb-stop"+(col.length?" has":"")+(over===st?" is-over":"")+(st==="won"||st==="lost"?" is-end":"")} onDragOver={e=>{if(dragging){e.preventDefault();setOver(st)}}} onDragLeave={()=>setOver(o=>o===st?null:o)} onDrop={e=>{e.preventDefault();const d=deals.find(x=>x.id===dragging);setDragging(null);setOver(null);if(d&&d.stage!==st){void quickStage(d,st)}}}>
    <span className="pb-stop-k" title={lbl(st)}><i style={{background:stageTone[st]}} />{track==="contractor"?(STAGE_SHORT[st]??lbl(st)):lbl(st)}</span>
    <b className="pb-stop-n u-num">{col.length}</b>
   </div>})}</div>
   <div className="pb-board">{OPEN.filter(st=>trackDeals.some(d=>d.stage===st)).map(st=>{const col=trackDeals.filter(d=>d.stage===st);return <div key={st} className={"pb-col"+(over===st?" is-over":"")} onDragOver={e=>{if(dragging){e.preventDefault();setOver(st)}}} onDragLeave={()=>setOver(o=>o===st?null:o)} onDrop={e=>{e.preventDefault();const d=deals.find(x=>x.id===dragging);setDragging(null);setOver(null);if(d&&d.stage!==st){void quickStage(d,st)}}}>
    <div className="pb-col-h"><span className="pb-col-name" style={{"--st":stageTone[st]} as React.CSSProperties}>{lbl(st)}</span><i>{col.length}</i>{(()=>{const m=col.reduce((a,d)=>a+d.monthlyFee,0);return track==="website"&&!m?null:<b className="u-num">{money(m)}/mo</b>})()}</div>
    <div className="pb-col-body">{col.map(card)}</div>
   </div>})}{!OPEN.some(st=>trackDeals.some(d=>d.stage===st))&&<p className="u-note">No open deals. Won and lost deals are in List.</p>}</div>
   <p className="u-note" style={{marginTop:14}}>Drag a deal onto any stage in the strip above to move it, including Won and Lost.</p>
  </>:<>
   <div className="u-h2-row"><div className="u-seg" role="group" aria-label="Which deals">{([["open","Open"],["won",track==="website"?"Paid":"Won"],["lost","Lost"],["nurture","Nurture"]] as const).map(([k,l])=><button key={k} type="button" aria-pressed={filter===k} onClick={()=>setFilter(k)}>{l} <span className="u-quiet">{k==="open"?active.filter(d=>d.stage!=="nurture").length:trackDeals.filter(d=>d.stage===k).length}</span></button>)}</div></div>
   {listRows.length===0?<p className="u-note">Nothing here.</p>:<div className="u-tablewrap"><table className="u-table"><thead><tr><th>Business</th><th>Stage</th><th>{track==="website"?"Niche":"Service"}</th><th>Close</th><th className="is-num">Monthly</th><th className="is-num">Setup</th><th/></tr></thead><tbody>
    {listRows.map(d=><tr key={d.id}>
     <td className="is-strong"><span className="pb-who"><Logo name={d.company||d.contactName||d.title} size={24} /><Link href={"/crm/deals/"+d.id}>{d.company||d.contactName||d.title}</Link></span></td>
     <td><select className="u-field pb-stage" aria-label={"Stage for "+d.title} value={d.stage} onChange={e=>void quickStage(d,e.target.value as Stage)}>{trackStages.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select></td>
     <td>{(track==="website"?d.website?.niche:svc(d.serviceType))||"—"}</td>
     <td className={late(d)?"pb-late":""}>{closeLabel(d)||"—"}</td>
     <td className="is-num is-strong">{money(d.monthlyFee)}</td><td className="is-num">{money(d.setupFee)}</td>
     <td style={{textAlign:"right",whiteSpace:"nowrap"}}>
      <button className="u-btn u-btn-bare" onClick={()=>startEdit(d)}>Edit</button>
      {d.stage==="won"&&<button className="u-btn" disabled={creatingProject===d.id} onClick={()=>void startDelivery(d)}>{creatingProject===d.id?"Checking…":projects.some(p=>p.dealId===d.id)?"Open delivery":"Start delivery"}</button>}
      {d.stage==="won"&&d.agreementStatus==="active"&&<button className="u-btn u-btn-bare" onClick={()=>void endAgreement(d)}>End agreement</button>}
     </td>
    </tr>)}
   </tbody></table></div>}
  </>}

  {show&&<div className="u-scrim" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setShow(false)}}>
   <form className="u-dialog" style={{width:"min(620px,100%)",maxHeight:"calc(100vh - 36px)",overflowY:"auto"}} onSubmit={save} role="dialog" aria-modal="true" aria-labelledby="pb-form-title">
    <h3 id="pb-form-title">{editing?"Edit deal":draft.track==="website"?"New website lead":"New deal"}</h3>
    <div className="u-seg pb-form-track" role="group" aria-label="Track">{(["website","contractor"] as Track[]).map(t=><button key={t} type="button" aria-pressed={draft.track===t} onClick={()=>setDraft(d=>({...d,track:t,stage:(stagesFor(t) as readonly string[]).includes(d.stage)?d.stage:"new",serviceType:t==="website"?WEBSITE_SERVICE:(d.serviceType===WEBSITE_SERVICE?"tier1_speed_to_lead":d.serviceType)}))}>{TRACK_LABELS[t]}</button>)}</div>
    <div className="pb-form">
     <label className="u-lab pb-full">Deal name<input className="u-field" required autoFocus maxLength={240} value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})} placeholder={draft.track==="website"?"Paloma Taqueria, website":"Summit Fence, Book & Close"}/></label>
     <label className="u-lab">Contact<select className="u-field" value={draft.contactId} onChange={e=>setDraft({...draft,contactId:e.target.value})}><option value="">None</option>{contacts.map(c=><option key={c.id} value={c.id}>{c.company||c.name}{c.company?", "+c.name:""}</option>)}</select></label>
     {draft.track==="contractor"&&<label className="u-lab">Offer<select className="u-field" value={draft.serviceType} onChange={e=>setDraft({...draft,serviceType:e.target.value,...(editing?{}:priced(e.target.value))})}>{services.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select></label>}
     <label className="u-lab">Stage<select className="u-field" value={draft.stage} onChange={e=>setDraft({...draft,stage:e.target.value as Stage})}>{stagesFor(draft.track).map(id=><option key={id} value={id}>{stageLabel(id,draft.track)}</option>)}</select></label>
     <label className="u-lab">Close date{draft.track==="contractor"&&!["won","lost","nurture"].includes(draft.stage)&&<small style={{color:"#666c76",fontWeight:400}}> required for an open deal</small>}<input className="u-field" type="date" required={draft.track==="contractor"&&!["won","lost","nurture"].includes(draft.stage)} value={draft.expectedCloseDate} onChange={e=>setDraft({...draft,expectedCloseDate:e.target.value})}/></label>
     {draft.track==="website"&&<fieldset className="pb-web-fields pb-full">
      <legend>The business</legend>
      <label className="u-lab">Niche<select className="u-field" value={draft.web.niche} onChange={e=>setDraft({...draft,web:{...draft.web,niche:e.target.value}})}><option value="">Choose</option>{(draft.web.niche&&!NICHES.includes(draft.web.niche)?[draft.web.niche,...NICHES]:NICHES).map(n=><option key={n}>{n}</option>)}</select></label>
      <label className="u-lab">City<input className="u-field" maxLength={120} value={draft.web.city} onChange={e=>setDraft({...draft,web:{...draft.web,city:e.target.value}})} placeholder="Jonesboro, AR"/></label>
      <label className="u-lab">Website today<select className="u-field" value={draft.web.hasWebsite} onChange={e=>setDraft({...draft,web:{...draft.web,hasWebsite:e.target.value}})}><option value="">Not checked</option>{HAS_WEBSITE.map(h=><option key={h} value={h}>{HAS_WEBSITE_LABELS[h]}</option>)}</select></label>
      <label className="u-lab">Current site link<input className="u-field" type="url" maxLength={500} value={draft.web.websiteUrl} onChange={e=>setDraft({...draft,web:{...draft.web,websiteUrl:e.target.value}})} placeholder="https://"/></label>
      <label className="u-lab">Google rating<input className="u-field" type="number" min="0" max="5" step="0.1" value={draft.web.googleRating} onChange={e=>setDraft({...draft,web:{...draft.web,googleRating:e.target.value}})} placeholder="4.7"/></label>
      <label className="u-lab">Google reviews<input className="u-field" type="number" min="0" step="1" value={draft.web.reviewCount} onChange={e=>setDraft({...draft,web:{...draft.web,reviewCount:e.target.value}})} placeholder="120"/></label>
      <label className="u-lab">Instagram<input className="u-field" maxLength={120} value={draft.web.instagram} onChange={e=>setDraft({...draft,web:{...draft.web,instagram:e.target.value}})} placeholder="@handle"/></label>
      <label className="u-lab">Phone type<select className="u-field" value={draft.web.phoneType} onChange={e=>setDraft({...draft,web:{...draft.web,phoneType:e.target.value}})}><option value="">Not checked</option><option value="mobile">Mobile, can text</option><option value="landline">Landline, call only</option><option value="unknown">Not sure</option></select></label>
      <label className="u-lab">Referral partner<input className="u-field" maxLength={120} value={draft.web.partner} onChange={e=>setDraft({...draft,web:{...draft.web,partner:e.target.value}})} placeholder="Who sent them, if anyone"/></label>
     </fieldset>}
     {draft.track==="website"&&<fieldset className="pb-web-fields pb-full">
      <legend>The deal</legend>
      <label className="u-lab">Mockup link{draft.stage==="mockup_sent"&&<small className="pb-need"> needed for Mockup sent</small>}<input className="u-field" type="url" maxLength={500} value={draft.web.mockupUrl} onChange={e=>setDraft({...draft,web:{...draft.web,mockupUrl:e.target.value}})} placeholder="https://"/></label>
      <label className="u-lab">Option they&rsquo;re choosing{(draft.stage==="options_sent"||draft.stage==="won")&&<small className="pb-need"> needed from Options sent</small>}<input className="u-field" maxLength={120} value={draft.web.option} onChange={e=>setDraft({...draft,web:{...draft.web,option:e.target.value}})} placeholder="Website, Website + Google…"/></label>
      <label className="u-lab">Revision rounds so far<input className="u-field" type="number" min="0" max="99" step="1" value={draft.web.revisionRound} onChange={e=>setDraft({...draft,web:{...draft.web,revisionRound:e.target.value}})} placeholder="0"/></label>
     </fieldset>}
     {draft.track==="website"&&editing&&<ClientLinksPanel dealId={editing} hasMockup={!!deals.find(d=>d.id===editing)?.website?.mockupUrl} />}
     <label className="u-lab">Setup fee<input className="u-field" type="number" min="0" step="0.01" value={draft.setupFee} onChange={e=>setDraft({...draft,setupFee:e.target.value})} placeholder={draft.track==="website"?"Your setup price":"2500"}/></label>
     <label className="u-lab">Monthly fee<input className="u-field" type="number" min="0" step="0.01" value={draft.monthlyFee} onChange={e=>setDraft({...draft,monthlyFee:e.target.value})} placeholder={draft.track==="website"?"Your monthly price":"1997"}/></label>
     <label className="u-lab">Chance to close (%)<input className="u-field" type="number" min="0" max="100" step="1" placeholder={`Stage default ${Math.round((STAGE_PROBABILITY[draft.stage]??0)*100)}%`} value={draft.probability} onChange={e=>setDraft({...draft,probability:e.target.value})}/></label>
     <label className="u-lab">Where it came from<select className="u-field" value={draft.source} onChange={e=>setDraft({...draft,source:e.target.value})}><option value="">Choose</option>{(draft.source&&!SOURCE_CHOICES.includes(draft.source)?[draft.source,...SOURCE_CHOICES]:SOURCE_CHOICES).map(s=><option key={s} value={s}>{s}</option>)}</select></label>
     {draft.stage==="lost"&&<label className="u-lab pb-full">Why it was lost (required)<input className="u-field" required maxLength={1000} value={draft.lostReason} onChange={e=>setDraft({...draft,lostReason:e.target.value})} placeholder="Went with Angi, no budget until spring"/></label>}
     <label className="u-lab pb-full">Notes<textarea className="u-field" rows={3} maxLength={10000} value={draft.notes} onChange={e=>setDraft({...draft,notes:e.target.value})} placeholder="Pain points, who decides, next step"/></label>
    </div>
    <div style={{display:"flex",justifyContent:"flex-end",gap:8,marginTop:20}}><button type="button" className="u-btn" onClick={()=>setShow(false)}>Cancel</button><button type="submit" className="u-btn u-btn-light" disabled={busy}>{busy?"Saving…":editing?"Save changes":"Create deal"}</button></div>
   </form>
  </div>}
 </div>;
}
