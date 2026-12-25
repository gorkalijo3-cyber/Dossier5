import { dictionary } from './words.js';
const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ';
export const newSeed=()=>Array.from({length:4},()=>ABC[Math.random()*ABC.length|0]).join('');
function rng(s){let a=[...s].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261);
  return()=>{a=a+0x6D2B79F5>>>0;let t=Math.imul(a^a>>>15,a|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};}
function shuffle(list,r){const a=[...list];for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;}
// La misma semilla genera siempre el mismo tablero y la misma clave.
export function newGame(seed){
  const r=rng(seed), first=r()<.5?'red':'blue', other=first==='red'?'blue':'red';
  const roles=shuffle([...Array(9).fill(first),...Array(8).fill(other),...Array(7).fill('civ'),'kill'],r);
  const cards=shuffle(dictionary(),r).slice(0,25).map((word,i)=>({word,role:roles[i],open:false,tilt:(r()*3-1.5).toFixed(2)}));
  return{seed,cards,turn:first,clue:null,left:0,winner:null,log:[]};
}
export const rival=t=>t==='red'?'blue':'red';
export const remaining=(g,t)=>g.cards.filter(c=>c.role===t&&!c.open).length;
export function endTurn(g){g.turn=rival(g.turn);g.clue=null;g.left=0;}
export function giveClue(g,word,num){
  word=word.trim().toUpperCase();
  if(!/^\p{L}+$/u.test(word))return'La pista debe ser una sola palabra.';
  if(g.cards.some(c=>!c.open&&c.word.toUpperCase()===word))return'Esa palabra está en la mesa.';
  g.clue={word,num};g.left=num==='∞'||num==='0'?Infinity:Number(num)+1;
  g.log.push(`${g.turn==='red'?'Rojo':'Azul'}: ${word} ${num}`);
}
export function reveal(g,i){
  const c=g.cards[i];if(!g.clue||g.winner||c.open)return false;
  c.open=true;
  if(c.role==='kill')g.winner=rival(g.turn);
  else if(!remaining(g,'red'))g.winner='red';
  else if(!remaining(g,'blue'))g.winner='blue';
  else if(c.role!==g.turn||--g.left<=0)endTurn(g);
  return true;
}
