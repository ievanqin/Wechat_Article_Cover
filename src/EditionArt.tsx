import {useId} from 'react';

const materials = {
  silk: ['#39231f','#bd7352','#ffe1b0','#a15842','#451e24','#efa276'],
  prism: ['#28337e','#8fa6ff','#e8fcff','#6ee6d5','#4d52ab','#f4a8ea'],
  paper: ['#928573','#ded4be','#fffdf1','#e4d8c4','#b8a890','#fff9e9'],
  eclipse: ['#170f15','#6c2f21','#ff9355','#ffe6b9','#9d4738','#321a20'],
  tide: ['#113237','#397873','#98d5bb','#ebf5cf','#4d998d','#244951'],
  bloom: ['#5c142d','#9f264a','#ee6e80','#ffc8b6','#b32750','#681438'],
};
export type Material = keyof typeof materials;
const steps=(n:number)=>Array.from({length:n},(_,i)=>i/(n-1));

export function EditionArt({kind,thumbnail}:{kind:Material;thumbnail:boolean}){
  const uid=useId().replace(/:/g,'');
  const ink='url(#'+uid+')';
  const glow='url(#'+uid+'g)';
  const colors=materials[kind];
  return <svg className="rich-scene" data-edition={kind} viewBox={thumbnail?'0 0 430 380':'0 0 1000 426'} aria-hidden="true">
    <defs>
      <linearGradient id={uid} x1="0" y1="0" x2="1" y2=".65">
        {colors.map((c,i)=><stop key={i} offset={i/5} stopColor={c}/>)}
      </linearGradient>
      <radialGradient id={uid+'g'} cx=".36" cy=".26" r=".78">
        {colors.slice().reverse().map((c,i)=><stop key={i} offset={i/5} stopColor={c}/>)}
      </radialGradient>
    </defs>
    <g transform={thumbnail?'translate(215 190)':'translate(765 213)'}>
      {kind==='silk'&&<g transform="rotate(-24)">
        {steps(104).map(t=><ellipse key={t} rx={151-76*t} ry={52+54*t} cx={-37+74*t} fill="none" stroke={ink} strokeWidth="1.45" transform={'rotate('+(t*138-62)+')'}/>)}
      </g>}
      {kind==='prism'&&<g transform="rotate(31)">
        {steps(24).map(t=><rect key={t} x={-136+t*77} y={-116+t*39} width="194" height="192" rx={35+t*50} transform={'rotate('+(t*85-42)+')'} fill={ink} fillOpacity=".085" stroke={ink} strokeWidth="1.6"/>)}
        <circle r="54" fill={glow}/><ellipse cx="-13" cy="-29" rx="22" ry="7" fill="#fff" opacity=".48" transform="rotate(-20)"/>
      </g>}
      {kind==='paper'&&<g transform="rotate(-14)">
        {steps(37).map(t=><path key={t} transform={'rotate('+(t*257-125)+')'} d="M-6 51 Q-93 1 -91 -129 Q-10 -161 58 -108 Q56 -5 -6 51Z" fill={ink} stroke="#fffdf2" strokeWidth=".65"/>)}
        <circle r="24" fill="#b44b30"/>
      </g>}
      {kind==='eclipse'&&<>
        {steps(34).map(t=><circle key={t} cy="-20" r={109+44*t} stroke="#ff834a" strokeOpacity={.35*(1-t)**3} strokeWidth="3" fill="none"/>)}
        <circle cy="-20" r="110" fill={ink}/><circle cx="-6" cy="-25" r="104" fill="#130f14"/>
        {steps(31).map(t=><path key={t} d={'M'+(-173+t*108)+' '+(64+t*99)+' l'+(346-t*216)+' 0.15'} stroke={ink} strokeWidth={1+t} opacity={1-t*.9}/>)}
      </>}
      {kind==='tide'&&<g transform="rotate(-16)">
        {steps(90).map(t=><path key={t} d={'M-178 '+(36+t*47)+' C-64 '+(-315+t*299)+' 10 '+(291-t*203)+' 178 '+(-72+t*80)} stroke={ink} strokeWidth="1.65" fill="none"/>)}
        <circle cx="69" cy="-83" r="38" fill={glow}/>
      </g>}
      {kind==='bloom'&&<g transform="scale(.94)">
        {steps(48).map(t=><path key={t} transform={'rotate('+(t*720)+') scale('+(1-t*.8)+')'} d="M0 0C-106 -56 -118 -183 -21 -173C83 -162 114 -69 0 0Z" fill={glow} stroke="#ffcbbb" strokeOpacity=".35" strokeWidth="1"/>)}
      </g>}
    </g>
  </svg>
}
