import type {ReactNode} from 'react';
import {useEffect,useId,useRef,useState} from 'react';
import './motion.css';
const series=(n:number)=>Array.from({length:n},(_,i)=>i);
export function MotionArt({kind,thumbnail=false}:{kind:string;thumbnail?:boolean}){
 const id='m'+useId().replace(/[^a-zA-Z0-9]/g,'');
 const url=(s:string)=>'url(#'+id+s+')';
 const tones:Record<string,string[]>={spot:['#fff3db','#d6ac7d','#2c2327'],magnet:['#fff5cc','#fc8266','#8b2f52'],goo:['#ffe1fd','#bd77ff','#48238a'],soft:['#fff','#e4e8ee','#adb8c8'],ripple:['#eaffff','#70d6ff','#164578']};
 const [hi,mid,lo]=tones[kind]||['#fafaff','#8bbcff','#6246ce'];
 return <svg className="rich-scene" data-motion={kind} viewBox={thumbnail?'0 0 430 380':'0 0 1000 426'} aria-hidden="true">
 <defs>
 <linearGradient id={id+'l'} x2="1" y2=".76">{[lo,mid,hi,mid,lo].map((c,i)=><stop key={i} offset={i/4} stopColor={c}/>)}</linearGradient>
 <radialGradient id={id+'r'} cx=".32" cy=".18" r=".85">{[hi,mid,lo,'#171632',mid].map((c,i)=><stop key={i} offset={[0,.26,.72,.92,1][i]} stopColor={c}/>)}</radialGradient>
 {['#9352ff','#00e7f3','#47ffac','#eabf8a'].map((c,i)=><radialGradient id={id+i} key={i}><stop stopColor={c}/><stop offset="1" stopColor={c} stopOpacity="0"/></radialGradient>)}
 <clipPath id={id+'pane'}><rect x="-138" y="-85" width="276" height="170" rx="28" transform="rotate(-18)"/></clipPath>
 <clipPath id={id+'clip'}><circle r="112"/></clipPath>
 <filter id={id+'blur'} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="10"/></filter>
 </defs>
 <g transform={thumbnail?'translate(215 190)':'translate(765 213)'}>
 {kind==='tilt'&&<g transform="rotate(-13)">{series(7).map(i=><g key={i} transform={'translate(0 '+(65-i*22)+')'}><path d="M-154 0L-8 -69 154 -4 154 5 8 77 -154 9Z" fill={url('l')}/><path d="M-154 0L-8 -70 154 -4 8 68Z" fill={i===6?url('r'):'#1a2046'} stroke="#9faeff" strokeWidth="1.5"/></g>)}</g>}
 {kind==='glass'&&<><circle cx="-75" cy="-61" r="94" fill={url('r')}/><circle cx="90" cy="65" r="83" fill="#fb8c99"/><g clipPath={url('pane')}><g filter={url('blur')}><circle cx="-75" cy="-61" r="94" fill={url('r')}/><circle cx="90" cy="65" r="83" fill="#fb8c99"/></g></g><g transform="rotate(-18)"><rect x="-138" y="-85" width="276" height="170" rx="28" fill="white" fillOpacity=".15" stroke="#ffffff99" strokeWidth="2"/><path d="M-108 43H64M-108 57H-27" stroke="#fff" strokeWidth="3"/><circle cx="-85" cy="-32" r="21" fill="none" stroke="#fff" strokeWidth="3"/></g></>}
 {kind==='beam'&&<g transform="rotate(-18)">{series(10).map(i=><rect key={i} x="-128" y="-128" width="256" height="256" rx="43" transform={'rotate('+i*6+') scale('+(1-i*.072)+')'} fill="#090f1e" stroke={url('l')} strokeWidth={i===0?5:2}/>)}</g>}
 {kind==='spot'&&<><circle r="187" fill={url('3')} opacity=".65"/><path d="M-150 -148L-75 -178 122 95 -105 124Z" fill={url('3')} opacity=".4"/><ellipse cy="123" rx="124" ry="19" fill="#100d12"/><circle cy="-12" r="108" fill={url('r')}/><ellipse cy="107" rx="88" ry="6" fill={url('l')}/></>}
 {kind==='lens'&&<g transform="rotate(27)">{series(19).map(i=><path key={i} d={'M'+(i*18-162)+' -122v244'} stroke="#8081de" strokeWidth="4"/>)}<g className="optic"><circle r="115" fill="#191d47" stroke={url('l')} strokeWidth="6"/><g clipPath={'url(#'+id+'clip)'}>{['#ff596f','#56edda','#a2abff'].map((c,j)=><g key={c} transform={'translate('+(j-1)*4+' 0)'}>{series(15).map(i=>{const x=i*19-133;return <path key={i} d={'M'+x+' -120 Q'+x*2+' 0 '+x+' 120'} stroke={c} strokeWidth="3" fill="none"/>})}</g>)}</g><circle r="107" stroke="#ffffff77" fill="none"/></g></g>}
 {kind==='code'&&<g transform="skewY(-14)">{series(24).map(i=><g key={i}>{series(19).map(j=><rect key={j} x={i*13-152} y={j*13-122} width={3+(i*j%9)} height="9" rx="1" fill="#94ffd4" opacity={.07+.92*Math.pow(Math.cos((i-12)*.22+Math.sin(j*.49)),8)}/>)}</g>)}</g>}
 {kind==='magnet'&&<g transform="rotate(-33)">{series(18).map(i=><ellipse key={i} rx={85+i*5} ry={12+i*6} stroke={url('l')} opacity=".68" fill="none"/>)}{[-1,1].map(x=><circle key={x} cx={x*81} r="53" fill={url('r')}/>)}</g>}
 {kind==='aurora'&&<g>{[0,1,2].map(i=><ellipse className="aurora-orb" key={i} cx={i*83-84} cy={[32,-40,26][i]} rx="132" ry="141" fill={url(String(i))}/>)}{series(52).map(i=><path key={i} d={'M-177 '+(52+i)+'Q-36 '+(-217+i*3)+' 36 -11T178 -79'} fill="none" stroke="#c0ffed" opacity=".18"/>)}</g>}
 {kind==='goo'&&<g transform="rotate(-32)"><path d="M-115 -65C-35 -65 -60 -12 5 -12S55 -78 115 -78A78 78 0 1 1 115 78C55 78 50 12 5 12S-35 65 -115 65A65 65 0 1 1 -115 -65Z" fill={url('r')}/><circle cx="20" cy="-103" r="24" fill={url('r')}/><circle cx="-51" cy="97" r="13" fill={url('r')}/></g>}
 {kind==='trail'&&series(96).map(i=>{const t=i/95,a=t*7.5;return <circle key={i} cx={Math.cos(a)*(34+130*t)} cy={Math.sin(a)*(25+112*t)} r={2+17*t} fill={url('r')} opacity={.15+.85*t}/>})}
 {kind==='soft'&&<>{[[-10,'#fff'],[12,'#98a6b9']].map(([v,c])=><circle key={c} cx={v} cy={v} r="136" fill={String(c)} filter={url('blur')}/>)}<circle r="136" fill="#e4e8ee"/><circle r="90" stroke={url('l')} strokeWidth="4" fill="none"/>{series(12).map(i=><ellipse key={i} rx="70" ry="32" stroke={url('l')} fill="none" strokeWidth="3" transform={'rotate('+i*15+')'}/>)}</>}
 {kind==='ripple'&&<>{series(11).map(i=><ellipse key={i} cy="44" rx={16+i*17} ry={7+i*8} fill="none" stroke={url('l')} strokeWidth={6-i*.42} opacity={1-i*.065}/>)}<path d="M0 -144C-9 -98 -50 -70 -50 -41A50 50 0 0 0 50 -41C50 -75 12 -99 0 -144Z" fill={url('r')}/></>}
 </g></svg>
}
export function MotionCard({theme,selected,apply,preview}:{preview:ReactNode;theme:{id:string;name:string;en:string;color:string;desc:string};selected:boolean;apply:()=>void}){
 const kind=theme.id.slice(6),ref=useRef<HTMLButtonElement>(null);
 const [label,setLabel]=useState(theme.name);
 const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 useEffect(()=>{
  const root=ref.current!;
  if(kind!=='magnet'||reduced())return;
  const move=(e:PointerEvent)=>{const b=root.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;
   const near=Math.hypot(x,y)<100;
   root.style.setProperty('--mx',(near?x*.3:0)+'px');root.style.setProperty('--my',(near?y*.3:0)+'px')};
  window.addEventListener('pointermove',move);return()=>window.removeEventListener('pointermove',move);
 },[kind]);
 useEffect(()=>{
  if(kind!=='code')return;
  const root=ref.current!;let timer=0;
  const play=()=>{if(reduced())return;clearInterval(timer);let i=0;
   const tick=()=>{setLabel([...theme.name].map((c,j)=>j<i?c:'AB#%Q&?XR'[Math.floor(Math.random()*9)]).join(''));if(i++===theme.name.length)clearInterval(timer)};
   tick();timer=window.setInterval(tick,50)};
  root.addEventListener('pointerenter',play);root.addEventListener('focus',play);return()=>{clearInterval(timer);root.removeEventListener('pointerenter',play);root.removeEventListener('focus',play)};
 },[kind,theme.name]);
 function dot(root:HTMLElement,x:number,y:number,ripple=false){
  const n=document.createElement('span');n.className=ripple?'wave-click':'trail-point';
  n.style.left=x+'px';n.style.top=y+'px';root.append(n);n.onanimationend=()=>n.remove();setTimeout(()=>n.remove(),850)
 }
 return <button ref={ref} type="button" className={'motion-card '+(selected?'selected':'')} aria-label={theme.name} aria-pressed={selected} data-effect={kind}
 onPointerMove={e=>{if(reduced())return;const n=e.currentTarget,b=n.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
 n.style.setProperty('--x',x+'px');n.style.setProperty('--y',y+'px');
 n.style.setProperty('--rx',(12-24*y/b.height)+'deg');n.style.setProperty('--ry',(24*x/b.width-12)+'deg');
 n.style.setProperty('--ox',((x/b.width-.5)*135)+'px');n.style.setProperty('--oy',((y/b.height-.35)*100)+'px');
 if(kind==='trail'){
 const count=Math.min(12,Math.max(1,Math.ceil(Math.hypot(e.movementX,e.movementY)/6)));
 for(let i=0;i<count;i++)dot(n,x-e.movementX*i/count,y-e.movementY*i/count)
 }}}
 onClick={e=>{if(kind==='ripple'&&!reduced()){const b=e.currentTarget.getBoundingClientRect();dot(e.currentTarget,e.detail?e.clientX-b.left:b.width/2,e.detail?e.clientY-b.top:b.height/2,true)}apply()}}>
 <span className="motion-stage" style={{backgroundColor:theme.color}}><span className="theme-thumb">{preview}</span>{kind==='glass'&&<span className="glass-pane"/>}{kind==='goo'&&<span className="goo-indicator"/>}</span>
 <strong>{label}</strong><small>{theme.en}</small><p>{theme.desc}</p></button>
}
