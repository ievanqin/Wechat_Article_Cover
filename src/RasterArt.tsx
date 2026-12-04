export const RASTER_ART = [
 {id:'library-painted',name:'古典书阁 · 透明插画',family:'academynight',style:'插画',file:'pavilion-cutout.png'},
 {id:'space-realistic',name:'环形空间站 · 透明写实',family:'epicstation',style:'写实',file:'station-cutout.png'},
 {id:'mystery-painted',name:'古铜放大镜 · 透明插画',family:'enigmakaleido',style:'插画',file:'lens-cutout.png'},
 {id:'cinema-realistic',name:'金属胶卷 · 透明写实',family:'cinereel',style:'写实',file:'film-cutout.png'},
] as const;
export function RasterArt({id,thumbnail=false}:{id:string;thumbnail?:boolean}){const asset=RASTER_ART.find(a=>a.id===id);if(!asset)return null;return <svg className="rich-scene" data-raster-art={id} viewBox={thumbnail?'0 0 430 380':'0 0 1000 426'} aria-hidden="true"><g transform={thumbnail?undefined:'translate(550 20)'}><image href={'/artwork/'+asset.file} x="0" y="10" width="430" height="350" preserveAspectRatio="xMidYMid meet"/></g></svg>}
