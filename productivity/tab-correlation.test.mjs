import test from 'node:test';
import assert from 'node:assert/strict';
import {correlateChromeTabs} from './tab-correlation.mjs';
const a='11111111-1111-4111-8111-111111111111',b='22222222-2222-4222-8222-222222222222';
const tab=(id,p=a)=>({id:String(id),providerTabId:JSON.stringify([p,String(id)])});
test('mixed numeric and string IDs correlate without claiming profile or authorization',()=>{
 const r=correlateChromeTabs({connectorTabs:[tab(1),tab(2)],localWindows:[{windowId:10,tabIds:[1]},{windowId:'20',tabIds:['2']}]});
 assert.equal(r.state,'CORRELATED');assert.deepEqual(r.matches.map(x=>x.windowId),['10','20']);
 assert.equal(r.profileVerified,false);assert.equal(r.executionAuthorized,false);
});
test('unmatched tabs and empty catalogs do not certify correlation',()=>{
 assert.equal(correlateChromeTabs({connectorTabs:[tab(3)],localWindows:[{windowId:10,tabIds:[1]}]}).state,'INCOMPLETE');
 assert.equal(correlateChromeTabs().state,'INCOMPLETE');
});
test('duplicate local identities and conflicting provider labels are not usable',()=>{
 const w=[{windowId:10,tabIds:[1]}];
 assert.throws(()=>correlateChromeTabs({connectorTabs:[tab(1)],localWindows:[...w,{windowId:20,tabIds:[1]}]}),/LOCAL_TAB_AMBIGUOUS/);
 assert.throws(()=>correlateChromeTabs({connectorTabs:[tab(1),tab(1)],localWindows:w}),/CONNECTOR_TAB_AMBIGUOUS/);
 assert.equal(correlateChromeTabs({connectorTabs:[tab(1),tab(1,b)],localWindows:w}).state,'AMBIGUOUS');
 assert.throws(()=>correlateChromeTabs({connectorTabs:[{id:'1',providerTabId:JSON.stringify([a,'2'])}],localWindows:w}),/PROVIDER_BINDING_INVALID/);
});
