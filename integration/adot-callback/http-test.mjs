import {createCredentialFreeOAuthHttpRuntime} from './candidate-http.mjs';
import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js';
import {StreamableHTTPServerTransport} from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import {createMcpExpressApp} from '@modelcontextprotocol/sdk/server/express.js';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {StreamableHTTPClientTransport} from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import {randomUUID,randomBytes} from 'node:crypto';
import {writeFileSync,unlinkSync} from 'node:fs';
import {once} from 'node:events';
import {z} from 'zod';
import assert from 'node:assert/strict';
const subjectHash=randomBytes(32).toString('hex'),file=process.cwd()+'/synthetic-'+randomUUID();
const grant={enabled:true,ownerApproved:true,subjectHash,projectHandle:randomUUID(),expiresAt:Date.now()+120000,scopes:['adot:task:read'],projectId:'ADOT-001',deviceId:'007windows'};
const jwt='synthetic.'+Buffer.from(JSON.stringify({exp:Math.floor(Date.now()/1000)+90})).toString('base64url')+'.'+randomUUID();
const args={
 env:{BYL_MCP_STAGING:'0',BYL_MCP_OAUTH_COMPAT_CANDIDATE:'1',BYL_MCP_PRODUCTION_OAUTH_ENABLED:'1',BYL_MCP_ACCESS_ENABLED:'1',BYL_ADOT_GRANT_FILE:file},
 endpointRouting:()=>({port:8797,paths:['/oauth/mcp']}),getAccessConfig:()=>({enabled:true}),
 resolveAccessPrincipal:async s=>{if(s!==jwt)throw Error();return {kind:'cloudflare-access',canOperate:true,subjectHash}},
 bearerToken:randomBytes(40).toString('hex'),allowedHosts:['localhost','127.0.0.1'],
 createMcpExpressApp,StreamableHTTPServerTransport,McpServer,z,
 agentGet:async()=>({tools:[]}),agentCall:async()=>{throw Error('no device')},canExposeRemoteCall:()=>true,
 authorizeRemoteCall:()=>{throw Error()},auditLegacyOperation:()=>true,auditOperation:()=>true,logger:{error(){console.log("HANDLER_ERROR")}}
};
const {app}=createCredentialFreeOAuthHttpRuntime(args);
const listener=app.listen(0,'127.0.0.1');await once(listener,'listening');
const url=new URL('http://127.0.0.1:'+listener.address().port+'/oauth/mcp');
const clients=[];
async function open(n){
 const c=new Client({name:'isolated-'+n,version:'1.0'});
 await c.connect(new StreamableHTTPClientTransport(url,{requestInit:{headers:{'cf-access-jwt-assertion':jwt}}}));
 clients.push(c);return c;
}
const list=async c=>(await c.listTools()).tools.map(t=>t.name).sort();
try{
 assert.equal((await fetch(url,{method:'POST'})).status,401);
 const a=await open('a'), before=await list(a);
 writeFileSync(file,JSON.stringify(grant),{mode:0o600,flag:'wx'});
 const b=await open('b');
 assert.deepEqual(await list(b),[...before,'adot_task_get','adot_task_events','adot_task_list'].sort());
 const call=async(c,name,extra)=>c.callTool({name:'adot_task_'+name,arguments:{project_id:'ADOT-001',...extra}});
 const task_id='DC-S7-Q72M';
 const parse=r=>{assert(!r.isError);return JSON.parse(r.content[0].text)};
 const first=parse(await call(a,'get',{task_id})),second=parse(await call(b,'events',{task_id}));
 assert.equal(first.receipt.type,'DONE');assert.deepEqual(first.receipt,second.events.at(-1));
 assert((await call(b,'get',{task_id,project_id:'ADOT-002'})).isError);
 console.log('HTTP clients A+B same event, count',parse(await call(a,'list',{})).tasks.length);
 unlinkSync(file);
 assert.deepEqual(await list(b),before);assert.deepEqual(await list(a),before);
 console.log('isolated rollback PASS',before);
}finally{
 for(const c of clients)await c.close();
 listener.close();try{unlinkSync(file)}catch{}
}
