import {prepareCanvasLayers,type CanvasLayer} from "./CanvasEditableLayers";
import { SurfacePattern, coverFill } from "./SurfaceArt";
import { AidouBrandBadge } from "./BrandBadge";
import { ClassicScene, ClassicMotif } from "./ClassicScene";
import { RichScene } from "./RichScene";
import { forwardRef, useLayoutEffect, useRef } from "react";
import {
  COMPOSITIONS,
  BACKGROUNDS,
  FAMILIES,
  LAYOUTS,
  PALETTES,
  type Design,
} from "./catalog";
import { MotifArt } from "./Artwork";

export const CoverCanvas = forwardRef<
  HTMLDivElement,
  { design: Design; preview?: boolean; square?:boolean; moveCopyGroup?:boolean; onLayersChange?:(layers:CanvasLayer[])=>void; onOverflow?: (value: boolean) => void; editable?:boolean; onSelectLayer?:(id:string)=>void; onTransform?:(id:string,t:{x:number;y:number;scale:number})=>void }
>(function CoverCanvas({ design: d, preview = false, square=false, moveCopyGroup=true,onLayersChange,onOverflow,editable=false,onSelectLayer,onTransform }, ref) {
  const copyRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const drag=useRef<{id:string;clientX:number;clientY:number;x:number;y:number;scale:number;ratio:number;resize:boolean;node:HTMLDivElement;value:{x:number;y:number;scale:number}}|null>(null);
  useLayoutEffect(() => {
    if(rootRef.current?.dataset.layerModel)prepareCanvasLayers(rootRef.current,d,editable);
    for(const [key,value] of Object.entries(d.textSizes)){const text=String(d[key as keyof Design]||"").trim();if(text)rootRef.current?.querySelectorAll<HTMLElement>(".classic-canvas-scene *").forEach(node=>{if(!node.childElementCount&&node.textContent?.trim()===text)node.style.setProperty("font-size",value+"px","important");});}
    rootRef.current?.querySelectorAll<HTMLElement>('.classic-canvas-scene .font-black').forEach(n=>{if(d.titleLineHeight!==undefined)n.style.setProperty('line-height',String(d.titleLineHeight),'important');else n.style.removeProperty('line-height');});
    rootRef.current?.querySelectorAll<HTMLElement>('.classic-canvas-scene .font-medium').forEach(n=>{if(d.textGap!==undefined)n.style.setProperty('margin-top',d.textGap+'px','important');else n.style.removeProperty('margin-top');});
    const copy = copyRef.current;
    const title = copy?.querySelector<HTMLElement>(".cover-title");
    for(const [key,selector] of Object.entries({subtitle:".cover-subtitle",eyebrow:".cover-eyebrow",author:".cover-author"})){const node=copy?.querySelector<HTMLElement>(selector);if(node&&d.textSizes[key])node.style.setProperty("font-size",d.textSizes[key]+"px","important");}

    if(title){if(d.titleLineHeight!==undefined)title.style.setProperty('line-height',String(d.titleLineHeight),'important');else title.style.removeProperty('line-height');}
    copy?.querySelectorAll<HTMLElement>('.cover-subtitle,.cover-author').forEach(n=>{if(d.textGap!==undefined)n.style.setProperty('margin-top',d.textGap+'px','important');else n.style.removeProperty('margin-top');});
    if (!copy || !title) {
      onOverflow?.(false);
      return;
    }
    title.style.fontSize = "";
    title.style.setProperty("font-size", `${d.titleSize}px`, "important");
    let size = d.titleSize;
    const copyStyle=getComputedStyle(copy);
    // Natural-height copy must fit its safe maximum, rather than shrinking to
    // chase small glyph overhangs beyond the current line box.
    const hug=copyStyle.getPropertyValue('--copy-hug').trim()==='1';
    const safeHeight=hug?(Number.parseFloat(copyStyle.maxHeight)||rootRef.current!.offsetHeight-copy.offsetTop-50)-Number.parseFloat(copyStyle.borderTopWidth||'0')-Number.parseFloat(copyStyle.borderBottomWidth||'0'):copy.clientHeight;
    const copyContentHeight=()=>Math.max(Number.parseFloat(copyStyle.paddingTop)||0,...Array.from(copy.children).filter((node)=>{const s=getComputedStyle(node);return s.display!=='none'&&(!node.classList.contains('editable-layout-decoration')||s.position==='static');}).map(node=>{const el=node as HTMLElement,s=getComputedStyle(el);return el.offsetTop+el.offsetHeight+(Number.parseFloat(s.marginBottom)||0);}))+(Number.parseFloat(copyStyle.paddingBottom)||0);
    const copyOverflows=()=>copyContentHeight()>(hug?safeHeight:copy.clientHeight)+1;
    while (
      size > 18 &&
      (copyOverflows() ||
        (!hug && d.layout === "song-0" && title.scrollHeight > title.clientHeight + 6))
    ) {
      size -= 1;
      title.style.setProperty("font-size", `${size}px`, "important");
    }
    onOverflow?.(
      copyOverflows() ||
        (!hug && d.layout === "song-0" && title.scrollHeight > title.clientHeight + 6),
    );
  }, [d, onOverflow]);
  useLayoutEffect(()=>{
    const root=rootRef.current;if(!root)return;
    const centered=d.composition.startsWith("p-")||COMPOSITIONS.some(c=>c.id===d.composition&&c.group==="居中");
    root.querySelectorAll<HTMLElement>(".art-center-normalizer").forEach(node=>{
      node.style.transform="none";node.style.transformOrigin="0 0";
      if(!centered)return;
      const layer=node.parentElement!;const width=layer.getBoundingClientRect().width;if(!width)return;
      const points:DOMPoint[]=[];
      node.querySelectorAll<SVGSVGElement>("svg").forEach(svg=>{if(svg.parentElement?.closest("svg"))return;try{const b=svg.getBBox(),m=svg.getScreenCTM();if(!m||!b.width)return;for(const [x,y] of [[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]])points.push(new DOMPoint(x,y).matrixTransform(m));}catch{/* Invisible SVGs can have no measurable geometry. */}});
      if(!points.length)return;
      const left=Math.min(...points.map(p=>p.x)),right=Math.max(...points.map(p=>p.x));
      const box=root.getBoundingClientRect();const id=layer.dataset.layerId||"";
      const scale=(d.layerTransforms[id]?.scale||100)/100;
      const parentScale=width/1000/scale;
      const target=(square&&["split","clean-split"].includes(d.squareLayout||"")?box.left+box.width*.74:square?layer.getBoundingClientRect().left+layer.getBoundingClientRect().width/2:box.left+box.width/2)+(d.layerTransforms[id]?.x||0)*parentScale;
      if(d.composition.startsWith('p-')){
        const top=Math.min(...points.map(p=>p.y)),bottom=Math.max(...points.map(p=>p.y));
        const rootScale=box.width/1000,manualScale=(d.layerTransforms[id]?.scale||100)/100,globalScale=d.artScale/100;
        const maxWidth=(square?(["split","clean-split"].includes(d.squareLayout||"")?420:layer.offsetWidth*.85):d.composition==='p-hero'?900:760)*rootScale*manualScale*globalScale;
        const maxHeight=layer.offsetHeight*.85*rootScale*manualScale*globalScale;
        const fit=Math.min(maxWidth/(right-left),maxHeight/Math.max(1,bottom-top));
        const origin=node.getBoundingClientRect(),area=layer.getBoundingClientRect(),combined=width/1000;
        const tx=(target-origin.left-fit*((left+right)/2-origin.left))/combined;
        const ty=(area.top+area.height/2-origin.top-fit*((top+bottom)/2-origin.top))/combined;
        node.style.transform=`translate(${tx}px,${ty}px) scale(${fit})`;
      }else node.style.transform=`translateX(${(target-(left+right)/2)/(width/1000)}px)`;
    });
  },[d]);
  useLayoutEffect(()=>{
    const root=rootRef.current;if(!root)return;
    const selectors:Record<string,string>={title:'.cover-title',subtitle:'.cover-subtitle',eyebrow:'.cover-eyebrow',author:'.cover-author',issue:'.cover-topline span:last-child',footerText:'.cover-bottomline span:last-child',brand:'.brand-layer>div',squareTag:'.square-kicker'};
    const keys=['title','subtitle','eyebrow','author','issue','footerText','quote','brand','squareTag'] as const;
    for(const key of keys){
      const value=String(d[key]||'').trim();if(!value)continue;
      const nodes=new Set<HTMLElement>();
      if(selectors[key])root.querySelectorAll<HTMLElement>(selectors[key]).forEach(n=>nodes.add(n));
      if(!nodes.size)root.querySelectorAll<HTMLElement>('.classic-canvas-scene *').forEach(n=>{if(n.textContent?.replace(/\s/g,'')===value.replace(/\s/g,'')&&!Array.from(n.children).some(c=>c.textContent?.replace(/\s/g,'')===value.replace(/\s/g,'')))nodes.add(n);});
      for(const node of nodes){node.dataset.textLayer='text:'+key;const t=d.layerTransforms['text:'+key]||{x:0,y:0,scale:100};node.style.translate=`${t.x}px ${t.y}px`;node.style.scale=String(t.scale/100);node.style.opacity=String((d.layerTransforms['text:'+key]?.opacity??100)/100);node.style.touchAction='none';}
    }
  },[d,editable]);
  useLayoutEffect(()=>{const root=rootRef.current;if(!root)return;for(const [selector,key,fallback] of [['.cover-eyebrow','eyebrow',d.format==='wechat'?9:18],['.cover-bottomline span:last-child','footerText',d.format==='wechat'?8:14],['.cover-topline span:last-child','issue',d.format==='wechat'?10:14]] as const){const node=root.querySelector<HTMLElement>(selector);if(!node)continue;let size=d.textSizes[key]||fallback;node.style.setProperty('font-size',size+'px','important');while(size>10&&node.scrollWidth>node.clientWidth+1){size-=1;node.style.setProperty('font-size',size+'px','important');}}},[d]);

  useLayoutEffect(()=>{const root=rootRef.current;if(!root)return;const standard=['title','subtitle','eyebrow','author','issue','quote','footerText','brand','squareTag'];const custom=Object.keys(d.layerTransforms).some(id=>id.startsWith('text:')&&!standard.some(key=>id==='text:'+key));if(!editable&&!onLayersChange&&!custom&&!root.dataset.layerModel)return;root.dataset.layerModel='true';const layers=prepareCanvasLayers(root,d,editable);onLayersChange?.(layers);},[d,editable,onLayersChange]);
  const textDrag=useRef<{node:HTMLElement;id:string;x:number;y:number;scale:number;cx:number;cy:number;ratio:number}|null>(null);
  const p = PALETTES.find((p) => p.id === d.palette) || PALETTES[0];
  const layout = LAYOUTS.find((l) => l.id === d.layout) || LAYOUTS[0];
  const bg = BACKGROUNDS.find((b) => b.id === d.background) || BACKGROUNDS[0];
  const family = d.family;
  const free = d.composition !== "legacy";
  const fill = coverFill(d, p.bg);
  const classic = !free && family === "classic" && layout.family === "classic";
  const variant = free
    ? 0
    : layout.variant % (layout.family === "classic" ? 12 : 6);
  return (
    <div
      onPointerDownCapture={e=>{if(!editable||e.button!==0)return;let node=(e.target as HTMLElement).closest<HTMLElement>('[data-text-layer]');if(!node)return;if(node.dataset.layerHandle){node=rootRef.current!.querySelector<HTMLElement>('[data-text-layer="'+node.dataset.textLayer+'"]:not(.layout-grip)');if(!node)return;}if(moveCopyGroup&&/^text:(title|subtitle|eyebrow|author)$/.test(node.dataset.textLayer||'')&&node.closest('.cover-copy'))node=node.closest<HTMLElement>('.cover-copy')!;e.preventDefault();e.stopPropagation();const id=node.dataset.textLayer!;onSelectLayer?.(id);const t=d.layerTransforms[id]||{x:0,y:0,scale:100};textDrag.current={node,id,...t,cx:e.clientX,cy:e.clientY,ratio:rootRef.current!.getBoundingClientRect().width/1000};e.currentTarget.setPointerCapture(e.pointerId);}}
      onPointerMove={e=>{const r=textDrag.current;if(!r)return;const x=r.x+(e.clientX-r.cx)/r.ratio,y=r.y+(e.clientY-r.cy)/r.ratio;r.node.style.translate=`${x}px ${y}px`;}}
      onPointerUp={e=>{const r=textDrag.current;if(!r)return;textDrag.current=null;onTransform?.(r.id,{x:Math.round(r.x+(e.clientX-r.cx)/r.ratio),y:Math.round(r.y+(e.clientY-r.cy)/r.ratio),scale:r.scale});if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);}}
      onPointerCancel={()=>{const r=textDrag.current;if(r)r.node.style.translate=`${r.x}px ${r.y}px`;textDrag.current=null;}}
      data-format={d.format||"wechat"}
      data-composition={d.composition}
      data-square-layout={square?(d.squareLayout||"stage"):undefined}
      data-fill-mode={d.fillMode}
      data-editable={editable}
      data-background-visible={d.showBackground}
      data-decoration-visible={d.showTemplateArt && d.ornament}
      ref={node=>{rootRef.current=node;if(typeof ref==="function")ref(node);else if(ref)ref.current=node;}}
      id={preview ? undefined : "wechat-cover-canvas"}
      className={`cover-canvas ${square?"square-cover":""} family-${family} composition-${variant} font-${d.font} visual-${d.visualMode} brand-${d.brandPosition} pattern-${bg.pattern} texture-${bg.family}`}
      style={
        {
          ...Object.fromEntries(Object.entries(d.textSizes).map(([k,v])=>["--text-"+k,v+"px"])),
          "--paper": p.bg,
          "--ink": p.ink,
          "--accent": p.accent,
          "--muted": p.muted,
          "--title-size": `${d.titleSize}px`,
          "--tracking": `${d.tracking}px`,
          "--art-opacity": d.artOpacity / 100,
          "--art-scale": d.artScale / 100,
          height:square?1000:d.format==="portrait"?4000/3:d.format==="square"?4000/3:426,
          backgroundColor: p.bg,
          background: fill || p.bg,
          color: p.ink,
        } as React.CSSProperties
      }
    >
      {square&&Boolean((d.squareTag??"精选阅读").trim())&&<div className="square-kicker">{d.squareTag??"精选阅读"}</div>}
      {classic ? (
        <div className="classic-canvas-scene">
          <ClassicScene
            design={{
              ...d,
              classicElements: {
                center: "none",
                side: "none",
                sky: "none",
                bottom: "none",
              },
            }}
          />
        </div>
      ) : (
        <>
          {" "}
          <div
            className={`cover-background tint-${bg.tint}`}
            style={
              fill
                ? { display: "none" }
                : bg.gradient
                  ? { background: bg.gradient, opacity: 1 }
                  : undefined
            }
          />
          {d.ornament && (
            <div className="cover-decoration" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          )}
          <div className="cover-topline">
            <span />
            <span>{d.issue}</span>
          </div>
          <div className="cover-copy" ref={copyRef}><div className="layout-copy-frame editable-layout-decoration"/><div className="layout-copy-before editable-layout-decoration"/><div className="layout-copy-after editable-layout-decoration"/>
            <div className="cover-eyebrow">{d.eyebrow}</div>
            <h2 className="cover-title">{d.title || "写下你的标题"}</h2>
            <div className="cover-rule" />
            <p className="cover-subtitle">{d.subtitle}</p>
            <div className="cover-author">{d.author}</div>
          </div>
          <div className="cover-bottomline">
            <span />
            {d.footerText && <span>{d.footerText}</span>}
          </div>
        </>
      )}
      {d.watermarkVisible && (
        <div className="pattern-move-layer"><SurfacePattern
          kind={d.watermark}
          color={d.watermarkColor || p.accent}
          opacity={d.watermarkOpacity / 100}
          scale={d.watermarkScale}
        /></div>
      )}
      {d.showThemeArtwork && (
        <div
          className="artwork-layer"
          style={{
            opacity: d.artOpacity / 100,
            transform: `scale(${d.artScale / 100})`,
          }}
        >
          {d.elements
            .filter((id) => !d.hiddenElements.includes(id))
            .map((id) => (
              <div
                className={editable?"editable-art-layer can-drag":"editable-art-layer"}
                onPointerDown={e=>{if(!editable||e.button!==0)return;e.preventDefault();e.stopPropagation();onSelectLayer?.(id);const node=e.currentTarget;node.setPointerCapture(e.pointerId);const t=d.layerTransforms[id]||{x:0,y:0,scale:100};drag.current={id,clientX:e.clientX,clientY:e.clientY,...t,ratio:(node.parentElement!.getBoundingClientRect().width/1000)||1,resize:e.shiftKey,node,value:t};}}
                onPointerMove={e=>{const r=drag.current;if(!r||r.id!==id)return;const dx=(e.clientX-r.clientX)/r.ratio,dy=(e.clientY-r.clientY)/r.ratio;const value=r.resize?{x:r.x,y:r.y,scale:Math.max(10,Math.min(300,r.scale+dx*.5))}:{x:Math.max(-2000,Math.min(2000,Math.round(r.x+dx))),y:Math.max(-2000,Math.min(2000,Math.round(r.y+dy))),scale:r.scale};r.value=value;r.node.style.transform=`translate(${value.x}px,${value.y}px) scale(${value.scale/100})`;}}
                onPointerUp={e=>{const r=drag.current;if(!r)return;drag.current=null;onTransform?.(r.id,r.value);if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);}}
                onPointerCancel={()=>{const r=drag.current;if(r)r.node.style.transform=`translate(${r.x}px,${r.y}px) scale(${r.scale/100})`;drag.current=null;}}
                data-layer-id={id}
                key={id}
                style={{
                  transform: `translate(${d.layerTransforms[id]?.x || 0}px,${d.layerTransforms[id]?.y || 0}px) scale(${(d.layerTransforms[id]?.scale || 100) / 100})`,
                  transformOrigin: "80% 50%",
                  opacity: (d.layerTransforms[id]?.opacity??100)/100,
                }}
              >
                <div className="art-center-normalizer">
                {id.startsWith("original:") ? (
                  <ClassicMotif
                    id={id}
                    design={{ ...d, artOpacity: 100, artScale: 100 }}
                  />
                ) : (
                  <MotifArt id={id} color={p.accent} mode={d.visualMode} />
                )}
                </div>
              </div>
            ))}
        </div>
      )}
      {d.showBrand && (
        <div className="brand-layer">
          <AidouBrandBadge
            position={d.brandPosition}
            theme={d.brandTheme}
            brand={d.brand}
          />
        </div>
      )}
      <div className="layout-root-after editable-layout-decoration"/>
      <div className="layout-drag-handles" data-export-ignore="true"/>
      {d.showGuides && !preview && (
        <div className="safe-guides" data-export-ignore="true">
          <span>安全区域</span>
          <i />
        </div>
      )}
    </div>
  );
});
