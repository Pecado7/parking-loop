const canvas=document.querySelector('canvas'),g=canvas.getContext('2d')
g.scale(2,2)
const white='#fff',ink='#263458',images={},src=f=>window.inlineAssets?.[f]||f
const colors=['#737796','#ff3036','#ffcf00','#14e4db','#67c6ff','#44ec19','#aa5529','#008e60','#ff47b4','#ff8400','#353448','#9942fe','#ff94a0','#d5d9e2','#ccab75','#1664ff']
for(let n of ['hidden_car_back','hidden_car_front','questionmark','lock_0','garage_panel_step','ice_05_01','curtain','cars','Grass_Left','Grass_Right','booster-circle','Booster_Hammer','Extra_Track_limit_booster','gameplay-booster-icon-shuffle-medium-white','gameplay-ui-settings-icon-white','Road_Top_Corner','RoadMiddleDashes']){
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

function car(x,y,u,a,k,hidden=false){
 let c=hidden?0:u.c
 g.save();g.translate(x,y);g.rotate(a);g.scale(k,k)
 box(-22,-23,46,54,12,'#10123055')
 if(hidden&&ready('hidden_car_back')){g.rotate(-a);sprite(a?'hidden_car_front':'hidden_car_back',-25,-27,50,54);sprite('questionmark',-6,-11,12,22);g.restore();return}
 if(u.lock&&ready('lock_0')){sprite('lock_0',-19,-21,38,42);g.restore();return}
 if(ready('cars'))g.drawImage(images.cars,c%4*120,Math.floor(c/4)*128,120,128,-25,-27,50,54)
 else box(-22,-24,44,48,10,colors[c])
 g.rotate(-a)
 if(u.ice)box(-23,-24,46,48,8,'#63daff99',white,2)
 let mark=hidden?'?':u.lock?'🔒':u.key?'🔑':u.hammer?'🔨':u.roller?'⚙':u.bonus?'+':u.group?'×'+u.group:u.ice||(marks?c:'')
 if(mark!=='')label(mark,0,0,hidden?28:19,white,3)
 g.restore()
}
const gap=()=>Math.min(70,294/s.q.length),qx=i=>210+(i-(s.q.length-1)/2)*gap()
const width=()=>232/s.cols,rowY=i=>s.cross&&i>=s.cols?321:145,rowH=()=>s.cross?118:294,height=()=>Math.min(rowH()/s.K,width()*1.22,74)
function yard(){
 box(0,0,420,800,0,grad(0,0,0,800,'#7b88b6','#8d9cc9','#7483b4'))
 let margin=210-s.q.length*gap()/2-9
 sprite('Grass_Left',0,538,margin,218)
 sprite('Grass_Right',420-margin,538,margin,218)
 box(19,75,382,444,96,'#59688f')
 box(21,71,378,438,82,'#596387','#dce3ff',7)
 box(26,76,368,428,78,null,'#414d71',3)
 for(let i=0;i<4;i++){
  g.save();g.translate(i===0||i===3?399:21,i<2?71:509);g.scale(i===0||i===3?1:-1,i<2?1:-1)
  sprite('Road_Top_Corner',-87,0,87,86);g.restore()
 }
 g.setLineDash([14,18]);box(51,104,318,376,54,null,'#dfe6ff66',3);g.setLineDash([])
 box(80,133,260,320,28,'#3b4563','#727da4',2)
 box(85,138,250,308,24,grad(0,137,0,446,'#353e5c','#4f5b7f'))
 if(s.cross){
  box(50,265,320,54,0,'#596387')
  g.setLineDash([14,18]);g.beginPath();g.moveTo(52,292);g.lineTo(368,292);g.lineWidth=2;g.strokeStyle='#dfe6ff66';g.stroke();g.setLineDash([])
 }
 for(let i=0;i<s.N;i++){
  let x=laneX(s,i),w=width(),m=s.meta[i],y=rowY(i)
  box(x-w/2+1,y,w-2,rowH(),9,m.laneColor?colors[m.laneColor]+'88':'#232f5055',colors[m.laneColor]||'#e6edff66',1.5)
  for(let j=0;j<s.K;j++)box(x-w/2+5,y+(j+.5)*height()-1,w-10,2,1,'#ffffff38')
  if(m.obs.includes(1))box(x-w/2+3,y-4,w-6,5,2,'#ffab26')
  label('▼',x,y-6,10,m.lock?colors[m.lock]:'#cdd4ed')
  if(m.extra.length)label('+'+m.extra.length,x,y+rowH()+7,13,white,3)
 }
 for(let i=0;i<s.q.length;i++){
  let x=qx(i),w=gap()-6
  box(x-w/2,534,w,181,15,'#62729e','#a7b4dc',2)
  box(x-w/2+4,538,w-8,58,12,'#dfeaff26')
 }
}
function fx(type,i,c){
 effects.push({type,i,c,time:clock})
 sound(type==='clear'?'lane-match':type==='hit'?'BoxBreak':'UnitToTilePlacementStartSound')
}
function draw(){
 yard()
 let won=!remaining(s),blocked=stuck(s)
 if(won&&!finished){finished=true;sound('Success-Complete')}
 if(!won)finished=false
 let h=height(),w=width(),k=Math.min(h/53,w/48,1.38)
 effects=effects.filter(e=>clock-e.time<.6)
 for(let i=0;i<s.N;i++){
  let x=laneX(s,i),a=s.lanes[i],m=s.meta[i],top=rowY(i),mid=top+rowH()/2
  let enter=effects.findLast(e=>e.i===i&&e.type==='in')
  let t=enter?Math.max(0,1-(clock-enter.time)/.16):0
  a.forEach((u,j)=>{
   let y=top+(j+.5)*h
   car(x,j===0?y-(y-(top===145?104:292))*t:y-h*t,u,j===0?PI*(1-t/2):PI,k,j>0&&(u.h||u.box))
  })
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
  if(aim&&a.length&&available(s,i))box(x-w/2+1,top,w-2,rowH(),10,'#ffdc3c26','#ffe554',3)
 }
 for(let e of effects)if(e.type==='clear'){
  let p=(clock-e.time)/.6,x=laneX(s,e.i)
  g.globalAlpha=1-p
  box(x-w/2+2,rowY(e.i),w-4,rowH(),12,colors[e.c])
  for(let b=0;b<25;b++)label('✦',x+Math.sin(b*13)*p*65,rowY(e.i)+10+b*rowH()/26-p*26,18,white)
  g.globalAlpha=1
 }
 let coords=new Map()
 s.q.forEach((a,i)=>a.slice(0,3).forEach((u,j)=>coords.set(u.pos,[qx(i),565+54*j])))
 for(let u of s.q.flat())if(coords.has(u.link)&&coords.has(u.pos)){
  g.lineCap='round'
  for(let [color,size] of [['#743f18',15],['#ffba18',11],['#ffeb77',4]]){
   g.beginPath();g.moveTo(...coords.get(u.pos));g.lineTo(...coords.get(u.link));g.strokeStyle=color;g.lineWidth=size;g.stroke()
  }
 }
 for(let i=0;i<s.q.length;i++){
  let x=qx(i)
  s.q[i].slice(0,3).forEach((u,j)=>car(x,565+54*j,u,0,Math.min((gap()-5)/50,j?.86:1.02),j>0&&u.h))
  if(s.q[i].length>3)label('+'+(s.q[i].length-3),x,705,14,white,3)
 }
 for(let r of s.road){
  let [x,y,a]=roadPosition(r)
  if(r.col!=null&&r.d<48){
   let p=Math.min(1,(48-r.d)/85)
   x+=(qx(r.col)-x)*p;y+=p*74;a=-(1-p)*PI/2
  }else if(r.exit!=null&&r.age<.21){
   let p=r.age/.21
   x=laneX(s,r.exit)*(1-p)+x*p;y=(rowY(r.exit)+(r.exitCell+.5)*h)*(1-p)+y*p;a=PI+p*PI/2*(r.middle?-1:1)
  }
  car(x,y,r,a,.90)
 }
 sprite('booster-circle',12,10,48,48);sprite('gameplay-ui-settings-icon-white',22,20,28,28)
 label('Уровень '+s.id,210,28,24,white,4)
 if(s.hard)label(s.hard===1?'Сложный':'Очень сложный',210,52,13,'#ffcf66',3)
 label('↻',383,34,35,white,4)
 g.save();g.translate(368,489);g.rotate(.24)
 box(-33,-21,66,42,11,ink,'#16233d',3)
 label(s.road.length+'/'+s.limit,0,1,20,blocked?'#ff965f':white);g.restore()
 if(aim||clock<until||s.id===1&&!s.road.length&&!won&&!historyList.length){
  box(55,461,274,39,15,'#213453ed')
  label(aim?'Выбери ряд для молотка':clock<until?toast:'Нажми на машину внизу',192,481,16)
 }
 box(0,722,420,78,0,'#495e91')
 for(let i=0;i<4;i++){
  let x=60+100*i
  sprite('booster-circle',x-32,728,64,64)
  if(!i)label('↶',x,762,36,white,3)
  else sprite(['','Extra_Track_limit_booster','Booster_Hammer','gameplay-booster-icon-shuffle-medium-white'][i],x-22,738,44,44)
  if(i)label('∞',x+22,781,22,'#fffcbc',3)
 }
 if(menu||won||blocked){
  box(0,0,420,800,0,'#142345aa')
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
  label('Версия '+GAME_VERSION,210,608,15,'#e1eeff')
 }
}
function reset(id,v=0){
 s=level(id,v);localStorage.parking819=s.id;localStorage.variation=v
 historyList=[];effects=[];menu=aim=false;until=0
}
function undo(){if(historyList.length){s=JSON.parse(historyList.pop());effects=[]}aim=false}
function tap(x,y){
 if(!muted&&music.paused)music.play().catch(()=>{})
 if(!remaining(s)||stuck(s)||menu){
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
 if(y>=722){
  if(x<110)undo()
  else if(x<210){s.limit++;notice('Мест на кольце: '+s.limit)}
  else if(x<310)aim=!aim
  else{historyList.push(old);shuffle(s);sound('BoxBreak');notice('Очередь перемешана')}
 }else if(aim){
  let i=Math.floor((x-94)/width())+(s.cross&&y>292?s.cols:0)
  if(x<94||x>=326)return
  if(y>131&&y<453&&hammer(s,i,fx)){historyList.push(old);aim=false}
  else aim=false
 }else if(y>525){
  let i=Math.floor((x-210)/gap()+s.q.length/2)
  if(i<0||i>=s.q.length)return
  if(send(s,i,fx)){historyList.push(old);sound('CarPick_S3C3')}
  else{sound('UnselectableCar_1');notice(s.road.length>=s.limit?'Кольцо заполнено':'Машина пока недоступна')}
 }
}
canvas.onpointerdown=e=>{
 let rect=canvas.getBoundingClientRect()
 tap((e.clientX-rect.left)*420/rect.width,(e.clientY-rect.top)*800/rect.height)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)music.pause()})
let last=0
function frame(now){
 let dt=Math.min(.05,(now-last)/1000)*(fast?2:1);last=now
 if(!menu&&!stuck(s)){clock+=dt;step(s,dt,fx)}
 draw();requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
