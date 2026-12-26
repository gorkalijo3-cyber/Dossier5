import * as E from '../../src/lib/engine.js';
import { admin, push } from '../lib/server.js';
const SEATS=['red-chief','red-op','blue-chief','blue-op'];
const AI=()=>process.env.GROQ_API_KEY;
const humans=(s,seat)=>Object.keys(s.players).filter(id=>s.players[id].seat===seat);
const teamHas=(s,t)=>humans(s,t+'-chief').length+humans(s,t+'-op').length>0;
const seatNow=g=>`${g.turn}-${g.clue?'op':'chief'}`;
async function ask(prompt){
  const r=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',signal:AbortSignal.timeout(10000),
    headers:{authorization:'Bearer '+AI(),'content-type':'application/json'},
    body:JSON.stringify({model:'openai/gpt-oss-20b',reasoning_effort:'low',max_completion_tokens:1000,messages:[{role:'user',content:prompt+' Responde solo con JSON.'}]})});
  if(!r.ok)throw new Error('bot');
  return JSON.parse((await r.json()).choices[0].message.content.match(/\{[\s\S]*\}/)[0]);
}
// Juega por los puestos vacíos hasta que le toque a una persona.
async function auto(s){
  const g=s.g;
  for(let n=0;g&&!g.winner&&n<12&&!humans(s,seatNow(g)).length;n++){
    const open=g.cards.filter(c=>!c.open), words=l=>l.map(c=>c.word).join(', ');
    const bots=s.bots&&AI();
    if(!bots&&!teamHas(s,g.turn)){ // equipo sin nadie: destapa un agente suyo por turno
      open.find(c=>c.role===g.turn).open=true;
      if(!E.remaining(g,g.turn))g.winner=g.turn;else E.endTurn(g);
    }else if(!bots)break;
    else if(!g.clue){
      const a=await ask(`Juego de Código Secreto en español. Da una pista de UNA palabra que no esté en la mesa. Tus palabras: ${words(open.filter(c=>c.role===g.turn))}. Evita: ${words(open.filter(c=>c.role!==g.turn))}. Nunca sugieras el asesino: ${words(open.filter(c=>c.role==='kill'))}. Formato {"word":"","num":2}`);
      if(E.giveClue(g,String(a.word),String(a.num)))E.endTurn(g);
    }else{
      const a=await ask(`Código Secreto en español. Pista: ${g.clue.word} ${g.clue.num}. Palabras en la mesa: ${words(open)}. Elige la más relacionada, o PASAR si ninguna encaja. Formato {"word":""}`);
      const i=g.cards.findIndex(c=>!c.open&&c.word===String(a.word).toLowerCase());
      if(i<0)E.endTurn(g);else E.reveal(g,i);
    }
  }
}
const fail=(m,status=400)=>new Response(m,{status});
export default async req=>{
  if(req.method!=='POST')return fail('',405);
  const db=admin();
  const {data:au}=await db.auth.getUser((req.headers.get('authorization')||'').slice(7));
  const uid=au?.user?.id;if(!uid)return fail('Inicia sesión en Credencial.',401);
  const {data:me}=await db.from('profiles').select('alias,blocked').eq('id',uid).single();
  if(!me||me.blocked)return fail('Cuenta bloqueada.',403);
  const b=await req.json();
  let code=String(b.code||'').toUpperCase(), row;
  if(b.action==='create'){
    code=E.newSeed();row={code,state:{players:{},g:null},version:0};
    const {error}=await db.from('rooms').insert(row);if(error)return fail('Vuelve a intentarlo.');
  }else({data:row}=await db.from('rooms').select('*').eq('code',code).maybeSingle());
  if(!row)return fail('Esa sala no existe.',404);
  const s=row.state, before=JSON.stringify(s);
  if(s.g?.clue&&s.g.left===null)s.g.left=Infinity;
  const mark=()=>s.g&&`${s.g.turn}${!!s.g.clue}${s.g.winner}`, old=mark();
  const inRoom=s.players[uid];
  if(['create','join'].includes(b.action))s.players[uid]??={name:me.alias,seat:null};
  else if(!inRoom)return fail('No estás en esta sala.',403);
  if(b.action==='name'&&String(b.name||'').trim())s.players[uid].name=String(b.name).trim().slice(0,24);
  const seat=s.players[uid].seat, myTurn=s.g&&!s.g.winner&&seat===seatNow(s.g);
  if(b.action==='seat'&&SEATS.includes(b.seat)&&(!s.g||s.g.winner||!seat))s.players[uid].seat=b.seat;
  if(b.action==='start'&&seat&&(!s.g||s.g.winner)){
    const gap=['red','blue'].some(t=>teamHas(s,t)&&!(humans(s,t+'-chief').length&&humans(s,t+'-op').length));
    s.bots=b.bots==='true';
    if(s.bots&&!AI())return fail('Los bots no están configurados.');
    if(gap&&!s.bots)return fail('Sin bots, cada equipo con gente necesita Jefe y Operativo.');
    s.g=E.newGame(crypto.randomUUID());
  }
  if(myTurn&&b.action==='clue'&&!s.g.clue){const e=E.giveClue(s.g,String(b.word),String(b.num));if(e)return fail(e);}
  if(myTurn&&s.g.clue&&b.action==='guess')E.reveal(s.g,Number(b.i));
  if(myTurn&&s.g.clue&&b.action==='end')E.endTurn(s.g);
  const idle=Date.now()-new Date(row.updated_at||0)>20000;
  if(b.action!=='get'||idle)await auto(s).catch(()=>{s.g.log.push('El bot no pudo jugar y pasa turno');E.endTurn(s.g);});
  if(JSON.stringify(s)!==before){
    const {data:ok}=await db.from('rooms').update({state:s,version:row.version+1,updated_at:new Date().toISOString()})
      .eq('code',code).eq('version',row.version).select('code');
    if(!ok?.length)return fail('Otra persona jugó a la vez. Repite.',409);
    row.version++;
    if(s.g&&mark()!==old){
      const g=s.g, all=Object.keys(s.players).filter(id=>s.players[id].seat);
      await db.from('reminders').delete().eq('kind',code);
      if(g.winner){
        await db.from('games').insert(all.map(id=>({user_id:id,seed:code,winner:g.winner,won:s.players[id].seat.startsWith(g.winner)})));
        await push(db,all.filter(id=>id!==uid),`Partida terminada en la sala ${code}.`,'/?sala='+code);
      }else{
        const ids=humans(s,seatNow(g));
        const msg=g.clue?`Pista: ${g.clue.word} ${g.clue.num}. Te toca en la sala ${code}.`:`Es tu turno en la sala ${code}.`;
        if(ids.length)await db.from('reminders').insert(ids.map(id=>({user_id:id,kind:code,msg,due:new Date(Date.now()+3*36e5).toISOString()})));
        await push(db,ids.filter(id=>id!==uid),msg,'/?sala='+code);
      }
    }
  }
  const g=s.g, mine=s.players[uid].seat;
  return Response.json({code,v:row.version,seat:mine,players:Object.values(s.players),
    g:g&&{turn:g.turn,winner:g.winner,clue:g.clue,log:g.log,left:g.left===Infinity?'∞':g.left,
      cards:g.cards.map(c=>({word:c.word,tilt:c.tilt,open:c.open,role:c.open||g.winner||mine?.endsWith('chief')?c.role:null}))}});
};
