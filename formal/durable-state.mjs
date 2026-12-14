// Host-only finite-state model, not native Atto qualification.
function verify(){
 const initial={last:0,owner:0,deadline:0,clock:0,fence:0,value:0,online:true};
 const key=s=>JSON.stringify(s),copy=s=>JSON.parse(key(s)),require=(v,m)=>{if(!v)throw Error(m)};
 function explore(mut=0){
  const q=[initial],seen=new Set([key(initial)]);let edges=0,rejectedStale=0;
  for(let i=0;i<q.length;i++){const s=q[i];const next=[];
   const add=(kind,f)=>{const n=copy(s);f(n);next.push([kind,n])};
   if(s.online){add("crash",n=>{n.online=false;if(mut===1)n.last=0});if(s.last<3&&(!s.owner||s.clock>=s.deadline))add("acquire",n=>{n.owner=++n.last;n.deadline=n.clock+1});
    if(s.owner&&s.clock<s.deadline)add("release",n=>{n.owner=0});
    if(s.clock<3)add("tick",n=>{n.clock++});
    if(s.owner&&s.clock<s.deadline&&s.owner>=s.fence)add("publish",n=>{n.fence=n.owner});
   }else add("restart",n=>{n.online=true});
   for(let token=1;token<=3;token++){
    // Tokens represent previously issued authentic credentials, not arbitrary caller integers.
    if(token>s.last)continue;
    if(s.fence>0&&(token===s.fence||mut===2&&token<s.fence))add("write:"+token,n=>{n.value=token});
    else if(token<s.fence)rejectedStale++;
   }
   for(const [kind,n] of next){edges++;
    if(n.last<s.last||n.fence<s.fence||n.owner>n.last||n.fence>n.last)return {error:"fence or issuance regression"};
    if(kind==="acquire"&&n.owner<=s.last)return {error:"token reuse"};
    if(kind.startsWith("write:")&&Number(kind.slice(6))<s.fence)return {error:"stale write accepted"};
    if(!seen.has(key(n))){seen.add(key(n));q.push(n)}
   }
  }
  return {states:q.length,edges,rejectedStale}
 }
 const r=explore();require(!r.error&&r.rejectedStale>0,"baseline");const mutations=[explore(1).error,explore(2).error];require(mutations.every(Boolean),"mutation controls");return {...r,mutations}
}
console.log(JSON.stringify(verify()));
