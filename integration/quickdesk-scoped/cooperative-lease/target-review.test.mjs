import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewTarget} from './target-review.mjs';
const e={windowId:'fixture-window',tabId:'fixture-tab',folder:'qd202612127f3b',file:'qd202612127f3b.txt',phase:'download'};
const o={leaseHeld:true,windowId:e.windowId,selectedTabId:e.tabId,foreground:true,ageMs:20,freshHostObservation:true,modal:false,coordinateCalibrationPassed:true,url:'https://beyourlover.com/test_crontab2/kod/',folder:e.folder,file:e.file,fileMatchCount:1,selectedFiles:[e.file],downloadControlCount:1};
test('exact observation is review only',()=>assert.deepEqual(reviewTarget(e,o),{reviewPassed:true,executionAllowed:false,reason:'REVIEW_ONLY'}));
for(const [field,value] of [
 ['leaseHeld',false],['windowId','other'],['selectedTabId','other'],['foreground',false],
 ['ageMs',501],['ageMs',-1],['ageMs',NaN],['freshHostObservation',false],
 ['modal',true],['modal',undefined],['coordinateCalibrationPassed',false],
 ['url','https://beyourlover.com.evil.example/test_crontab2/kod/'],
 ['url','https://beyourlover.com/test_crontab2/kod-other/'],
 ['url','http://beyourlover.com/test_crontab2/kod/'],
 ['url','https://other@beyourlover.com/test_crontab2/kod/'],
 ['url','https://beyourlover.com:8443/test_crontab2/kod/'],
 ['folder','other'],['file','other'],['fileMatchCount',2],['selectedFiles',[]],
 ['selectedFiles',[e.file,'another']],['downloadControlCount',2],
]) test('reject '+field+' '+String(value),()=>{const r=reviewTarget(e,{...o,[field]:value});assert.equal(r.reviewPassed,false);assert.equal(r.executionAllowed,false)});
test('www alias exact',()=>assert.equal(reviewTarget(e,{...o,url:'https://www.beyourlover.com/test_crontab2/kod/'}).reviewPassed,true));
test('unsupported phase',()=>assert.equal(reviewTarget({...e,phase:'overwrite'},o).reviewPassed,false));
test('unknown expected target denied',()=>assert.equal(reviewTarget({...e,folder:'other'},{...o,folder:'other'}).reviewPassed,false));
test('null observation denied',()=>assert.equal(reviewTarget(e,null).executionAllowed,false));
