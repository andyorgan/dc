/** Compare sanitized MCP tools/list responses. No calls or grants. */
import {isDeepStrictEqual} from 'node:util';
import {readFileSync} from 'node:fs';
function index(value) {
 const tools=Array.isArray(value)?value:value?.tools;
 if(!Array.isArray(tools)) throw Error('TOOL_CATALOG_REQUIRED');
 const map=new Map();
 for(const t of tools) {
  if(typeof t?.name!=='string'||!t.inputSchema||typeof t.inputSchema!=='object'||map.has(t.name)) throw Error('INVALID_TOOL_CATALOG');
  map.set(t.name,t.inputSchema);
 }
 return map;
}
export function compareTools(upstream,byl) {
 const a=index(upstream), b=index(byl);
 const missing=[], schemaMismatch=[], extra=[], matched=[];
 for(const [name,schema] of a) {
  if(!b.has(name))missing.push(name);
  else if(!isDeepStrictEqual(schema,b.get(name)))schemaMismatch.push(name);
  else matched.push(name);
 }
 for(const name of b.keys())if(!a.has(name))extra.push(name);
 return {upstream:a.size,byl:b.size,matched,missing,schemaMismatch,extra,complete:missing.length===0&&schemaMismatch.length===0};
}
if(process.argv[1]?.endsWith('/compare-tools.mjs')&&process.argv.length===4) {
 const out=compareTools(...process.argv.slice(2).map(p=>JSON.parse(readFileSync(p,'utf8'))));
 console.log(JSON.stringify(out,null,2));if(!out.complete)process.exitCode=1;
}
