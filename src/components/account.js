import { db, esc, explain } from '../lib/supabase.js';
import { ART } from '../lib/art.js';
import { enablePush, disablePush, pushOn } from '../lib/push.js';
import { showAdmin } from './admin.js';
const box=document.createElement('dialog');
let user=null, note='';
const team=()=>localStorage.getItem('cs-team')||'red';
export async function record(g){
  if(!db||!user)return;
  await db.from('games').insert({seed:g.seed,winner:g.winner,won:g.winner===team()});
}
async function render(){
  box.onclick=null;
  const close=`<button data-u="close">${user?'Volver':'Jugar sin cuenta'}</button>`;
  if(!user){box.innerHTML=`<h1>Credencial de la Agencia</h1><p>${esc(note)}</p>
    <input id="mail" type="email" placeholder="Email" autocomplete="email"><input id="pass" type="password" placeholder="Contraseña (mínimo 6)">
    <button data-u="in">Entrar</button><button data-u="up">Crear cuenta</button><button data-u="google">Entrar con Google</button><button data-u="guest">Jugar como invitado</button>${close}`;return;}
  const {data:p,error}=await db.from('profiles').select('*').eq('id',user.id).single();
  if(error){box.innerHTML=`<p>No se pudo cargar el perfil. Revisa la conexión.</p>${close}`;return;}
  if(p.blocked){note='Esta cuenta está bloqueada.';await db.auth.signOut();user=null;return render();}
  const {data:games=[]}=await db.from('games').select('won').eq('user_id',user.id).order('id',{ascending:false}).limit(1000);
  const list=games||[], lost=list.findIndex(x=>!x.won);
  const on=await pushOn();
  const opt=(v,t,s)=>`<option value="${v}"${v===s?' selected':''}>${t}</option>`;
  box.innerHTML=`<h1>${esc(p.alias)}</h1><div class="avatar ${p.avatar}">${ART[p.avatar]}</div>
    <p>Partidas: ${list.length}. Victorias: ${list.filter(x=>x.won).length}. Racha: ${lost<0?list.length:lost}.</p>
    <label>Alias<input id="alias" maxlength="24" value="${esc(p.alias)}"></label>
    <label>Avatar<select id="av">${opt('red','Gabardina',p.avatar)}${opt('blue','Boina',p.avatar)}${opt('civ','Periódico',p.avatar)}</select></label>
    <label>Mi equipo<select id="team">${opt('red','Rojo',team())}${opt('blue','Azul',team())}</select></label>
    <button data-u="save">Guardar perfil</button><button data-u="${on?'nopush':'push'}">${on?'Desactivar':'Activar'} notificaciones</button>${p.is_admin?'<button data-u="admin">Panel de admin</button>':''}<button data-u="out">Cerrar sesión</button>${close}`;
}
box.addEventListener('click',async e=>{
  const a=e.target.dataset.u;if(!a)return;
  const v=id=>box.querySelector(id).value.trim();let r;
  if(a==='close')return box.close();
  if(a==='admin')return showAdmin(box,render);
  if(a==='in')r=await db.auth.signInWithPassword({email:v('#mail'),password:v('#pass')});
  if(a==='up')r=await db.auth.signUp({email:v('#mail'),password:v('#pass'),options:{emailRedirectTo:location.origin}});
  if(a==='google')r=await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin}});
  if(a==='guest')r=await db.auth.signInAnonymously();
  if(a==='push'){const m=await enablePush().catch(e=>e.message);if(m)alert(m);return render();}
  if(a==='nopush'){await disablePush();return render();}
  if(a==='out')await disablePush();
  if(a==='out')r=await db.auth.signOut();
  if(a==='save'){localStorage.setItem('cs-team',v('#team'));r=await db.from('profiles').update({alias:v('#alias')||'Agente',avatar:v('#av')}).eq('id',user.id);}
  note=explain(r?.error?.message)||(a==='up'&&!r.data.session?'Revisa tu correo para confirmar la cuenta.':'');
  if(note&&user)return alert(note);
  user=(await db.auth.getSession()).data.session?.user||null;render();
});
if(db){
  document.body.append(box);
  const b=document.createElement('button');b.textContent='Credencial';b.id='cred';
  b.onclick=()=>{box.showModal();render();};
  document.querySelector('header').append(b);
  db.auth.onAuthStateChange((_,s)=>{user=s?.user||null;});
  db.from('words').select('*').then(({data})=>data&&localStorage.setItem('cs-words',JSON.stringify(data)));
}
