import './style.css';
import './components/online.js';
import { remind } from './lib/remind.js';
import { record } from './components/account.js';
import './components/home.js';
import * as E from './lib/engine.js';
import { ART, NAMES } from './lib/art.js';
import { play } from './lib/audio.js';
const $=s=>document.querySelector(s), KEY='cs-game';
const board=$('#board'), menu=$('#menu'), controls=$('#controls');
const valid=s=>/^[A-Z]{4}$/.test(s);
let g, peek=false, secs=0, clock, error='';
const sfx=n=>$('#sound').checked&&play(n);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(g))}catch{}};
function start(seed){
  g=E.newGame(seed);stop();history.replaceState(null,'','#'+seed);build();render();
}
function build(){
  board.replaceChildren(...g.cards.map((c,i)=>{
    const b=document.createElement('button');
    b.dataset.i=i;b.style.setProperty('--r',c.tilt+'deg');b.style.setProperty('--n',Math.max(c.word.length,5));
    b.innerHTML=`<span class="in"><span class="f">${c.word.toUpperCase()}</span><span class="b">${ART[c.role]}<small>${c.word}</small></span></span>`;
    return b;
  }));
}
function stop(){clearInterval(clock);secs=0;}
function run(){
  stop();secs=Number($('#timer').value);if(!secs)return;
  clock=setInterval(()=>{if(--secs<=0){stop();E.endTurn(g);sfx('stamp');render();}
    else if($('#time'))$('#time').textContent=secs+' s';},1000);
}
function showKey(on){peek=on;paint();}
function paint(){
  g.cards.forEach((c,i)=>{const el=board.children[i];
    el.className=`card ${c.role}${c.open?' open':''}${(peek||$('#chief').checked||g.winner)&&!c.open?' peek':''}`;
    el.setAttribute('aria-label',c.word+(c.open?', '+NAMES[c.role]:''));});
}
function render(){
  peek=false;paint();save();remind(g).catch(()=>{});$('#seed').textContent=g.seed;
  $('#score').innerHTML=`<b>${E.remaining(g,'red')}</b><b>${E.remaining(g,'blue')}</b> ${g.seed}`;
  const team=`<span class="stamp" style="color:${g.turn==='red'?'#C0392B':'#245B8F'}">Turno ${NAMES[g.turn]}</span>`;
  const key='<button id="hold">Mantener para ver clave</button>';
  if(g.winner)controls.innerHTML=`<p class="stamp" style="color:#1c1c1c;width:auto">Gana el equipo ${NAMES[g.winner]}</p><button data-a="new">Revancha</button>`;
  else if(!g.clue)controls.innerHTML=`<p>${team} ${error||'Jefe: que los operativos no miren.'}</p>
    <input id="word" placeholder="Pista" aria-label="Pista"><select id="num" aria-label="Número">${[1,2,3,4,5,6,7,8,9,0,'∞'].map(n=>`<option>${n}</option>`).join('')}</select><button data-a="clue">Transmitir</button>${key}`;
  else controls.innerHTML=`<p>${team} ${g.clue.word} ${g.clue.num}. Intentos: ${g.left===Infinity?'∞':g.left} <span id="time">${secs?secs+' s':''}</span></p><button data-a="end">Terminar turno</button>${key}`;
  if(g.log.length)$('#score').title=g.log.join('\n');
}
const actions={
  menu:()=>menu.showModal(), close:()=>menu.close(),
  new:()=>{menu.close();start(E.newSeed());},
  load:()=>{const s=$('#code').value.trim().toUpperCase();if(!valid(s))return $('#code').focus();menu.close();start(s);},
  clue:()=>{error=E.giveClue(g,$('#word').value,$('#num').value)||'';if(!error){sfx('type');run();}render();},
  end:()=>{E.endTurn(g);stop();sfx('stamp');render();}
};
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-a]'), c=e.target.closest('.card');
  if(a)return actions[a.dataset.a]();
  if(!c||!board.contains(c)||peek||$('#chief').checked)return;
  const turn=g.turn;
  if(!E.reveal(g,Number(c.dataset.i)))return;
  sfx('flip');
  if(g.winner){sfx(g.cards[c.dataset.i].role==='kill'?'kill':'win');record(g);}
  else if(turn!==g.turn)sfx('stamp');
  if(g.winner||turn!==g.turn)stop();
  render();
});
controls.addEventListener('pointerdown',e=>{if(e.target.id==='hold'){e.target.setPointerCapture(e.pointerId);showKey(true);}});
for(const ev of['pointerup','pointercancel','lostpointercapture'])controls.addEventListener(ev,()=>peek&&showKey(false));
addEventListener('blur',()=>showKey(false));
$('#chief').onchange=paint;
for(const ev of['contextmenu','gesturestart','dblclick'])document.addEventListener(ev,e=>e.preventDefault());
addEventListener('hashchange',()=>{const s=location.hash.slice(1).toUpperCase();if(valid(s)&&s!==g.seed)start(s);});
let saved;try{saved=JSON.parse(localStorage.getItem(KEY))}catch{}
const hash=location.hash.slice(1).toUpperCase();
if(saved&&(!valid(hash)||hash===saved.seed)){
  g=saved;if(g.left===null)g.left=Infinity;build();render();
}else start(valid(hash)?hash:E.newSeed());
if('serviceWorker'in navigator&&import.meta.env.PROD)navigator.serviceWorker.register('/sw.js');
