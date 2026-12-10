import test from 'node:test';
import assert from 'node:assert/strict';
import {compareTools} from './compare-tools.mjs';
const a={name:'read_file',inputSchema:{type:'object',properties:{path:{type:'string'}},required:['path']}};
const b={name:'list_directory',inputSchema:{type:'object'}};
test('same schema plus BYL extension passes',()=>assert.equal(compareTools([a],[a,b]).complete,true));
test('restricted or missing official tool fails full parity',()=>assert.deepEqual(compareTools([a,b],[a]).missing,['list_directory']));
test('changed parameters fail parity',()=>assert.deepEqual(compareTools([a],[{...a,inputSchema:{type:'object'}}]).schemaMismatch,['read_file']));
test('duplicate or absent schema is rejected',()=>{assert.throws(()=>compareTools([a,a],[a]));assert.throws(()=>compareTools([{name:'x'}],[a]));});
