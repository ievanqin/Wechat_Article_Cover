export const RASTER_ART = [
 {id:'library-painted',name:'云山书院 · 手绘插画',family:'academynight',style:'插画',file:'library-painted.png'},
 {id:'space-realistic',name:'轨道文明 · 写实空间站',family:'epicstation',style:'写实',file:'space-realistic.png'},
 {id:'mystery-painted',name:'镜中谜廊 · 手绘插画',family:'enigmakaleido',style:'插画',file:'mystery-painted.png'},
 {id:'cinema-realistic',name:'胶片之夜 · 写实电影',family:'cinereel',style:'写实',file:'cinema-realistic.png'},
] as const;
export function RasterArt({id,thumbnail=false}:{id:string;thumbnail?:boolean}){const asset=RASTER_ART.find(a=>a.id===id);if(!asset)return null;return <svg className="rich-scene" data-raster-art={id} viewBox={thumbnail?'0 0 430 380':'0 0 1000 426'} aria-hidden="true"><g transform={thumbnail?undefined:'translate(550 20)'}><image href={'/artwork/'+asset.file} x="0" y="10" width="430" height="350" preserveAspectRatio="xMidYMid slice"/></g></svg>}
