window.LoomSheets=(()=>{
const DEFS=[{"key":"personal","domain":"Personal","sheet":"Action Items","head":4,"w":19,"pattern":"^PER-\\d+$","id":1,"title":3,"project":2,"status":6,"due":7,"next":8,"review":9,"done":10,"kind":18,"parent":19,"headers":{"1":"Task ID","2":"Project","3":"Action","6":"Status","7":"Due date","8":"Next action","9":"Next review","10":"Completed on","18":"Item Type","19":"Parent ID"},"book":"1ZL80iKDwNCRDo3SRdPeYg1JKbSlyfhpwUKjKWO51D1c","sid":405836401},{"key":"family","domain":"Family","sheet":"Action Items","head":1,"w":16,"pattern":"^FAM-\\d+$","id":1,"title":3,"project":2,"status":6,"due":7,"next":8,"review":9,"done":10,"kind":13,"parent":14,"headers":{"1":"Task ID","2":"Project","3":"Action","6":"Status","7":"Due date","8":"Next action","9":"Next review","10":"Completed on","13":"Item Type","14":"Parent ID"},"book":"1GI3t9C279FvJVw5Izg0vDdAR-GwZknGqCCDeLOHLP1E","sid":1111091666},{"key":"ccfa","domain":"CCFA","sheet":"Action Items","head":1,"w":19,"pattern":"^CCFA-\\d+$","id":1,"title":4,"project":2,"status":5,"due":9,"next":6,"done":15,"kind":18,"parent":19,"native":{"In progress":"Active","Done":"Complete"},"headers":{"1":"Task ID","2":"Project / Initiative","4":"Action / Deliverable","5":"Status / Notes","6":"Next Steps / Notes","9":"Next Action Due","15":"Completed On","18":"Item Type","19":"Parent ID"},"book":"1d7b115EtSw0Rh5C1FpwnSA1qa8ipTJlzhuvd8ov4Kp8","sid":1788134767},{"key":"r2dx","domain":"R2DX","sheet":"Action Items","head":4,"w":11,"title":2,"project":3,"status":5,"context":6,"kind":10,"parent":11,"headers":{"2":"Action","3":"Area","5":"Status","6":"Due / Note","10":"Item Type","11":"Parent ID"},"book":"1lcGTcAS3Tb6lKkyCqJ8VBn3wu9wjHvZaGHPHdzD55a4","sid":2019559359},{"key":"humanaut","domain":"CCFA","sheet":"Tracker","head":2,"w":5,"pattern":"^(?:HN-\\d+|PROGRAM)$","id":1,"title":2,"context":4,"next":5,"headers":{"1":"Project ID","2":"Project / Address","4":"Status / Notes","5":"Next Steps / Notes"},"book":"1V3aD7mDJf9qfIcbV_1CChzdb-XqLq7lsOhHx8kqOtFQ","sid":1653690923}];
const OPS="130Wg5OAAsmI2jSsVn9QhrRdQ1PerxhYZVwpGdLqqAMo";

const API='https://sheets.googleapis.com/v4/spreadsheets/';
const CLIENT='69799489064-dvsqmrf93ao4lh2fob5dsfv710vc73mp.apps.googleusercontent.com';
const SCOPE='https://www.googleapis.com/auth/spreadsheets';
const STATE=4518101,LOG=4518102;
const AUDIT=['Batch ID','Action key','Applied at','Outcome','Previous fields','Requested fields','Comment','Receipt'];
const STATE_FIELDS=['Action key','Status','Due','Next step','Review','Completed'];
let token='',expires=0, signing=null, scriptReady=null;
function authReady(){return token&&Date.now()<expires;}
function googleReady(){
 if(window.google?.accounts?.oauth2)return Promise.resolve();
 if(!scriptReady)scriptReady=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=ok;s.onerror=()=>{scriptReady=null;no(Error('Google sign-in could not load.'));};document.head.append(s);});
 return scriptReady;
}
async function connect(){
 if(authReady())return;
 if(signing)return signing;
 signing=(async()=>{
  await googleReady();
  const t=await new Promise((ok,no)=>{
   google.accounts.oauth2.initTokenClient({client_id:CLIENT,scope:SCOPE,include_granted_scopes:false,error_callback:()=>no(Error('Google sign-in was closed. Try again.')),callback:r=>{
    if(r.error||!r.access_token||!google.accounts.oauth2.hasGrantedAllScopes(r,SCOPE))no(Error('Google Sheets edit access was not granted.'));
    else ok(r);
   }}).requestAccessToken({prompt:''});
  });
  token=t.access_token;expires=Date.now()+(Number(t.expires_in||3600)-30)*1000;
  try{await privateState();}catch(e){token='';expires=0;throw Error('Connect with the Google account that owns the private LOOM trackers. '+e.message);}
 })().finally(()=>{signing=null});return signing;
}
async function request(id,path='',options={}){
 if(!authReady())throw Error('Connect Google Sheets to continue.');
 const r=await fetch(API+id+path,{...options,cache:'no-store',credentials:'omit',headers:{Authorization:'Bearer '+token,...(options.body?{'Content-Type':'application/json'}:{})}});
 if(r.status===401){token='';expires=0;throw Error('Google sign-in expired. Reconnect without losing this tab’s queue.');}
 if(!r.ok){const error=Error(r.status===403?'Google denied access to this tracker.':r.status===429?'Google is rate-limiting requests. Retry shortly.':'Google Sheets request failed ('+r.status+').');error.http=r.status;throw error;}
 return r.json();
}
const text=x=>String(x??'').trim();
const quoted=x=>"'"+x.replace(/'/g,"''")+"'";
const iso=x=>{const s=text(x);if(/^\d{4}-\d{2}-\d{2}$/.test(s))return s;const m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);return m?m[3]+'-'+m[1].padStart(2,'0')+'-'+m[2].padStart(2,'0'):s;};
const digest=async(value)=>{const d=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(value))));return btoa(String.fromCharCode(...d)).replace(/\+/g,'-').replace(/\//g,'_');};
const fullRange=(s,a)=>quoted(s)+'!'+a;
const col=n=>String.fromCharCode(64+n);
async function privateState(includeLog=false){
 const q=new URLSearchParams();q.append('ranges',fullRange('LOOM Action State','A1:F'));if(includeLog)q.append('ranges',fullRange('LOOM Batch Log','A1:H'));
 const result=await request(OPS,'/values:batchGet?'+q);
 const vals=result.valueRanges?.[0]?.values||[],log=result.valueRanges?.[1]?.values||[];
 if(vals[0]?.join('|')!==STATE_FIELDS.join('|')||(includeLog&&log[0]?.join('|')!==AUDIT.join('|')))throw Error('Private LOOM state is not configured.');
 const states=new Map();vals.slice(1).forEach((r,i)=>{if(!r[0])return;if(states.has(r[0]))throw Error('Duplicate private action key.');states.set(r[0],{row:i+2,cols:r.slice(1)});});return {states,log:log.slice(1)};
}
async function sourceRows(d){
 const q=new URLSearchParams();q.append('ranges',fullRange(d.sheet,'A'+d.head+':'+col(d.w)));if(d.key==='r2dx')q.append('ranges',fullRange('Loom Feed','A2:C2'));
 const v=await request(d.book,'/values:batchGet?'+q+'&valueRenderOption=FORMATTED_VALUE');
 const raw=v.valueRanges?.[0]?.values||[];
 if(Object.entries(d.headers).some(([n,h])=>raw[0]?.[Number(n)-1]!==h))throw Error('Source headers changed.');
 if(d.key==='r2dx'&&raw[1]?.[1]&&v.valueRanges?.[1]?.values?.[0]?.[0]!=='R2DX-0005')throw Error('Recruiting action mapping changed.');
 return raw.slice(1);
}
async function action(d,v,index,states){
 const at=k=>d[k]?v[d[k]-1]:'',title=text(at('title')), row=d.head+index+1;
 if(!title||d.key==='r2dx'&&row>998)return null;
 const taskId=d.id?text(at('id')):'R2DX-'+String(row).padStart(4,'0');
 if(d.id&&!new RegExp(d.pattern,'i').test(taskId))return null;
 const canonical=d.key+':'+(d.key==='humanaut'&&taskId!=='PROGRAM'?taskId+'~'+await digest([title]):taskId);
 const project=text(at('project'))||(d.key==='humanaut'?(taskId==='PROGRAM'?'Humanaut · Program':'Humanaut · '+title):d.domain);
 const stateKey=d.key==='r2dx'?d.key+':'+await digest([title,project]):canonical;
 const overlay=states.get(stateKey),s=overlay?.cols||[],native=text(at('status')),context=text(at('context')),next=text(d.next?at('next'):s[2]);
 const status=d.status?({Active:'In progress',Complete:'Done',Deferred:'On Hold'}[native]||native):text(s[0])||(/^(Payment Received|Completed Site)$/i.test(context)?'Done':/^(On Hold|Deferred)/i.test(context)?'On Hold':/^In (Production|Progress)/i.test(context)?'In progress':'To do');
 const due=iso(d.due?at('due'):s[1]||(d.key==='r2dx'?(context.match(/\bDue\s+(\d{4}-\d{2}-\d{2})/i)?.[1]||''):''));
 const review=iso(d.review?at('review'):s[3]),completed=iso(d.done?at('done'):s[4]),kind=text(at('kind')),parentId=text(at('parent'));
 const projectState=/^(Done|Complete|Completed|Cancelled|Canceled|N\/A|FYI)$/i.test(status)?'Complete':/^(On Hold|Deferred|Paused)$/i.test(status)?'On Hold':d.key==='humanaut'&&!s[0]&&/^Site Identified$/i.test(context)&&!/deferred until|on hold|follow.?up|reactivat/i.test(next)?'Reference':'Active';
 const version=JSON.stringify([canonical,row,title,project,native,context,due,next,review,completed,status,kind,parentId]);
 return {key:canonical,stateKey,taskId,project,source:d.key,domain:d.domain,title,status,projectState,stage:context||native,due,next,review,completed,kind,parentId,version,row,overlay};
}
async function read(includeLog=false){
 const {states,log}=await privateState(includeLog),warnings=[],map=new Map(),loaded=new Set();
 const all=await Promise.all(DEFS.map(async d=>{
  try{
   const rows=(await Promise.all((await sourceRows(d)).map((v,i)=>action(d,v,i,states)))).filter(Boolean);
   const ids=new Map();rows.forEach(row=>ids.set(row.stateKey,(ids.get(row.stateKey)||0)+1));
   const distinct=rows.filter(row=>ids.get(row.stateKey)===1);
   return {d,rows:distinct,warning:rows.length!==distinct.length?d.domain+': ambiguous rows were withheld.':''};
  }catch(e){return {d,warning:d.domain+' '+(d.key==='humanaut'?'Humanaut: ':': ')+e.message};}
 }));
 for(const {d,rows,warning} of all){if(warning)warnings.push(warning);if(rows){loaded.add(d.key);for(const r of rows)map.set(r.key,r);}}
 return {map,log,warnings,loaded,states};
}
const cell=x=>x===null?{}:{userEnteredValue:typeof x==='number'?{numberValue:x}:{stringValue:String(x)}};
function setCell(id,row,col,val,isDate=false){
 const v=isDate&&val?{...cell(Math.round((Date.parse(val+'T00:00:00Z')-Date.UTC(1899,11,30))/86400000)),userEnteredFormat:{numberFormat:{type:'DATE',pattern:'yyyy-mm-dd'}}}:cell(val);
 return {updateCells:{start:{sheetId:id,rowIndex:row-1,columnIndex:col-1},rows:[{values:[v]}],fields:isDate&&val?'userEnteredValue,userEnteredFormat.numberFormat':'userEnteredValue'}};
}
const insert=(id,vals)=>({appendCells:{sheetId:id,rows:[{values:vals.map(cell)}],fields:'userEnteredValue'}});
const send=(id,requests)=>request(id,':batchUpdate',{method:'POST',body:JSON.stringify({requests})});
const validDate=x=>/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
const today=(tz)=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return [p.year,p.month,p.day].join('-');};
async function save(batch,queued){
 const fresh=await read(true), prior=new Map(fresh.log.filter(r=>r[0]===batch).map(r=>[r[1],r]));
 const results=[];
 for(const change of queued){
  const row=fresh.map.get(change.key), fail=(message,outcome='Conflict')=>results.push({key:change.key,message,outcome});
  if(prior.has(change.key)){const r=prior.get(change.key);fail(r[3]==='Applied'?(r[7]||'Already saved.'):'Prior write unconfirmed. Check the tracker and batch log before retrying.',r[3]==='Applied'?'Applied':'Unconfirmed');continue;}
  if(!row||row.version!==change.version){fail('Tracker changed since you opened it. Nothing overwritten.');continue;}
  if((change.due&&!validDate(change.due))||(change.review&&!validDate(change.review))||(change.review!==null&&(change.status||row.status)!=='On Hold')){fail('Invalid date or task is not paused.');continue;}
  const d=DEFS.find(z=>z.key===row.source),native=[],privateWrites=[];
  const before=[row.status,row.due,row.next,row.review,row.completed];
  const mark=change.status==='Done'&&row.status!=='Done'&&!row.completed;
  const fields=[['status',!!change.status,d.native?.[change.status]||change.status],['due',!!change.due,change.due],['next',!!change.next,change.next],['review',change.review!==null,change.review||null],['done',mark,mark?today(d.key==='family'?'UTC':d.key==='r2dx'||d.key==='humanaut'?'America/Los_Angeles':'America/Chicago'):null]];
  const formulaFields=fields.filter(([k,on])=>on&&d[k]);
  if(formulaFields.length){
   const params=new URLSearchParams({valueRenderOption:'FORMULA'});for(const [k] of formulaFields)params.append('ranges',fullRange(d.sheet,col(d[k])+row.row));
   try{const checked=await request(d.book,'/values:batchGet?'+params);if(checked.valueRanges?.some(v=>String(v.values?.[0]?.[0]??'').startsWith('='))){fail('A requested field is calculated. Nothing overwritten.');continue;}}
   catch(e){fail(e.message);continue;}
  }
  try{
   const range=fullRange(d.sheet,'A'+row.row+':'+col(d.w)+row.row);
   const live=await request(d.book,'/values/'+encodeURIComponent(range));
   const confirmed=await action(d,live.values?.[0]||[],row.row-d.head-1,fresh.states);
   if(!confirmed||confirmed.version!==row.version){fail('Tracker row moved or changed. Nothing overwritten.');continue;}
  }catch(e){fail(e.message);continue;}
  const privateRow=[row.stateKey,'','','','',''];
  let needsPrivate=false;
  for(const [i,[k,on,v]] of fields.entries())if(on){
   if(d[k])native.push(setCell(d.sid,row.row,d[k],v,['due','review','done'].includes(k)));
   else{needsPrivate=true;privateRow[i+1]=v;if(row.overlay)privateWrites.push(setCell(STATE,row.overlay.row,i+2,v));}
  }
  if(needsPrivate&&!row.overlay)privateWrites.push(insert(STATE,privateRow));
  const parts=[change.status?'Status: '+change.status:'',change.due?'Due: '+change.due:'',change.next?'Next step updated':'',change.review!==null?(change.review?'Review: '+change.review:'Review date cleared'):'',change.comment?'Comment logged':''].filter(Boolean).join(' · ');
  const at=new Date().toISOString(),audit=[batch,row.key,at,'Applied',JSON.stringify(before),JSON.stringify(fields),change.comment,parts];
  try{
   if(!native.length){await send(OPS,[...privateWrites,insert(LOG,audit)]);}
   else{
    const reserve=await request(OPS,'/values/'+encodeURIComponent(fullRange('LOOM Batch Log','A:H'))+':append?valueInputOption=RAW&insertDataOption=INSERT_ROWS',{method:'POST',body:JSON.stringify({values:[[...audit.slice(0,3),'Applying',...audit.slice(4)]]})});
    const n=Number(reserve.updates?.updatedRange?.match(/![A-Z]+(\d+):/)?.[1]);
    if(!n)throw Error('Could not locate the private batch receipt.');
    try{await send(d.book,native);await send(OPS,[...privateWrites,setCell(LOG,n,4,'Applied')]);}
    catch(e){const definite=!!e.http&&[400,403,404].includes(e.http);try{await send(OPS,[setCell(LOG,n,4,definite?'Rejected':'Unconfirmed')]);}catch{}throw e;}
   }
   fail(parts,'Applied');
  }catch(e){fail('Save not confirmed: '+e.message,'Unconfirmed');}
 }
 return results;
}
return {connect,read,save,authReady,warm:googleReady};

})();