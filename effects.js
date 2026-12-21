'use strict';
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const fx={
 lastX:0,lastY:0,lastEX:0,lastEY:0,lastStride:0,shake:0,hit:false,bump:0,
 trail:[],pool:Array.from({length:64},()=>({life:0})),next:0,progress:0,echoTime:-10,
 quality:1,frameTime:16.67,
 snapshot(){
  this.lastX=s.x;this.lastY=s.y;this.lastEX=enemy.x;this.lastEY=enemy.y;this.lastStride=stepDist
 },
 reset(){
  this.snapshot();this.trail.length=0;this.shake=this.bump=0;this.hit=false;
  this.echoTime=-10;this.pool.forEach(p=>p.life=0)
 },
 burst(x,y,type,count){
  if(reduceMotion.matches)return;
  for(let i=0;i<Math.round(count*this.quality);i++){
   let p=this.pool[this.next++%this.pool.length],angle=Math.random()*Math.PI*2;
   let v=(type===1?24:44)*(1+Math.random());
   p.x=x;p.y=y;p.dx=Math.cos(angle)*v;p.dy=Math.sin(angle)*v-(type===1?15:27);
   p.type=type;p.life=p.total=(type===1?.16:.45)+Math.random()*.25
  }
 },
 pickup(key){
  let a=byId[key]||byId[{clock0:'clock',clock1:'clock',access:'code',fuse:'power',key:'archive'}[key]];
  let x=a?a.x:s.x,y=a?a.y-a.h*.5-12:s.y-20;
  this.burst(x,y,2,24);
  if(!reduceMotion.matches&&$('journal').animate)$('journal').animate([{boxShadow:'0 0 24px #ffce84',color:'#ffce84'},{boxShadow:'none'}],{duration:620})
 },
 contact(dx,dy,run){
  let bx=dx&&Math.abs(s.x-this.lastX)<.00001,by=dy&&Math.abs(s.y-this.lastY)<.00001;
  if((bx||by)&&!this.hit&&!this.bump){
   this.burst(s.x+(bx?Math.sign(dx)*9:0),s.y+(by?Math.sign(dy)*8:0),1,run?12:6);
   impact(run);this.shake=run?2.6:1;this.bump=.28
  }
  this.hit=!!(bx||by)
 },
 catchEffect(){
  impact(true);
  this.reset();
  if(reduceMotion.matches)return;
  canvas.animate([{transform:'scale(1.035) translate(0,0)'},{transform:'scale(1.035) translate(-6px,4px)'},{transform:'scale(1.02) translate(5px,-3px)'},{transform:'none'}],{duration:275});
  $('shade').animate([{backgroundColor:'#bc342b96'},{backgroundColor:'#000911b5'}],{duration:410})
 },
 update(dt){
  if(!walking)this.hit=false;
  this.bump=Math.max(0,this.bump-dt);this.shake=Math.max(0,this.shake-dt*13);
  for(let p of this.pool)if(p.life>0){p.life-=dt;p.x+=p.dx*dt;p.y+=p.dy*dt;p.dy+=dt*(p.type===1?134:65)}
  if(reduceMotion.matches)return;
  if(++this.progress%4===0){
   if(this.trail.length>=5)this.trail.shift();
   this.trail.push({x:s.x,y:s.y,ex:enemy.x,ey:enemy.y,seen:enemy.on,walk:walking&&!hiding,flip:facing.x<0,sp:avatar(stepDist)})
  }
 },
 drawTrail(){
  if(reduceMotion.matches)return;
  for(let i=0;i<this.trail.length;i++){
   let p=this.trail[i];g.globalAlpha=.024*(i+1);
   if(p.walk&&!hiding&&(s.phase||s.energy<98)&&this.quality===1){
    g.save();g.translate(Math.round(p.x),Math.round(p.y));if(p.flip)g.scale(-1,1);g.drawImage(p.sp,-18,-49);g.restore()
   }else if(p.walk&&!hiding)R(p.x+(i%2?3:-3),p.y,3,2,'#b4ded5');
   if(p.seen&&Math.abs(s.x-p.ex)<vw){R(p.ex-7,p.ey-41,14,37,'#000410');R(p.ex-5,p.ey-46,10,2,'#ff514d')}
  }g.globalAlpha=1
 },
 drawParticles(){
  for(let p of this.pool)if(p.life>0){
   let a=p.life/p.total;g.globalAlpha=Math.min(1,2*a);
   if(p.type===2){
    if(a>.5)glow(p.x,p.y,6,'#ffb33680');
    R(p.x,p.y,2,2,'#ffe8a2');if(a>.8)R(p.x-1,p.y,4,1,'#fff')
   }else R(p.x,p.y,2,1,s.phase?'#ebbcff':'#a0e8e7')
  }
  g.globalAlpha=1
 },
 pacing(dt){
  this.frameTime=this.frameTime*.965+dt*35;
  if(this.frameTime>21)this.quality=.5;
  if(this.frameTime<18)this.quality=1
 }
}
function avatar(stride){
 let side=Math.abs(facing.x)>.5?2:facing.y<0?0:1;
 return sprites['alex'+side+(walking?Math.floor(stride*4/Math.PI)%8:0)]
}
function hero(x,y,stride){
 let sp=avatar(stride);
 g.save();g.translate(Math.round(x),Math.round(y));if(facing.x<0)g.scale(-1,1);
 oval(1,0,14,4,'#020716a8');
 if(fx.quality===1){g.save();g.transform(1,0,.21,-.46,1,1);g.globalAlpha=.21;g.drawImage(sp,-18,-49);g.restore()}
 g.drawImage(sp,-18,-49-(walking||reduceMotion.matches?0:Math.round(Math.sin(t*2.6)*.7)));
 if(s.lamp){R(9,-17,6,4,'#e4ffff');glow(13,-15,10,'#ffffa1aa')}
 g.restore()
}
function haze(){
 if(reduceMotion.matches||fx.quality<1)return;
 g.fillStyle=s.phase?'#d6b5ffaa':'#d2fff887';
 for(let i=1;i<=24;i++){
  const x=(vw+(i*157.14+Math.sin(.45*t+i)*10-cx*.34)%vw)%vw;
  const y=(vh+(i*233.27-t*(3+i%6)-cy*.45)%vh)%vh;
  g.fillRect(cx+Math.round(x),cy+Math.round(y),i%5?1:2,1)
 }
 if(fx.quality===1){
  g.globalAlpha=.28+.08*Math.sin(t*.48);
  g.drawImage(sprites.veil,cx+Math.round(vw*.5-146+Math.sin(t*.28)*75),cy+vh-161);g.globalAlpha=1
 }
}
