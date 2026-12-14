// Owner-approved project routing. Reuse the reviewed read-only query guard.
// One registered Callback project today; do not infer authorization for other projects.
import {registerAdotQueries} from "./register-query.mjs";
const PROJECT="ADOT-001", DEVICE="007windows", SCOPE="adot:task:read";
const UUID4=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SUBJECT=/^[0-9a-f]{64}$/;
function deny(){throw Error("ADOT_QUERY_DENIED");}
function grant(g,now){
  // The host resolver, not the tool caller, verifies the OAuth principal, Owner
  // approval, registered project and current policy. Handle is private and
  // stable per Owner/project, not per GPT chat.
  if(!g||g.authenticated!==true||g.ownerApproved!==true||
     g.principalKind!=="cloudflare-access"||!SUBJECT.test(g.subjectHash||"")||
     g.projectId!==PROJECT||g.deviceId!==DEVICE||
     !Array.isArray(g.scopes)||!g.scopes.includes(SCOPE)||
     typeof g.projectHandle!=="string"||!UUID4.test(g.projectHandle)||
     !Number.isSafeInteger(g.expiresAt)||g.expiresAt<=now)deny();
  return {authenticated:true,subject:g.subjectHash,sourceHandle:g.projectHandle,
    projectId:PROJECT,deviceId:DEVICE,scopes:[SCOPE],expiresAt:g.expiresAt};
}
export async function registerOwnerAdotQueries({server,z,resolveOwnerGrant,query,validateOutput,now=Date.now}){
  if(typeof resolveOwnerGrant!=="function"||typeof query!=="function")return [];
  const scopedServer={registerTool(name,def,handler){
    server.registerTool(name,{...def,description:"Read Owner-authorized project/task evidence; not native Dot Tasks.",
      inputSchema:{project_id:z.literal(PROJECT),...def.inputSchema}},async(args)=>{
      if(!args||typeof args!=="object"||Array.isArray(args)||
         ![Object.prototype,null].includes(Object.getPrototypeOf(args))||
         !Object.hasOwn(args,"project_id")||args.project_id!==PROJECT)
        return {isError:true,content:[{type:"text",text:"ADOT_QUERY_DENIED_OR_UNAVAILABLE"}]};
      const {project_id,...rest}=args;
      return handler(rest);
    });
  }};
  return registerAdotQueries({server:scopedServer,z,query,now,validateOutput,
    resolveBinding:async()=>grant(await resolveOwnerGrant(PROJECT),now())});
}

