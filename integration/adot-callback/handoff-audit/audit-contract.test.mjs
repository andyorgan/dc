import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {prepareAudit,manualInstruction,reviewArtifacts} from './audit-contract.mjs';
const input={project_id:'ADOT-001',task_id:'DC-AUDIT-TEST01',repository:'andyorgan/dc',revision:'a'.repeat(40),path:'docs/HANDOFF.md'};
const source=Buffer.from('# Test handoff\nRead-only fixture.\n');
const audit=Buffer.from('# Audit\nP1: add evidence.\n');
const handoff=Buffer.from('# Revised handoff\nRequire evidence.\n');
const hash=b=>createHash('sha256').update(b).digest('hex');
const m=prepareAudit(input,source);
const receipt={project_id:m.project_id,task_id:m.task_id,request_sha256:m.request_sha256,repository:m.repository,source_revision:m.revision,result_revision:'b'.repeat(40),audit_path:m.audit_path,audit_sha256:hash(audit),handoff_path:m.handoff_path,handoff_sha256:hash(handoff)};
const observed={repository:m.repository,revision:receipt.result_revision,original:source,audit,handoff};
test('deterministic pinned request and no fallback',()=>{assert.deepEqual(prepareAudit(input,source),m);assert.equal(m.source_sha256,hash(source));assert.equal(m.allow_fallback,false);assert.equal(m.requested_effort,'max');assert.notEqual(prepareAudit(input,Buffer.from('changed')).request_sha256,m.request_sha256);assert.ok(Object.isFrozen(m));});
test('manual prompt contains exact commit and request digest',()=>{const p=manualInstruction(input,source);assert.ok(p.includes(m.revision));assert.ok(p.includes(m.request_sha256));assert.ok(p.includes('BLOCKED'));});
test('artifacts pass integrity only, never model or authority',()=>{assert.deepEqual(reviewArtifacts(input,source,receipt,observed),{artifactIntegrity:'PASS',actual_model:'UNVERIFIED',actual_effort:'UNVERIFIED',execution_state:'UNVERIFIED',business_acceptance:'REVIEW_REQUIRED',executionAllowed:false});});
for(const [field,value] of [['project_id','OTHER'],['task_id','unknown'],['repository','https://example.com/a'],['revision','main'],['path','../HANDOFF.md'],['path','docs/../HANDOFF.md'],['path','docs/AUDIT.md'],['path','/HANDOFF.md'],['path','docs\\HANDOFF.md']])
 test('bad input '+field+' '+value,()=>assert.throws(()=>prepareAudit({...input,[field]:value},source)));
test('unexpected authority field denied',()=>assert.throws(()=>prepareAudit({...input,approved:true},source)));
test('empty source denied',()=>assert.throws(()=>prepareAudit(input,Buffer.alloc(0))));
test('invalid UTF8 denied',()=>assert.throws(()=>prepareAudit(input,Buffer.from([255]))));
test('oversize source denied',()=>assert.throws(()=>prepareAudit(input,Buffer.alloc(524289,65))));
for(const [field,value] of [['project_id','OTHER'],['task_id','DC-OTHER-TEST'],['request_sha256','0'.repeat(64)],['repository','andyorgan/other'],['source_revision','c'.repeat(40)],['result_revision',input.revision],['result_revision','main'],['audit_path','docs/HANDOFF.md'],['handoff_path',m.audit_path],['audit_sha256','0'.repeat(64)],['handoff_sha256','0'.repeat(64)]])
 test('bad receipt '+field,()=>assert.throws(()=>reviewArtifacts(input,source,{...receipt,[field]:value},observed)));
test('self-claimed Max not an accepted receipt field',()=>assert.throws(()=>reviewArtifacts(input,source,{...receipt,actual_model:'Astra Max'},observed)));
for(const [field,value] of [['repository','andyorgan/other'],['revision','c'.repeat(40)],['original',Buffer.from('overwritten')],['audit',Buffer.from('tampered')],['handoff',Buffer.from('tampered')],['handoff',Buffer.alloc(0)]])
 test('bad observation '+field,()=>assert.throws(()=>reviewArtifacts(input,source,receipt,{...observed,[field]:value})));
test('copying original as revised handoff denied',()=>assert.throws(()=>reviewArtifacts(input,source,{...receipt,handoff_sha256:hash(source)},{...observed,handoff:source})));
test('identical outputs denied',()=>assert.throws(()=>reviewArtifacts(input,source,{...receipt,handoff_sha256:hash(audit)},{...observed,handoff:audit})));
