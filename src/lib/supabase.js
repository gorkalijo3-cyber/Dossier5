import { createClient } from '@supabase/supabase-js';
const url=import.meta.env.VITE_SUPABASE_URL, key=import.meta.env.VITE_SUPABASE_ANON_KEY;
// Sin variables de entorno el juego funciona igual, sin cuentas.
export const db=url&&key?createClient(url,key,{auth:{flowType:'pkce'}}):null;
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
