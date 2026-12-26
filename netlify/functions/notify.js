import { createClient } from '@supabase/supabase-js';
import webpush from 'web-push';
import { cleanUrl } from '../../src/lib/url.js';
export default async req=>{
  if(req.method!=='POST')return new Response('',{status:405});
  const url=cleanUrl(process.env.VITE_SUPABASE_URL);
  const {VITE_SUPABASE_ANON_KEY:anon,SUPABASE_SERVICE_ROLE_KEY:secret,
    VITE_VAPID_PUBLIC_KEY:pub,VAPID_PRIVATE_KEY:priv,VAPID_SUBJECT:subject}=process.env;
  const user=createClient(url,anon,{global:{headers:{Authorization:req.headers.get('authorization')||''}}});
  const {data:admin}=await user.rpc('is_admin');
  if(admin!==true)return new Response('No autorizado',{status:403});
  const {body}=await req.json();
  const msg=String(body||'').trim().slice(0,160);
  if(!msg)return new Response('Mensaje vacío',{status:400});
  webpush.setVapidDetails(subject,pub,priv);
  const db=createClient(url,secret);
  const {data,error}=await db.from('push_subs').select('*').limit(1000);
  if(error)return new Response(error.message,{status:500});
  let sent=0;
  await Promise.all(data.map(async r=>{
    try{await webpush.sendNotification(r.sub,JSON.stringify({title:'DOSSIER 5',body:msg}),{TTL:3600});sent++;}
    catch(e){if([404,410].includes(e.statusCode))await db.from('push_subs').delete().eq('endpoint',r.endpoint);}
  }));
  return Response.json({sent});
};
