export async function onRequestGet({request}){
 const title=(new URL(request.url).searchParams.get('title')||'').trim();
 const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':status===200?'private, max-age=3600':'no-store','X-Content-Type-Options':'nosniff'}});
 if(!title||title.length>160)return reply({error:'请输入160字以内的标题'},400);
 if(!/[\u3400-\u9fff]/.test(title))return reply({translation:title.toUpperCase()});
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);
 try{const response=await fetch('https://api.mymemory.translated.net/get?'+new URLSearchParams({q:title,langpair:'zh-CN|en'}),{signal:controller.signal,headers:{Accept:'application/json','User-Agent':'Mozilla/5.0 (compatible; CoverStudio/1.0)',...(request.headers.get('CF-Connecting-IP')?{'X-Forwarded-For':request.headers.get('CF-Connecting-IP')}:{})}});if(!response.ok)return reply({error:'翻译服务暂不可用',upstreamStatus:response.status},502);const data=await response.json();if(Number(data.responseStatus)!==200||data.quotaFinished||!data.responseData?.translatedText)return reply({error:'翻译服务额度不足，请稍后重试'},503);return reply({translation:String(data.responseData.translatedText).slice(0,1000)});}catch{return reply({error:'翻译超时，请重试'},504)}finally{clearTimeout(timer)}
}
