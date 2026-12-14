import {install} from './native.mjs';
import {readFileSync,statSync} from 'node:fs';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {isAbsolute} from 'node:path';
const run=promisify(execFile);
async function read(path){
 if(!/^issues(?:\?state=all&per_page=100|\/[1-9]\d*(?:\/comments\?per_page=100)?)$/.test(path))throw Error('DENIED');
 const {stdout}=await run('/opt/homebrew/bin/gh',['api','--hostname','github.com','repos/andyorgan/adot-center/'+path],{timeout:8000,maxBuffer:5000000});
 return JSON.parse(stdout);
}
// Called only after the gateway has authenticated the exact assertion on this request.
// The untrusted payload can only shorten the independently granted lifetime.
export async function attach(server,z,req,file){
 if(!file||!isAbsolute(file)||req.bylPrincipal?.kind!=='cloudflare-access'||!req.bylPrincipal.canOperate)return [];
 try{
  const token=req.headers['cf-access-jwt-assertion'];
  const expiresAt=JSON.parse(Buffer.from(token.split('.')[1],'base64url')).exp*1000;
  const policy=()=>{
   const st=statSync(file);
   if(!st.isFile()||st.uid!==process.getuid()||(st.mode&0o077)||st.size>4096)throw Error('DENIED');
   return JSON.parse(readFileSync(file,'utf8'));
  };
  return await install({server,z,principal:{...req.bylPrincipal,expiresAt},policy,read});
 }catch{return [];}
}
