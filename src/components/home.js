import { mustInstall, installGate } from '../lib/install.js';
import { solo } from './online.js';
import { db, explain } from '../lib/supabase.js';
const box=document.createElement('dialog');box.id='home';
const q=new URLSearchParams(location.search);
let saved;try{saved=JSON.parse(localStorage.getItem('cs-game'))}catch{}
box.innerHTML=`<img class="brand big" src="/logo.webp" alt="DOSSIER 5">
${saved?.log?.length&&!saved.winner?'<button data-h="go">Continuar partida</button>':''}
<button data-h="new">Partida nueva en este dispositivo</button>
${db?'<button data-h="solo-op">Solo con bots: yo adivino</button><button data-h="solo-chief">Solo con bots: yo doy las pistas</button><button data-h="online">Jugar online con amigos</button><button data-h="cred">Mi credencial</button>':''}`;
box.insertAdjacentHTML("beforeend",'<a href="/privacidad.html">Privacidad</a>');
box.addEventListener('click',e=>{
  const a=e.target.dataset.h;if(!a)return;
  if(a==='cred')return document.querySelector('#cred').click();
  box.close();
  if(a.startsWith('solo-'))solo('red-'+a.slice(5));
  if(a==='new')document.querySelector('[data-a=new]').click();
  if(a==='online')document.querySelector('#onbtn').click();
});
document.body.append(box);
function start(){
  if(q.has('sala')){if(db)document.querySelector('#onbtn').click();return;}
  box.showModal();
  if(q.has('error_description'))alert(explain(q.get('error_description')));
  // Sin sesión, se pide crear cuenta o entrar nada más abrir.
  db?.auth.getSession().then(({data})=>{if(!data.session&&box.open&&navigator.onLine)document.querySelector('#cred').click();});
}

if(mustInstall())installGate(start);else if(!q.has('sala'))start();
