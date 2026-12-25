import { admin, push } from '../lib/server.js';
export default async()=>{
  const db=admin();
  const {data}=await db.from('reminders').select('*').lt('due',new Date().toISOString()).limit(200);
  for(const r of data||[]){
    await push(db,[r.user_id],r.msg,r.kind==='local'?'/':'/?sala='+r.kind);
    await db.from('reminders').delete().match({user_id:r.user_id,kind:r.kind});
  }
  return new Response('ok');
};
export const config={schedule:'@hourly'};
