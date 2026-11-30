// Folded correspondence routed between three inboxes and a calendar.
export default function OutreachIllustration() {
  return <svg aria-hidden="true" viewBox="0 0 300 160" className="outreach-illustration" fill="none">
    <g stroke="#c0bfdb" strokeDasharray="2 5">
      <path d="m-20 104 163-82 171 85M0 121l164-82 152 76M14 134l161-81 142 71M38 147l160-81 122 61M65 158l159-79"/>
      <path d="m-4 60 196 98M23 50l203 101M47 39l204 101M69 28l209 104M94 17l208 104"/>
    </g>
    <g strokeWidth="2" strokeLinejoin="round">
      <path d="m54 88 60 30 45-23M92 58l66 33 65-32M149 45l48 24" stroke="#9382ce"/>
      <path className="outreach-trace" d="m54 88 60 30 45-23 64-36" stroke="#6651b8" strokeDasharray="7 145"/>
    </g>
    {[{x:21,y:66,c:"#d7cdfa"},{x:63,y:37,c:"#c0def5"},{x:115,y:20,c:"#b5e0cc"}].map(({x,y,c})=><g key={x} transform={`translate(${x} ${y})`} stroke="#464154" strokeLinejoin="round">
      <path d="m0 0 39 10 5 28-39-10Z" fill={c}/><path d="m0 0 23 20L39 10M5 28l13-12m9 3 17 19"/>
      <path d="m5 30 39 10 2-3" opacity=".35"/>
    </g>)}
    <g transform="translate(203 29) rotate(-7)" stroke="#443e52" strokeLinejoin="round">
      <rect x="3" y="5" width="63" height="61" rx="6" fill="#b6a4d8"/>
      <rect width="63" height="61" rx="6" fill="#fffdf9"/>
      <path d="M0 17h63M12 10V-3m37 13V-3" strokeWidth="2"/>
      {[14,30,46].map(x=>[27,42].map(y=><rect key={x+'-'+y} x={x} y={y} width="7" height="6" rx="1" fill="#ded8f0" stroke="none"/>))}
      <circle cx="49" cy="44" r="8" fill="#b5e0cc"/><path d="m45 44 3 3 5-6"/>
    </g>
  </svg>;
}
