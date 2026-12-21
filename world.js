'use strict';
const cell=5;
let cam={x:0,y:0,zoom:1},snapView=true,path=[],pathTimer=0,pathKey='',targetPoint=null,walkTo=null,residents=[],worldFlip=false;
function prepare(m){
 let W=m.canvas.width,H=m.canvas.height,c=Math.ceil(W/cell),r=Math.ceil(H/cell)
 // One byte per world pixel. Navigation uses a coarser index.
 let mask=new Uint8Array(W*H)
 for(let b of m.blocks){
  let x=Math.max(0,Math.floor(b.x-4)),u=Math.min(W,Math.ceil(b.x+b.w+4)),v=Math.min(H,b.y+b.h+4)
  for(let y=Math.max(0,Math.floor(b.y-4));y<v;y++)mask.fill(1,y*W+x,y*W+u)
 }
 m.free=(x,y)=>x>5&&x<W-5&&y>5&&y<H-5&&!mask[(y|0)*W+(x|0)]
 let open=new Uint8Array(c*r),q=new Int32Array(c*r),prev=new Int32Array(c*r),touch=new Uint32Array(c*r),stamp=0
 for(let i=0;i<c*r;i++)open[i]=m.free(i%c*cell,(i/c|0)*cell)
 const coord=i=>({x:i%c*cell,y:(i/c|0)*cell})
 function closest(a){
  let x=Math.round(a.x/cell),y=Math.round(a.y/cell),best=-1,d=Infinity
  for(let k=0;k<=18;k++){
   for(let yy=Math.max(y-k,0);yy<=Math.min(y+k,r-1);yy++)for(let xx=Math.max(x-k,0);xx<=Math.min(x+k,c-1);xx++){
    let i=yy*c+xx;if(!open[i])continue
    let l=(a.x-xx*cell)**2+(a.y-yy*cell)**2
    if(l<d){d=l;best=i}
   }
   if(d<((k+.3)*cell)**2)break
  }
  return best
 }
 m.safe=a=>{let i=closest(a);return i===-1?{...m.points.spawn}:coord(i)}
 m.route=(from,to,reach=12)=>{
  if(!from||!to)return []
  let start=closest(from);if(start<0)return []
  q[0]=start;stamp++;touch[start]=stamp;prev[start]=-1
  let head=0,len=1,end=-1,best=Infinity
  while(head<len){
   let n=q[head++],x=n%c*cell,y=(n/c|0)*cell,d=(x-to.x)**2+(y-to.y)**2
   if(d<best){end=n;best=d;if(best<=reach*reach)break}
   for(let k=0;k<4;k++){
    let j=n+(k===0?1:k===1?-1:k===2?c:-c)
    if(open[j]&&touch[j]!==stamp){prev[j]=n;touch[j]=stamp;q[len++]=j}
   }
  }
  if(end<0||best>Math.max(24,reach)**2)return []
  let a=[];while(end>=0){a.push(coord(end));end=prev[end]}return a.reverse()
 }
 return m
}
function getCity(){
 if(!city){
  city=prepare(City());residents=[]
  for(let i=0;i<45;i++){
   let p=city.points[ids[i%30]],a=city.safe({x:p.x+(i<30?-35:64),y:p.y+29+i%4*5})
   let b=city.safe({x:a.x+100*(i%2?1:-1),y:a.y+3})
   let path=city.route(a,b,5);if(path.length>4)residents.push({id:i,path,phase:i*19})
  }
 }
 return city
}
function travel(loc,point,exact=false){
 let keep=s.loc===loc;s.loc=loc
 map=loc==='city'?getCity():prepare(Inside(loc))
 if(!exact){
  let a=typeof point==='string'?map.points[point]:point
  if(!a)a=map.points.spawn||map.points.home
  let p=map.safe(a);s.x=p.x;s.y=p.y;s.dir='down'
  if(!keep)s.layer=0
 }else if(!map.free(s.x,s.y))Object.assign(s,map.safe(s))
 stop();near=null;hiddenIn=false;enemy=null;path=[];pathKey='';snapView=true
 if(!s.visits.includes(loc))s.visits.push(loc)
 s.entered=0;s.eventCount='';fade();resume();save()
}
function currentTask(){
 if(s.pin){
  if(s.pin.type==='map')return {loc:'city',at:s.pin.key,goal:places[s.pin.key]||outside[s.pin.key],tag:'Метка'}
  if(s.pin.type==='quest')return sideGoal(s.pin.i)
  if(s.pin.type==='secret'){
   let a=Extras.secrets[s.pin.i];return {loc:a.loc,at:'secret',layer:a.layer,goal:'Отыщи тайник',tag:'Тайник'}
  }
 }
 if(s.slot==='hunt'){
  let a=Extras.secrets.find((v,i)=>!s.secrets.includes(i))
  if(a)return {loc:a.loc,at:'secret',layer:a.layer,goal:'Найди тайник '+(s.secrets.length+1)+' / '+Extras.secrets.length,tag:'Тайник'}
 }
 return quest()
}
function target(){
 let a=currentTask()
 if(!a)return null
 if(a.loc!==s.loc)return outdoors()?a.loc:'exit'
 if(a.layer!=null&&a.layer!==s.layer)return 'res'
 return a.at
}
function guide(force=false){
 let key=target(),p=map.points[key]
 targetPoint=p
 if(!p){path=[];pathKey='';return}
 if(force||key!==pathKey||pathTimer<clock&&(!path.length||dist(path[0],s)>12)){
  pathTimer=clock+.23;pathKey=key
  path=dist(s,p)>22?map.route(s,p,19):[]
 }
}
function autoGo(){
 guide(true);if(!targetPoint){openPhone('map');return}
 if(dist(s,targetPoint)<26){interact(target());return}
 manualPath=path.slice();walkTo=target()
 if(!manualPath.length)toast('Подойди со стороны прохода')
}
function face(dx,dy){return Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up')}
function slide(a,dx,dy){
 let n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/2)
 for(let i=0;i<n;i++){if(map.free(a.x+dx/n,a.y))a.x+=dx/n;if(map.free(a.x,a.y+dy/n))a.y+=dy/n}
}
function follow(a,line,speed){
 let max=32
 while(line.length&&speed>0&&max--){
  let p=line[0],d=dist(a,p),dx=p.x-a.x,dy=p.y-a.y
  if(d>.12){a.dir=face(dx,dy);slide(a,dx/d*Math.min(d,speed),dy/d*Math.min(d,speed))}
  if(d<speed+.01){if(dist(a,p)>1.5){line.length=0;break}line.shift()}
  speed-=d
 }
}
function simulate(dt){
 s.entered+=dt;s.playtime+=dt;worldT+=dt
 if(!s.freeze)s.minute=(s.minute+dt*.36)%1440
 if((saveTimer+=dt)>12)save()
 let x=stickX+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),y=stickY+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)
 let d=Math.hypot(x,y),run=sprint||keys.ShiftLeft||keys.ShiftRight||cfg.fast||manualPath.length>0&&outdoors(),px=s.x,py=s.y
 let speed=(run?106:66)*dt
 if(!hiddenIn){
  if(d>.12){manualPath=[];s.dir=face(x,y);slide(s,x/d*speed,y/d*speed)}
  else if(manualPath.length)follow(s,manualPath,speed)
 }
 let dif=Math.hypot(s.x-px,s.y-py);moving=dif>.03;walked+=dif
 if(walked>footT){footT=walked+16;if(moving)tone(97,.11,.033,40)}
 if(s.pin?.type==='map'&&outdoors()&&dist(s,map.points[s.pin.key])<20){s.pin=null;refreshHUD()}
 guide();detect();hunt(dt,run);checkEvent()
 if(clock>toastTime)$('toast').textContent=''
 if(Math.floor(clock*2)!==Math.floor((clock-dt)*2))statusText()
 for(let p of particles){p.x+=p.dx*dt;p.y+=p.dy*dt;p.dy+=38*dt;p.life-=dt}
 if(particles.length)particles=particles.filter(p=>p.life>0)
}
function spark(x=s.x,y=s.y-10,color=colors[s.layer]){
 if(!cfg.fx)return
 for(let j=0;j<19;j++)particles.push({x,y,dx:(Math.random()-.5)*55,dy:-Math.random()*38,life:.22+Math.random()*.57,color})
}
function hunt(dt,running){
 let a=quest(),on=a?.chase&&s.loc===a.loc&&(!a.layer||s.layer===a.layer)&&!s.avoid
 if(!on){enemy=null;$('threat').hidden=true;return}
 if(!enemy){
  let p=Object.values(map.points).sort((a,b)=>dist(b,s)-dist(a,s))[0]
  enemy={...map.safe(p),wait:4,route:[],next:0,elapsed:0,id:s.layer===2?'hollow':'watcher',dir:'down'}
  vibrate(true);tone(175,1,.16,32)
 }
 let e=enemy;e.wait-=dt;e.elapsed+=dt
 let label=$('threat');label.hidden=false
 let text=hiddenIn?'В укрытии':e.wait>0?'Шаги · '+Math.ceil(e.wait):'Погоня · '+Math.ceil(dist(e,s)/10)+' м'
 if(label.textContent!==text)label.textContent=text
 if(hiddenIn||e.wait>0)return
 if(e.elapsed>e.next){e.next=e.elapsed+.48;e.route=map.route(e,s,5)}
 follow(e,e.route,dt*(s.calm?15:running&&moving||s.lamp?52:37))
 if(e.elapsed>35){s.avoid=true;toast('Шаги стихли');return}
 if(dist(s,e)<14){
  tone(260,.8,.25,31);vibrate(true);shudder=.4;s.hits++
  Object.assign(s,map.safe(map.points.spawn));snapView=true;enemy=null;save()
  question('Эхо настигло тебя','Точка возврата','Все улики сохранены. Беги к цели или пережди в шкафу. Свет фонаря привлекает внимание.',[
   ['Повторить',resume,'primary','play'],['Пройти без погони',()=>{s.avoid=true;save();resume()}]],resume)
 }
}
function cameraUpdate(dt){
 let cinema=mode==='talk'&&cinematic?.film,zoom=cinema?1.32:1
 let a=cinema?map.points[cinematic.at]:null
 if(mode==='pop'&&sel==='photo')zoom=1
 cam.zoom=snapView?zoom:cam.zoom+(zoom-cam.zoom)*Math.min(1,dt*6)
 let x=s.x+(a?(a.x-s.x)*.4:0),y=s.y-12+(cinema?25:0)
 let W=w/cam.zoom,H=h/cam.zoom
 cam.x=snapView?x:cam.x+(x-cam.x)*Math.min(1,dt*10);cam.y=snapView?y:cam.y+(y-cam.y)*Math.min(1,dt*10)
 camX=Math.round(map.canvas.width<W?(map.canvas.width-W)/2:clamp(cam.x-W/2,0,map.canvas.width-W))
 camY=Math.round(map.canvas.height<H?(map.canvas.height-H)/2:clamp(cam.y-H/2,0,map.canvas.height-H))
 snapView=false
}
function paintWorld(dt){
 cameraUpdate(dt)
 let t=worldT,o=outdoors(),layer=s.layer,now=s.freeze?3.3:s.minute/60,night=now<5||now>=20,rain=s.weather==='rain',chilly=s.weather==='snow',z=cam.zoom
 let left=camX,top=camY,W=w/z,H=h/z
 g.imageSmoothingEnabled=false;g.fillStyle='#0c1224';g.fillRect(0,0,w,h)
 g.save();g.scale(z,z);g.translate(-left,-top)
 if(shudder>0&&cfg.fx){g.translate(Math.round(Math.random()*4-2),Math.round(Math.random()*4-2));shudder-=dt}
 g.drawImage(map.canvas,0,0)
 if(o){
  let ct=s.freeze?frozenT:t
  if(map.traffic){g.save();map.traffic(g,ct);g.restore()}
  for(let b of residents){
   let a=b.path.length-1,i=(ct*(3+b.id%3)+b.phase)%(2*a),p=b.path[Math.round(i>a?2*a-i:i)]
   if(p.x<left-20||p.y<top-15||p.x>left+W+20||p.y>top+H+35)continue
   Actors.draw(g,b.id,p.x,p.y,i>a?'left':'right',ct*.55,true,0)
  }
 }else{
  if(map.cup&&s.choices.cup!=null){let p=s.choices.cup?map.cup.table:map.cup.window;g.fillStyle='#21496b';g.fillRect(p.x-4,p.y-8,9,8);g.fillRect(p.x+4,p.y-6,3,4);g.fillStyle='#78e1ed';g.fillRect(p.x-4,p.y-8,9,2);g.fillRect(p.x-3,p.y-6,2,4)}
 }
 let sprites=[]
 if(!o&&present())sprites.push([numberNPC(s.loc),map.points.npc,'down',false])
 if(enemy)sprites.push([enemy.id,enemy,enemy.dir,enemy.wait<=0])
 if(!hiddenIn)sprites.push(['alex',s,s.dir,moving&&mode==='play'])
 sprites.sort((a,b)=>a[1].y-b[1].y)
 for(let [id,p,dir,walk] of sprites)Actors.draw(g,id,Math.round(p.x),Math.round(p.y),dir,t,walk,id==='alex'?s.outfit:0)
 if(map.foreground){g.save();map.foreground(g,s.x,s.y,t);g.restore()}
 function veil(c){g.fillStyle=c;g.fillRect(left,top,W+1,H+1)}
 if(night)veil(o?'#0810389d':'#10123f4c');else if(now>=17||now<7)veil('#e35b522d')
 if(layer)veil(['','#136cb95b','#752db954','#6f092677'][layer])
 if(s.weather==='mist'||rain)veil('#48477729')
 if(cfg.fx&&(night||layer||o&&now>=17)){
  g.globalCompositeOperation='lighter'
  for(let {x,y,r,color} of map.lights)if(x>=left-r&&x<=left+W+r&&y>=top-r&&y<=top+H+r){
   let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color+'7a');a.addColorStop(1,color+'00');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)
  }
  g.globalCompositeOperation='source-over'
 }
 if(s.lamp||layer===3||night){
  let dx=s.dir==='left'?-26:s.dir==='right'?26:0,dy=s.dir==='up'?-30:s.dir==='down'?20:0
  let x=s.x+(s.lamp?dx:0),y=s.y-10+(s.lamp?dy:0),r=s.lamp?118:86
  let grad=g.createRadialGradient(x,y,5,x,y,r);grad.addColorStop(0,s.lamp?'#ffe99061':'#fffcd10a');grad.addColorStop(.38,s.lamp?'#ffc96f2c':'#00102800');grad.addColorStop(1,layer===3?'#1609197f':'#00093230');veil(grad)
 }
 if(cfg.fx){
  if(s.layer===1&&targetPoint){g.globalAlpha=.33;Actors.draw(g,'elina',Math.round(targetPoint.x+12*Math.sin(t)),targetPoint.y,'left',t,true,0);g.globalAlpha=1}
  if(s.layer===2||s.layer===3||o&&chilly)for(let i=0;i<50;i++){g.fillStyle=layer===3?'#ff555699':'#ffe9ffac';g.fillRect(left+((i*113+t*5)%W|0),top+((87*i+t*(chilly?14:6))%H|0),2,2)}
  if(o&&rain)for(let i=0;i<155;i++){let f=s.freeze?frozenT:t;g.fillStyle='#cde6ff66';g.fillRect(left+((W+137*i-(f*45%W))%W|0),top+((163*i+f*183)%H|0),1,5)}
  if(o&&s.weather==='mist')for(let i=0;i<12;i++){g.fillStyle='#d6cce411';g.fillRect(left+(i*47+Math.floor(t*6))%(W+100)-100,top+i*23,132,11)}
  if((layer===3&&Math.sin(clock*4)>.97)||(clock<fxUntil&&['static','blink','mirror'].includes(randomFx)))for(let i=0;i<6;i++)g.drawImage(screen2,0,Math.floor(i*h/6),w,3,left+Math.round(Math.sin(clock*8+i)*6),top+i*H/6,W,3)
 }
 if(mode==='play'&&!hiddenIn)drawPoints(W,H)
 for(let p of particles){g.fillStyle=p.color;g.fillRect(Math.round(p.x),Math.round(p.y),2,2)}
 g.restore()
 if(photoFlash>0){g.fillStyle='rgba(255,244,218,'+photoFlash+')';g.fillRect(0,0,w,h);photoFlash=Math.max(0,photoFlash-dt*2)}
}
function drawPoints(W,H){
 let dest=target(),p=targetPoint
 if(cfg.guide&&p&&path.length>2){
  g.fillStyle='#13233daa'
  for(let i=2;i<path.length;i+=3){let a=path[i];if(a.x<camX||a.x>camX+W||a.y<camY||a.y>camY+H)continue
   g.fillStyle='#10172888';g.fillRect(a.x-2,a.y-2,5,5);g.fillStyle=i%21<6?'#ffdb93':'#fff5d7b3';g.fillRect(a.x-1,a.y-1,3,3)}
 }
 for(let [key,a] of Object.entries(map.points)){
  if(key===dest||a.x<camX-5||a.x>camX+W+5||a.y<camY||a.y>camY+H+30||!activeKey(key))continue
  let nearBy=dist(a,s)<44,important=key==='npc'||key==='exit'||key==='res'||key==='side'||outdoors()
  if(!nearBy&&!important&&key!=='secret')continue
  let x=a.x,y=Math.round(a.y-(key==='npc'?35:11)+Math.sin(clock*3))
  let color=key==='exit'?'#81d4ff':key==='npc'||key==='side'?'#ffb977':key==='secret'?'#d3abff':'#99f8de'
  g.fillStyle='#151935ec';g.fillRect(x-3,y-3,7,7);g.fillStyle=color;g.fillRect(x-1,y-1,3,3)
  if(key==='secret'||nearBy){g.fillRect(x,y-3,1,7);g.fillRect(x-3,y,7,1)}
 }
 if(!p)return
 let x=Math.round(clamp(p.x-camX,13,W-13)),y=Math.round(clamp(p.y-camY-(dest==='npc'?39:19),13,H-13)),off=Math.abs(x+camX-p.x)>5||Math.abs(y+camY-p.y)>43
 if(off){
  let dx=p.x-camX-W/2,dy=p.y-camY-H/2,k=Math.min((W*.49-14)/Math.abs(dx||.01),(H*.48-16)/Math.abs(dy||.01))
  x=Math.round(W/2+dx*k);y=Math.round(H/2+dy*k)
  if(y<50&&x<W*.48)y=54
  if(y<40&&x>W*.7)y=42
  if(y>H-74&&stage.classList.contains('touch')&&(x<100||x>W-150))y=H-80
 }
 x+=camX;y+=camY;g.save();g.translate(x,y+Math.round(Math.sin(clock*3)*1.5));g.rotate(Math.PI/4);g.fillStyle='#322333';g.fillRect(-7,-7,14,14);g.fillStyle='#ffcd74';g.fillRect(-6,-6,12,12);g.fillStyle='#221d32';g.fillRect(-4,-4,8,8);g.rotate(-Math.PI/4)
 g.fillStyle='#fff1b0'
 if(off){g.rotate(Math.atan2(p.y-y,p.x-x));g.beginPath();g.moveTo(4,0);g.lineTo(-2,3);g.lineTo(-2,-3);g.fill()}
 else{g.fillRect(-1,-4,2,5);g.fillRect(-1,2,2,2)}
 g.restore()
}

