import type {CanvasLayer} from "./CanvasEditableLayers";
import {squareHasTag} from './SquareLayouts';
import { CoverCanvas } from './CoverCanvas';
import type { Design } from './catalog';
export function squareElement(d:Design){const visible=d.elements.filter(id=>!d.hiddenElements.includes(id));return visible.includes(d.squareElement||'')?d.squareElement!:visible.find(id=>id.startsWith('scene:'))||visible[0];}
export function squareElements(d:Design){return d.squareElements??(squareElement(d)?[squareElement(d)!]:[]);}
export const SQUARE_MESSAGE_LAYOUTS=['stamp','tag','monogram','poster','bookmark','corner','grid','orbit','signal','ticket'];
export function squareHidden(d:Design){return d.squareHiddenLayers??[...(!d.showBrand?["brand"]:[]),...(!d.showBackground?["background"]:[]),...(!d.watermarkVisible?["pattern"]:[])];}
export function squareRole(d:Design,id:string){return d.squareElementRoles?.[id]||(d.squareLayout==='clean-inset'||d.squareLayout==='clean-split'?'accent':squareHasTag(d.squareLayout||'')?'watermark':'accent');}
export function squareTransform(d:Design,id:string){const role=squareRole(d,id);return {x:0,y:0,scale:100,opacity:id.startsWith('text:')?100:role==='background'?10:role==='watermark'?18:100,...d.squareTransforms?.[id]};}
export function squareTitleDefault(d:Design){return d.squareLayout==='clean-split'?96:d.squareLayout==='clean-inset'?88:d.squareLayout?.startsWith('clean-')?112:SQUARE_MESSAGE_LAYOUTS.includes(d.squareLayout||'')?108:72;}
export function SquareCover({design:d,editable=false,onSelectLayer,onTransform,onOverflow,moveCopyGroup,onLayersChange}:{design:Design;editable?:boolean;moveCopyGroup?:boolean;onLayersChange?:(layers:CanvasLayer[])=>void;onOverflow?:(value:boolean)=>void;onSelectLayer?:(id:string)=>void;onTransform?:(id:string,t:{x:number;y:number;scale:number})=>void}) {

 const hidden=squareHidden(d);
 const transforms={...d.squareTransforms,...Object.fromEntries(squareElements(d).map(id=>[id,squareTransform(d,id)]))};
 const square:Design={...d,format:'portrait',composition:'p-stage',squareTag:d.squareTag??'精选阅读',title:d.squareTitle?.trim()||d.title,
 titleSize:d.squareTitleSize??squareTitleDefault(d),subtitle:d.squareSubtitle||'',author:'',eyebrow:'',issue:'',quote:'',footerText:'',
 textSizes:{...d.textSizes,brand:32,subtitle:d.squareSubtitleSize??30},elements:squareElements(d),hiddenElements:hidden.filter(id=>squareElements(d).includes(id)),layerTransforms:transforms,artScale:100,
 showBrand:!hidden.includes("brand"),showBackground:!hidden.includes("background"),watermarkVisible:!hidden.includes("pattern"),showThemeArtwork:squareElements(d).length>0&&!hidden.includes("artwork"),showGuides:false,showTemplateArt:false,ornament:false};
 return <CoverCanvas design={square} square preview editable={editable} moveCopyGroup={moveCopyGroup} onLayersChange={onLayersChange} onOverflow={onOverflow} onSelectLayer={onSelectLayer} onTransform={onTransform}/>;
}
