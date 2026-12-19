export const REFINED_SQUARE_LAYOUTS=[
 ['clean-editorial','编辑部字标','文字优先'],['clean-index','索引书脊','文字优先'],
 ['clean-seal','留白方章','文字优先'],['clean-label','单色题签','文字优先'],
 ['clean-split','图文并置','图文平衡'],['clean-spine','书脊留白','文字优先'],
 ['clean-folio','书刊扉页','文字优先'],['clean-inset','画廊橱窗','图文平衡'],
 ['clean-banner','中轴字标','文字优先'],['clean-corner','四角展签','文字优先'],
] as const;
export const LEGACY_SQUARE_LAYOUTS=[['stage','图上文下'],['top','标题领衔'],['split','左右对话'],['frame','典藏边框'],['label','展览题签'],['band','中轴横带'],['hero','沉浸海报'],['type','文字主场'],['stamp','方印字标'],['tag','高亮标签'],['monogram','圆章徽记'],['poster','巨字宣言'],['bookmark','书签索引'],['corner','角标推荐'],['grid','四格题签'],['orbit','环形字标'],['signal','焦点速读'],['ticket','票签精选']] as const;
export const SQUARE_LAYOUTS=[...REFINED_SQUARE_LAYOUTS.map(([id,name])=>[id,name] as const),...LEGACY_SQUARE_LAYOUTS];
export const SQUARE_LAYOUT_GROUPS=['精选','文字优先','图文平衡','旧版','全部'] as const;
export function squareLayoutMatches(id:string,group:string){if(group==='全部')return true;if(group==='旧版')return LEGACY_SQUARE_LAYOUTS.some(([key])=>key===id);return REFINED_SQUARE_LAYOUTS.some(([key,,category])=>key===id&&(group==='精选'||group===category));}
export function squareHasTag(id:string){return id.startsWith('clean-')||['stamp','tag','monogram','poster','bookmark','corner','grid','orbit','signal','ticket'].includes(id);}
