import assert from 'node:assert/strict';
const initial={now:0,last:0,owner:0,deadline:0,renew:0,expire:0};
const key=s=>JSON.stringify(s);
const mask=(t,d)=>1<<((t-1)*7+d);
function explore(mut='none'){
  const q=[initial],seen=new Set([key(initial)]);
  let edges=0,staleRenew=0,staleExpire=0,renewed=0;
  for(let i=0;i<q.length;i++){
    const s=q[i];let violation=null;
    const add=(kind,t,d,f)=>{
      const n=structuredClone(s);f(n);edges++;
      if(kind==='renew'&&(t!==s.owner||s.now>=s.deadline)&&(n.deadline!==s.deadline||n.owner!==s.owner))violation='stale or expired renewal changed lease';
      if(kind==='expire'&&(t!==s.owner||d!==s.deadline||s.now<d)&&n.owner!==s.owner)violation='stale timer retired lease';
      if(kind==='renew'&&n.deadline>s.deadline)renewed++;
      const k=key(n);if(!seen.has(k)){seen.add(k);q.push(n);}
    };
    if(s.now<4)add('tick',0,0,n=>{n.now++;});
    if(!s.owner&&s.last<3)add('acquire',0,0,n=>{n.owner=++n.last;n.deadline=n.now+2;});
    if(s.owner){
      if(s.now<s.deadline)add('enqueue',0,0,n=>{n.renew|=1<<(s.owner-1);});
      add('timer',0,0,n=>{n.expire|=mask(s.owner,s.deadline);});
      add('release',0,0,n=>{n.owner=0;n.deadline=0;});
    }
    for(let t=1;t<=s.last;t++){
      if(s.renew&(1<<(t-1))){
        const valid=s.owner===t&&s.now<s.deadline;
        if(!valid)staleRenew++;
        if(s.owner&&(valid||mut==='unfenced-renew'))add('renew',t,0,n=>{n.deadline=Math.max(n.deadline,n.now+2);});
      }
      for(let d=2;d<=6;d++)if(s.expire&mask(t,d)){
        const valid=s.owner===t&&s.deadline===d&&s.now>=d;
        if(!valid)staleExpire++;
        if(s.owner&&(valid||mut==='unfenced-timer'&&s.now>=d))add('expire',t,d,n=>{n.owner=0;n.deadline=0;});
      }
    }
    if(violation)return {violation};
    assert.ok(q.length<500000,'state budget');
  }
  return {states:q.length,edges,staleRenew,staleExpire,renewed};
}
const baseline=explore();assert.ok(!baseline.violation&&baseline.staleRenew&&baseline.staleExpire&&baseline.renewed);
const mutants=['unfenced-renew','unfenced-timer'].map(m=>explore(m).violation);
assert.deepEqual(mutants,['stale or expired renewal changed lease','stale timer retired lease']);
console.log(JSON.stringify({baseline,mutants}));
