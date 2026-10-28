// Publishable key only. Database and Storage RLS enforce every permission.
export const config={url:'https://dnhwtmhqqgnaxuaxwnux.supabase.co',key:'sb_publishable__hRTIRZNpZ7r-aXLCQcvDw_NMfhZz09'};
let session=null, refreshing=null;
try{session=JSON.parse(sessionStorage.getItem('shubham-session'))}catch{}
function save(value){session=value;try{if(value)sessionStorage.setItem('shubham-session',JSON.stringify(value));else sessionStorage.removeItem('shubham-session')}catch{}}
async function request(path,{method='GET',body,headers={},token}={}){
 const response=await fetch(config.url+path,{method,headers:{apikey:config.key,...(token?{Authorization:'Bearer '+token}:{}),...(body instanceof Blob?{}:{'Content-Type':'application/json'}),...headers},body:body===undefined?undefined:body instanceof Blob?body:JSON.stringify(body),signal:AbortSignal.timeout(20000)});
 const text=await response.text();let data;try{data=text?JSON.parse(text):null}catch{data=null}
 if(!response.ok)throw new Error(data?.msg||data?.message||data?.error_description||'The request could not be completed. Please try again.');return data;
}
async function token(){
 if(!session)return null;
 if(!session.expires_at||session.expires_at<Date.now()/1000+60){
  if(!refreshing)refreshing=request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:session.refresh_token}}).then(s=>{save({...s,expires_at:Date.now()/1000+s.expires_in});return s.access_token}).catch(e=>{save(null);throw e}).finally(()=>refreshing=null);
  return refreshing;
 }return session.access_token;
}
export const api={
 async data(path,options={}){return request('/rest/v1/'+path,{...options,token:await token()})},
 async user(){if(!session)return null;try{return await request('/auth/v1/user',{token:await token()})}catch{save(null);return null}},
 async admin(){if(!session)return false;return await this.data('rpc/is_shop_admin',{method:'POST',body:{}})===true},
 async sendCode(email){return request('/auth/v1/otp',{method:'POST',body:{email,create_user:true}})},
 async verify(email,code){const s=await request('/auth/v1/verify',{method:'POST',body:{email,token:code,type:'email'}});save({...s,expires_at:Date.now()/1000+s.expires_in});return this.user()},
 async logout(){const t=await token();try{if(t)await request('/auth/v1/logout',{method:'POST',token:t})}finally{save(null)}},
 async photo(file){if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10485760)throw Error('Use a JPG, PNG or WebP photo up to 10 MB.');try{const decoded=await createImageBitmap(file);decoded.close()}catch{throw Error('This file could not be opened as an image.')}const name=crypto.randomUUID()+'.'+({ 'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[file.type]);await request('/storage/v1/object/jewellery/'+name,{method:'POST',token:await token(),body:file,headers:{'Content-Type':file.type}});return config.url+'/storage/v1/object/public/jewellery/'+name},
 async removePhoto(url){const prefix=config.url+'/storage/v1/object/public/jewellery/';if(url.startsWith(prefix))await request('/storage/v1/object/jewellery',{method:'DELETE',token:await token(),body:{prefixes:[url.slice(prefix.length)]}})}
};
export async function storefront(){return Promise.all([api.data('storefront_products?select=payload'),api.data('shop_taxonomy?select=*&order=name'),api.data('shop_settings?id=eq.1&select=*')])}
