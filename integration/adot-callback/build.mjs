import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";
const src=resolve(process.argv[2]);
const s=readFileSync(src+'/official-parity-a4-http-runtime.mjs','utf8');
if(createHash('sha256').update(s).digest('hex')!=='1de73aca905e74c01f75975f709b18242fd6a477c32195faea9661327c1f8a17')throw Error('Unexpected host version');
const marker='   transport=new StreamableHTTPServerTransport({';
if(s.split(marker).length!==2)throw Error('Unknown injection site');
const host=s.replace('./official-parity-oauth-runtime-surface.mjs',pathToFileURL(src+'/official-parity-oauth-runtime-surface.mjs').href)
 .replace(marker,"   await attach(server,z,req,env.BYL_ADOT_GRANT_FILE);\n"+marker);
writeFileSync(new URL('./candidate-http.mjs',import.meta.url),"import {attach} from './hook.mjs';\n"+host,{mode:0o600});
