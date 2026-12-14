import {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {InMemoryTransport} from "@modelcontextprotocol/sdk/inMemory.js";
import * as z from 'zod';
import {randomUUID,randomBytes} from "node:crypto";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {install} from "./native.mjs";
const cache=new Map();
async function read(path){
 assert(/^issues(?:\?state=all&per_page=100|\/[1-9]\d*(?:\/comments\?per_page=100)?)$/.test(path));
 if(!cache.has(path))cache.set(path,JSON.parse(execFileSync('/opt/homebrew/bin/gh',['api','repos/andyorgan/adot-center/'+path],{timeout:12000,maxBuffer:5e6})));
 return structuredClone(cache.get(path));
}
const p={kind:"cloudflare-access",canOperate:true,subjectHash:randomBytes(32).toString("hex"),expiresAt:Date.now()+180000};
const g={enabled:true,ownerApproved:true,subjectHash:p.subjectHash,projectHandle:randomUUID(),expiresAt:p.expiresAt,scopes:['adot:task:read'],projectId:'ADOT-001',deviceId:'007windows'};
async function session(principal,policy=()=>g,reader=read){
 const server=new McpServer({name:'isolated',version:'1.0'});
 server.registerTool("baseline",{inputSchema:{}},()=>({content:[{type:'text',text:'healthy'}]}));
 const names=await install({server,z,principal,policy,read:reader});
 const client=new Client({name:'test',version:'1'});
 const [a,b]=InMemoryTransport.createLinkedPair();
 await server.connect(b);await client.connect(a);
 assert.equal((await client.listTools()).tools.length,names.length+1);
 assert.equal((await client.callTool({name:'baseline',arguments:{}})).content[0].text,'healthy');
 return {client,names};
}
const {client,names}=await session(p);
assert.equal(names.length,3);
const call=(c,n,a)=>c.callTool({name:'adot_task_'+n,arguments:{project_id:'ADOT-001',...a}});
const parse=r=>{assert(!r.isError,r.content[0].text);return JSON.parse(r.content[0].text)};
const list=parse(await call(client,'list',{})).tasks;
console.log('routes',list.length);
for(const t of list){
 const a={task_id:t.task_id};
 const item=parse(await call(client,'get',a));
 const es=parse(await call(client,'events',a));
 assert.equal(item.task_id,t.task_id);assert.equal(es.events[0].type,'RECORD_CREATED');
 console.log(t.number,t.task_id,item.record_state,item.receipt?.type??'-');
 if(t.number===16)assert.equal(item.receipt.type,'DONE');
}
const a={task_id:'DC-S7-Q72M'};
for(const x of [{...a,project_id:'ADOT-002'},{task_id:'DC-S7-Q72'},{...a,sourceHandle:randomUUID()},{...a,deviceId:'us-macmini'},{...a,subjectHash:p.subjectHash}])assert((await call(client,'get',x)).isError);
for(const x of [{...p,kind:'internal'},{...p,canOperate:false},{...p,subjectHash:'0'.repeat(64)},{...p,expiresAt:1},{}]){
 const denied=await session(x);assert.equal(denied.names.length,0);await denied.client.close();
}
for(const broken of ['duplicate','mismatch','revoked']){
 let enabled=true;
 const s=await session(p,()=>({...g,enabled}),async path=>{
 const data=await read(path);
 if(broken==='duplicate'&&path==='issues/12')data.body=data.body.replace('"DC-R11-V83P"','"DC-S7-Q72M"');
 if(broken==='mismatch'&&path==='issues/16')data.user.login='untrusted';
 if(broken==='revoked')enabled=false;
 return data;
 });
 assert((await call(s.client,'get',a)).isError);await s.client.close();
}
g.enabled=false;
assert((await call(client,'get',a)).isError);
const rollback=await session(p);assert.equal(rollback.names.length,0);
await rollback.client.close();await client.close();
console.log('PASS isolated SDK, synthetic grants, live records, denial and rollback');
