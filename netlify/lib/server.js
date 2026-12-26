import { createClient } from '@supabase/supabase-js';
import webpush from 'web-push';
import { cleanUrl } from '../../src/lib/url.js';
export const admin=()=>createClient(cleanUrl(process.env.VITE_SUPABASE_URL),process.env.SUPABASE_SERVICE_ROLE_KEY);
export async function push(db,ids,body,url='/'){
  const {VITE_VAPID_PUBLIC_KEY:pub,VAPID_PRIVATE_KEY:priv,VAPID_SUBJECT:sub}=process.env;
  if(!ids.length||!pub||!priv)return;
  webpush.setVapidDetails(sub,pub,priv);
  const {data}=await db.from('push_subs').select('*').in('user_id',ids);
  await Promise.all((data||[]).map(r=>webpush.sendNotification(r.sub,JSON.stringify({title:'DOSSIER 5',body,url}),{TTL:86400})
    .catch(e=>[404,410].includes(e.statusCode)&&db.from('push_subs').delete().eq('endpoint',r.endpoint))));
}
