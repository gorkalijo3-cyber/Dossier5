import { db } from './supabase.js';
import { pushOn } from './push.js';
let last='';
// Partida local a medias: el servidor avisa 3 horas después de la última jugada.
export async function remind(g){
  const state=g.seed+g.turn+!!g.clue+!!g.winner;
  if(!db||state===last||!navigator.onLine)return;last=state;
  const {data}=await db.auth.getSession(), id=data.session?.user.id;
  if(!id||!(await pushOn()))return;
  if(g.winner||!g.log.length)await db.from('reminders').delete().match({user_id:id,kind:'local'});
  else await db.from('reminders').upsert({user_id:id,kind:'local',due:new Date(Date.now()+3*36e5).toISOString(),
    msg:`Partida sin terminar: turno del equipo ${g.turn==='red'?'Rojo':'Azul'}.`});
}
