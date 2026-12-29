/* PD 3 local-only teaching simulators. No network requests, cloud operations or student data. */
(function(root) {
'use strict';
function numberIp(s) {
  const m=String(s).trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if(!m||m.slice(1).some(x=>Number(x)>255)) throw Error('Enter four IPv4 octets, each 0–255.');
  return m.slice(1).reduce((v,x)=>v*256+Number(x),0);
}
function ipString(n) {return [24,16,8,0].map(p=>Math.floor(n/2**p)%256).join('.');}
function cidr(ip,prefix) {
 const x=numberIp(ip),p=Number(prefix);
 if(prefix===''||!Number.isInteger(p)||p<0||p>32)throw Error('Prefix must be an integer from 0 to 32.');
 const total=2**(32-p),start=Math.floor(x/total)*total,end=start+total-1;
 return {p,total,start,end,mask:ipString(2**32-total),network:ipString(start),last:ipString(end),aligned:x===start,aws:p>=16&&p<=28?total-5:null};
}
function parseBlock(s){const v=String(s).trim().split('/');if(v.length!==2||!/^\d{1,2}$/.test(v[1]))throw Error('Use IPv4/prefix notation, for example 10.24.8.0/24.');return cidr(v[0],v[1]);}
function overlaps(a,b){return a.start<=b.end&&b.start<=a.end;}
function needPrefix(hosts){for(let p=28;p>=16;p--)if(2**(32-p)-5>=hosts)return p;return null;}
function plan(web,app,growth,base){
 const b=parseBlock(base);
 if(!b.aligned||b.p<16||b.p>28)throw Error('Parent must be an aligned /16–/28 IPv4 block.');
 if([web,app,growth].some(x=>!Number.isFinite(x)||x<0)||!Number.isInteger(web)||!Number.isInteger(app)||web<1||app<1||growth>1000)throw Error('Enter positive whole host counts and growth from 0–1000%.');
 const items=[{name:'Web',want:Math.ceil(web*(100+growth)/100)},{name:'App',want:Math.ceil(app*(100+growth)/100)}].map(x=>({...x,p:needPrefix(x.want)})).sort((a,b)=>(a.p??-1)-(b.p??-1));
 if(items.some(x=>x.p===null))throw Error('Demand exceeds the classroom AWS subnet model.');
 let next=b.start;
 for(const x of items){let n=2**(32-x.p);next=Math.ceil(next/n)*n;if(next+n-1>b.end)throw Error('The projected requirements do not fit the parent range. Choose a larger parent or revise the design.');x.network=ipString(next);x.last=ipString(next+n-1);x.usable=n-5;x.spare=x.usable-x.want;next+=n;}
 return {items,unallocated:b.end-next+1};
}
const routes=[['10.24.8.0/24','Local VPC'],['10.40.0.0/16','Peer B'],['10.40.2.0/24','Specific lab target'],['0.0.0.0/0','Gateway']];
function selectRoute(ip){let n=numberIp(ip);return routes.map(([block,target])=>({...parseBlock(block),block,target})).filter(x=>x.start<=n&&n<=x.end).sort((a,b)=>b.p-a.p)[0];}
function connection({direction,forward,back,rule,acl,healthy}){
 if(direction==='direct')return{ok:false,result:'BLOCKED — direct client-to-private-app flow is outside the approved traffic matrix.'};
 if(!forward)return{ok:false,result:'FAIL — modeled forward route missing.'};
 if(!back)return{ok:false,result:'FAIL — modeled return route missing.'};
 if(!rule)return{ok:false,result:'FAIL — required narrow security group permission missing.'};
 if(!acl)return{ok:false,result:'FAIL — stateless return permission missing.'};
 if(!healthy)return{ok:false,result:'FAIL — service health unavailable in this model.'};
 return {ok:true,result:'PASS — all modeled conditions for the approved flow are satisfied.'};
}
function dns(zone,record,service){
 const addr=record==='correct'?'10.24.8.140':record==='wrong'?'10.24.8.170':null;
 const lookup=zone==='associated'?addr:null;
 return {lookup,named:lookup==='10.24.8.140'&&service,known:service};
}
function cost(hours,compute,lb,traffic){if([hours,compute,lb,traffic].some(x=>!Number.isFinite(x)||x<0))throw Error('Enter nonnegative finite classroom rates and hours.');return {one:hours*(compute+lb)+traffic,two:hours*(2*compute+lb)+traffic};}
const api={numberIp,ipString,cidr,parseBlock,overlaps,needPrefix,plan,selectRoute,connection,dns,cost};
if(typeof module==='object'&&module.exports){module.exports=api;return;}
root.PD3=api;
document.querySelectorAll('[data-question]').forEach(q=>{
 const out=q.querySelector('[data-feedback]');
 q.querySelector('[data-check-answer]').addEventListener('click',()=>{
   const selected=q.querySelector('input:checked');
   if(!selected){out.textContent='Choose an answer first.';return;}
   const ok=selected.value===q.dataset.correct;
   out.textContent=(ok?'Correct. ':'Not quite. ')+q.dataset.explanation;
   out.dataset.state=ok?'pass':'fail';
 });
});
const rows=[
 ['14:00:01','10.24.8.10:51000','10.24.8.140:8443','TCP','ACCEPT','OK'],
 ['14:00:02','10.24.8.140:8443','10.24.8.10:51000','TCP','ACCEPT','OK'],
 ['14:00:04','192.0.2.25:52000','10.24.8.140:8443','TCP','REJECT','OK'],
 ['14:00:09','192.0.2.25:53000','10.24.8.10:443','TCP','ACCEPT','OK'],
 ['14:00:12','—','—','—','—','SKIPDATA']
];
document.querySelectorAll('[data-pd3-demo]').forEach(d=>{
 const f=(n)=>d.querySelector('[name="'+n+'"]'),v=n=>f(n)?.value,b=n=>!!f(n)?.checked,n=n=>{const x=v(n);return x===''?NaN:Number(x);},out=d.querySelector('[data-result]'),btn=d.querySelector('[data-run]');let rotation=0;
 function solve(){
 try{
  let r='';
  switch(d.dataset.pd3Demo){
   case 'roles': {
    r= v('role')==='provider'?'Provider — operates the physical host facilities and underlying network.':v('role')==='customer'?'Customer — configures logical subnet associations and approved traffic rules.':'Responsibility varies by selected service: verify the provider/customer boundary.';
    break;}
   case 'cidr':{const c=cidr(v('ip'),v('prefix'));r='Network '+c.network+'/'+c.p+' | Mask '+c.mask+' | Range '+c.network+' – '+c.last+' | Total '+c.total+' | '+(c.aws===null?'Outside /16–/28 standard AWS subnet range.':'AWS ordinary assignable '+c.aws+' ('+ipString(c.start+4)+' – '+ipString(c.end-1)+').')+(c.aligned?'':' Input is a host within this aligned block.');break;}
   case 'plan':{const p=plan(n('web'),n('app'),n('growth'),v('base'));r=p.items.map(x=>x.name+': '+x.network+'/'+x.p+' – '+x.last+'; '+x.want+' required / '+x.usable+' usable / '+x.spare+' spare.').join('\n')+'\nUnallocated tail: '+p.unallocated+' addresses.';break;}
   case 'route':{const a=selectRoute(v('destination'));r='Matched '+a.block+' → '+a.target+' (most specific). Return traffic requires a separate decision.';break;}
   case 'public':{const web=v('webTable'),app=v('appTable');r='Web subnet: '+(web==='public'?'direct internet gateway route.':'local only; no direct internet gateway route.')+'\nApp subnet: '+(app==='public'?'WARNING: direct internet gateway route is inconsistent with this design.':'local only; desired private route classification.')+'\nRoutes alone do not establish public reachability.';break;}
   case 'path':{const result=connection({direction:v('direction'),forward:b('forward'),back:b('back'),rule:b('rule'),acl:b('acl'),healthy:b('healthy')});r=result.result;break;}
   case 'dns':{const ans=dns(v('zone'),v('record'),b('service'));r='Lookup from chosen context: '+(ans.lookup||'not resolved')+'\nNamed request: '+(ans.named?'success':'failure')+'\nKnown intended address test: '+(ans.known?'success':'failure')+'\n'+(ans.known&&!ans.named?'Naming is a leading hypothesis.':!ans.known?'Investigate path/filters/service too.':'Both modeled tests succeed.');break;}
   case 'logs':{const filter=v('action'),port=v('port');const shown=rows.filter(row=>(filter==='all'||row[4]===filter||row[5]===filter)&&(port==='all'||row[2].endsWith(':'+port)));r=shown.length?shown.map(x=>x.join('  |  ')).join('\n')+'\n'+shown.length+' synthetic record(s).':'No matching synthetic records. Missing evidence is not a network verdict.';break;}
   case 'overlap':{const a=parseBlock(v('a')),c=parseBlock(v('b'));r=a.network+'/'+a.p+' ('+a.network+'–'+a.last+')\n'+c.network+'/'+c.p+' ('+c.network+'–'+c.last+')\n'+(overlaps(a,c)?'OVERLAP — ordinary direct AWS VPC peering is not possible for these ranges.':'NO OVERLAP — address condition met; routes and security are separate requirements.');if(!a.aligned||!c.aligned)r+='\nNonaligned input normalized to network boundary.';break;}
   case 'load':{const targets=[b('a')?'A':null,b('b')?'B':null].filter(Boolean),count=n('requests');if(!Number.isInteger(count)||count<1||count>30)throw Error('Choose 1–30 requests.');if(!targets.length){r='No eligible healthy target in this simplified model. Real AWS ALBs can fail open when every target is unhealthy.';break;}let seq=[];for(let i=0;i<count;i++)seq.push(targets[(rotation++)%targets.length]);r='Simulated requests: '+seq.join(' → ')+'\nA: '+seq.filter(x=>x==='A').length+' | B: '+seq.filter(x=>x==='B').length+'\nExample round-robin only; real distribution may differ.';break;}
   case 'cost':{let start=n('start'),end=n('end'),target=n('target');if([start,end,target].some(x=>!Number.isFinite(x)||x<0)||end<start)throw Error('Use nonnegative times with restoration at or after interruption.');const c=cost(n('hours'),n('compute'),n('lb'),n('traffic'));if(!Number.isFinite(c.two))throw Error('Reduce the input magnitude.');r='Recovery: '+(end-start)+' s — '+(end-start<=target?'target met for this modeled trial.':'target not met.')+'\nOne target: '+c.one.toFixed(2)+' units | Two targets: '+c.two.toFixed(2)+' units | Added: '+(c.two-c.one).toFixed(2)+' units.\nFictional classroom rates, not actual AWS prices.';break;}
   default:r='No exercise defined.';
  }out.textContent=r;out.dataset.state='';
 }catch(err){out.textContent=err.message;out.dataset.state='fail';}}
 btn?.addEventListener('click',solve);
});
})(typeof globalThis!=='undefined'?globalThis:this);
