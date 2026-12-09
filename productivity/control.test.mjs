import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {browserCapability,selectApprovedTab,executeApprovedRead,healthView,classify} from './control.mjs';
import {createTaskJournal} from './task-journal.mjs';
const request={deviceId:'china-mac',tool:'list_directory',args:{path:'/approved'}};
const catalog=[{deviceId:'china-mac',profileId:'work',tabId:'t1',origin:'https://example.com',enrolled:true,locallyAuthorized:true,active:true}];
const target={catalog,deviceId:'china-mac',profileId:'work',tabId:'t1',origin:'https://example.com'};
test('R1 tool discovery cannot certify enrollment or browser acceptance',()=>{
 assert.equal(browserCapability({deviceId:'007windows',tools:['desktop_execute_plan','desktop_plan_status','desktop_plan_cancel']}).accepted,false);
 assert.equal(browserCapability({deviceId:'china-mac',tools:[],enrolled:true,liveAcceptance:true}).accepted,false);
});
test('R2 exact approved tab only; wrong profile, wrong origin, duplicate, no authorization denied',()=>{
 assert.equal(selectApprovedTab(target).tabId,'t1');
 for(const bad of [{profileId:'other'},{origin:'https://other.example'},{catalog:[...catalog,...catalog]},{catalog:[{...catalog[0],locallyAuthorized:false}]}])assert.throws(()=>selectApprovedTab({...target,...bad}));
});
test('R3 read-only transport fallback within same scope',async()=>{
 const calls=[];const adapters={byl:async()=>{calls.push('byl');return {ok:false,code:'PARITY_AGENT_UNREACHABLE'}},official:async()=>{calls.push('official');return {ok:true,value:'ok'}}};
 assert.equal((await executeApprovedRead({...request,adapters,scopeAllows:()=>true})).channel,'official');
 assert.deepEqual(calls,['byl','official']);
 calls.length=0;assert.equal((await executeApprovedRead({...request,adapters,scopeAllows:({channel})=>channel==='byl'})).state,'TRANSPORT');assert.deepEqual(calls,['byl']);
});
test('R3 no fallback for denial, timeout, pending or unknown; no writes',async()=>{
 for(const code of ['OPERATOR_TOOL_DENIED','AUTH_REQUIRED','TIMEOUT','PENDING','PARITY_AGENT_REQUEST_FAILED','OTHER']){
  let backup=0;const r=await executeApprovedRead({...request,scopeAllows:()=>true,adapters:{byl:async()=>({ok:false,code}),official:async()=>{backup++;return {ok:true}}}});
  assert.equal(backup,0);assert.equal(r.state,classify(code));
 }
 await assert.rejects(executeApprovedRead({...request,tool:'start_process',scopeAllows:()=>true}));
});
test('R4 durable claim, no replay after restart, original receipt only',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'dc-v43-test-'));
 try{
 const a=createTaskJournal(dir),binding={taskId:'task1',deviceId:'china-mac',channel:'byl',bindingDigest:'a'.repeat(64)};
 a.claim(binding);const b=createTaskJournal(dir);
 assert.equal(b.inspect('task1').state,'UNKNOWN');assert.throws(()=>b.claim(binding));
 let called=0;await b.reconcile('task1',()=>{called++;});assert.equal(called,0);
 b.receipt('task1',{receiptId:'1234',kind:'pid'});
 const result=await b.reconcile('task1',async x=>{assert.deepEqual(x,{channel:'byl',deviceId:'china-mac',receiptId:'1234',kind:'pid'});return {state:'COMPLETED'}});
 assert.equal(result.state,'COMPLETED');assert.equal(a.inspect('task1').state,'COMPLETED');assert.throws(()=>a.claim(binding));
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('R5 reachable or basic execution is not attested readiness; stale evidence wins',()=>{
 const base={deviceId:'china-mac',channel:'byl',reachable:true,checkedAt:1000,now:2000};
 assert.equal(healthView(base).state,'REACHABLE');
 assert.equal(healthView({...base,commandPassed:true}).state,'BASIC_EXECUTION');
 assert.equal(healthView({...base,commandPassed:true,attested:true}).state,'READY_ATTESTED');
 assert.equal(healthView({...base,now:999999}).state,'STALE');
});
