import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {randomUUID} from "node:crypto";
import {spawnSync} from "node:child_process";
import {registerOwnerAdotQueries} from "./owner-query.mjs";
const req=createRequire(process.env.SDK_ROOT+"/package.json");
const {McpServer}=req("@modelcontextprotocol/sdk/server/mcp.js");
const {Client}=req("@modelcontextprotocol/sdk/client/index.js");
const {InMemoryTransport}=req("@modelcontextprotocol/sdk/inMemory.js");
const {z}=req("zod");
const P="ADOT-001", handle=randomUUID(), other=randomUUID(), db=process.cwd()+"/owner-fixture.sqlite";
const base={authenticated:true,ownerApproved:true,principalKind:"cloudflare-access",subjectHash:"a".repeat(64),projectId:P,deviceId:"007windows",scopes:["adot:task:read"],projectHandle:handle,expiresAt:Date.now()+120000};
function backend(h,name,args){
 const r=spawnSync("python3",["-B","fixture.py",db,h,name,...args],{cwd:process.env.CALLBACK_ROOT,encoding:"utf8",timeout:10000});
 if(r.status!==0)throw Error("fixture provider denied");
 return JSON.parse(r.stdout);
}
for(let i=1;i<=6;i++)backend(handle,"seed",[String(i)]);
backend(other,"seed",["7"]);
let sessions=[],reads=0,denied=0,revoked=0;
async function connect(g){
 let current=g;
 const server=new McpServer({name:"owner-isolated",version:"0.0.1"});
 const registered=await registerOwnerAdotQueries({server,z,resolveOwnerGrant:()=>current,query:(b,n,a)=>backend(b.sourceHandle,n,[JSON.stringify(a)])});
 const client=new Client({name:"owner-client",version:"0.0.1"});const [ct,st]=InMemoryTransport.createLinkedPair();await server.connect(st);await client.connect(ct);
 const s={server,client,registered,revoke:()=>{current=null;}};
 sessions.push(s);return s;
}
const call=(s,n,a)=>s.client.callTool({name:n,arguments:a});
try{
 for(let i=0;i<6;i++){
  const s=await connect(base);
  assert.equal((await s.client.listTools()).tools.length,3);
  assert.equal(JSON.parse((await call(s,"adot_task_list",{project_id:P})).content[0].text).tasks.length,6);
  for(let j=1;j<=6;j++){
   const id="DC-C66-FIXTURE-"+String(j).padStart(2,"0");
   const got=await call(s,"adot_task_get",{project_id:P,task_id:id});assert(!got.isError);assert.equal(JSON.parse(got.content[0].text).event.taskId,id);reads++;
   const ev=await call(s,"adot_task_events",{project_id:P,task_id:id,after:0});assert(!ev.isError);assert.equal(JSON.parse(ev.content[0].text).events[0].taskId,id);reads++;
  }
  for(const a of [{project_id:"OTHER-001",task_id:"DC-C66-FIXTURE-01"},{project_id:P,task_id:"DC-C66-FIXTURE-07"},{project_id:P,task_id:"DC-C66-FIXTURE-99"}]){
    try{const r=await call(s,"adot_task_get",a);assert.equal(r.isError,true);}catch(e){if(e.code!==-32602)throw e;}denied++;
  }
 }
 const unapproved=await connect({...base,ownerApproved:false,subjectHash:"b".repeat(64),projectHandle:other});assert.equal(unapproved.registered.length,0);
 const isolated=await connect({...base,subjectHash:"b".repeat(64),projectHandle:other});
 const r=await call(isolated,"adot_task_get",{project_id:P,task_id:"DC-C66-FIXTURE-01"});assert.equal(r.isError,true);denied++;
 for(const s of sessions.slice(0,6)){s.revoke();const r=await call(s,"adot_task_list",{project_id:P});assert.equal(r.isError,true);revoked++;}
 console.log("OWNER_SIX_CLIENTS_SHARED_PROJECT=6/6 PASS");
 console.log("EXACT_TASK_GET_AND_EVENTS="+reads+"/72 PASS");
 console.log("WRONG_PROJECT_TASK_OTHER_OWNER_DENIED="+denied+"/19 PASS");
 console.log("REVOKED="+revoked+"/6 PASS");
 console.log("UNAPPROVED_NO_REGISTRATION=PASS");
 console.log("OWNER_REAL_SDK_ISOLATED_PASS");
}finally{for(const s of sessions){await s.client.close();await s.server.close();}}

