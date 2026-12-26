import { createClient } from '@supabase/supabase-js';
import { cleanUrl } from './url.js';
const url=cleanUrl(import.meta.env.VITE_SUPABASE_URL), key=(import.meta.env.VITE_SUPABASE_ANON_KEY||'').trim();
// Sin variables de entorno el juego funciona igual, sin cuentas.
let client=null;
try{if(url&&key)client=createClient(url,key,{auth:{flowType:'pkce'}});}catch(e){console.error(e);}
export const db=client;
export const explain=m=>!m?'':/fetch|load failed|network/i.test(m)?`No se puede conectar con Supabase (${url}). Revisa VITE_SUPABASE_URL y que el proyecto no esté pausado.`
  :/not enabled|disabled/i.test(m)?'Este método de acceso no está activado en Supabase.'
  :/invalid login/i.test(m)?'Email o contraseña incorrectos.':m;
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
