const BASE=(import.meta.env.VITE_API_BASE_URL||'https://dev-api.unrandom.fr').replace(/\/$/,'');
export type ApiError=Error&{status?:number;code?:string};
export async function api<T=any>(path:string,init:RequestInit={}):Promise<T>{
 const headers=new Headers(init.headers);headers.set('Accept','application/json');
 if(init.body&&!(init.body instanceof FormData)&&!headers.has('Content-Type'))headers.set('Content-Type','application/json');
 let response:Response;
 try{response=await fetch(BASE+'/api/v1'+(path.startsWith('/')?path:'/'+path),{...init,headers,credentials:'omit',cache:'no-store'})}
 catch{throw new Error("L'API est momentanément inaccessible.")}
 const raw=await response.text();let data:any={};try{data=raw?JSON.parse(raw):{}}catch{data={}}
 if(!response.ok)throw Object.assign(new Error(data.message||data.error||'Erreur API'),{status:response.status,code:data.error}) as ApiError;
 return data as T;
}
export const send=(body:unknown):RequestInit=>({method:'POST',body:JSON.stringify(body)});
export const fileUrl=(key:string)=>BASE+'/api/v1/public/files/'+encodeURIComponent(key);