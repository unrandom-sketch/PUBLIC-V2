const BASE=(import.meta.env.VITE_API_BASE_URL||'https://dev-api.unrandom.fr').replace(/\/$/,'');
export type ApiError=Error&{status?:number;code?:string};

export async function api<T=any>(path:string,init:RequestInit={}):Promise<T>{
  const headers=new Headers(init.headers);
  headers.set('Accept','application/json');
  if(init.body&&!(init.body instanceof FormData)&&!headers.has('Content-Type'))headers.set('Content-Type','application/json');

  const controller=new AbortController();
  const timeout=window.setTimeout(()=>controller.abort(),15000);
  let response:Response;
  try{
    response=await fetch(BASE+'/api/v1'+(path.startsWith('/')?path:'/'+path),{
      ...init,
      headers,
      signal:controller.signal,
      credentials:'omit',
      cache:'no-store'
    });
  }catch{
    if(controller.signal.aborted)throw new Error("Le serveur met trop de temps à répondre. Réessayez dans quelques instants.");
    throw new Error("L'API est momentanément inaccessible.");
  }finally{
    window.clearTimeout(timeout);
  }

  const raw=await response.text();
  let data:any={};
  try{data=raw?JSON.parse(raw):{}}catch{data={message:raw.slice(0,300)}}
  if(!response.ok){
    const message=response.status===429
      ?"Trop de demandes ont été envoyées. Réessayez dans quelques minutes."
      :data.message||data.error||'Erreur API';
    throw Object.assign(new Error(message),{status:response.status,code:data.error}) as ApiError;
  }
  return data as T;
}

export const send=(body:unknown):RequestInit=>({method:'POST',body:JSON.stringify(body)});
export const fileUrl=(key:string)=>BASE+'/api/v1/public/files/'+encodeURIComponent(key);
