import {registerOwnerAdotQueries} from "./owner-query.mjs";
const project="ADOT-001", repo="andyorgan/adot-center", owner="beyourlovercom";
const task=/^DC-[A-Z0-9-]{6,48}$/;
function guard(v){if(!v)throw Error("UNAVAILABLE")}
function routes(index){
 guard(index.number===12 && index.user.login===owner && index.state==="open" && !index.pull_request);
 const blocks=[...index.body.matchAll(/^\x60{3}json\n([\s\S]+?)\n\x60{3}$/gm)];
 guard(blocks.length===1);
 const v=JSON.parse(blocks[0][1]);
 guard(v.schema==="adot.owner.routes/1" && v.project_id===project && v.repository===repo && Array.isArray(v.routes)&&v.routes.length<=100);
 const ids=new Set(), nums=new Set();
 for(const r of v.routes){
  guard(typeof r.task_id==="string" && task.test(r.task_id)&&r.project_id===project&&
    ["issue","pull_request"].includes(r.kind)&&Number.isSafeInteger(r.number)&&r.number>0&&r.number!==12&&
    !ids.has(r.task_id)&&!nums.has(r.number));
  ids.add(r.task_id);nums.add(r.number);
 }
 return v.routes.sort((a,b)=>a.task_id<b.task_id?-1:1);
}
function target(r,i){
 guard(i.number===r.number && i.user.login===owner && !!i.pull_request===(r.kind==="pull_request") &&
  ["open","closed"].includes(i.state) && [i.title,i.body?.split("\n")[0]].some(s=>{
   const words=s?.split(/[^A-Za-z0-9-]+/)??[];
   return words.includes(project)&&words.includes(r.task_id);
  }));
 return {project_id:project,task_id:r.task_id,number:r.number,kind:r.kind,record_state:i.state,
  url:"https://github.com/"+repo+(i.pull_request?"/pull/":"/issues/")+r.number};
}
function timestamp(s){guard(typeof s==="string"&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(s));return s}
export function provider(read){
 return async function query(scope,name,args){
  guard(scope.projectId===project&&scope.deviceId==="007windows");
  const all=routes(await read("issues/12"));
  if(name==="adot_task_list"){
   const start=args.after_id?all.findIndex(r=>r.task_id===args.after_id)+1:0;
   guard(!args.after_id||start>0);
   const records=await read("issues?state=all&per_page=100");
   return {tasks:all.slice(start).map(r=>target(r,records.find(i=>i.number===r.number)))};
  }
  const r=all.find(x=>x.task_id===args.task_id);
  guard(r);
  const path="issues/"+r.number;
  const i=await read(path), record=target(r,i);
  const events=[{id:0,at:timestamp(i.created_at),type:"RECORD_CREATED"}];
  if(i.comments){
   guard(i.comments<=100);
   const comments=await read(path+"/comments?per_page=100");
   guard(comments.length===i.comments);
   for(const c of comments){
    if(c.user.login!==owner)continue;
    const m=/^S7 UI_ONLY_UNVERIFIED\nADOT-001 (DC-[A-Z0-9-]+) ([A-Z0-9]{6}) (DONE|BLOCKED) [^\r\n]+$/.exec(c.body);
    if(!m||m[1]!==r.task_id)continue;
    const spec=i.body.match(/^\x60{3}json\n(.*)\n\x60{3}$/m);
    guard(spec);
    const j=JSON.parse(spec[1]);
    guard(j.task===r.task_id&&j.issue===r.number&&j.project===project&&j.nonce===m[2]&&Number.isSafeInteger(c.id));
    events.push({id:c.id,at:timestamp(c.created_at),type:m[3],provenance:"UI_ONLY_UNVERIFIED"});
   }
   guard(events.length<=2);
  }
  const data={...record,actual_model:"UNVERIFIED",source:"GITHUB_RECORD",updated_at:timestamp(i.updated_at)};
  if(name==="adot_task_get")return {...data,receipt:events[1]??null};
  guard(name==="adot_task_events");
  return {...data,events:events.filter(e=>args.after===undefined||e.id>args.after)};
 };
}
export async function install({server,z,principal,policy,read,now=Date.now}){
 const resolveOwnerGrant=async()=>{
  const g=await policy();
  guard(principal?.kind==="cloudflare-access"&&principal.canOperate===true&&
   principal.subjectHash===g.subjectHash&&g.ownerApproved===true&&g.enabled===true&&
   g.projectId===project&&g.deviceId==="007windows"&&g.scopes.length===1&&
   Number.isSafeInteger(principal.expiresAt)&&Number.isSafeInteger(g.expiresAt));
  return {...g,authenticated:true,principalKind:principal.kind,expiresAt:Math.min(principal.expiresAt,g.expiresAt)};
 };
 const guarded={registerTool(name,def,fn){
  server.registerTool(name,{...def,inputSchema:z.object(def.inputSchema).strict()},fn);
 }};
 return registerOwnerAdotQueries({server:guarded,z,now,resolveOwnerGrant,
  query:provider(read),validateOutput:(_name,_args,data)=>data});
}
