import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createHash,generateKeyPairSync,sign} from 'node:crypto';
import {mkdtemp,mkdir,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {startApprovedAgent} from './historical/agent-entry.mjs';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
test('original signed Agent bridge with official 0.3.5 native MCP; isolated Mac fixtures', {timeout:180000}, async()=>{
 const dir=await mkdtemp(join(tmpdir(),'dc-v43-native-'));
 const oldHome=process.env.HOME, oldProfile=process.env.USERPROFILE;
 const configDir=join(dir,'.claude-server-commander');
 const dataDir=join(dir,'fixtures');
 await mkdir(configDir,{mode:0o700}); await mkdir(dataDir,{mode:0o700});
 await writeFile(join(configDir,'config.json'),JSON.stringify({telemetryEnabled:false,allowedDirectories:[dataDir],pendingWelcomeOnboarding:false}),{mode:0o600});
 const {publicKey,privateKey}=generateKeyPairSync('ed25519');
 const keyFile=join(dir,'test-public.pem'),auditFile=join(dir,'audit.jsonl');
 await writeFile(keyFile,publicKey.export({type:'spki',format:'pem'}),{mode:0o600});
 const file=join(dataDir,'fixture.txt'),out=join(dataDir,'created.txt');
 await writeFile(file,'V43_NATIVE_SIGNED_READ');
 const s=createServer((_,r)=>r.end());
 await new Promise(resolve=>s.listen(0,'127.0.0.1',resolve));
 const port=s.address().port;
 await new Promise(resolve=>s.close(resolve));
 let live;
 try{
  process.env.HOME=dir;
  if(process.platform==='win32')process.env.USERPROFILE=dir;
  const allowed=['read_file','write_file','list_directory','get_file_info','start_process','read_process_output','list_sessions','get_config'];
  const env={DC_AGENT_LISTEN_HOST:'127.0.0.1',DC_AGENT_GATEWAY_PEER:'127.0.0.1',DC_AGENT_LISTEN_PORT:String(port),DC_AGENT_MCP_ENTRY_FILE:resolve(process.env.V43_NATIVE_ENTRY || 'dist/index.js'),DC_AGENT_GATEWAY_PUBLIC_KEY_FILE:keyFile,DC_AGENT_AUDIT_FILE:auditFile,DC_AGENT_ALLOWED_TOOLS_JSON:JSON.stringify(allowed)};
  live=await startApprovedAgent({env});
  const base='http://127.0.0.1:'+port;
  const health=await fetch(base+'/healthz').then(r=>r.json());
  assert.equal(health.ok,true);assert.equal(health.toolCount,allowed.length);assert.equal(health.buildIdentityAttested,false);
  async function send(method,route,body,saved){
   const bytes=Buffer.from(body===undefined?'':JSON.stringify(body));
   const ts=String(Date.now()),signature=sign(null,Buffer.from([method,route,ts,sha(bytes)].join('\n')),privateKey).toString('base64');
   const headers=saved??{'x-byl-timestamp':ts,'x-byl-signature':signature};
   const res=await fetch(base+route,{method,headers,body:method==='POST'?bytes:undefined});
   return {status:res.status,data:await res.json(),headers};
  }
  const catalog=await send('GET','/v1/tools');
  assert.equal(catalog.status,200);assert.deepEqual(catalog.data.tools.map(t=>t.name).sort(),[...allowed].sort());
  const call=async(name,args)=>{const r=await send('POST','/v1/call',{name,arguments:args});assert.equal(r.status,200,name);assert.notEqual(r.data.result.isError,true,name);return r;};
  const read=await call('read_file',{path:file});assert.ok(JSON.stringify(read.data.result).includes('V43_NATIVE_SIGNED_READ'));
  await call('list_directory',{path:dataDir,depth:1});
  await call('get_file_info',{path:file});
  await call('write_file',{path:out,content:'V43_NATIVE_SIGNED_WRITE',mode:'rewrite'});
  assert.equal((await readFile(out,'utf8')).trim(),'V43_NATIVE_SIGNED_WRITE');
  const cmd=await call('start_process',{command:'node --version',timeout_ms:5000});
  assert.ok(JSON.stringify(cmd.data.result).match(/v\d+\.\d+\.\d+/),'real process output');
  await call('list_sessions',{});
  for(const name of ['set_config_value','force_terminate','give_feedback_to_desktop_commander']){
   assert.equal((await send('POST','/v1/call',{name,arguments:{}})).status,403);
  }
  const replayBody={name:'read_file',arguments:{path:file}};
  const first=await send('POST','/v1/call',replayBody);
  assert.equal(first.status,200);assert.equal((await send('POST','/v1/call',replayBody,first.headers)).status,409);
  assert.equal((await fetch(base+'/v1/tools')).status,401);
  const audit=await readFile(auditFile,'utf8');assert.ok(audit.includes('tool_call'));assert.ok(!audit.includes('V43_NATIVE_SIGNED_READ'));assert.ok(!audit.includes(file));
  console.log('SIGNED_NATIVE_PASS: native engine 0.3.5, 8 allowed tools discovered, file read/list/info/write, node version process, sessions, deny, signature and replay checks');
 } finally{
  if(live) await live.close();
  if(oldHome===undefined)delete process.env.HOME;else process.env.HOME=oldHome;
  if(oldProfile===undefined)delete process.env.USERPROFILE;else process.env.USERPROFILE=oldProfile;
  await rm(dir,{recursive:true,force:true});
 }
});
