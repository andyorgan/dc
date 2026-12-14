import {attach} from './hook.mjs';
import {writeFileSync,existsSync,appendFileSync} from 'node:fs';
const marker=new URL('./verify-once',import.meta.url);
const result=new URL('./verified.json',import.meta.url);
let started=false;
export async function checkedAttach(server,z,req,file){
 const handlers=new Map();
 const proxy={registerTool(name,def,fn){
  handlers.set(name,fn);
  server.registerTool(name,def,async(...args)=>{
   const reply=await fn(...args);
   try{if(existsSync(marker))appendFileSync(new URL('./calls',import.meta.url),JSON.stringify({time:Date.now(),name,ok:!reply.isError})+'\n',{mode:0o600})}catch{}
   return reply;
  });
 }};
 const names=await attach(proxy,z,req,file);
 if(names.length!==3||started||!existsSync(marker))return;
 started=true;
 // One-shot read-only release probe. Only after the actual gateway accepted an Owner.
 const run=async()=>{
  const a={project_id:'ADOT-001',task_id:'DC-S7-Q72M'};
  const call=async(n,b)=>{const v=await handlers.get('adot_task_'+n)(b);if(v.isError)throw Error();return JSON.parse(v.content[0].text)};
  const [item,events,list]=await Promise.all([call('get',a),call('events',a),call('list',{project_id:a.project_id})]);
  const denied=await handlers.get('adot_task_get')({...a,project_id:'ADOT-002'});
  if(!denied.isError||item.receipt?.type!=='DONE'||events.events.at(-1)?.id!==item.receipt.id||
   !list.tasks.some(t=>t.task_id===a.task_id&&t.number===16)) throw Error();
  return {ok:true,names,registered:list.tasks.length,issue:16,receipt:item.receipt.type,wrongProjectDenied:true,at:Date.now()};
 };
 const finish=o=>writeFileSync(result,JSON.stringify(o),{mode:0o600,flag:'wx'});
 void run().then(finish,()=>finish({ok:false})).catch(()=>{});
}
