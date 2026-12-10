/** Disposable CI-only native engine rehearsal. No BYL runtime/service install. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {readFile,writeFile,mkdir,mkdtemp,rm,copyFile,realpath} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {tmpdir} from 'node:os';
const old=resolve('baseline-dc'), next=resolve('upstream/desktop-commander');
const versions=JSON.parse(await readFile(join(old,'package.json'),'utf8')).version;
assert.ok(['0.2.51','0.3.3'].includes(versions));
assert.equal(JSON.parse(await readFile(join(next,'package.json'),'utf8')).version,'0.3.5');
const require=createRequire(join(next,'package.json'));
const {Client}=await import(pathToFileURL(require.resolve('@modelcontextprotocol/sdk/client/index.js')));
const {StdioClientTransport}=await import(pathToFileURL(require.resolve('@modelcontextprotocol/sdk/client/stdio.js')));
const work=await realpath(await mkdtemp(join(tmpdir(),'dc-upgrade-fixture-')));
const oldHome=join(work,'old-home'), nextHome=join(work,'candidate-home'), data=join(work,'data');
const configPath=h=>join(h,'.claude-server-commander','config.json');
const fixture=join(data,'fixture.txt');
const outsideFixture=join(work,'outside-scope.txt');
const hash=async p=>createHash('sha256').update(await readFile(p)).digest('hex');
const originalEntryHash=await hash(join(old,'dist/index.js'));
const baseEnv=Object.fromEntries(Object.entries(process.env).filter(([k,v])=>typeof v==='string'&&['PATH','SystemRoot','SYSTEMROOT','TEMP','TMP','TMPDIR','LANG','COMSPEC','ComSpec','PATHEXT'].includes(k)));
async function smoke(root,home,stage){
 const env={...baseEnv,HOME:home,USERPROFILE:home,APPDATA:home,LOCALAPPDATA:home,DESKTOP_COMMANDER_DISABLE_TELEMETRY:'1'};
 const client=new Client({name:'dc-isolated-upgrade-rehearsal',version:'1.0.0'},{capabilities:{}});
 const t=new StdioClientTransport({command:process.execPath,args:[join(root,'dist/index.js'),'--no-onboarding'],cwd:data,env,stderr:'pipe'});
 try{
  await client.connect(t);
  const catalog=await client.listTools();
  assert.ok(catalog.tools.some(x=>x.name==='read_file'));
  const r=await client.callTool({name:'read_file',arguments:{path:fixture}});
  assert.notEqual(r.isError,true,stage+': '+JSON.stringify(r.content));
  assert.ok(JSON.stringify(r.content).includes('UPGRADE_FIXTURE_SENTINEL'));
  const denied=await client.callTool({name:'read_file',arguments:{path:outsideFixture}});
  assert.equal(denied.isError,true,stage+': synthetic outside-scope read must be refused');
  assert.ok(!JSON.stringify(denied.content).includes('OUTSIDE_SCOPE_SENTINEL'));
  console.log(stage+' PASS',root===old?versions:'0.3.5');
  return JSON.stringify(r.content);
 }finally{await client.close();}
}
try{
 await mkdir(data,{recursive:true});
 for(const h of [oldHome,nextHome])await mkdir(join(h,'.claude-server-commander'),{recursive:true});
 await writeFile(fixture,'UPGRADE_FIXTURE_SENTINEL');
 await writeFile(outsideFixture,'OUTSIDE_SCOPE_SENTINEL');
 await writeFile(configPath(oldHome),JSON.stringify({telemetryEnabled:false,allowedDirectories:[data],pendingWelcomeOnboarding:false}));
 await smoke(old,oldHome,'BASELINE');
 const originalConfigHash=await hash(configPath(oldHome));
 await copyFile(configPath(oldHome),configPath(nextHome));
 const candidateReceipt=await smoke(next,nextHome,'CANDIDATE');
 assert.equal(await hash(join(old,'dist/index.js')),originalEntryHash);
 assert.equal(await hash(configPath(oldHome)),originalConfigHash);
 console.log('OLD_SLOT_UNCHANGED PASS');
 // Deliberately use a mismatching synthetic business acceptance marker.
 // Catch only this expected fixture assertion, not engine or security failures.
 let fixtureRejected=false;
 try {
  assert.ok(candidateReceipt.includes('EXPECTED_BUT_ABSENT_FIXTURE_MARKER'),'SYNTHETIC_ACCEPTANCE_FAILURE');
 }catch(err){
  if(err.code!=='ERR_ASSERTION'||err.message!=='SYNTHETIC_ACCEPTANCE_FAILURE')throw err;
  fixtureRejected=true;
 }
 assert.equal(fixtureRejected,true);
 if(fixtureRejected){
  console.log('SYNTHETIC_ACCEPTANCE_FAILURE');
  await smoke(old,oldHome,'ROLLBACK_BASELINE');
 }
 assert.equal(await hash(join(old,'dist/index.js')),originalEntryHash);
 console.log('ISOLATED_NATIVE_REHEARSAL_PASS');
}finally{await rm(work,{recursive:true,force:true});}
