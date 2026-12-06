import type {Design} from './catalog';
export type CanvasLayer={id:string;name:string};
const original=new WeakMap<HTMLElement,Record<string,[string,string]>>();
const originalOpacity=new WeakMap<HTMLElement,[string,string,number]>();
const paintKeys=['background','border-color','box-shadow'];
const pseudoKeys=['display','position','left','right','top','bottom','width','height','margin-top','margin-right','margin-bottom','margin-left','border-top','border-right','border-bottom','border-left','border-radius','background','box-shadow','clip-path','transform','transform-origin','opacity','z-index'];
export function prepareCanvasLayers(root:HTMLElement,d:Design,editable:boolean):CanvasLayer[]{
 const layers:CanvasLayer[]=[];const grips:{node:HTMLElement;id:string;name:string}[]=[];
 const register=(node:HTMLElement|null,id:string,name:string,grip=false)=>{if(!node||getComputedStyle(node).display==='none')return;node.dataset.textLayer=id;const t=d.layerTransforms[id]||{x:0,y:0,scale:100};node.style.translate=`${t.x}px ${t.y}px`;node.style.scale=String(t.scale/100);if(!originalOpacity.has(node))originalOpacity.set(node,[node.style.getPropertyValue('opacity'),node.style.getPropertyPriority('opacity'),Number.parseFloat(getComputedStyle(node).opacity)||0]);const baseOpacity=node.classList.contains('editable-layout-decoration')?Number.parseFloat(node.style.opacity||'1'):originalOpacity.get(node)![2];if(t.opacity!==undefined)node.style.opacity=String(baseOpacity*t.opacity/100);else if(!node.classList.contains('editable-layout-decoration')){const[v,p]=originalOpacity.get(node)!;if(v)node.style.setProperty('opacity',v,p);else node.style.removeProperty('opacity');}node.style.touchAction='none';layers.push({id,name});if(grip&&editable)grips.push({node,id,name});};
 const pseudo=(host:HTMLElement,slot:string,p:'::before'|'::after',flag:string,id:string,name:string)=>{const node=host.querySelector<HTMLElement>(':scope>.'+slot);if(!node)return;host.classList.remove(flag);node.style.display='none';const s=getComputedStyle(host,p);if(s.content==='none'||s.content==='normal'||s.display==='none'){return;}for(const key of pseudoKeys)node.style.setProperty(key,s.getPropertyValue(key));node.style.pointerEvents='none';host.classList.add(flag);register(node,id,name,true);};
 pseudo(root,'layout-root-after','::after','real-root-after','text:rootFrame','版式边框 / 分隔线');
 const copy=root.querySelector<HTMLElement>('.cover-copy');
 if(copy){
  pseudo(copy,'layout-copy-before','::before','real-copy-before','text:copyBefore','文案前装饰');
  pseudo(copy,'layout-copy-after','::after','real-copy-after','text:copyAfter','文案后装饰');
  let saved=original.get(copy);if(!saved){saved=Object.fromEntries(paintKeys.map(k=>[k,[copy.style.getPropertyValue(k),copy.style.getPropertyPriority(k)]]));original.set(copy,saved);}
  for(const key of paintKeys){const[v,p]=saved[key];if(v)copy.style.setProperty(key,v,p);else copy.style.removeProperty(key);}
  const frame=copy.querySelector<HTMLElement>(':scope>.layout-copy-frame');if(frame){frame.style.display='none';const s=getComputedStyle(copy);const border=['Top','Right','Bottom','Left'].some(side=>Number.parseFloat(s['border'+side+'Width' as keyof CSSStyleDeclaration] as string)>0);const background=s.backgroundImage!=='none'||!['rgba(0, 0, 0, 0)','transparent'].includes(s.backgroundColor);if(border||background||s.boxShadow!=='none'){
   Object.assign(frame.style,{display:'block',position:'absolute',left:-Number.parseFloat(s.borderLeftWidth)+'px',top:-Number.parseFloat(s.borderTopWidth)+'px',width:copy.offsetWidth+'px',height:copy.offsetHeight+'px',borderTop:s.borderTop,borderRight:s.borderRight,borderBottom:s.borderBottom,borderLeft:s.borderLeft,borderRadius:s.borderRadius,background:s.background,boxShadow:s.boxShadow,boxSizing:'border-box',pointerEvents:'none',zIndex:'0',opacity:'1'});
   for(const key of paintKeys)copy.style.setProperty(key,key==='box-shadow'?'none':'transparent','important');
   register(frame,'text:copyFrame','文案边线 / 底框',true);
  }}
  register(copy,'text:copy','文案与装饰整体');
  register(copy.querySelector('.cover-rule'),'text:rule','文案短横线',true);
 }
 register(root.querySelector('.pattern-move-layer'),'text:pattern','背景底纹',true);
 register(root.querySelector('.cover-decoration'),'text:ornament','主题装饰整体',true);
 root.querySelectorAll<HTMLElement>('.cover-decoration>span').forEach((node,i)=>register(node,'text:ornament'+i,'主题装饰 '+(i+1),true));
 root.querySelectorAll<SVGSVGElement>('.classic-canvas-scene svg').forEach((svg,i)=>{if(svg.parentElement?.closest('svg'))return;const el=svg as unknown as HTMLElement;register(el,'text:classicArt'+i,'原版内置图形 '+(i+1));if(editable)el.style.pointerEvents='visiblePainted';});
 let backdrop=0;root.querySelectorAll<HTMLElement>('.classic-canvas-scene [class*="absolute"]').forEach(node=>{if(node.closest('svg'))return;const s=getComputedStyle(node);if(s.position!=='absolute'||node.textContent?.trim()||s.display==='none')return;if(s.backgroundImage!=='none'||!['rgba(0, 0, 0, 0)','transparent'].includes(s.backgroundColor))register(node,'text:classicBackdrop'+backdrop,'原版光影 / 背景 '+(++backdrop));});
 const host=root.querySelector<HTMLElement>(':scope>.layout-drag-handles');if(host){host.replaceChildren();const box=root.getBoundingClientRect(),ratio=box.width/1000;const positions:{x:number;y:number}[]=[];if(ratio)for(const {node,id,name} of grips){const r=node.getBoundingClientRect(),button=document.createElement('button');button.type='button';button.className='layout-grip';button.dataset.textLayer=id;button.dataset.layerHandle='true';button.setAttribute('aria-label','移动'+name);button.title='拖动'+name;button.textContent='✥';let x=Math.max(8,(r.left-box.left)/ratio-8),y=Math.max(8,(r.top-box.top)/ratio-8);while(positions.some(p=>Math.abs(p.x-x)<19&&Math.abs(p.y-y)<19))y+=22;positions.push({x,y});button.style.left=x+'px';button.style.top=y+'px';host.append(button);}}
 return layers;
}
