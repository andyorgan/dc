/** R4: local candidate write-ahead task receipt journal. Caller retains the
 * actual authorized executor. No commands, credentials or response payloads stored.
 * A claim without receipt is UNKNOWN; it cannot be submitted again automatically. */
import {mkdirSync,writeFileSync,readFileSync,openSync,fsyncSync,closeSync} from 'node:fs';
import {join} from 'node:path';
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,128}$/.test(x);
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const allowed=['byl','official'];
const terminal=['COMPLETED','FAILED','CANCELLED'];
export function createTaskJournal(root) {
  mkdirSync(root,{recursive:true,mode:0o700});
  const path=(taskId,event)=>{
    if(!id(taskId)) throw Error('TASK_ID_INVALID');
    return join(root,taskId+'.'+event+'.json');
  };
  function append(taskId,event,data){
    const fd=openSync(path(taskId,event),'wx',0o600);
    try {writeFileSync(fd,JSON.stringify(data)+'\n');fsyncSync(fd);} finally{closeSync(fd);}
  }
  function load(taskId,event){
    try{return JSON.parse(readFileSync(path(taskId,event),'utf8'));}
    catch(e){if(e.code==='ENOENT')return null;throw Error('JOURNAL_UNKNOWN');}
  }
  function inspect(taskId){
    const claim=load(taskId,'claim');
    if(!claim)return {state:'NEW'};
    const receipt=load(taskId,'receipt'), result=load(taskId,'terminal');
    return {state:result?.state??(receipt?'PENDING':'UNKNOWN'),claim,receipt,result};
  }
  return Object.freeze({
    claim({taskId,deviceId,channel,bindingDigest}){
      if(!id(deviceId)||!allowed.includes(channel)||!digest(bindingDigest))throw Error('TASK_BINDING_INVALID');
      append(taskId,'claim',{deviceId,channel,bindingDigest});
      return {state:'CLAIMED'};
    },
    receipt(taskId,{receiptId,kind}){
      if(!load(taskId,'claim')||!id(receiptId)||!['pid','request'].includes(kind))throw Error('TASK_RECEIPT_INVALID');
      append(taskId,'receipt',{receiptId,kind});
    },
    finish(taskId,{state}){
      if(!load(taskId,'receipt')||!terminal.includes(state))throw Error('TASK_TERMINAL_INVALID');
      append(taskId,'terminal',{state});
    },
    inspect,
    async reconcile(taskId,queryOriginal){
      const task=inspect(taskId);
      if(task.state!=='PENDING')return task;
      const result=await queryOriginal({channel:task.claim.channel,deviceId:task.claim.deviceId,...task.receipt});
      if(terminal.includes(result?.state))append(taskId,'terminal',{state:result.state});
      return inspect(taskId);
    }
  });
}
