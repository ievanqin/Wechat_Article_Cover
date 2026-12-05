import { CoverCanvas } from './CoverCanvas';
import type { Design } from './catalog';
export function squareElement(d:Design){const visible=d.elements.filter(id=>!d.hiddenElements.includes(id));return visible.includes(d.squareElement||'')?d.squareElement!:visible.find(id=>id.startsWith('scene:'))||visible[0];}
export function squareElements(d:Design){return d.squareElements??(squareElement(d)?[squareElement(d)!]:[]);}
export function SquareCover({design:d,editable=false,onSelectLayer,onTransform}:{design:Design;editable?:boolean;onSelectLayer?:(id:string)=>void;onTransform?:(id:string,t:{x:number;y:number;scale:number})=>void}) {

 const square:Design={...d,format:'portrait',composition:'p-stage',title:d.squareTitle?.trim()||d.title,
 titleSize:d.squareTitleSize??72,subtitle:d.squareSubtitle||'',author:'',eyebrow:'',issue:'',quote:'',footerText:'',
 textSizes:{...d.textSizes,brand:32,subtitle:d.squareSubtitleSize??30},elements:squareElements(d),hiddenElements:[],layerTransforms:d.squareTransforms||{},artScale:100,
 showThemeArtwork:squareElements(d).length>0,showGuides:false,showTemplateArt:false,ornament:false};
 return <CoverCanvas design={square} square preview editable={editable} onSelectLayer={onSelectLayer} onTransform={onTransform}/>;
}
