export const RASTER_ART = [
 {id:'library-painted',name:'古典书阁 · 透明插画',family:'academynight',style:'插画',file:'pavilion-cutout.png'},
 {id:'space-realistic',name:'环形空间站 · 透明写实',family:'epicstation',style:'写实',file:'station-cutout.png'},
 {id:'mystery-painted',name:'古铜放大镜 · 透明插画',family:'enigmakaleido',style:'插画',file:'lens-cutout.png'},
 {id:'cinema-realistic',name:'金属胶卷 · 透明写实',family:'cinereel',style:'写实',file:'film-cutout.png'},
{"id": "glass-planet", "name": "玻璃环星 · 透明元素", "family": "epicstation", "style": "插画", "file": "glass-planet.png"},
{"id": "clay-rocket", "name": "软陶火箭 · 透明元素", "family": "epicjump", "style": "插画", "file": "clay-rocket.png"},
{"id": "flying-books", "name": "飞页书堆 · 透明元素", "family": "library", "style": "插画", "file": "flying-books.png"},
{id:'ai-chip',name:'光子神经芯片 · 透明立体',family:'aichipnew',style:'立体',file:'ai-chip.png'},
] as const;
export function RasterArt({id,thumbnail=false}:{id:string;thumbnail?:boolean}){const asset=RASTER_ART.find(a=>a.id===id);if(!asset)return null;return <svg className="rich-scene" data-raster-art={id} viewBox={thumbnail?'0 0 430 380':'0 0 1000 426'} aria-hidden="true"><g transform={thumbnail?undefined:'translate(550 20)'}><image href={'/artwork/'+asset.file} x="0" y="10" width="430" height="350" preserveAspectRatio="xMidYMid meet"/></g></svg>}
