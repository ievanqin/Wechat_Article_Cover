import { CoverCanvas } from './CoverCanvas';
import type { Design } from './catalog';

/** The right-hand crop shares the artwork and palette, with less copy. */
export function SquareCover({design:d}:{design:Design}) {
 const visible=d.elements.filter(id=>!d.hiddenElements.includes(id));
 const selected=visible.includes(d.squareElement||'')?d.squareElement!:visible.find(id=>id.startsWith('scene:'))||visible[0];
 const square:Design={...d,format:'portrait',composition:'p-stage',title:d.squareTitle?.trim()||d.title,
 titleSize:Math.max(58,Math.min(82,d.titleSize*1.5)),subtitle:'',author:'',eyebrow:'',issue:'',quote:'',footerText:'',
 textSizes:{...d.textSizes,brand:22},elements:selected?[selected]:[],hiddenElements:[],layerTransforms:{},artScale:100,
 showGuides:false,showTemplateArt:false,ornament:false};
 return <CoverCanvas design={square} square preview/>;
}
