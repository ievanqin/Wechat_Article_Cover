const cache=new Map<string,string>();
export async function translateTitle(title:string,signal:AbortSignal){
 const clean=title.trim();if(!/[\u3400-\u9fff]/.test(clean))return clean.toUpperCase();if(cache.has(clean))return cache.get(clean)!;
 const controller=new AbortController(),abort=()=>controller.abort();signal.addEventListener('abort',abort,{once:true});const timeout=setTimeout(abort,12000);
 try{const response=await fetch('https://api.mymemory.translated.net/get?'+new URLSearchParams({q:clean,langpair:'zh-CN|en'}),{signal:controller.signal});if(!response.ok)throw Error('network');const data=await response.json();if(Number(data.responseStatus)!==200||data.quotaFinished||!data.responseData?.translatedText)throw Error('quota');const translated=new DOMParser().parseFromString(data.responseData.translatedText,'text/html').documentElement.textContent?.trim();if(!translated||translated===clean||/MYMEMORY WARNING|NEXT AVAILABLE IN|QUERY LENGTH LIMIT/i.test(translated))throw Error('invalid');const result=translated.toUpperCase().slice(0,160);cache.set(clean,result);return result;}finally{clearTimeout(timeout);signal.removeEventListener('abort',abort)}
}
