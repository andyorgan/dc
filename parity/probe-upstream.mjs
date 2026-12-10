/** Native MCP smoke on an isolated CI runner. No production config or accounts. */
import {createRequire} from 'node:module';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const root=resolve('upstream/desktop-commander');
const require=createRequire(join(root,'package.json'));
const {Client}=await import(pathToFileURL(require.resolve('@modelcontextprotocol/sdk/client/index.js')));
const {StdioClientTransport}=await import(pathToFileURL(require.resolve('@modelcontextprotocol/sdk/client/stdio.js')));
const work=await mkdtemp(join(tmpdir(),'dc-parity-'));
const env=Object.fromEntries(Object.entries(process.env).filter(([k,v])=>typeof v==='string'&&['PATH','HOME','USER','USERPROFILE','SystemRoot','SYSTEMROOT','TEMP','TMP','TMPDIR','LANG','COMSPEC','ComSpec','PATHEXT','APPDATA','LOCALAPPDATA'].includes(k)));
Object.assign(env,{DESKTOP_COMMANDER_DISABLE_TELEMETRY:'1',HOME:work,USERPROFILE:work});
const client=new Client({name:'byl-parity-test',version:'1.0.0'},{capabilities:{}});
const transport=new StdioClientTransport({command:process.execPath,args:[join(root,'dist/index.js'),'--no-onboarding'],cwd:work,env,stderr:'pipe'});
try {
 await client.connect(transport);
 const tools=[];let cursor;
 do {const page=await client.listTools(cursor?{cursor}:{});tools.push(...page.tools);cursor=page.nextCursor;}while(cursor);
 assert.equal(new Set(tools.map(t=>t.name)).size,tools.length);
 const byName=new Map(tools.map(t=>[t.name,t]));
 for(const n of ['read_file','write_file','list_directory','start_process','get_config'])assert.ok(byName.has(n),n);
 await writeFile(resolve('native-tool-catalog.json'),JSON.stringify({tools:tools.map(({name,inputSchema})=>({name,inputSchema}))},null,2));
 const call=async(name,args)=>{const r=await client.callTool({name,arguments:args});assert.notEqual(r.isError,true,name);return r;};
 const path=join(work,'fixture.txt');
 await writeFile(path,'BYL_PARITY_FIXTURE');
 const result=await call('read_file',{path});
 assert.ok(JSON.stringify(result.content).includes('BYL_PARITY_FIXTURE'));
 await call('list_directory',{path:work,depth:1});
 const out=join(work,'written.txt');
 await call('write_file',{path:out,content:'BYL_PARITY_WRITE',mode:'rewrite'});
 assert.ok((await readFile(out,'utf8')).includes('BYL_PARITY_WRITE'));
 console.log('Native catalog size:',tools.length,'; fixture read/list/write PASS');
}finally{await client.close();await rm(work,{recursive:true,force:true});}
