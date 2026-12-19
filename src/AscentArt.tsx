import { useId } from 'react';

/** Local vector artwork: exportable, scalable, and independently editable as a layer. */
export function AscentArt({kind,accent,thumbnail=false}:{kind:string;accent:string;thumbnail?:boolean}) {
  const id=useId().replace(/:/g,'');
  const gradient=`url(#${id}-surface)`;
  return <svg className="rich-scene" data-ascent-kind={kind} viewBox={thumbnail?'0 0 430 380':'0 0 1000 426'} aria-hidden="true">
    <defs>
      <linearGradient id={id+'-surface'} x1="0" y1="1" x2=".8" y2="0"><stop stopColor="#32255d"/><stop offset=".33" stopColor={accent}/><stop offset=".58" stopColor="#f0faff"/><stop offset=".74" stopColor={accent}/><stop offset="1" stopColor="#8b68ea"/></linearGradient>
      <radialGradient id={id+'-soft'} cx=".32" cy=".2" r=".85"><stop stopColor="#fff4ff"/><stop offset=".26" stopColor={accent}/><stop offset=".7" stopColor="#9360d9"/><stop offset="1" stopColor="#392453"/></radialGradient>
      <linearGradient id={id+'-beam'} x2="0" y2="1"><stop stopColor={accent} stopOpacity="0"/><stop offset=".55" stopColor={accent} stopOpacity=".6"/><stop offset="1" stopColor={accent} stopOpacity="0"/></linearGradient>
    </defs>
    <g transform={thumbnail?undefined:'translate(550 24)'}>
      {kind==='stairs'&&<>{Array.from({length:8},(_,i)=>{const x=35+i*35,y=307-i*34;return <g key={i}><path d={`M${x} ${y}l63 -20 45 23 -63 20Z`} fill={gradient}/><path d={`M${x} ${y}v20l45 24v-21Z`} fill={accent} opacity=".35"/><path d={`M${x+45} ${y+23}l63 -20v20l-63 20Z`} fill="#7576b4" opacity=".55"/><path d={`M${x} ${y}l63 -20 45 23`} fill="none" stroke="#edffff" strokeOpacity=".65"/></g>})}<path d="M43 279Q130 99 334 24" fill="none" stroke={accent} strokeDasharray="3 8"/><circle cx="334" cy="24" r="7" fill={gradient}/></>}
      {kind==='softarrow'&&<><ellipse cx="216" cy="341" rx="130" ry="16" fill={accent} opacity=".13"/><path d="M215 25Q228 25 240 39L354 158Q373 184 346 194H274V291Q274 321 244 325H184Q154 321 154 291V194H83Q56 184 76 158L190 39Q202 25 215 25Z" fill={`url(#${id}-soft)`} stroke={accent} strokeOpacity=".6"/><path d="M101 164L204 55Q216 43 227 57M178 215V282" fill="none" stroke="#fff" strokeOpacity=".65" strokeWidth="9" strokeLinecap="round"/><circle cx="65" cy="265" r="23" fill={gradient}/><circle cx="355" cy="75" r="17" fill={gradient}/></>}
      {kind==='portal'&&<><path d="M154 350L194 22H238L280 350Z" fill={`url(#${id}-beam)`}/>{Array.from({length:7},(_,i)=><g key={i}><ellipse cx="216" cy={320-i*43} rx={162-i*18} ry={30-i*2.7} fill="none" stroke={gradient} strokeWidth={13-i*1.3}/><ellipse cx="216" cy={316-i*43} rx={162-i*18} ry={30-i*2.7} fill="none" stroke="#e4ffff" strokeWidth="1" opacity=".65"/></g>)}<path d="M216 111V23M196 43L216 21 236 43" stroke="#edffff" strokeWidth="3" fill="none"/></>}
      {kind==='particles'&&<>{Array.from({length:46},(_,i)=>{const t=i/45,y=345-t*318,x=216+Math.sin(t*12)*Math.max(20,135-t*110);return <g key={i}><path d={`M${x} ${y+20}v-${12+i%5*4}`} stroke={accent} opacity=".25"/><circle cx={x} cy={y} r={3+i%4*1.6} fill={gradient}/></g>})}{Array.from({length:25},(_,i)=><path key={i} d={`M${35+i*14} 350Q${-60+i*24} 186 216 30`} fill="none" stroke={gradient} opacity={.15+i%5*.1}/>)}<path d="M196 52L216 24 238 52" stroke={accent} strokeWidth="5" fill="none" strokeLinecap="round"/></>}
      {kind==='chrome'&&<><ellipse cx="214" cy="342" rx="132" ry="15" fill={accent} opacity=".16"/><path d="M161 321C91 283 113 224 163 190C199 164 129 137 170 96L217 25 265 96C306 137 235 164 270 190C322 224 342 283 273 321Q217 345 161 321Z" fill={gradient}/><path d="M205 56Q162 120 196 156C243 206 126 242 171 300" stroke="#fff" strokeOpacity=".75" strokeWidth="8" fill="none" strokeLinecap="round"/><ellipse cx="215" cy="340" rx="154" ry="31" fill="none" stroke={accent} opacity=".35"/></>}
      {kind==='peaks'&&<>{[0,1,2].map(i=><g key={i} transform={`translate(${i*85} ${-i*24})`}><path d="M20 318L111 75 193 318 110 349Z" fill={gradient}/><path d="M111 75L110 349 20 318Z" fill={accent} opacity=".3"/><path d="M20 318L111 75 193 318" fill="none" stroke="#e9ffff" strokeOpacity=".7"/>{Array.from({length:12},(_,j)=><path key={j} d={`M${28+j*6.7} ${304-j*17}L110 ${333-j*20} ${184-j*6} ${304-j*17}`} fill="none" stroke="#f2ffff" strokeOpacity=".2"/>)}</g>)}<circle cx="322" cy="28" r="13" fill={gradient}/></>}
    </g>
  </svg>;
}
