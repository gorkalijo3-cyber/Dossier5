import { db, esc } from '../lib/supabase.js';
export async function showAdmin(box, back){
  const [u,g,w]=await Promise.all([
    db.from('profiles').select('*').order('created_at',{ascending:false}).limit(100),
    db.from('games').select('*, profiles(alias)').order('id',{ascending:false}).limit(30),
    db.from('words').select('*').order('word')]);
  const fail=u.error||g.error||w.error;
  box.innerHTML=`<h1>Archivo central</h1><p id="msg">${esc(fail?.message)}</p>
  <h2>Aviso a todos</h2><input id="push" maxlength="160" placeholder="Mensaje"><button id="send">Enviar notificación</button><h2>Agentes</h2>${(u.data||[]).map(p=>`<label><span>${esc(p.alias)} <small>${esc(p.email||'invitado')}</small></span>
    <button data-id="${p.id}" data-block="${!p.blocked}">${p.blocked?'Desbloquear':'Bloquear'}</button></label>`).join('')}
  <h2>Últimas partidas</h2>${(g.data||[]).map(x=>`<p>${esc(x.profiles?.alias)}: ${esc(x.seed)}, gana ${x.winner==='red'?'Rojo':'Azul'}, ${new Date(x.created_at).toLocaleDateString('es')}</p>`).join('')}
  <h2>Diccionario</h2><input id="nw" placeholder="Palabra" maxlength="14"><button data-word="true">Añadir</button><button data-word="false">Retirar</button>
  <p>${(w.data||[]).map(x=>`${x.active?'+':'−'}${esc(x.word)}`).join(' ')}</p><button id="back">Volver</button>`;
  box.onclick=async e=>{
    const d=e.target.dataset;let r;
    if(e.target.id==='back'){box.onclick=null;return back();}
    if(e.target.id==='send'){
      const {data}=await db.auth.getSession(), out=box.querySelector('#msg');
      const res=await fetch('/.netlify/functions/notify',{method:'POST',headers:{Authorization:'Bearer '+data.session.access_token},body:JSON.stringify({body:box.querySelector('#push').value})}).catch(()=>null);
      out.textContent=res?.ok?`Enviado a ${(await res.json()).sent} dispositivos.`:'No se pudo enviar.';return;
    }
    if(d.id)r=await db.rpc('set_blocked',{target:d.id,value:d.block==='true'});
    else if(d.word)r=await db.from('words').upsert({word:box.querySelector('#nw').value.trim().toLowerCase(),active:d.word==='true'});
    else return;
    if(r.error)box.querySelector('#msg').textContent=r.error.message;else showAdmin(box,back);
  };
}
