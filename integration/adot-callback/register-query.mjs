// C6.4 candidate: attach only to a separately verified authenticated gateway.
// No DB access, browser writes, credentials, or implicit user/chat binding.
const TASK = /^DC-[A-Z0-9-]{6,48}$/;
const UUID4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PROJECT = "ADOT-001";
const DEVICE = "007windows";
const SCOPE = "adot:task:read";
const TOOLS = Object.freeze(["adot_task_get", "adot_task_events", "adot_task_list"]);

function deny() { throw new Error("ADOT_QUERY_DENIED"); }
function binding(b, now) {
  if (!b || b.authenticated !== true || b.deviceId !== DEVICE ||
      b.projectId !== PROJECT || !Array.isArray(b.scopes) ||
      !b.scopes.includes(SCOPE) || typeof b.subject !== "string" ||
      !b.subject || typeof b.sourceHandle !== "string" ||
      !UUID4.test(b.sourceHandle) || !Number.isSafeInteger(b.expiresAt) ||
      b.expiresAt <= now) deny();
  return Object.freeze({subject:b.subject,sourceHandle:b.sourceHandle,
    deviceId:DEVICE,projectId:PROJECT,expiresAt:b.expiresAt});
}
function argsFor(name, a) {
  if (!TOOLS.includes(name) || !a || typeof a !== "object" ||
      Array.isArray(a) || ![Object.prototype,null].includes(Object.getPrototypeOf(a))) deny();
  const allowed = name === "adot_task_get" ? ["task_id"] :
    name === "adot_task_events" ? ["task_id","after"] : ["after_id"];
  if (Object.keys(a).some(k => !allowed.includes(k))) deny();
  if (name !== "adot_task_list" && (typeof a.task_id !== "string" || !TASK.test(a.task_id))) deny();
  if (Object.hasOwn(a,"after_id") && (typeof a.after_id !== "string" || !TASK.test(a.after_id))) deny();
  if (Object.hasOwn(a,"after") && (!Number.isSafeInteger(a.after) || a.after < 0)) deny();
  return Object.freeze({...a});
}
const eventKeys = ["schema","projectId","taskId","operationId","issue","revision","digest",
  "contextId","sequence","eventId","state","timestamp","mode","provenance","actualModel"];
function event(e, task) {
  if (!e || e.schema !== "adot.callback/1.1" || e.projectId !== PROJECT ||
      !TASK.test(e.taskId) || (task && e.taskId !== task) ||
      e.mode !== "OFFLINE" || e.provenance !== "UNVERIFIED" ||
      e.actualModel !== "UNVERIFIED" || eventKeys.some(k => !Object.hasOwn(e,k))) deny();
  const safe = {};
  for (const k of eventKeys) {
    if (!["string","number"].includes(typeof e[k])) deny();
    safe[k]=e[k];
  }
  return safe;
}
function output(name, a, r) {
  if (name === "adot_task_get") {
    if (!r || !["PENDING","SUPERSEDED","GITHUB_PENDING","NOTION_PENDING","MATCHED_OFFLINE"].includes(r.projection)) deny();
    return {event:event(r.event,a.task_id),projection:r.projection};
  }
  const key=name==="adot_task_events"?"events":"tasks";
  if (!Array.isArray(r?.[key]) || r[key].length>100) deny();
  return {[key]:r[key].map(e=>event(e,a.task_id))};
}
export async function registerAdotQueries({server,z,resolveBinding,query,validateOutput=output,now=Date.now}) {
  if (typeof resolveBinding !== "function" || typeof query !== "function") return [];
  let initial;
  try {initial=binding(await resolveBinding(),now());} catch {return [];}
  // resolveBinding must be request-scoped, gateway-owned, and independently authenticated.
  // Never construct it from model arguments, chat text, claimed IDs, or a shared account alone.
  const id=z.string().regex(TASK);
  const defs={adot_task_get:{task_id:id},adot_task_events:{task_id:id,after:z.number().int().nonnegative().optional()},adot_task_list:{after_id:id.optional()}};
  for (const name of TOOLS) {
    server.registerTool(name,{description:"Read scoped offline Callback task evidence; not native Dot Tasks.",
      annotations:{readOnlyHint:true,destructiveHint:false},inputSchema:defs[name]},async (args)=>{
      try {
        const a=argsFor(name,args);
        const b=binding(await resolveBinding(),now());
        if (b.subject!==initial.subject || b.sourceHandle!==initial.sourceHandle) deny();
        // Provider must bind its existing Callback Session to this private handle, not to arguments.
        const r=await query(Object.freeze({deviceId:DEVICE,projectId:PROJECT,sourceHandle:b.sourceHandle}),name,a);
        const end=binding(await resolveBinding(),now());
        if (end.subject!==b.subject || end.sourceHandle!==b.sourceHandle) deny();
        return {content:[{type:"text",text:JSON.stringify(validateOutput(name,a,r))}]};
      } catch {
        return {isError:true,content:[{type:"text",text:"ADOT_QUERY_DENIED_OR_UNAVAILABLE"}]};
      }
    });
  }
  return [...TOOLS];
}

