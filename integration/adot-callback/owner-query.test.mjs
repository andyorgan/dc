import test from "node:test";
import assert from "node:assert/strict";
import {registerOwnerAdotQueries} from "./owner-query.mjs";
const P="ADOT-001", T="DC-OWNER-TEST-01", S="a".repeat(64), H="12345678-1234-4234-8234-123456789abc";
const G={authenticated:true,ownerApproved:true,principalKind:"cloudflare-access",subjectHash:S,projectId:P,deviceId:"007windows",scopes:["adot:task:read"],projectHandle:H,expiresAt:2000};
const E={schema:"adot.callback/1.1",projectId:P,taskId:T,operationId:"ADOT-001/review/A",issue:1,revision:"a".repeat(40),digest:"b".repeat(64),contextId:"fixture",sequence:1,eventId:"fixture:1",state:"QUEUED",timestamp:"2026-12-14T00:00:00Z",mode:"OFFLINE",provenance:"UNVERIFIED",actualModel:"UNVERIFIED"};
const shape={regex(){return this},int(){return this},nonnegative(){return this},optional(){return this}};
async function setup(g=G,fn){
 let current=g, calls=[];
 const handlers=new Map();
 const server={registerTool:(n,d,h)=>handlers.set(n,{d,h})};
 const names=await registerOwnerAdotQueries({server,z:{string:()=>shape,number:()=>shape,literal:x=>x},now:()=>1000,resolveOwnerGrant:p=>{assert.equal(p,P);return current;},query:async(b,n,a)=>{calls.push({b,n,a});return fn?fn(b,n,a):n==="adot_task_get"?{event:E,projection:"PENDING"}:{[n==="adot_task_events"?"events":"tasks"]:[E]};}});
 return {names,calls,set:g=>current=g,call:(n,a)=>handlers.get(n).h(a)};
}
test("owner approval and Access principal required",async()=>{for(const g of [null,{...G,ownerApproved:false},{...G,principalKind:"internal"},{...G,subjectHash:"claimed"},{...G,scopes:[]},{...G,projectId:"OTHER-001"},{...G,expiresAt:1000}])assert.deepEqual((await setup(g)).names,[]);});
test("same Owner project across six clients, no chat identity",async()=>{for(let i=0;i<6;i++){const s=await setup();assert.equal(s.names.length,3);const r=await s.call("adot_task_get",{project_id:P,task_id:T});assert.equal(r.isError,undefined);assert.equal(s.calls[0].b.sourceHandle,H);assert.deepEqual(s.calls[0].a,{task_id:T});assert(!r.content[0].text.includes(H));}});
test("project id mandatory and exact; no owner or handle override",async()=>{const s=await setup();for(const a of [{task_id:T},{project_id:"OTHER-001",task_id:T},{project_id:P,task_id:T,subjectHash:S},{project_id:P,task_id:T,sourceHandle:H},{project_id:P,task_id:"bad"}])assert.equal((await s.call("adot_task_get",a)).isError,true);assert.equal(s.calls.length,0);});
test("owner change, grant revocation and handle rotation stop query",async()=>{for(const g of [null,{...G,ownerApproved:false},{...G,subjectHash:"b".repeat(64)},{...G,projectHandle:"12345678-1234-4234-8234-123456789abd"}]){const s=await setup();s.set(g);assert.equal((await s.call("adot_task_list",{project_id:P})).isError,true);assert.equal(s.calls.length,0);}});
test("provider cross-project or wrong task response rejected",async()=>{for(const e of [{...E,projectId:"OTHER-001"},{...E,taskId:"DC-WRONG-TASK"}]){const s=await setup(G,()=>({event:e,projection:"PENDING"}));assert.equal((await s.call("adot_task_get",{project_id:P,task_id:T})).isError,true);}});
test("revoke during provider query",async()=>{let s;s=await setup(G,()=>{s.set(null);return {tasks:[E]};});assert.equal((await s.call("adot_task_list",{project_id:P})).isError,true);});

