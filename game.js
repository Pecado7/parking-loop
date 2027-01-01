'use strict'
const levels=typeof catalog==='undefined'?require('./levels'):catalog
const byId=new Map()
for(const l of levels){
 if(!byId.has(l.li))byId.set(l.li,[])
 byId.get(l.li).push(l)
}
const ids=[...byId.keys()].sort((a,b)=>a-b)
function level(id,variant=0){
 if(!byId.has(id))id=ids.find(i=>i>=id)||1
 const l=byId.get(id)[variant]||byId.get(id)[0],K=l.pf.cp
 const slots=l.pf.sd.slice().sort((a,b)=>(a.p?.x||0)-(b.p?.x||0))
 const row=a=>(a.se||[]).slice(0,K).reverse().map(e=>({c:e.c,h:e.h,key:e.k,box:e.bx,cover:e.coc}))
 const lanes=slots.map(row)
 const meta=slots.map(a=>({lock:a.t?a.lc:0,ice:a.ic||0,obs:a.sot||[],extra:(a.elv||[]).map(row),cover:a.cd?.v||0,color:a.cd?.coc}))
 const q=Array.from({length:Math.max(l.ui.c.length,...l.ui.u.map(u=>(u.p?.x||0)+1))},()=>[])
 for(let u of l.ui.u){
  const x=u.p?.x||0,y=u.p?.y||0
  q[x].push({c:u.co||0,y,h:u.h,ice:u.ic||0,lock:u.l,group:u.sg,hammer:u.ha,roller:u.rr,bonus:u.bl,cover:u.coc,
   pos:x+','+y,link:u.cn?(u.cn.x||0)+','+(u.cn.y||0):null})
 }
 for(let a of q)a.sort((a,b)=>b.y-a.y)
 let s={id,variant,K,N:lanes.length,lanes,q,meta,road:[],limit:l.pf.tl||5,done:0,hard:l.ld||0,released:[],time:0}
 s.total=remaining(s);return s
}
function remaining(s){return s.road.length+s.q.flat().length+s.lanes.flat().length+s.meta.reduce((n,m)=>n+m.extra.flat().length,0)}
const PI=Math.PI,R=54,B=R*PI/2,L=4*B+4*105+2*268,topStart=105+2*B+268
function path(d){
 d=(d%L+L)%L
 let x=210,y=480,a=PI
 for(let l of [105,B,268,B,210,B,268,B,105]){
  let t=Math.min(d,l)
  if(l===B){x+=R*(Math.sin(a+t/R)-Math.sin(a));y-=R*(Math.cos(a+t/R)-Math.cos(a));a+=t/R}
  else{x+=t*Math.cos(a);y+=t*Math.sin(a)}
  if(d<=l)break
  d-=l
 }
 return [x,y,a+PI/2]
}
const laneX=(s,i)=>210+(i-(s.N-1)/2)*232/s.N

function available(s,i){
 const m=s.meta[i]
 return !m.ice&&!m.lock&&!m.cover&&!m.obs.includes(1)
}
function target(s,c){
 let match=s.lanes.findIndex((a,i)=>available(s,i)&&a[0]?.c===c)
 if(match>=0)return match
 return s.lanes.findIndex((a,i)=>!a.length&&available(s,i))
}
function unlock(s,c){
 for(let m of s.meta){
  if(m.lock===c)m.lock=0
  if(m.color===c)m.cover=Math.max(0,m.cover-1)
  m.ice=Math.max(0,m.ice-1)
 }
 for(let u of s.q.flat())u.ice=Math.max(0,u.ice-1)
}
function key(s){
 let u=s.q.flat().filter(a=>a.lock).sort((a,b)=>b.y-a.y)[0]
 if(u)s.q=s.q.map(a=>a.filter(t=>t!==u))
}
function clear(s,i,fx){
 let a=s.lanes[i],c=a[0]?.c
 if(!a.length)return
 for(let u of a)if(u.key)key(s)
 s.lanes[i]=s.meta[i].extra.shift()||[]
 s.done++;unlock(s,c);fx('clear',i,c)
 for(let j of [i-1,i+1])if(s.meta[j])s.meta[j].obs=s.meta[j].obs.filter(x=>x!==1)
}
function hammer(s,i,fx=()=>{}){
 if(!s.lanes[i]?.length)return false
 // Pull the other cars of this colour out of the board and queue.
 let c=s.lanes[i][0].c
 for(let j=0;j<s.N;j++){
  let a=s.lanes[j]
  for(let u of a)if(u.c===c&&u.key)key(s)
  s.lanes[j]=a.filter(u=>u.c!==c)
  let m=s.meta[j]
  m.extra=m.extra.map(row=>row.filter(u=>u.c!==c)).filter(row=>row.length)
  if(!s.lanes[j].length)s.lanes[j]=m.extra.shift()||[]
  if(i===j){m.lock=m.ice=m.cover=0;m.obs=[]}
  if(Math.abs(i-j)===1)m.obs=m.obs.filter(x=>x!==1)
 }
 s.q=s.q.map(a=>a.filter(u=>u.c!==c||special(u)))
 s.road=s.road.filter(r=>r.c!==c)
 s.done++;unlock(s,c);fx('clear',i,c);return true
}
function special(u){return u.lock||u.group||u.hammer||u.roller||u.bonus}
function group(s,i){
 let a=[s.q[i]?.[0]],all=s.q.flat()
 for(let u of a){
  if(!u||u.ice||u.lock)return []
  for(let v of all)if(v!==u&&(v.pos===u.link||v.link===u.pos)){
   if(!a.includes(v))a.push(v)
  }
 }
 let cols=[]
 for(let [col,q] of s.q.entries()){
  let n=q.filter(v=>a.includes(v)).length
  if(q.slice(0,n).some(v=>!a.includes(v)))return []
  for(let j=0;j<n;j++)cols.push(col)
 }
 return cols.sort((x,y)=>(y===i)-(x===i))
}
function send(s,i,fx=()=>{}){
 let cols=group(s,i)
 if(!cols.length||s.road.length+cols.filter(j=>!special(s.q[j][0])).length>s.limit)return false
 for(let col of cols){
  let u=s.q[col].shift()
  if(special(u)){
   if(u.hammer||u.roller){
    let j=s.lanes.findIndex(a=>a.length)
    if(j>=0)hammer(s,j,fx)
   }else s.limit++
   continue
  }
  let d=Math.min(0,...s.road.map(r=>r.d<55?r.d-58:0))
  s.road.push({c:u.c,d,col,age:0})
 }
 return true
}
function step(s,dt,fx=()=>{}){
 s.time+=dt
 for(let r of [...s.road]){
  let prev=r.d
  r.age+=dt;r.d+=dt*390
  let i=target(s,r.c)
  if(i>=0){
   let at=topStart+laneX(s,i)-105
   if(prev<at&&r.d>=at){
    let a=s.lanes[i],c=r.c
    a.unshift({c})
    if(a.length>s.K){
     let out=a.pop()
     if(out.key)key(s)
     r.c=out.c;r.d=L+210-laneX(s,i);r.col=null;r.age=0;r.exit=i
    }else s.road.splice(s.road.indexOf(r),1)
    fx('in',i,c)
    if(a.length===s.K&&a.every(t=>t.c===c))clear(s,i,fx)
   }
  }
  if(r.d>=L+160)r.d-=L
 }
}
function shuffle(s){
 let cars=s.q.flat().filter(u=>!special(u))
 for(let n=cars.length-1;n>0;n--){
  let j=Math.floor(Math.random()*(n+1))
  ;[cars[n].c,cars[j].c]=[cars[j].c,cars[n].c]
 }
}
function stuck(s){
 return s.road.length>=s.limit&&s.road.every(r=>target(s,r.c)<0)
}
if(typeof module!=='undefined')module.exports={level,step,send,target,remaining,ids,levels,byId,hammer,stuck,group,shuffle}


