/** V4.3 candidate, operator-side decisions only. No privilege, browser attachment,
 * endpoint discovery, credential handling, or production dispatch is granted here. */
const devices = Object.freeze(['china-mac','us-macmini','windows','007windows','pairdoll-windows']);
const channels = ['byl','official'];
const browserTools = ['desktop_execute_plan','desktop_plan_status','desktop_plan_cancel'];
const readTools = new Set(['read_file','read_multiple_files','list_directory','get_file_info','get_usage_stats','list_sessions','list_processes']);
const transport = new Set(['UNREACHABLE','PARITY_AGENT_UNREACHABLE','TRANSPORT_UNAVAILABLE']);
const auth = new Set(['AUTH_REQUIRED','AUTH_FAILED','OPERATOR_DENIED','OPERATOR_DEVICE_DENIED','OPERATOR_TOOL_DENIED','OPERATOR_ARGUMENTS_DENIED','PERMISSION_DENIED','0x80070005']);
const pending = new Set(['TIMEOUT','PENDING','RUNNING','PARITY_AGENT_REQUEST_FAILED']);
const id = x => typeof x === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(x);
export const fleetIds = devices;

// R1/R2: use only the authorized connector's independently verified catalog.
// An advertised plan tool is NOT proof of a usable browser or an enrolled profile.
export function browserCapability({deviceId,tools=[],enrolled=false,liveAcceptance=false}={}) {
  if (!devices.includes(deviceId)) throw Error('DEVICE_UNKNOWN');
  const advertised = browserTools.every(t => tools.includes(t));
  return {deviceId,advertised,enrolled:advertised && enrolled===true,
    accepted:advertised && enrolled===true && liveAcceptance===true};
}
export function selectApprovedTab({catalog=[],deviceId,profileId,tabId,origin}={}) {
  if (!devices.includes(deviceId) || !id(profileId) || !id(tabId)) throw Error('EXACT_TARGET_REQUIRED');
  let u; try { u=new URL(origin); } catch { throw Error('EXACT_ORIGIN_REQUIRED'); }
  if (u.protocol!=='https:' || u.origin!==origin) throw Error('EXACT_ORIGIN_REQUIRED');
  const matched=catalog.filter(t=>t.deviceId===deviceId && t.profileId===profileId && t.tabId===tabId);
  if(matched.length!==1) throw Error('TARGET_UNAVAILABLE_OR_AMBIGUOUS');
  const t=matched[0];
  if(t.origin!==origin || t.enrolled!==true || t.locallyAuthorized!==true || t.active!==true) throw Error('TARGET_NOT_AUTHORIZED');
  return Object.freeze({deviceId,profileId,tabId,origin});
}

// R3: fallback for independently approved READ tools only; timeout/unknown are
// reconciled against original request, never treated as proof of nonexecution.
export function classify(code) {
  if(auth.has(code)) return 'AUTH_HOLD';
  if(transport.has(code)) return 'TRANSPORT';
  if(pending.has(code)) return 'RECONCILE';
  return 'UNKNOWN';
}
export async function executeApprovedRead({deviceId,tool,args={},adapters,scopeAllows}={}) {
  if(!devices.includes(deviceId)||!readTools.has(tool)||typeof scopeAllows!=='function') throw Error('READ_SCOPE_REQUIRED');
  const permitted=channel=>scopeAllows({channel,deviceId,tool,args})===true && typeof adapters?.[channel]==='function';
  if(!permitted('byl')) return {state:'AUTH_HOLD',channel:'byl'};
  for(const channel of channels) {
    if(!permitted(channel)) return {state:'UNAVAILABLE',channel};
    let result;
    try { result=await adapters[channel]({deviceId,tool,args}); }
    catch(e) { result={ok:false,code:e?.code}; }
    if(result?.ok===true) return {state:'COMPLETED',channel,result:result.value};
    const state=classify(result?.code);
    if(channel==='byl'&&state==='TRANSPORT'&&permitted('official')) continue;
    return {state,channel,receiptId:id(result?.receiptId)?result.receiptId:undefined};
  }
}

// R5: freshness is independent of reachability; signed attestation never inferred.
export function healthView({deviceId,channel,reachable=false,commandPassed=false,attested=false,browserAccepted=false,recoveryPassed=false,checkedAt,now=Date.now(),ttlMs=60000}={}) {
  if(!devices.includes(deviceId)||!channels.includes(channel)||!Number.isFinite(now)||!Number.isFinite(ttlMs)||ttlMs<=0) throw Error('HEALTH_INPUT_INVALID');
  const time=typeof checkedAt==='number'?checkedAt:Date.parse(checkedAt);
  const fresh=Number.isFinite(time)&&time<=now&&now-time<=ttlMs;
  const state=!fresh?'STALE':!reachable?'UNREACHABLE':!commandPassed?'REACHABLE':attested?'READY_ATTESTED':'BASIC_EXECUTION';
  return Object.freeze({deviceId,channel,state,fresh,reachable:reachable===true,commandPassed:commandPassed===true,
    attested:attested===true,browserAccepted:browserAccepted===true,recoveryPassed:recoveryPassed===true,checkedAt:Number.isFinite(time)?new Date(time).toISOString():null});
}
