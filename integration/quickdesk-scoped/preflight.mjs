// Candidate only. This module NEVER authorizes or executes an operation.
// Trusted authority/OS enforcement must be supplied by a reviewed host adapter.
const FILE_TOOLS = new Set([
  'read_file','read_file_chunk','list_directory','get_file_info',
  'create_directory','write_file','write_file_chunk','move_file',
]);
const KEYS = {
  read_file:['path'], read_file_chunk:['path','offset','length'],
  list_directory:['path'], get_file_info:['path'], create_directory:['path'],
  write_file:['path','content'], write_file_chunk:['path','offset','data_base64','truncate'],
  move_file:['source','destination'],
};
const ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const own = (o,k) => Object.hasOwn(o,k);
const record = v => v !== null && typeof v === 'object' && !Array.isArray(v) && (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null);
const shape = (v, required, optional=[]) => record(v) && required.every(k=>own(v,k)) && Object.keys(v).every(k=>required.includes(k)||optional.includes(k));
const denied = reason => ({decision:'DENY', reason, executionAllowed:false});
const pending = (reason, extra={}) => ({decision:'REQUIRES_HOST_ENFORCEMENT', reason, executionAllowed:false, ...extra});
const saneId = v => typeof v==='string' && ID.test(v);
const integer = (v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const MAX_BYTES = 1024*1024;
// Deliberately narrow Windows path grammar; lexical checks are NOT an ACL.
// Reparse points, case-sensitive directories, hard links and TOCTOU require host checks.
export function parseWindowsPath(value) {
  if(typeof value!=='string' || value.length>240 || !/^[A-Za-z]:\\/.test(value)) return null;
  const drive=value.slice(0,2).toUpperCase();
  const parts=value.slice(3).split('\\');
  if(!parts.length || parts.some(p => !/^[A-Za-z0-9_][A-Za-z0-9_. -]{0,100}$/.test(p) || /[ .]$/.test(p) || /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(p))) return null;
  return {drive,parts};
}
function inside(root, target){
  const a=parseWindowsPath(root),b=parseWindowsPath(target);
  return !!a&&!!b&&a.drive===b.drive&&b.parts.length>a.parts.length&&a.parts.every((s,i)=>s.toLowerCase()===b.parts[i].toLowerCase());
}
function byteLength(v){return typeof v==='string'?Buffer.byteLength(v,'utf8'):Infinity;}
function canonicalBase64(v){
  if(typeof v!=='string'||v.length>Math.ceil(MAX_BYTES/3)*4||!v.length||!/^[A-Za-z0-9+/]+={0,2}$/.test(v))return false;
  const b=Buffer.from(v,'base64');return b.length<=MAX_BYTES&&b.toString('base64')===v;
}
// authority is an internal, trusted, already-verified snapshot, NOT caller input.
// The production adapter must derive it from existing DC authentication/approval,
// validate signature + current revocation on every call, and bind actual caller/device.
// It must never accept a JSON 'verified' boolean from a client as evidence.
export function preflight(authority, request, nowMs) {
  if(!Number.isSafeInteger(nowMs))return denied('INVALID_TRUSTED_CLOCK');
  if(!shape(authority,['grant','subject','device','revokedGrantIds','revision'])||!Array.isArray(authority.revokedGrantIds)||!authority.revokedGrantIds.every(saneId)||!saneId(authority.subject)||!saneId(authority.device)||!integer(authority.revision,1,Number.MAX_SAFE_INTEGER))return denied('AUTHORITY_SNAPSHOT_INVALID');
  const g=authority.grant;
  if(!shape(g,['id','subject','device','root','tools','notBeforeMs','expiresAtMs','revision'])||!saneId(g.id)||!saneId(g.subject)||!saneId(g.device)||!parseWindowsPath(g.root)||!Array.isArray(g.tools)||!g.tools.length||!g.tools.every(t=>FILE_TOOLS.has(t))||new Set(g.tools).size!==g.tools.length||!integer(g.revision,1,Number.MAX_SAFE_INTEGER)||!integer(g.notBeforeMs,0,Number.MAX_SAFE_INTEGER)||!integer(g.expiresAtMs,1,Number.MAX_SAFE_INTEGER)||g.expiresAtMs<=g.notBeforeMs)return denied('GRANT_INVALID');
  if(authority.revokedGrantIds.includes(g.id)||g.revision!==authority.revision)return denied('REVOKED_OR_STALE_GRANT');
  if(nowMs<g.notBeforeMs||nowMs>=g.expiresAtMs)return denied('GRANT_NOT_CURRENT');
  if(g.subject!==authority.subject||g.device!==authority.device)return denied('SUBJECT_OR_DEVICE_MISMATCH');
  if(!shape(request,['tool','args'])||!FILE_TOOLS.has(request.tool)||!g.tools.includes(request.tool))return denied('TOOL_NOT_IN_SCOPE');
  const t=request.tool,a=request.args;
  if(!shape(a,KEYS[t]))return denied('ARGUMENT_SCHEMA_INVALID');
  if(t==='move_file'){
    if(!inside(g.root,a.source)||!inside(g.root,a.destination)||a.source.toLowerCase()===a.destination.toLowerCase())return denied('MOVE_SCOPE_INVALID');
  }else if(!inside(g.root,a.path))return denied('PATH_OUTSIDE_OR_INVALID');
  if(t==='write_file'&&byteLength(a.content)>MAX_BYTES)return denied('CONTENT_LIMIT');
  if(t==='read_file_chunk'&&(!integer(a.offset,0,Number.MAX_SAFE_INTEGER)||!integer(a.length,1,MAX_BYTES)))return denied('CHUNK_LIMIT');
  if(t==='write_file_chunk'&&(!integer(a.offset,0,Number.MAX_SAFE_INTEGER)||!canonicalBase64(a.data_base64)||typeof a.truncate!=='boolean'))return denied('CHUNK_LIMIT');
  return pending('LEXICAL_SCOPE_MATCH_ONLY', {requiredChecks:['existing_dc_signature_and_live_revocation','actual_device_and_subject_binding','non_elevated_execution_identity','handle_based_root_and_reparse_validation','filesystem_acl_and_race_safe_operation','native_quickdesk_confirmation','audit_and_rollback']});
}
