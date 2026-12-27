"use client";

// A client's website in a plain browser window: the picture on file, then its film, or the live site when there's no picture yet. Used on the pages clients open.
import { useEffect, useRef, useState } from "react";

const host = (u: string) => { try { return new URL(u).host.replace(/^www\./, ""); } catch { return ""; } };
/** Their real site, live but not clickable, drawn at laptop width and shrunk to fit. The link around it opens the full thing. */
function LiveSite({ src, title }: { src: string; title: string }) {
  const box = useRef<HTMLSpanElement>(null), [k, setK] = useState(0);
  useEffect(() => { const el = box.current; if (!el) return; const o = new ResizeObserver(() => setK(el.clientWidth / 1440)); o.observe(el); return () => o.disconnect(); }, []);
  return <span className="x-live" ref={box}>{k > 0 && <iframe src={src} title={title} tabIndex={-1} referrerPolicy="no-referrer" style={{ transform: `scale(${k})` }} />}</span>;
}

export function SiteFrame({ name, url, cover, video }: { name: string; url: string; cover: string; video: string }) {
  const film = useRef<HTMLVideoElement>(null), [playing, setPlaying] = useState(false), [lap, setLap] = useState(0), [bad, setBad] = useState(false), pic = cover && !bad, web = /^https?:\/\//.test(url);
  // Their homepage holds still first. Then the film scrolls through the site, and it comes back to the homepage before the next lap.
  useEffect(() => { if (!video || !pic) return; const t = setTimeout(() => { void film.current?.play().catch(() => {}); }, 3000); return () => clearTimeout(t); }, [video, pic, lap]);
  const face = pic ? <>
    {/* eslint-disable-next-line @next/next/no-img-element -- the client's own picture, already sized */}
    <img src={cover} alt={`${name}'s homepage`} onError={() => setBad(true)} />
    {video && <video ref={film} src={video} muted playsInline preload="auto" aria-hidden="true" className={playing ? "is-on" : ""} onPlaying={() => setPlaying(true)} onEnded={() => { setPlaying(false); setLap(n => n + 1); }} />}
  </> : web ? <LiveSite src={url} title={`${name}'s homepage`} /> : <span className="x-blank"><b>{name}</b><small>Your preview shows here once it&rsquo;s ready.</small></span>;
  return <>
    <div className="x-win"><div className="x-bar" aria-hidden="true"><i /><i /><i /><span>{host(url) || name}</span></div>
      {web ? <a className="x-view" href={url} target="_blank" rel="noreferrer" aria-label="Open your site">{face}</a> : <div className="x-view">{face}</div>}</div>
    <div className="x-cap"><span>{name}</span>{web && <a href={url} target="_blank" rel="noreferrer">Open your site</a>}</div>
  </>;
}
