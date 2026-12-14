import assert from 'node:assert/strict';
const initial={online:true,last:0,owner:0,pending:0,fence:0};
const key=s=>JSON.stringify(s);
function explore(mut='none'){
  const q=[initial],seen=new Set([key(initial)]);let edges=0,staleRelease=0,stalePublish=0,staleWrite=0;
  for(let i=0;i<q.length;i++){
    const s=q[i];let violation;
    const add=(kind,token,f)=>{
      const n=structuredClone(s);f(n);edges++;
      if(n.fence<s.fence)violation='resource fence regressed';
      if(kind==='release'&&s.owner!==token&&n.owner!==s.owner)violation='stale release retired current owner';
      if(kind==='write'&&token<s.fence)violation='stale write accepted';
      const k=key(n);if(!seen.has(k)){seen.add(k);q.push(n);}
    };
    if(s.online){
      add('crash',0,n=>{n.online=false;});
      if(!s.owner&&s.last<3)add('acquire',0,n=>{n.owner=++n.last;});
      if(s.owner){
        add('expire',s.owner,n=>{n.owner=0;});
        add('request',s.owner,n=>{n.pending|=1<<(s.owner-1);});
      }
      for(let t=1;t<=s.last;t++){
        if(t===s.owner||mut==='stale-release'&&s.owner)add('release',t,n=>{n.owner=0;});
        else if(s.owner)staleRelease++;
      }
    }else add('restart',0,n=>{n.online=true;});
    for(let t=1;t<=s.last;t++){
      if(s.pending&(1<<(t-1))){
        if(t>=s.fence||mut==='regress-publish')add('deliver',t,n=>{n.fence=t;});
        else stalePublish++;
      }
      if(s.fence>0&&(t===s.fence||mut==='stale-write'&&t<s.fence))add('write',t,()=>{});
      else if(t<s.fence)staleWrite++;
    }
    if(violation)return {violation};
  }
  return {states:q.length,edges,staleRelease,stalePublish,staleWrite};
}
const baseline=explore();
assert.ok(!baseline.violation&&baseline.staleRelease&&baseline.stalePublish&&baseline.staleWrite);
const mutants=['stale-release','regress-publish','stale-write'].map(m=>explore(m).violation);
assert.deepEqual(mutants,['stale release retired current owner','resource fence regressed','stale write accepted']);
console.log(JSON.stringify({baseline,mutants}));
