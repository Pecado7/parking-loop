const canvas=document.querySelector('canvas'),g=canvas.getContext('2d')

const white='#fff',ink='#263458',images={},src=f=>window.inlineAssets?.[f]||f
const colors=['#737796','#ff3036','#ffcf00','#14e4db','#67c6ff','#44ec19','#aa5529','#008e60','#ff47b4','#ff8400','#353448','#9942fe','#ff94a0','#d5d9e2','#ccab75','#1664ff']
for(let n of ['hidden_car_back','hidden_car_front','questionmark','lock_0','garage_panel_step','ice_05_01','curtain','cars23','rear23','Grass_Left','Grass_Right','booster-circle','Booster_Hammer','Extra_Track_limit_booster','gameplay-booster-icon-shuffle-medium-white','gameplay-ui-settings-icon-white','Road_Top_Corner','RoadMiddleDashes']){
 let img=images[n]=new Image();img.src=src(n+'.png')
}
const ready=n=>images[n].complete&&images[n].naturalWidth
function sprite(n,...a){if(ready(n))g.drawImage(images[n],...a)}
let s=level(+localStorage.parking819||1,+localStorage.variation||0),historyList=[],effects=[],muted=localStorage.loopMute==='1',menu=false,fast=false,clock=0,marks=localStorage.loopMarks==='1',aim=false,toast='',until=0,finished=false
let music=new Audio(src('gameplay-music-loop.mp3'));music.loop=true;music.volume=.12
function sound(n){
 if(muted)return
 let a=new Audio(src(n+'.mp3'));a.volume=.4;a.play().catch(()=>{})
}
function notice(t){toast=t;until=clock+1.35}
function shade(c,l){return 'hsl('+[350,48,207,111,275,172][c]+',85%,'+l+'%)'}
function grad(x,y,u,v,...cols){
 let p=g.createLinearGradient(x,y,u,v)
 cols.forEach((c,i)=>p.addColorStop(i/(cols.length-1),c));return p
}
function box(x,y,w,h,r,c,b,t=1){
 g.beginPath();g.roundRect(x,y,w,h,r)
 if(c){g.fillStyle=c;g.fill()}
 if(b){g.strokeStyle=b;g.lineWidth=t;g.stroke()}
}
function label(t,x,y,size,c=white,stroke=0){
 g.fillStyle=c;g.font='900 '+size+'px Arial';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
 if(stroke){g.lineWidth=stroke;g.strokeStyle=ink;g.strokeText(t,x,y)}
 g.fillText(t,x,y)
}
function button(x,y,w,t,h=208,size=20){
 box(x-w/2,y-21,w,46,15,'#243458')
 box(x-w/2,y-23,w,44,15,shade(h,32),ink,2)
 box(x-w/2+2,y-22,w-4,38,13,grad(0,y-22,0,y+16,shade(h,74),shade(h,50)),'#ffffff99',2)
 label(t,x,y-2,size,white,3)
}

// Palette observed in the supplied level 193 screenshot. Keep the catalog IDs for matching.
const palette193={1:10,10:13,13:1,15:2,2:15}
const paintId=c=>s.id===193?(palette193[c]??c):c
function car(x,y,u,a,k,hidden=false,rear=a===0?1:0){
 let c=hidden?0:paintId(u.c)
 g.save();g.translate(x,y);g.rotate(a);g.scale(k,k)
 box(-22,-20,46,50,14,'#10123077')
 if(hidden&&ready('hidden_car_back')){g.rotate(-a);sprite(a?'hidden_car_front':'hidden_car_back',-25,-27,50,54);sprite('questionmark',-6,-11,12,22);g.restore();return}
 if(u.lock&&ready('lock_0')){sprite('lock_0',-19,-21,38,42);g.restore();return}
 const sheet=rear===1?'rear23':'cars23'
 if(ready(sheet))g.drawImage(images[sheet],c%4*120,Math.floor(c/4)*128,120,128,-25,-27,50,54)
 else box(-22,-24,44,48,10,colors[c])
 if(rear>0&&rear<1&&ready('rear23')){
  g.save();g.globalAlpha*=rear
  g.drawImage(images.rear23,c%4*120,Math.floor(c/4)*128,120,128,-25,-27,50,54)
  g.restore()
 }
 g.rotate(-a)
 if(u.ice)box(-23,-24,46,48,8,'#63daff99',white,2)
 let mark=hidden?'?':u.lock?'🔒':u.key?'🔑':u.hammer?'🔨':u.roller?'⚙':u.bonus?'+':u.group?'×'+u.group:u.ice||(marks?c:'')
 if(mark!=='')label(mark,0,0,hidden?28:19,white,3)
 g.restore()
}
const gap=()=>Math.min(70,306/s.q.length),qx=i=>queueX(s,i)
const width=()=>s.track.width,height=()=>s.track.height
const rowH=()=>height()*s.K,span=()=>width()*s.cols
const halfX=()=>s.track.X,halfY=()=>s.track.Y
const rowY=i=>s.cross?(i<s.cols?260-rowH():324):292-rowH()/2
const center=i=>210+(i%s.cols-(s.cols-1)/2)*width()
const roadY=()=>292+halfY()
let extra=0,boardShift=0
function resize(){
 const H=Math.max(800,Math.min(1020,Math.round(420*window.innerHeight/window.innerWidth)||800))
 extra=H-800;boardShift=extra*.68
 const pixel=Math.min(3,Math.max(2,window.devicePixelRatio||2))
 canvas.width=Math.round(420*pixel);canvas.height=Math.round(H*pixel)
 if(canvas.style){canvas.style.width='min(100vw,'+42000/H+'dvh)';canvas.style.height='min(100dvh,'+H/4.2+'vw)'}
 g.scale(canvas.width/420,canvas.height/H)
}
resize()
window.addEventListener?.('resize',resize)
function trim(x,y,w,h,r,color,size,open=false){
 g.beginPath()
 if(open){
  g.moveTo(x+w/2-51,y+h);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r)
  g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.lineTo(x+w/2+51,y+h)
 }else g.roundRect(x,y,w,h,r)
 g.strokeStyle=color;g.lineWidth=size;g.stroke()
}
function yard(){
 box(0,0,420,800+extra,0,grad(0,0,0,800+extra,'#7b87b5','#8491bd','#7787b5'))
 g.save();g.translate(0,extra)
 let margin=210-s.q.length*gap()/2-8
 sprite('Grass_Left',0,534,margin,213);sprite('Grass_Right',420-margin,534,margin,213)
 for(let i=0;i<=s.q.length;i++)box(209+(i-s.q.length/2)*gap(),548,2,183,1,'#e2eaff77')
 g.restore()
 g.save();g.translate(0,boardShift)
 const X=halfX(),Y=halfY(),x=210-X,y=292-Y
 const red=s.hard||s.id===193||s.road.length>=s.limit
 g.lineCap='round'
 box(x-28,y-26,X*2+56,Y*2+58,83,'#3d486c')
 box(x-28,y-28,X*2+56,Y*2+56,82,grad(0,y,0,y+Y*2,'#555e81','#606a8a','#545e80'))
 box(x+27,y+27,X*2-54,Y*2-54,27,'#414967')
 trim(x-27,y-24,X*2+54,Y*2+54,81,'#313952',8,true)
 trim(x-27,y-27,X*2+54,Y*2+54,81,red?'#b83c58':'#98a6ce',7,true)
 trim(x-27,y-29,X*2+54,Y*2+54,81,red?'#ef7282':'#dde5ff',5,true)
 box(162,roadY()+25,96,12,4,'#7d8ab7')
 g.setLineDash([11,22]);trim(x,y,X*2,Y*2,54,'#e8edff55',3);g.setLineDash([])
 if(s.cross){
  box(x,266,X*2,52,0,'#596387')
  g.setLineDash([11,22]);g.beginPath();g.moveTo(x,292);g.lineTo(x+2*X,292);g.lineWidth=3;g.strokeStyle='#dfe6ff66';g.stroke();g.setLineDash([])
 }
 for(let j=0;j<=s.cols;j++){
  const xx=210+(j-s.cols/2)*width()
  for(let i=0;i<s.N;i+=s.cols)box(xx-1.25,rowY(i)-7,2.5,rowH()+14,1.2,'#c8cdec77')
 }
 for(let i=0;i<s.N;i++){
  const cx=center(i),w=width(),m=s.meta[i],top=rowY(i)
  if(m.laneColor)box(cx-w/2+3,top,w-6,rowH(),6,colors[paintId(m.laneColor)]+'44')
  for(let bottom of [false,true]){
   const yy=bottom?top+rowH()+9:top-10
   if(m.obs.includes(1)){
    box(cx-w*.4,yy-6,w*.8,12,2,'#9699aa','#272a3e',1.5)
    box(cx-w*.34,yy-3,w*.68,6,1,'#444860','#cbcad6')
   }else{
    if(m.laneColor)box(cx-w*.42,yy-8,w*.84,16,3,colors[paintId(m.laneColor)],'#202638',1.5)
    label('▼',cx,yy,13,m.laneColor?'#111a3e66':'#d5d9ef77')
   }
  }
  if(m.extra.length)label('+'+m.extra.length,cx,top+rowH()+9,12,white,3)
 }
}
function parkedY(i,j,a=s.lanes[i]){
 const u=a[j],h=height()
 let y=rowY(i)+(s.K-a.length+j+.5)*h
 // Keep the row in place until its last car has actually started to leave.
 for(const r of s.road)if(r.exit===i&&r.age<.3)y-=h*(1-smooth(r.age/.3))
 if(u.entered==null)return y
 const start=s.cross&&i>=s.cols?292:292-halfY()
 return Math.min(y,start+Math.max(0,s.time-u.entered)*410)
}
function connector(x,y,X,Y,c1,c2){
 let len=Math.hypot(X-x,Y-y)
 if(len<4)return
 g.save();g.translate(x,y);g.rotate(Math.atan2(Y-y,X-x))
 box(-4,-4,len+8,11,4,'#1b203d7d')
 box(-4,-5,len+8,10,4,grad(0,-5,0,5,'#ffffff','#ffd34a','#d89b23'),'#70431f',1.2)
 for(let [at,c] of [[0,c1],[len/2,c2]]){
  box(at,-4.5,len/2,9,0,colors[paintId(c)])
  box(at,-4,len/2,3,0,'#fff9')
 }
 for(let at of [0,len])box(at-3,-5,6,10,2,'#ffffff55')
 g.restore()
}
function roadDisplay(r){
 return trafficPose(s,r,0,extra-boardShift)
}
function fx(type,i,c,cars){
 if(type==='clear'){
  const delay=.25,spread=Math.min(.32,.065*(cars.length-1))
  effects.push({i,c,cars,time:s.time,delay,spread,end:s.time+delay+spread+.46})
 }else sound(type==='hit'?'BoxBreak':'UnitToTilePlacementStartSound')
}
function parked(i,j,a,k){
 const u=a[j],t=u.entered==null?1:smooth((s.time-u.entered)/.14)
 car(center(i),parkedY(i,j,a),u,PI*(.5+t*.5),k,j>0&&(u.h||u.box))
}
function matchWave(e,k){
 const age=s.time-e.time-e.delay,x=center(e.i),w=width(),h=height()
 if(age>=0&&!e.played){sound('lane-match');e.played=true}
 e.cars.forEach((u,j)=>{
  const t=age-e.spread*j/Math.max(1,e.cars.length-1)
  if(t<=0){parked(e.i,j,e.cars,k);return}
  if(t>=.46)return
  const y=parkedY(e.i,j,e.cars)
  const pulse=Math.sin(PI*Math.min(1,t/.2)),fade=smooth((t-.105)/.265)
  g.save()
  g.globalAlpha=.68*Math.sin(PI*t/.46)
  const radius=Math.min(w,h)*.72
  const glow=g.createRadialGradient(x,y,0,x,y,radius)
  glow.addColorStop(0,white);glow.addColorStop(.42,colors[paintId(e.c)])
  glow.addColorStop(1,colors[paintId(e.c)]+'00')
  g.fillStyle=glow;g.fillRect(x-radius,y-radius,2*radius,2*radius)
  g.globalAlpha=1-fade
  car(x,y-7*fade,u,PI,k*(1+.08*pulse-.75*fade))
  const p=smooth((t-.06)/.4)
  g.globalAlpha=Math.sin(PI*p)
  for(let n=0;n<4;n++){
   const angle=n*PI/2+.65+j*1.7,pitch=w*(.22+p*.46)
   label('✦',x+Math.cos(angle)*pitch,y+Math.sin(angle)*pitch-10*p,(n%2?10:15)*(1-.45*p),n%2?'#ffe785':white)
  }
  g.restore()
 })
}
function draw(){
 yard()
 effects=effects.filter(e=>s.time<e.end)
 let won=!remaining(s)&&!effects.length,blocked=stuck(s)&&!effects.length
 if(won&&!finished){finished=true;sound('Success-Complete')}
 if(!won)finished=false
 let h=height(),w=width(),k=Math.min(h/48,w/48,1.2)
 for(let i=0;i<s.N;i++){
  let x=center(i),a=s.lanes[i],m=s.meta[i],top=rowY(i),mid=top+rowH()/2
  const wave=effects.find(e=>e.i===i)
  g.save()
  if(wave)g.globalAlpha=smooth(1-(wave.end-s.time)/.34)
  a.forEach((u,j)=>parked(i,j,a,k))
  if(!available(s,i)){
   box(x-w/2+2,top+1,w-4,rowH()-2,9,m.ice?'#73dcffaa':'#252d4d',colors[m.lock]||white,2)
   if(m.lock){
    for(let p=0;p<14;p++)sprite('garage_panel_step',x-w/2+4,top+4+p*(rowH()-8)/14,w-8,(rowH()-8)/14+1)
    box(x-w/2+3,top+2,w-6,rowH()-4,7,'#503ca099')
    car(x,mid-9,{c:m.lock},0,Math.min(k,.85))
    sprite('lock_0',x-9,mid+14,18,21)
   }else{
    if(m.ice||m.cover)sprite(m.ice?'ice_05_01':'curtain',x-w/2+2,top,w-4,rowH())
    label(m.closed?'✕':m.ice?'❄'+m.ice:'×'+m.cover,x,mid,17,colors[m.color]||white,3)
   }
  }
  g.restore()
  if(aim&&a.length&&available(s,i))box(x-w/2+1,top,w-2,rowH(),10,'#ffdc3c26','#ffe554',3)
 }
 for(let e of effects)matchWave(e,k)
 g.restore()
 g.save();g.translate(0,extra)
 let coords=new Map(),visible=s.q.flat()
 const waiting=s.q.map((_,i)=>s.road.filter(r=>r.waiting&&r.col===i))
 const shift=s.q.map((_,i)=>waiting[i].length+s.road.reduce((v,r)=>r.col===i&&!r.waiting?Math.max(v,1-smooth((r.age-.07)/.29)):v,0))
 s.q.forEach((a,i)=>a.slice(0,3).forEach((u,j)=>coords.set(u.pos,[qx(i),565+54*(j+shift[i]),u])))
 g.save();g.beginPath();g.rect(0,525,420,202);g.clip()
 for(let i=0;i<s.q.length;i++){
  const x=qx(i)
  waiting[i].slice(0,3).forEach((u,j)=>car(x,565+54*(j+shift[i]-waiting[i].length),u,0,Math.min((gap()-4)/50,j?.96:1.06)))
  s.q[i].slice(0,3).forEach((u,j)=>car(x,coords.get(u.pos)[1],u,0,Math.min((gap()-4)/50,j?.96:1.06),j>0&&u.h))
  if(s.q[i].length>3)label('+'+(s.q[i].length-3),x+gap()*.3,701,13,white,3)
 }
 for(let u of visible)if(u.link){
  let from=coords.get(u.pos),to=coords.get(u.link)
  if(from&&to)connector(from[0],from[1],to[0],to[1],from[2].h&&from[1]>565?0:u.c,to[2].h&&to[1]>565?0:to[2].c)
  else if(from||to){let [x,y]=from||to;label('⛓',x,y,19,white,3)}
 }
 g.restore();g.restore()
 g.save();g.translate(0,boardShift)
 for(let r of s.road){
  if(r.waiting&&r.col!=null)continue
  const [x,y,a]=roadDisplay(r)
  const queue=r.col!=null,t=smooth(r.age/r.duration)
  const initial=queue?Math.min((gap()-4)/50,1.06):k
  car(x,y,r,a,initial+(s.track.scale-initial)*t,false,queue?1-smooth((r.age-.04)/.2):0)
 }
 for(let r of s.road)if(r.link&&r.col!=null&&!r.waiting&&r.age<.16){
  const mate=s.road.find(t=>t.from===r.link&&t.col!=null)
  if(mate&&!mate.waiting){
   let [x,y]=roadDisplay(r),[X,Y]=roadDisplay(mate)
   g.globalAlpha=1-r.age/.16;connector(x,y,X,Y,r.c,mate.c);g.globalAlpha=1
  }
 }
 const sx=210+halfX()-16,sy=roadY()+20
 g.save();g.translate(sx,sy);g.rotate(.24)
 box(-10,6,20,28,9,'#343955','#101428',3)
 box(-31,-21,62,43,10,'#555e80','#13162b',3)
 label(s.road.length+'/'+s.limit,0,1,21,s.road.length>=s.limit?'#ff6656':white,3);g.restore()
 g.restore()
 sprite('booster-circle',12,10,48,48);sprite('gameplay-ui-settings-icon-white',22,20,28,28)
 label('Уровень '+s.id,210,38+extra*.22,24,white,4)
 if(s.hard)label(s.hard===1?'Сложный':'Очень сложный',210,63+extra*.22,13,'#ffcf66',3)
 label('↻',383,34,35,white,4)
 g.save();g.translate(0,extra)
 if(aim||clock<until||s.id===1&&!s.road.length&&!won&&!historyList.length){
  box(55,478,274,39,15,'#213453ed')
  label(aim?'Выбери ряд для молотка':clock<until?toast:'Нажми на машину внизу',192,498,16)
 }
 box(0,731,420,69,0,grad(0,731,0,800,'#004386','#087ace','#0056ab'),'#c8e6ff',3)
 for(let i=0;i<4;i++){
  let x=60+100*i
  box(x-35,723,70,70,35,'#162f54')
  box(x-34,720,68,68,34,'#2d84da','#ebf8ff',3)
  sprite('booster-circle',x-32,722,64,64)
  if(!i)label('↶',x,755,36,white,3)
  else sprite(['','Extra_Track_limit_booster','Booster_Hammer','gameplay-booster-icon-shuffle-medium-white'][i],x-22,732,44,44)
  if(i){box(x+13,764,23,23,12,'#62ce31','#2e6c23',1.5);label('∞',x+24,775,18,white,2)}
 }
 g.restore()
 if(menu||won||blocked){
  box(0,0,420,800+extra,0,'#142345aa');g.save();g.translate(0,extra/2)
  box(29,170,362,456,30,'#415589','#d6eaff',5)
  label(won?'Отлично!':blocked?'Пробка!':'Настройки',210,216,29,white,4)
  let lines=won?['Все машины разобраны','Уровень '+s.id+' пройден']:blocked?['На кольце нет места.','Добавь место или отмени ход.']:['Нажми на машину внизу. Она заедет','в ряд своего цвета и вытолкнет','крайнюю машину на кольцо.','Собери полный одноцветный ряд.']
  lines.forEach((l,i)=>label(l,210,264+i*24,16))
  if(!won&&!blocked){
   button(132,390,136,muted?'Без звука':'Звук ✓',2,16);button(288,390,136,marks?'Цифры ✓':'Цифры',2,16)
   button(132,451,136,fast?'Скорость ×2':'Скорость ×1',4,15)
   button(288,451,136,'Уровень '+s.id,4,15)
   button(210,510,292,'Вариант '+(s.variant+1)+' из '+byId.get(s.id).length,2,16)
  }
  if(blocked){button(210,424,230,'Отменить ход',2);button(210,492,230,'Заново',4)}
  button(210,570,250,won?'Дальше':blocked?'+ Место':'Играть',3)
  label('Версия '+GAME_VERSION,210,608,15,'#e1eeff');g.restore()
 }
}
function reset(id,v=0){
 s=level(id,v);localStorage.parking819=s.id;localStorage.variation=v
 historyList=[];effects=[];menu=aim=false;until=0
}
function undo(){if(historyList.length){s=JSON.parse(historyList.pop());effects=[]}aim=false}
function tap(x,y){
 if(effects.length&&(!remaining(s)||stuck(s)))return
 if(!muted&&music.paused)music.play().catch(()=>{})
 if(!remaining(s)||stuck(s)||menu){
  y-=extra/2
  if(Math.abs(y-570)<29&&Math.abs(x-210)<130){
   if(!remaining(s))reset(ids[(ids.indexOf(s.id)+1)%ids.length])
   else if(stuck(s))s.limit++
   menu=false
  }else if(stuck(s)){
   if(Math.abs(y-424)<26)undo()
   if(Math.abs(y-492)<26)reset(s.id,s.variant)
  }else if(menu){
   if(Math.abs(y-390)<26){
    if(x<210){muted=!muted;localStorage.loopMute=+muted;if(muted)music.pause();else music.play().catch(()=>{})}
    else{marks=!marks;localStorage.loopMarks=+marks}
   }else if(Math.abs(y-451)<26){
    if(x<210)fast=!fast
    else{let id=+prompt('Номер уровня',s.id);if(byId.has(id))reset(id);else if(id)alert('В каталоге нет такого номера')}
   }else if(Math.abs(y-510)<25&&byId.get(s.id).length>1)reset(s.id,(s.variant+1)%byId.get(s.id).length)
  }
  return
 }
 if(y<67){
  if(x<78)menu=true
  if(x>346)reset(s.id,s.variant)
  return
 }
 let old=JSON.stringify(s)
 if(y>=720+extra){
  if(x<110)undo()
  else if(x<210){s.limit++;notice('Мест на кольце: '+s.limit)}
  else if(x<310)aim=!aim
  else{historyList.push(old);shuffle(s);sound('BoxBreak');notice('Очередь перемешана')}
 }else if(aim){
  y-=boardShift
  let i=Math.floor((x-210+span()/2)/width())+(s.cross&&y>292?s.cols:0)
  if(Math.abs(x-210)>=span()/2)return
  if(y>=rowY(i)-9&&y<=rowY(i)+rowH()+9&&hammer(s,i,fx)){historyList.push(old);aim=false}
  else aim=false
 }else if(y>525+extra){
  let i=Math.floor((x-210)/gap()+s.q.length/2)
  if(i<0||i>=s.q.length)return
  if(send(s,i,fx)){historyList.push(old);sound('CarPick_S3C3')}
  else{sound('UnselectableCar_1');let n=group(s,i).length;notice(n>1?'Для сцепки нужно мест: '+n:s.road.length>=s.limit?'Кольцо заполнено':'Машина пока недоступна')}
 }
}
canvas.onpointerdown=e=>{
 let rect=canvas.getBoundingClientRect()
 tap((e.clientX-rect.left)*420/rect.width,(e.clientY-rect.top)*(800+extra)/rect.height)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)music.pause()})
let last=0
function frame(now){
 let dt=Math.min(.05,(now-last)/1000)*(fast?2:1);last=now
 if(!menu&&(!stuck(s)||effects.length)){clock+=dt;step(s,dt,fx)}
 draw();requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
