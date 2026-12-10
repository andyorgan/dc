/** Read-only identity correlation. Does not select, attach to, or authorize a tab. */
const decimal=v=>typeof v==='string'&&/^[1-9][0-9]{0,19}$/.test(v)?v:
 typeof v==='number'&&Number.isSafeInteger(v)&&v>0?String(v):null;
const provider=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)?v:null;
export function correlateChromeTabs({connectorTabs=[],localWindows=[]}={}){
 if(!Array.isArray(connectorTabs)||!Array.isArray(localWindows))throw Error('CATALOG_REQUIRED');
 const locations=new Map(),seenWindows=new Set();
 for(const w of localWindows){
  const windowId=decimal(w?.windowId);
  if(!windowId||seenWindows.has(windowId)||!Array.isArray(w.tabIds))throw Error('LOCAL_WINDOW_AMBIGUOUS');
  seenWindows.add(windowId);
  for(const raw of w.tabIds){
   const tabId=decimal(raw);
   if(!tabId||locations.has(tabId))throw Error('LOCAL_TAB_AMBIGUOUS');
   locations.set(tabId,windowId);
  }
 }
 const seen=new Set(),matches=[],unmatched=[];
 for(const t of connectorTabs){
  let pair;try{pair=JSON.parse(t?.providerTabId)}catch{throw Error('PROVIDER_BINDING_INVALID')}
  const tabId=decimal(t?.id),instance=provider(pair?.[0]);
  if(!Array.isArray(pair)||pair.length!==2||!instance||!tabId||decimal(pair[1])!==tabId)throw Error('PROVIDER_BINDING_INVALID');
  const key=instance+':'+tabId;
  if(seen.has(key))throw Error('CONNECTOR_TAB_AMBIGUOUS');
  seen.add(key);
  const windowId=locations.get(tabId);
  const row=Object.freeze({providerInstanceId:instance,tabId,windowId:windowId??null});
  (windowId?matches:unmatched).push(row);
 }
 const instances=new Set(matches.map(x=>x.providerInstanceId));
 const duplicateLocal=new Set(matches.map(x=>x.tabId)).size!==matches.length;
 return Object.freeze({state:duplicateLocal||instances.size>1?'AMBIGUOUS':unmatched.length||!matches.length?'INCOMPLETE':'CORRELATED',
  matches:Object.freeze(matches),unmatched:Object.freeze(unmatched),profileVerified:false,executionAuthorized:false});
}
