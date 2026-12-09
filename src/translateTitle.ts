const cache=new Map<string,string>();
export async function translateTitle(title:string,signal:AbortSignal){
 const clean=title.trim();if(!/[\u3400-\u9fff]/.test(clean))return clean.toUpperCase();if(cache.has(clean))return cache.get(clean)!;
 const controller=new AbortController(),abort=()=>controller.abort();signal.addEventListener('abort',abort,{once:true});const timeout=setTimeout(abort,12000);
 try{let translation='';
 for(const url of ['/api/translate?'+new URLSearchParams({title:clean}),'https://api.mymemory.translated.net/get?'+new URLSearchParams({q:clean,langpair:'zh-CN|en'})]){
  try{const response=await fetch(url,{signal:controller.signal});if(!response.ok)continue;const data=await response.json();if(data.translation){translation=data.translation;break;}if(Number(data.responseStatus)===200&&!data.quotaFinished&&data.responseData?.translatedText){translation=data.responseData.translatedText;break;}}catch{if(controller.signal.aborted)throw Error('timeout');}
 }
 if(!translation)throw Error('translation unavailable');
 const translated=new DOMParser().parseFromString(translation,'text/html').documentElement.textContent?.trim();if(!translated||translated===clean||/MYMEMORY WARNING|NEXT AVAILABLE IN|QUERY LENGTH LIMIT/i.test(translated))throw Error('invalid');const result=translated.toUpperCase().slice(0,160);cache.set(clean,result);return result;}finally{clearTimeout(timeout);signal.removeEventListener('abort',abort)}
}
