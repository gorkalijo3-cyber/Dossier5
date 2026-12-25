import { db } from './supabase.js';
const KEY=import.meta.env.VITE_VAPID_PUBLIC_KEY;
const supported=()=>'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
const bytes=s=>Uint8Array.from(atob((s+'='.repeat((4-s.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const current=async()=>(await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();
export const pushOn=async()=>supported()&&!!(await current());
export async function disablePush(){
  if(!supported())return;const s=await current();if(!s)return;
  await db.from('push_subs').delete().eq('endpoint',s.endpoint);await s.unsubscribe();
}
export async function enablePush(){
  if(!supported())return'Este navegador no admite avisos. En iPhone o iPad, añade DOSSIER 5 a la pantalla de inicio y ábrela desde su icono.';
  if(!KEY)return'Los avisos todavía no están configurados.';
  if(await Notification.requestPermission()!=='granted')return'Permiso denegado. Puedes cambiarlo en los ajustes del navegador.';
  const reg=await navigator.serviceWorker.ready;
  const s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes(KEY)});
  const {error}=await db.rpc('save_sub',{sub:s.toJSON()});
  return error?error.message:'';
}
