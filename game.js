'use strict'
const GAME_VERSION='2.5'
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
 const slots=l.pf.sd.slice().sort((a,b)=>(b.p?.y||0)-(a.p?.y||0)||(a.p?.x||0)-(b.p?.x||0))
 const row=a=>(a.se||[]).slice(0,K).reverse().map(e=>({c:e.c,h:e.h,key:e.k,box:e.bx,cover:e.coc}))
 const lanes=slots.map(row)
 const meta=slots.map(a=>({lock:a.t?a.lc:0,ice:a.ic||0,obs:a.sot||[],extra:(a.elv||[]).map(row),cover:a.cd?.v||0,color:a.cd?.coc}))
 meta.forEach((m,i)=>{if(m.obs.includes(2))m.laneColor=lanes[i][0]?.c})
 const q=Array.from({length:Math.max(l.ui.c.length,...l.ui.u.map(u=>(u.p?.x||0)+1))},()=>[])
 for(let u of l.ui.u){
  const x=u.p?.x||0,y=u.p?.y||0
  q[x].push({c:u.co||0,y,h:u.h,ice:u.ic||0,lock:u.l,group:u.sg,hammer:u.ha,roller:u.rr,bonus:u.bl,cover:u.coc,
   pos:x+','+y,link:u.cn?(u.cn.x||0)+','+(u.cn.y||0):null})
 }
 for(let a of q)a.sort((a,b)=>b.y-a.y)
 let s={id,variant,K,N:lanes.length,lanes,q,meta,road:[],limit:l.pf.tl||5,done:0,hard:l.ld||0,released:[],time:0}
 s.cross=!!l.pf.ic;s.cols=s.cross?s.N/2:s.N
 s.track=makeTrack(s)
 s.total=remaining(s);return s
}
function remaining(s){return s.road.length+s.q.flat().length+s.lanes.flat().length+s.meta.reduce((n,m)=>n+m.extra.flat().length,0)}
const PI=Math.PI,R=54,B=R*PI/2
function makeTrack(s){
 const width=Math.min(53,278/s.cols,Math.max(44,312/s.K))
 const height=Math.min(46,width*.94,(s.cross?115:292)/s.K)
 const X=width*s.cols/2+39,Y=height*s.K*(s.cross?1:.5)+(s.cross?72:52)
 const dx=X-R,dy=Y-R,length=4*(dx+dy+B)
 const scale=Math.min(1.02,width/46,height/44)
 return {width,height,X,Y,length,scale,speed:Math.min(370,length/2.85),segments:[dx,B,2*dy,B,2*dx,B,2*dy,B,dx]}
}
function path(track,d){
 d=(d%track.length+track.length)%track.length
 let x=210,y=292+track.Y,a=PI
 for(let l of track.segments){
  let t=Math.min(d,l)
  if(l===B){x+=R*(Math.sin(a+t/R)-Math.sin(a));y-=R*(Math.cos(a+t/R)-Math.cos(a));a+=t/R}
  else{x+=t*Math.cos(a);y+=t*Math.sin(a)}
  if(d<=l)break
  d-=l
 }
 return [x,y,a+PI/2]
}
const laneX=(s,i)=>210+(i%s.cols-(s.cols-1)/2)*s.track.width
function roadPosition(s,r,travel=0){
 const {length,X}=s.track
 let d=r.d+travel
 if(r.middle){
  if(d<2*X)return [210-X+d,292,PI/2]
  d=length*.75+d-2*X
 }
 return path(s.track,d)
}
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const queueX=(s,i)=>210+(i-(s.q.length-1)/2)*Math.min(70,306/s.q.length)
// Reserve the position the car will reach at the end of the turn.
function departure(s,r){
 const {speed,length,Y}=s.track
 const queue=r.col!=null
 r.duration=queue?.31+Math.hypot(273-Y,queueX(s,r.col)-210)/430:.34
 r.join=r.d+32
 r.d=r.join-speed*r.duration
 if(!r.middle)r.d=(r.d+length)%length
 return r
}
function trafficPose(s,r,travel=0,offset=0){
 const {Y,speed,height}=s.track
 const age=r.age+travel/speed
 if(!(age<r.duration))return roadPosition(s,r,travel)
 const queue=r.col!=null
 const x0=queue?queueX(s,r.col):laneX(s,r.exit)
 const bottom=s.cross?(r.exit<s.cols?260:324+s.K*height):292+s.K*height/2
 const y0=queue?565+offset:bottom-height/2
 const [x3,y3,a]=roadPosition(s,{middle:r.middle,d:r.join})
 // Straighten before steering into the loop. End with the road's tangent and speed.
 const turn=queue?.19:r.duration
 const lead=r.duration-turn
 if(age<lead){
  const p=age/lead,dx=210-x0,dy=y3+40-y0
  const v=Math.min(1.5,240*lead/-dy)
  const y=y0+dy*p*p*(3-v+(v-2)*p)
  const lateral=p**3*(10-15*p+6*p*p)
  return [x0+dx*lateral,y,Math.atan2(dx*30*p*(1-p)**2,-dy*(6-2*v+3*(v-2)*p))]
 }
 const u=(age-lead)/turn
 const p=queue?u:u*(.45+.55*u),t=1-p
 const x=queue?210:x0,y=queue?y3+40:y0
 const y1=y+(queue?-Math.min(240,1.5*(y0-y)/lead)*turn/3:24)
 const handle=speed*turn/(queue?3:4.65)
 const x2=x3-Math.sin(a)*handle,y2=y3+Math.cos(a)*handle
 const dx=2*t*p*(x2-x)+p*p*(x3-x2),dy=t*t*(y1-y)+2*t*p*(y2-y1)+p*p*(y3-y2)
 return [x*t*t*(1+2*p)+3*t*p*p*x2+p**3*x3,y*t**3+3*t*t*p*y1+3*t*p*p*y2+p**3*y3,
  !queue&&p===0?PI:Math.atan2(dx,-dy)]
}
function exitLane(s,i,r){
 r.exitCell=s.K-1
 r.exit=i;r.age=0;r.col=null;r.middle=s.cross&&i<s.cols;r.waiting=true
 r.d=r.middle?s.track.X+laneX(s,i)-210:(s.track.length+210-laneX(s,i))%s.track.length
 departure(s,r)
}
// At equal speed, cars on one loop keep their separation indefinitely.
// At a fork, check both the crossing and the gap at the far junction.
function canMerge(s,r){
 const {length,X,scale}=s.track
 const gap=84*scale
 for(const other of s.road){
  if(other===r||other.waiting)continue
  if(!r.middle&&!other.middle){
   const diff=Math.abs(other.d-r.d)
   if(Math.min(diff,length-diff)<gap)return false
   if(Math.min(diff,length-diff)>260&&r.age>=r.duration&&other.age>=other.duration)continue
  }
  const until=Math.max(r.middle?2*X-r.d:0,other.middle?2*X-other.d:0,
   (r.duration-r.age)*s.track.speed,(other.duration-other.age)*s.track.speed)+gap
  for(let t=0;t<=until;t+=4){
   const [x,y]=trafficPose(s,r,t),[u,v]=trafficPose(s,other,t)
   if((x-u)**2+(y-v)**2<(78*scale)**2)return false
  }
 }
 return true
}

function available(s,i){
 const m=s.meta[i]
 return !m.ice&&!m.lock&&!m.cover&&!m.closed
}
function target(s,c){
 const match=s.lanes.findIndex((a,i)=>available(s,i)&&a[0]?.c===c)
 if(match>=0)return match
 const reserved=s.meta.some(m=>!m.closed&&m.laneColor===c)
 return s.lanes.findIndex((a,i)=>!a.length&&available(s,i)&&(reserved?s.meta[i].laneColor===c:!s.meta[i].laneColor))
}
// Opening a garage can expose a colour that already owns an open row.
// Count cars still in play against all rows that would need that colour.
function resolveGate(s,i){
 const row=s.lanes[i]
 if(row.length<2)return
 const cars=[...s.road,...s.q.flat().filter(u=>!special(u)),...s.lanes.flat(),...s.meta.flatMap(m=>m.extra.flat())]
 function surplus(c){
  let gates=1
  s.lanes.forEach((a,j)=>{if(j!==i&&a[0]?.c===c)gates++})
  return cars.filter(u=>u.c===c).length-gates*s.K
 }
 let best=surplus(row[0].c),swap=0
 if(best>=0)return
 for(let j=row.length-1;j>0;j--){
  if(row[j].c===row[0].c)continue
  let score=surplus(row[j].c)
  if(score>best){best=score;swap=j}
  if(best>=0)break
 }
 if(swap)[row[0].c,row[swap].c]=[row[swap].c,row[0].c]
}
function autoResolve(s){
 if(s.q.some(q=>q.length)||s.road.length>=s.limit||s.road.some(r=>target(s,r.c)>=0))return
 const board=JSON.stringify([s.lanes.map(a=>a.map(u=>u.c)),s.road.map(r=>r.c).sort(),s.meta.map(m=>m.extra.length)])
 if(s.released.includes(board))return
 let drain=-1,source=-1
 for(let i=0;i<s.N;i++){
  const a=s.lanes[i]
  if(!a.length||!available(s,i))continue
  const c=a.at(-1).c
  const dest=target(s,c)
  if(dest>=0&&dest!==i){source=i;break}
  if(drain<0&&(a.some(u=>u.c!==a[0].c)||(a.length===1&&s.road.length)))drain=i
 }
 if(source<0)source=drain
 if(source<0)return
 s.released.push(board)
 eject(s,source)
}
function eject(s,i){
 const u=s.lanes[i].pop()
 if(u.key)key(s)
 let r={c:u.c}
 exitLane(s,i,r)
 s.road.push(r)
}
function unlock(s,c){
 for(let [i,m] of s.meta.entries()){
  const wasOpen=available(s,i)
  if(m.lock===c)m.lock=0
  if(m.color===c)m.cover=Math.max(0,m.cover-1)
  m.ice=Math.max(0,m.ice-1)
  if(!wasOpen&&available(s,i))resolveGate(s,i)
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
 const m=s.meta[i]
 s.lanes[i]=m.extra.shift()||[]
 if(s.lanes[i].length)resolveGate(s,i)
 else if(m.obs.includes(1))m.closed=true
 s.done++;unlock(s,c);fx('clear',i,c,a)
}
function hammer(s,i,fx=()=>{}){
 if(!s.lanes[i]?.length||!available(s,i)||s.road.length>=s.limit||s.lanes[i].some(u=>u.box))return false
 eject(s,i);fx('hit',i,s.road.at(-1).c);return true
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
 const offsets=s.q.map(()=>0)
 const batch=cols.map(j=>s.q[j][offsets[j]++])
 if(!cols.length||s.road.length+batch.filter(u=>!special(u)).length>s.limit)return false
 for(let col of cols){
  let u=s.q[col].shift()
  if(special(u)){
   if(u.hammer||u.roller){
    let j=s.lanes.findIndex((a,index)=>a.length&&available(s,index))
    if(j>=0)hammer(s,j,fx)
   }else s.limit++
   continue
  }
  s.road.push(departure(s,{c:u.c,d:0,col,age:0,waiting:true,from:u.pos,link:u.link}))
 }
 return true
}
function step(s,dt,fx=()=>{}){
 // Short steps keep the order of merges and parking events at double speed.
 while(dt>1e-9){
  const tick=Math.min(dt,1/60)
  traffic(s,tick,fx)
  dt-=tick
 }
 autoResolve(s)
}
function traffic(s,dt,fx){
 const {length,X,speed}=s.track
 s.time+=dt
 for(let r of s.road)if(r.waiting&&canMerge(s,r))r.waiting=false
 const forks=[]
 for(let r of [...s.road]){
  if(r.waiting)continue
  let prev=r.d
  r.age+=dt;r.d+=dt*speed
  let i=target(s,r.c)
  if(i>=0&&!(r.age<r.duration)){
   const lower=s.cross&&i>=s.cols
   if(lower&&!r.middle&&prev<length/4&&r.d>=length/4)forks.push(r)
   let at=(lower?X:length/2)+laneX(s,i)-210
   if(!!r.middle===lower&&prev<at&&r.d>=at){
    let a=s.lanes[i],c=r.c
    a.unshift({c,entered:s.time})
    if(a.length>s.K){
     let out=a.pop()
     if(out.key)key(s)
     r.c=out.c;exitLane(s,i,r)
    }else s.road.splice(s.road.indexOf(r),1)
    fx('in',i,c)
    if(a.length===s.K&&a.every(t=>t.c===c))clear(s,i,fx)
   }
  }
  if(r.middle&&r.d>=2*X){r.d=length*.75+r.d-2*X;r.middle=false}
  if(r.d>=length)r.d-=length
 }
 for(const r of forks){
  const prev=r.d
  r.middle=true;r.d-=length/4
  if(!canMerge(s,r)){r.middle=false;r.d=prev}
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
if(typeof module!=='undefined')module.exports={level,step,send,target,remaining,ids,levels,byId,hammer,stuck,group,shuffle,roadPosition}


