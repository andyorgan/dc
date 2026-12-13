import test from "node:test";
import assert from "node:assert/strict";
import {registerAdotQueries} from "./register-query.mjs";
const now=()=>1000;
const A={authenticated:true,deviceId:"007windows",projectId:"ADOT-001",scopes:["adot:task:read"],subject:"fixture",sourceHandle:"12345678-1234-4234-8234-123456789abc",expiresAt:2000};
const B={...A,sourceHandle:"12345678-1234-4234-8234-123456789abd"};
const id="DC-C6-FIXTURE";
const e={schema:"adot.callback/1.1",projectId:"ADOT-001",taskId:id,operationId:"ADOT-001/review/A",issue:1,revision:"a".repeat(40),digest:"b".repeat(64),contextId:"fixture",sequence:1,eventId:"fixture:1",state:"QUEUED",timestamp:"2026-12-13T00:00:00Z",mode:"OFFLINE",provenance:"UNVERIFIED",actualModel:"UNVERIFIED",sourceHandle:"must-not-leak"};
// Fake registration shape only; not a native MCP SDK/transport test.
const shape={regex(){return this},int(){return this},nonnegative(){return this},optional(){return this}};
async function setup(initial=A, provider) {
  let current=initial, calls=[];
  const handlers=new Map();
  const server={registerTool:(n,d,h)=>handlers.set(n,{d,h})};
  const query=async (b,n,a)=>{calls.push({b,n,a});return provider?provider(b,n,a):n==="adot_task_get"?{event:e,projection:"PENDING"}:{[n==="adot_task_events"?"events":"tasks"]:[e]};};
  const names=await registerAdotQueries({server,z:{string:()=>shape,number:()=>shape},resolveBinding:()=>current,query,now});
  return {names,handlers,calls,set:b=>current=b,call:(n,a)=>handlers.get(n).h(a)};
}
test("no verified source, no tools",async()=>{for(const b of [null,{...A,authenticated:false},{...A,scopes:[]},{...A,expiresAt:1000},{...A,sourceHandle:"claimed-chat"},{...A,deviceId:"china-mac"}])assert.deepEqual((await setup(b)).names,[]);});
test("three read-only tools; source from host only",async()=>{const s=await setup();assert.equal(s.names.length,3);for(const n of s.names)assert.equal(s.handlers.get(n).d.annotations.readOnlyHint,true);const r=await s.call("adot_task_get",{task_id:id});assert.equal(r.isError,undefined);assert.equal(s.calls[0].b.sourceHandle,A.sourceHandle);assert(!r.content[0].text.includes("sourceHandle"));});
test("reject source, device, arbitrary args and malformed cursor",async()=>{const s=await setup();for(const a of [{task_id:id,sourceHandle:B.sourceHandle},{task_id:id,deviceId:"china-mac"},{task_id:"bad"},{task_id:id,after:-1}])assert.equal((await s.call("adot_task_events",a)).isError,true);assert.equal(s.calls.length,0);});
test("revoke, expire or switch source before query",async()=>{for(const b of [null,B,{...A,expiresAt:999}]){const s=await setup();s.set(b);assert.equal((await s.call("adot_task_list",{})).isError,true);assert.equal(s.calls.length,0);}});
test("revoked while query running",async()=>{let s;s=await setup(A,()=>{s.set(null);return {tasks:[e]};});assert.equal((await s.call("adot_task_list",{})).isError,true);});
test("wrong task or promoted provenance rejected",async()=>{for(const bad of [{...e,taskId:"DC-C6-WRONG"},{...e,actualModel:"Max"},{...e,provenance:"VERIFIED"}]){const s=await setup(A,()=>({event:bad,projection:"PENDING"}));assert.equal((await s.call("adot_task_get",{task_id:id})).isError,true);}});
test("provider errors redacted; no retry",async()=>{const s=await setup(A,()=>{throw new Error("private diagnostic");});const r=await s.call("adot_task_list",{});assert.equal(r.isError,true);assert(!r.content[0].text.includes("private diagnostic"));assert.equal(s.calls.length,1);});
test("bound event cursor and list",async()=>{const s=await setup();assert.equal((await s.call("adot_task_events",{task_id:id,after:0})).isError,undefined);assert.equal((await s.call("adot_task_list",{})).isError,undefined);assert.equal(s.calls.length,2);});

