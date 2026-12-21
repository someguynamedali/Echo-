// Painted in logical pixels. Geometry and points use world coordinates at the feet.
(() => {
'use strict';
const schemes = {
 home:['#ab6654','#e2ab77','#537477','#de6257','#f8c389'],
 elina:['#985f58','#f4ab8d','#787096','#e17f91','#ffcd88'],
 sunny:['#ae7255','#f5bb7d','#467474','#cd5945','#ffd781'],
 campus:['#825956','#dc9c6b','#476171','#48938f','#ffc480'],
 shop:['#9b6e65','#e9b485','#766183','#be5358','#ffd987'],
 club:['#643f56','#b07176','#414669','#a44456','#ffa263'],
 metal:['#58616a','#8ca19c','#395265','#bc6548','#f9be73'],
 clinic:['#698281','#acc0a5','#416365','#397e7b','#92e9cc'],
 veil:['#424963','#717696','#363952','#695083','#86dfea']
};
const styles={
 elina:'elina',market:'shop',bakery:'sunny',laundry:'clinic',repair:'metal',
 college:'campus',library:'campus',dorm:'sunny',photo:'club',gym:'shop',lab:'metal',
 cafe:'sunny',cinema:'club',mall:'shop',post:'campus',music:'club',metro:'metal',
 depot:'metal',factory:'metal',station:'campus',radio:'metal',antique:'sunny',studio:'campus',
 hospital:'clinic',admin:'veil',ward:'clinic',archive:'campus',reactor:'veil',core:'veil'
};
window.Inside=function(id){
 const W=640,H=416,C=document.createElement('canvas');C.width=W;C.height=H;
 const g=C.getContext('2d');g.imageSmoothingEnabled=false;
 const theme=styles[id]||'home',[ground,wood,wall,accent,sun]=schemes[theme];
 let seed=1000;for(let ch of id)seed=(seed*137+ch.charCodeAt(0))%2147483647;
 const rand=n=>Math.floor(((seed=seed*16807%2147483647)/2147483647)*n);
 const choose=a=>a[rand(a.length)];
 const blocks=[],points={},lights=[],glows=[],motions=[];
 const ink='#201c36',black='#15152c',rim='#48304a',dark='#6a3945',brown='#8f4d40',oak='#c3744c',sand='#f6b96e',cream='#ffe5a8',white='#fff7d5',mint='#7de7c7',leaf='#40796a',steel='#6d8790',fog='#b4cebf',coral='#ff8060',yellow='#ffcc66',blue='#354163';
 const B=(x,y,w,h)=>blocks.push({x:Math.round(x),y:Math.round(y),w:Math.round(w),h:Math.round(h)});
 const P=(k,x,y)=>{if(k)points[k]={x,y}};
 const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 function line(x,y,u,v,c,t=1){
  let count=Math.max(1,Math.abs(u-x),Math.abs(v-y));
  for(let j=0;j<=count;j++)R(x+(u-x)*j/count,y+(v-y)*j/count,t,t,c)
 }
 function box(x,y,w,h,c,edge=ink){R(x,y,w,h,edge);R(x+1,y+1,w-2,h-2,c)}
 function oval(x,y,w,h,c){
  for(let j=-h;j<=h;j++){let l=Math.round(w*Math.sqrt(1-j*j/(h*h)));R(x-l,y+j,2*l+1,1,c)}
 }
 function disc(x,y,r,c){oval(x,y,r,r,c)}
 function light(x,y,r,color,amount=.26,send=true){
  glows.push([x,y,r,color,amount]);if(send)lights.push({x,y,r,color})
 }
 function glow(x,y,r,c,amount){
  let q=g.createRadialGradient(x,y,0,x,y,r);
  q.addColorStop(0,c);q.addColorStop(.38,c+'80');q.addColorStop(1,c+'00');
  g.globalAlpha=amount;R(x-r,y-r,r*2,r*2,q);g.globalAlpha=1
 }
 function shadow(x,y,w,h){
  R(x-w/2-2,y-h+2,w+6,h+3,'#241b4245');R(x-w/2,y-h+1,w+1,h+2,'#20163777')
 }
 function base(x,y,w,h){shadow(x,y,w,h);B(x-w/2,y-h,w,h)}
 function floor(x,y,w,h,tile=false,color=ground){
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();R(x,y,w,h,color);
  if(tile){
   for(let i=0;i<=h/14;i++)for(let j=0;j<=w/18;j++){
    let a=x+j*18,b=y+i*14;
    R(a,b,18,14,'#1a1d3647');R(a+1,b+1,17,13,(i+j)%2?'#ffeece11':'#22234417');
    R(a+1,b+1,16,1,'#ffffdc23');R(a+1,b+1,1,12,'#ffffdc19');
    if(rand(3)===0)R(a+3,b+3,3+rand(7),1,'#ffe2b614');
    if(rand(35)===0){line(a,b,a+6,b+5,'#241d3e44');line(a+6,b+5,a+9,b+4,'#241d3e44')}
   }
  }else{
   for(let j=0;j<=h;j+=9){
    for(let a=x-rand(55);a<x+w;){
     let k=34+rand(43);R(a,y+j,k,9,'#30173562');
     R(a+1,y+j+1,k-1,8,choose(['#ffac721d','#ffb55c27','#54304722','#f395650d','#360c2a0d']));
     R(a+1,y+j+1,k-1,1,'#ffe4af35');
     for(let m=0;m<6;m++)R(a+2+rand(k-15),y+j+2+rand(7),2+rand(11),1,m%2?'#ffe1b51e':'#41213d29');
     R(a+2,y+j+4,1,1,'#4826426b');a+=k
    }
   }
  }
  g.restore()
 }
 function rug(x,y,w,h,c=accent){
  let a=x-w/2,b=y-h/2;
  for(let i=1;i<h;i+=2){R(a-3,b+i,4,1,wood);R(a+w-1,b+i,4,1,wood)}
  R(a,b,w,h,ink);R(a+1,b+1,w-2,h-2,c);R(a+2,b+2,w-4,h-4,'#421f473e');
  for(let v of [3,8]){
   for(let xx of [a+v,a+w-v-1])R(xx,b+v,1,h-2*v,wood);
   for(let yy of [b+v,b+h-v-1])R(a+v,yy,w-2*v,1,wood)
  }
  for(let i=6;i<w-5;i+=6)for(let j of [b+5,b+h-7])R(a+i,j,2,2,wood);
  for(let i=6;i<h-5;i+=6)for(let j of [a+5,a+w-7])R(j,b+i,2,2,wood);
  for(let i=-h/2+11;i<h/2-10;i++){
   let l=Math.round((h/2-11-Math.abs(i))*Math.min(1.38,(w-23)/(h-22)));
   R(x-l,y+i,l*2+1,1,'#190e3e35');
   R(x+l,y+i,2,1,wood);R(x-l-1,y+i,2,1,wood);
   if(i%4===0)R(a+10,y+i,w-20,1,'#ffe0b218')
  }
  for(let j=-6;j<=6;j++)R(x-6+Math.abs(j),y+j,13-Math.abs(j)*2,1,wood);
  for(let dx of [-1,1])for(let dy of [-1,1]){
   let xx=x+dx*(w/2-17),yy=y+dy*(h/2-17);
   for(let k=-4;k<=4;k++){R(xx-4+Math.abs(k),yy+k,9-2*Math.abs(k),1,'#ffddb253');R(xx+k,yy,1,1,wood)}
   R(xx,yy-4,1,9,wood)
  }
  for(let i=-2;i<=2;i++)R(x-2+Math.abs(i),y+i,5-2*Math.abs(i),1,c)
 }
 function panel(x,y,w,h=43){
  B(x,y,w,h);R(x,y,w,h+6,'#120c2b44');R(x,y,w,h+3,'#130f2888');R(x,y,w,h,ink);
  R(x+2,y+3,w-4,h-5,wall);R(x+2,y+4,w-4,3,'#1b174633');
  for(let i=x+3;i<x+w-3;i+=8){
   R(i,y+7,1,h-16,'#19152e23');R(i+1,y+7,1,h-17,'#ffecd411');
   if(rand(4)===0)R(i+2,y+7+rand(9),1,4+rand(7),'#2b173334')
  }
  R(x+1,y+h-12,w-2,11,'#20152c55');R(x+1,y+h-13,w-2,1,wood);
  R(x+1,y+h-11,w-2,1,'#29213e74');R(x+1,y+h-4,w-2,2,rim);
  R(x+1,y+1,w-2,2,blue);R(x+1,y+3,w-2,1,steel)
 }
 function divider(x,y,h){B(x,y,12,h);R(x-2,y,18,h,'#0e153756');box(x,y,12,h,blue);R(x+1,y+2,2,h-3,wall);R(x+9,y+2,2,h-3,'#140d2f65')}
 function windowPane(x,y,w=51,h=31,curtain=true,scene=false){
  const l=x-Math.floor(w/2);
  R(l-2,y+2,w+4,h+4,'#140d364f');box(l-1,y-1,w+2,h+2,wood);box(l+1,y+1,w-2,h-2,'#ea8a82');
  let bands=['#875e9d','#c47c98','#fc9a78','#ffd579','#ffe8a6'];
  for(let j=0;j<h-4;j++)R(l+2,y+2+j,w-4,1,bands[Math.min(4,Math.floor(j*5/(h-4)))]);
  if(scene)disc(x+w*.18,y+Math.floor(h*.38),7,'#fff5bd');
  for(let row=0;row<2;row++)for(let j=l+2;j<l+w-5;){
   let ww=Math.min(4+rand(scene?12:6),l+w-2-j),hh=3+rand(Math.floor(h*.4))-row*2;
   R(j,y+h-2-hh,ww,hh,row?'#4d496d':'#946388');
   for(let a=1;a<ww-1;a+=3)for(let k=2;k<hh-1;k+=4)if(rand(3))R(j+a,y+h-2-hh+k,1,2,rand(2)?sand:cream);
   j+=ww
  }
  for(let i=l+4;i<l+w-14;i+=17)line(i,y+h-5,i+9,y+5,'#ffffda50',2);
  for(let i=l+Math.floor(w/3);i<l+w-4;i+=Math.floor(w/3)){R(i,y+1,2,h-2,rim);R(i,y+1,1,h-2,sand)}
  R(l+1,y+Math.floor(h/3),w-2,2,dark);R(l+1,y+Math.floor(h/3),w-2,1,cream);
  box(l-3,y+h,w+6,5,brown);R(l-2,y+h,w+4,2,wood);
  if(curtain){
   R(l-6,y-3,w+12,2,ink);
   for(let sign of [-1,1]){
    let start=sign===1?l+w-1:l;
    for(let j=0;j<h+3;j++){
     let size=4+Math.floor(8*Math.pow(Math.abs(j-h*.61)/h,1.3));
     R(start-sign*size-4,y+j-1,9+size,j===h+2?2:1,ink);
     R(start-sign*size-3,y+j-1,7+size,1,accent);
     R(start-sign*size-2,y+j-1,2,1,'#ffc7a163');
     R(start-sign*size+1,y+j-1,2,1,'#541d4d6a')
    }
    R(start-6,y+Math.floor(h*.62),13,2,wood)
   }
  }
  for(let j=0;j<57;j++){
   let alpha=Math.floor((57-j)*0.81).toString(16).padStart(2,'0');
   for(let pane=0;pane<3;pane++)R(l+pane*w/3+j*.58,y+h+5+j,w/3-2,1,'#ffdb77'+alpha)
  }
  light(x,y+h-5,scene?90:65,'#ffad64',.38)
 }
 function poster(x,y,w=27,h=25,type='lake'){
  let a=x-Math.floor(w/2);box(a-1,y+1,w+2,h+2,rim);box(a,y,w,h,wood);box(a+2,y+2,w-4,h-4,cream,dark);
  if(type==='mirror'){
   R(a+3,y+3,w-6,h-6,steel);R(a+4,y+4,w-8,h-8,'#aac7c2');
   for(let j=4;j<h-4;j++){let xx=a+w-3-Math.round(j*.55);R(xx,y+j,2,1,'#ffffff7a');if(xx>a+9)R(xx-6,y+j,3,1,'#ffffff5c')}
  }else if(type==='notice'){
   for(let i=0;i<3;i++){R(a+5+i*5,y+7,2,2,coral);R(a+5,y+12+3*i,w-10-rand(6),1,steel)}
  }else{
   let c=y+Math.floor(h*.58);
   R(a+4,y+4,w-8,h-8,'#eb8e80');disc(x+3,y+8,3,cream);R(a+4,c,w-8,h-4-(c-y),leaf);
   for(let i=4;i<w-4;i++){let m=1+Math.abs(i%9-5);R(a+i,c-m,1,m,blue)}
   R(x,c+2,5,1,sand);R(x-5,c+4,7,1,fog)
  }
 }
 function plant(x,y,s=1,solid=false){
  if(solid)base(x,y,Math.round(s*12),Math.round(s*6));
  let dx=n=>x+Math.round(n*s),dy=n=>y+Math.round(n*s);
  for(let j=0;j<9;j++){
   let xx=dx(rand(17)-8),yy=dy(-10-rand(13));
   line(x,dy(-5),xx,yy,'#284b49',2);
   oval(xx,yy,Math.round(s*(2+rand(2))),Math.round(s*4),choose([leaf,'#2c6654','#53855c']));
   R(xx-1,yy-3,2,2,choose(['#87bd70','#aac869','#74b589']));
   if(j%4===3)R(xx+1,yy-2,2,2,coral)
  }
  for(let i=0;i<8*s;i++){let l=Math.round(4*s+i*.24);R(x-l,y-i,l*2,1,dark);R(x-l+1,y-i,l,1,oak)}
  R(dx(-7),dy(-8),Math.round(14*s),3,sand);R(dx(-7),dy(-6),Math.round(14*s),1,brown)
 }
 function lamp(x,y,c=sun){
  oval(x,y,6,2,ink);R(x-4,y-2,8,2,oak);R(x-1,y-14,3,13,dark);R(x-1,y-14,1,12,sand);
  for(let j=0;j<9;j++){let w=5+Math.floor(j*.45);R(x-w,y-20+j,w*2,1,c);R(x-w,y-20+j,2,1,cream);R(x+w-2,y-20+j,2,1,coral)}
  R(x-8,y-12,16,2,cream);R(x-4,y-11,8,2,white);
  light(x,y-11,48,'#ff9e4c',.54)
 }
 function cup(x,y){
  oval(x,y,5,2,'#31183168');box(x+1,y-5,5,5,cream,brown);R(x-3,y-6,6,6,white);R(x+1,y-5,2,5,wood);R(x-2,y-6,4,1,dark);R(x-3,y-3,6,1,accent)
 }
 function papers(x,y){
  R(x-8,y-4,15,7,dark);R(x-9,y-6,14,8,wood);R(x-6,y-8,15,8,cream);
  for(let i=0;i<3;i++)R(x-4,y-6+i*2,5+rand(7),1,'#a57055')
 }
 function books(x,y,w,h=12){
  for(let i=0;i<w-3;){let k=2+rand(4),hh=h-rand(5);
   R(x+i,y-hh,k,hh,choose([steel,leaf,wood,accent,coral,'#a37ba2','#cf9b58']));
   R(x+i,y-hh,1,hh,'#fbe2b038');R(x+i,y-hh+2,k,1,choose([cream,rim,sand]));i+=k+1}
 }
 function cabinet(x,y,w=56,h=27,c=brown,top=wood){
  let a=x-Math.floor(w/2);
  box(a,y-h,w,h,c);R(a+2,y-4,w-4,3,'#310f2557');R(a+2,y-h+2,w-4,2,'#ffe1a633');
  box(a-1,y-h-3,w+2,7,top);R(a,y-h-3,w,1,cream);R(a,y-h+2,w,1,'#42233f69');
  return a
 }
 function shelf(x,y,w=52,stock='books',rows=3){
  base(x,y,w,12);let h=rows*14+7,a=cabinet(x,y,w,h);
  for(let j=0;j<rows;j++){
   let bottom=y-5-j*14;R(a+3,bottom-12,w-6,12,dark);R(a+4,bottom-12,w-8,11,'#37253a');R(a+3,bottom,w-6,1,wood);
   if(stock==='books')books(a+4,bottom,w-7);
   else for(let i=a+5;i<a+w-8;i+=8){
    let col=choose(stock==='files'?[steel,fog,wood,'#8a7e79']:[coral,sand,leaf,mint,'#9372a4']);
    let hh=7+rand(4);
    if(stock==='bread'){oval(i+2,bottom-4,4,3,oak);R(i,bottom-6,5,2,sand);R(i+1,bottom-6,1,2,cream)}
    else if(stock==='bottles'){R(i+2,bottom-hh,3,5,cream);R(i,bottom-hh+3,6,hh-3,col);R(i+1,bottom-4,4,2,white)}
    else {R(i,bottom-hh,6,hh,col);R(i+1,bottom-hh+2,4,3,cream);R(i+2,bottom-hh+3,2,1,dark)}
   }
  }
  return y-h-4
 }
 function desk(x,y,w=70,style='work'){
  base(x,y,w,21);let a=x-w/2;
  for(let i of [a+2,a+w-7])box(i,y-16,5,16,brown);
  box(a+4,y-16,w-8,10,dark);
  box(a,y-27,w,18,brown);R(a+1,y-26,w-2,13,wood);
  R(a+1,y-13,w-2,1,sand);R(a+1,y-26,w-2,1,cream);
  for(let i=0;i<6;i++)R(a+1+rand(w-13),y-25+rand(12),3+rand(9),1,'#7e43433a');
  for(let i=0;i<2;i++){box(a+5,y-10+i*5,15,6,oak,dark);R(a+10,y-9+i*5,5,1,sand)}
  if(style==='work'){papers(x-3,y-16);lamp(a+10,y-20);cup(a+w-10,y-18)}
  if(style==='tea'){cup(x+15,y-19);plant(x,y-19,.59);R(x-24,y-19,10,6,accent);R(x-23,y-18,8,1,cream)}
  if(style==='pc'){monitor(x,y-21,31);box(x-11,y-17,23,5,steel);for(let i=0;i<6;i++)R(x-8+i*3,y-16,1,2,fog);lamp(a+10,y-21);cup(a+w-10,y-18)}
 }
 function monitor(x,y,w=30,tv=false){
  let a=x-Math.floor(w/2),h=tv?28:20;
  box(x-7,y-4,15,5,steel);R(x-2,y-7,5,5,ink);
  box(a,y-h-4,w,h,black);R(a+1,y-h-3,w-2,1,steel);R(a+3,y-h-1,w-6,h-6,blue);
  if(tv){
   for(let i=0;i<w-7;i++)R(a+3+i,y-8-rand(8),1,1,'#78c7cd');
   for(let i=0;i<3;i++)R(a+7,y-h+4+i*3,7+rand(18),1,fog);
   R(a+w-9,y-h+3,4,3,coral)
  }else{
   R(a+4,y-h+1,w-9,3,'#21847d');
   for(let i=0;i<3;i++)R(a+6,y-h+5+i*3,4+rand(w-16),1,mint)
  }
  R(a+w-5,y-6,2,1,mint);light(x,y-h*.5-4,39,'#57dded',.21)
 }
 function chair(x,y,col=accent){
  base(x,y,20,12);for(let v of [-8,6])R(x+v,y-8,3,9,ink);
  box(x-10,y-15,20,12,dark);R(x-8,y-14,16,8,col);
  box(x-10,y-22,20,12,col);R(x-9,y-21,18,2,'#ffedb961');R(x-8,y-12,16,1,dark)
 }
 function sofa(x,y,w=82,col=accent){
  base(x,y,w,26);let a=x-w/2;
  box(a+2,y-32,w-4,32,dark);R(a+4,y-30,w-8,19,col);R(a+4,y-30,w-8,3,'#ffdaa737');
  for(let i=0;i<3;i++){
   let xx=a+7+i*(w-14)/3;R(xx,y-28,1,13,'#46213977');R(xx+7,y-23,2,2,dark);
   box(xx,y-16,(w-14)/3,13,col,dark);R(xx+1,y-15,(w-14)/3-2,2,'#ffcd9055')
  }
  for(let xx of [a,a+w-9]){box(xx,y-19,9,19,col);R(xx+1,y-18,7,3,'#ffe09b69');R(xx+1,y-6,7,5,'#47213864')}
  box(a+12,y-23,14,13,wood,dark);R(a+14,y-21,10,8,cream);R(a+17,y-20,4,6,accent)
 }


 function bed(x,y,color=leaf,hospital=false){
  let a=x-22;
  base(x,y,44,62);
  box(a,y-75,44,73,dark);R(a+1,y-74,42,9,oak);R(a+1,y-74,42,2,wood);
  box(a+2,y-67,40,59,cream,dark);
  box(a+7,y-69,31,15,wood,brown);R(a+8,y-68,28,11,white);R(a+10,y-58,25,2,'#e9b593');
  box(a+1,y-52,42,45,color,dark);
  R(a+2,y-51,40,7,'#ffe9bc68');R(a+2,y-51,40,1,cream);R(a+2,y-44,40,1,'#2d254652');
  R(a+2,y-43,3,35,'#2d254652');R(a+38,y-44,3,35,'#2d254650');
  if(!hospital)for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   R(a+9+i*8,y-39+j*9,1,4,'#def0bc79');R(a+8+i*8,y-38+j*9,3,1,'#def0bc79')
  }
  for(let i=0;i<2;i++)R(a+3,y-20+3*i,38,1,hospital?mint:wood);
  if(hospital){
   for(let k=0;k<5;k++)R(a+4+k*9,y-15,2,14,steel);
   box(a,y-19,44,5,fog);box(a,y-5,44,5,steel);
   for(let i of [a,a+41])R(i,y-71,3,69,fog)
  }else{box(a,y-13,44,12,brown);R(a+2,y-10,40,4,oak);R(a+1,y-12,42,1,wood)}
  for(let i of [a+1,a+39])R(i,y-4,4,5,ink)
 }
 function tall(x,y,variant='locker'){
  let w=variant==='closet'?42:34,h=53,a=x-w/2;
  base(x,y,w,16);
  let c=variant==='fridge'?fog:variant==='closet'?oak:steel;
  box(a,y-h,w,h,ink);R(a+1,y-h+1,w-2,4,c);
  if(variant==='fridge'){
   for(let [top,hh] of [[y-48,15],[y-32,29]]){
    R(a+1,top,w-2,hh,c);R(a+2,top,w-6,hh-2,'#ecdfba');R(a+2,top,2,hh-3,'#ffead3');R(a+w-7,top+4,2,hh-8,steel)
   }
   R(a+6,y-28,9,10,cream);R(a+8,y-29,3,3,accent);R(a+7,y-23,6,1,oak);R(a+13,y-42,4,3,leaf);
   R(a+3,y-2,w-6,1,rim)
  }else{
   for(let j=0;j<2;j++){
    let xx=a+1+j*(w/2-1);
    box(xx,y-h+5,w/2-1,h-6,c,ink);
    R(xx+1,y-h+6,w/2-3,1,'#ffe6c566');R(xx+1,y-h+6,1,h-9,'#ffe6c537');
    if(variant==='locker'){
     for(let k=0;k<3;k++){R(xx+3,y-h+10+k*3,9,1,blue);R(xx+3,y-14+k*3,9,1,blue)}
     box(xx+4,y-33,7,5,cream,blue);R(xx+3,y-25,2,6,ink)
    }else{
     box(xx+2,y-h+8,16,h-14,oak,brown);R(xx+3,y-h+9,11,1,wood);R(xx+4,y-h+12,1,21,'#5a334c33');
     box(xx+(j?3:13),y-27,4,7,sand,dark)
    }
   }
  }
 }
 function radio(x,y,kind='c'){
  base(x,y,34,16);cabinet(x,y,34,17);
  R(x-12,y-9,24,6,dark);R(x-3,y-7,6,1,wood);
  let yy=y-19,orb=kind==='res';
  box(x-13,yy-13,26,13,orb?blue:steel);
  box(x-12,yy-11,24,10,black);
  for(let i of [-7,7]){disc(x+i,yy-6,4,orb?'#388a99':steel);disc(x+i,yy-6,3,ink);R(x+i-1,yy-7,2,3,orb?mint:wood)}
  R(x-2,yy-9,4,4,orb?mint:coral);R(x-3,yy-3,6,1,fog);
  line(x+7,yy-13,x+13,yy-23,ink);R(x+12,yy-24,3,2,orb?mint:coral);
  motions.push([x-2,yy-9,orb?white:cream]);
  if(orb)light(x,yy-6,37,mint,.24)
 }
 function crate(x,y,w=27,col=oak){
  base(x,y,w,14);let a=x-Math.floor(w/2);
  box(a,y-20,w,20,brown);R(a+1,y-19,w-2,6,col);R(a+1,y-18,w-2,1,wood);R(a+1,y-13,w-2,1,rim);
  for(let u of [a+3,a+w-6]){R(u,y-19,3,18,dark);R(u,y-19,1,18,wood)}
  box(x-3,y-14,6,7,sand,dark);R(x-1,y-12,2,3,ink)
 }
 function counter(x,y,w,k){
  base(x,y,w,18);let a=cabinet(x,y,w,20,k==='wash'?steel:oak,cream);
  for(let i=0;i<4;i++){box(a+2+i*(w-4)/4,y-16,(w-4)/4,14,wood,brown);R(a+8+i*(w-4)/4,y-14,5,2,dark)}
  box(a+1,y-33,w-2,14,wood);R(a+2,y-32,w-4,10,'#fce0a8');
  box(a+5,y-32,26,11,steel,blue);R(a+8,y-30,20,7,blue);R(a+9,y-29,18,1,fog);
  R(a+17,y-38,2,10,steel);R(a+16,y-39,6,3,fog);R(a+20,y-37,2,3,steel);
  if(k==='kitchen'){
   box(a+w-37,y-32,31,12,iron());for(let i of [-30,-14]){oval(a+w+i,y-26,5,3,ink);oval(a+w+i,y-26,4,2,steel);oval(a+w+i,y-26,3,1,black)}
   R(x-7,y-30,15,6,oak);cup(x,y-26);R(x+12,y-33,5,5,red());R(x+13,y-34,3,1,leaf)
  }
 }
 function red(){return '#d15447'}function iron(){return '#4a5363'}
 function clock(x,y){
  disc(x,y,10,ink);disc(x,y,9,oak);disc(x,y,7,cream);
  for(let i=0;i<12;i++)R(x+6*Math.cos(i*Math.PI/6),y+6*Math.sin(i*Math.PI/6),1,1,dark);
  line(x,y,x+4,y+1,ink);line(x,y,x+5,y+2,dark);line(x,y,x-5,y+2,coral)
 }
 function threshold(x,y,w){
  R(x-w/2,y-4,w,8,'#2b1b414d');R(x-w/2,y-1,w,3,dark);R(x-w/2,y-1,w,1,sand);
  for(let xx of [x-w/2,x+w/2-4]){R(xx,y-35,4,37,rim);R(xx,y-34,2,32,oak)}
 }
 function porch(){
  R(286,384,68,17,ink);R(288,385,64,15,brown);R(290,386,60,12,wood);
  for(let i=0;i<4;i++)R(291,387+i*3,58,1,dark);
  R(302,386,36,11,accent);R(304,387,32,1,cream);R(304,395,32,1,sand);
  P('exit',320,389);P('spawn',320,350)
 }
 function guitar(x,y){
  oval(x,y-9,8,9,ink);oval(x,y-9,7,8,oak);disc(x,y-16,6,dark);disc(x,y-16,5,oak);
  disc(x,y-12,3,ink);R(x-1,y-34,3,21,rim);R(x,y-33,1,27,wood);R(x-3,y-37,6,5,brown);R(x-4,y-7,8,2,dark)
 }
 function bike(x,y){
  base(x,y,48,13);
  for(let i of [-15,15]){disc(x+i,y-9,10,ink);disc(x+i,y-9,8,steel);disc(x+i,y-9,6,dark);disc(x+i,y-9,5,ground)}
  for(let [a,b,c,d] of [[-15,-9,-6,-20],[-15,-9,0,-9],[0,-9,-8,-24],[0,-9,10,-22],[-6,-20,10,-22],[15,-9,9,-27]])line(x+a,y+b,x+c,y+d,accent,2);
  R(x-12,y-25,9,3,ink);R(x+6,y-27,9,2,ink)
 }
 function home(){
  floor(20,47,600,353);
  floor(257,50,126,140,true,'#a07874');
  floor(21,204,147,67,true,'#b28f74');
  rug(144,118,113,56,'#537e84');rug(485,117,112,58,'#a54e50');
  rug(398,271,146,78,'#b6534b');rug(100,301,105,56,'#5f7879');
  rug(546,277,76,83,'#7b5267');
  panel(18,13,604,47);
  windowPane(149,21,63,30);windowPane(510,21,57,29);
  panel(254,12,132,64);windowPane(320,18,108,47,false,true);
  B(264,68,111,13);box(263,69,114,11,oak);R(264,70,112,4,wood);
  for(let i=266;i<375;i+=13)R(i,74,1,5,brown);
  plant(275,71,.7);plant(358,73,.74);plant(369,74,.85);
  P('balcony',320,82);P('window',310,106);
  for(let i=0;i<10;i++){
   let xx=268+i*11,yy=23+Math.floor(Math.sin(i*.36)*6);
   if(i<9)line(xx,yy,xx+11,23+Math.floor(Math.sin((i+1)*.36)*6),ink);
   R(xx-1,yy,3,4,cream);light(xx,yy,10,yellow,.5,false)
  }
  plant(275,131,1.6,true);plant(368,149,1.2,true);chair(358,115,oak);
  divider(246,14,159);divider(382,14,159);
  poster(101,26);P('d',104,75);
  poster(438,21,30,23,'notice');clock(581,36);
  bed(51,125,leaf);P('bed',51,126);
  base(89,79,24,13);cabinet(88,79,24,15);lamp(83,60);box(90,56,7,9,ink);R(91,57,5,6,mint);
  desk(154,88,76,'pc');P('pc',173,88);chair(142,104,leaf);
  tall(220,81,'closet');P('closet',218,83);
  plant(223,148,1.28,true);

  desk(444,82,78,'work');P('dan',443,84);chair(455,106);
  radio(417,139);P('c',417,139);guitar(444,140);
  bed(581,122,'#ae595e');crate(585,149);P('secret',585,149);P('npc',519,111);
  for(let [a,b] of [[18,116],[176,286],[354,485],[546,622]])panel(a,160,b-a,46);
  threshold(146,204,60);threshold(320,204,68);threshold(516,204,61);
  poster(260,166,19,24,'lake');poster(431,165,22,25,'lake');clock(376,181);
  tall(44,228,'fridge');P('fridge',44,228);counter(110,237,89,'kitchen');P('side',104,239);
  for(let i=0;i<4;i++){R(72+i*11,179,2,9,steel);R(71+i*11,177,4,4,wood)}
  R(71,175,43,3,brown);
  shelf(222,222,54);P('b',222,223);
  base(405,224,72,16);cabinet(405,224,72,17);monitor(405,205,43,true);plant(434,204,.55);P('tv',405,225);
  plant(465,228,1.33,true);
  poster(583,165,26,37,'mirror');P('mirror',582,207);
  chair(94,273,leaf);desk(110,306,74,'tea');P('a',110,307);chair(130,330,leaf);
  plant(37,316,1.15,true);plant(191,221,1.14,true);
  sofa(403,333,94);base(472,330,31,16);cabinet(472,330,31,18);lamp(472,308);
  desk(406,282,58,'none');papers(396,266);cup(420,264);
  base(236,339,55,20);cabinet(236,339,55,23);
  for(let j of [0,1]){box(212,322+j*7,49,7,oak,dark);R(231,324+j*7,9,1,sand)}books(215,313,21);plant(246,313,.84);
  radio(498,370,'res');P('res',498,370);
  tall(586,340);P('hide',586,340);
  bike(65,383);crate(121,379);plant(155,382,1.13,true);
  porch()
 }



 function bun(x,y,col,style){
  oval(x,y,6,4,brown);oval(x,y-1,6,4,col);
  if(style){oval(x,y-2,4,3,cream);R(x-2,y-4,4,3,coral)}
  else for(let dx of [-3,0,3])line(x+dx,y-4,x+dx+1,y-2,cream)
 }
 function showcase(x,y,what){
  base(x,y,90,20);cabinet(x,y,90,19,brown,sand);
  box(x-44,y-41,88,27,steel);R(x-42,y-39,84,22,'#59384b');
  for(let j=0;j<2;j++){
   R(x-42,y-29+j*11,84,1,wood);
   for(let i=0;i<6;i++){
    let a=x-35+14*i,b=y-34+11*j;
    if(what==='fruit'){
     for(let k=0;k<3;k++){disc(a-4+4*k,b+1-3*(k%2),3,[coral,sand,'#aecf6e'][i%3]);R(a-5+k*4,b-3*(k%2),1,1,cream)}
    }else bun(a,b,j?sand:oak,i%2)
   }
  }
  R(x-42,y-39,84,22,'#abfdec24');
  for(let i of [-32,10,18])line(x+i,y-18,x+i+12,y-39,'#cdf8ff7d',2);
  for(let i of [-41,0,41])R(x+i,y-39,2,24,fog);
  for(let i of [-32,-7,18]){R(x+i,y-15,11,6,cream);R(x+i+2,y-13,6,1,dark)}
  light(x,y-35,55,yellow,.27)
 }
 function stove(x,y,wash=false){
  base(x,y,43,18);box(x-21,y-43,43,43,steel);R(x-20,y-42,41,3,fog);
  R(x-20,y-38,40,35,wash?fog:blue);box(x-18,y-36,36,7,ink);
  R(x-15,y-34,10,3,mint);for(let i=0;i<4;i++)R(x+3+i*4,y-34,2,2,i?fog:coral);
  if(wash){
   disc(x,y-16,13,ink);disc(x,y-16,11,steel);disc(x,y-16,9,blue);
   oval(x,y-14,7,4,'#519aa1');oval(x-2,y-17,4,3,fog);
   line(x-6,y-18,x-1,y-23,white);
   R(x+10,y-18,3,6,cream)
  }else{
   box(x-17,y-25,34,19,black);R(x-14,y-21,28,11,'#914245');bun(x-7,y-16,oak,false);bun(x+7,y-16,sand,false);
   R(x-16,y-27,32,3,steel);light(x,y-16,39,coral,.46)
  }
 }
 function tripod(x,y,flash=false){
  base(x,y,24,13);
  for(let a of [-13,0,13])line(x,y-31,x+a,y-(a?0:6),ink,2);
  R(x-2,y-44,4,18,steel);
  if(flash){
   for(let j=-11;j<=11;j++){let k=13-Math.max(0,Math.abs(j)-5);R(x-k,y-50+j,k*2,1,steel);R(x-k+1,y-51+j,k*2-2,1,white)}
   light(x,y-49,68,'#ffdfa8',.52)
  }else{
   box(x-10,y-46,21,14,blue);R(x-6,y-48,7,3,ink);R(x-9,y-45,19,4,fog);disc(x+2,y-39,6,ink);disc(x+2,y-39,4,steel);disc(x+2,y-39,3,blue);R(x+1,y-41,2,2,mint);R(x-7,y-39,2,3,coral)
  }
 }
 function photos(x,y){
  for(let i=-5;i<5;i++){
   let a=x+i*14,b=y-Math.floor(i*i/4);
   line(a,b,a+14,y-Math.floor((i+1)*(i+1)/4),ink);
   if(i%2||i===2){box(a+1,b,12,14,cream,rim);R(a+3,b+2,8,8,choose([accent,blue,steel]));R(a+5,b+4,3,3,wood);R(a+4,b+7,5,3,leaf);R(a+6,b-2,2,5,oak)}
  }
 }
 function tram(){
  for(let k=0;k<2;k++)R(185,71+k*8,260,3,iron());
  B(185,16,270,71);
  box(188,15,264,57,accent);R(191,17,258,6,wood);R(189,49,262,4,cream);R(189,66,262,5,blue);
  for(let j=0;j<10;j++){
   let x=192+j*26;
   if(j===4||j===5){box(x,24,24,43,steel);R(x+2,47,19,2,cream)}
   box(x+1,26,21,19,blue);R(x+2,27,19,2,sand);R(x+3,29,17,10,'#c67560');R(x+11,28,2,16,ink);R(x+4,40,6,3,steel);R(x+13,40,5,3,steel);
   line(x+4,37,x+10,29,'#ffdf9e77');R(x+7,31,1,2,white)
  }
  R(295,67,50,3,cream); for(let i=0;i<18;i++)R(189+i*15,85,9,2,sand);
  light(320,60,84,yellow,.24)
 }
 function beacon(x,y){
  base(x,y,34,17);box(x-17,y-67,34,67,blue);box(x-14,y-64,28,51,black);
  for(let i=0;i<7;i++){
   R(x-12,y-62+i*7,24,4,steel);R(x-11,y-61+i*7,11,2,ink);
   for(let j=0;j<3;j++)R(x+1+4*j,y-61+i*7,2,2,rand(2)?mint:coral)
  }
  R(x-11,y-10,21,4,ink);motions.push([x+1,y-34,mint]);light(x,y-38,38,mint,.15)
 }
 function heartbeat(x,y){
  base(x,y,26,14);cabinet(x,y,26,19,fog,steel);box(x-14,y-42,28,23,fog);box(x-12,y-40,23,16,black);
  let trace=[-10,-5,-3,-1,2,4,6,9],heights=[1,1,-1,3,-5,4,1,1];
  for(let j=1;j<trace.length;j++)line(x+trace[j-1],y-32+heights[j-1],x+trace[j],y-32+heights[j],mint);
  light(x,y-32,33,mint,.22)
 }
 function drip(x,y){
  base(x,y,15,9);R(x-9,y-3,19,3,ink);R(x-1,y-58,3,55,blue);R(x,y-58,1,56,fog);R(x-8,y-57,17,2,fog);
  R(x+6,y-56,1,5,cream);box(x+2,y-52,9,15,fog);R(x+3,y-45,7,7,mint);R(x+6,y-37,1,18,cream);line(x+6,y-19,x+2,y-13,cream)
 }
 function piano(x,y){
  base(x,y,74,21);box(x-37,y-46,74,46,dark);R(x-35,y-44,70,22,brown);R(x-35,y-44,70,2,wood);
  box(x-36,y-20,72,11,ink);for(let i=0;i<22;i++){R(x-33+3*i,y-19,2,9,white);if(i%4)R(x-31+i*3,y-19,2,5,black)}R(x-6,y-3,13,2,sand);
  R(x-12,y-37,24,15,cream);R(x,y-37,1,15,oak);
  for(let i=0;i<4;i++){R(x-10,y-35+i*3,7,1,ink);R(x+2,y-35+i*3,7,1,ink)}
 }
 function chandelier(x,y,length){
  R(x,y,1,length,ink);R(x-3,y+length-5,7,5,steel);
  for(let k=0;k<7;k++)R(x-k-5,y+length+k,11+2*k,1,k<4?wall:accent);
  R(x-11,y+length+6,23,2,sand);oval(x,y+length+8,6,2,white);
  light(x,y+length+12,67,'#ffb064',.42)
 }
 function chalkboard(){
  box(260,19,120,41,oak);box(263,22,114,35,'#245453',dark);
  for(let i=0;i<4;i++){
   R(271,27+i*7,12+rand(15),1,cream);R(300,27+i*7,2,1,fog);R(305,27+i*7,6+rand(9),1,cream)
  }
  line(329,49,345,27,white);line(345,27,364,49,white);R(329,49,35,1,white);
  for(let i=0;i<8;i++)R(345,29+i*3,1,1,sand);R(360,56,9,2,white);R(302,55,12,2,steel)
 }
 function gymRack(x,y){
  base(x,y,86,15);for(let i of [-39,39])R(x+i,y-42,4,42,blue);
  for(let j of [0,1,2]){
   R(x-41,y-9-j*13,84,3,steel);
   for(let i=-1;i<=1;i++){
    let a=x+i*24,b=y-13-j*13;R(a-9,b-1,19,3,fog);
    for(let dx of [-10,6]){box(a+dx,b-5,5,11,blue);R(a+dx+1,b-4,3,2,accent)}
   }
  }
 }

 function clue(x,y){
  // Each closing clue has a tangible location, including the optional stories.
  if(id==='laundry'){stove(x,y,true);return}
  if(id==='dorm'){tall(x,y,'closet');cup(x,y-52);cup(x+9,y-55);return}
  if(id==='station'||id==='cinema'){sofa(x,y,56);return}
  if(id==='depot'){chair(x,y,blue);return}
  if(id==='music'){base(x,y,20,10);guitar(x,y);return}
  if(id==='radio'){radio(x,y);return}
  if(id==='admin'){beacon(x,y);R(x-5,y-10,10,7,cream);return}
  crate(x,y,36);
  let b=y-18;
  switch(id){
   case 'college':
    oval(x,b-4,7,4,yellow);disc(x+4,b-9,4,sand);R(x+6,b-10,1,1,ink);R(x+7,b-8,4,2,coral);R(x-5,b-5,6,2,sand);break;
   case 'elina':
    disc(x,b-3,6,ink);disc(x,b-3,4,steel);disc(x,b-3,3,blue);R(x+1,b-6,2,2,mint);break;
   case 'antique':
    disc(x,b-9,9,ink);disc(x,b-9,8,steel);disc(x-2,b-7,4,white);disc(x-2,b-12,2,white);R(x+2,b-14,3,2,mint);R(x-8,b-2,16,3,dark);break;
   case 'photo':case 'core':
    poster(x,b-21,23,21);break;
   case 'ward':
    box(x-12,b-8,24,10,cream,wood);R(x-10,b-7,18,5,white);break;
   case 'cafe':
    cup(x-6,b);cup(x+5,b+1);break;
   case 'hospital':
    plant(x,b,.78);R(x-2,b-19,5,5,cream);R(x-5,b-16,11,2,white);R(x,b-17,2,3,coral);break;
   case 'gym':
    line(x,b-7,x+7,b-18,coral,2);line(x,b-7,x-7,b-18,coral,2);disc(x,b-5,6,ink);disc(x,b-5,5,fog);R(x-1,b-7,2,5,steel);break;
   case 'mall':
    box(x-11,b-24,22,25,leaf);R(x-15,b-24,6,22,leaf);R(x+9,b-24,6,22,leaf);R(x,b-24,1,24,ink);R(x+3,b-21,6,9,cream);break;
   case 'market':
    box(x-12,b-12,25,13,fog);box(x-9,b-18,19,8,ink);R(x-6,b-16,13,3,mint);
    for(let i=0;i<5;i++)R(x-9+i*4,b-7,2,4,blue);break;
   case 'lab':case 'reactor':
    box(x-11,b-8,22,10,leaf);for(let i=0;i<4;i++)R(x-8+4*i,b-6,3,3,i%2?mint:sand);break;
   default:
    papers(x,b+1);if(id==='library')books(x-15,b+1,13,14)
  }
 }
 function shared(){
  let tech=['metal','veil'].includes(theme),hospital=theme==='clinic';
  let index=Object.keys(styles).indexOf(id),flip=index%2===1;
  let sx=x=>flip?640-x:x;
  let stock=({market:'cans',mall:'cans',post:'files',repair:'files',bakery:'bread',laundry:'bottles',cafe:'bottles',hospital:'bottles',ward:'bottles',photo:'bottles',lab:'boxes',archive:'files',admin:'files',factory:'boxes'})[id]||(tech?'files':'books');
  floor(20,53,600,347,tech||hospital||theme==='shop'||['post','station','mall'].includes(id));
  if(!tech&&!hospital){
   rug(320,219,143,113,theme==='club'?'#934257':accent);
   rug(sx(138),222,148,76,wall);
  }else{
   for(let i of [128,278,339])for(let x=26;x<611;x+=13)R(x,i,7,2,i===278?sun:'#c6d6c964');
   for(let x of [270,370]){R(x,72,2,260,'#fcdb8e62');R(x+3,72,1,260,'#331e444d')}
  }
  panel(18,14,604,50);
  if(!tech&&id!=='cinema'){
   windowPane(sx(185),22,77,34,!hospital);windowPane(sx(495),22,74,34,!hospital)
  }else{
   for(let x of [180,470]){box(x-37,23,74,15,blue);R(x-32,27,64,5,mint);R(x-30,28,60,2,white);light(x,31,67,'#83ded8',.42)}
  }
  poster(sx(394),24,23,30,'notice');clock(sx(256),39);
  poster(320,22,48,32,(id==='lab'||id==='post')?'notice':'lake');P('d',320,66);
  shelf(sx(79),82,81,stock);P('b',sx(79),84);
  plant(sx(133),93,1.47,true);
  desk(sx(482),99,91,'pc');P('c',sx(482),100);
  let ax=sx(132),ay=228+(index%3)*14;
  desk(ax,ay,85,id==='cafe'?'tea':'work');P('a',ax,ay+2);
  let side=sx(499);
  base(side,240,61,18);cabinet(side,240,61,24,tech?steel:brown,wood);
  for(let col of [-1,1])for(let j of [0,1]){box(side+14*col-13,221+j*7,27,7,tech?blue:oak,dark);R(side+14*col-3,223+j*7,6,1,wood)}
  papers(side-4,212);cup(side+17,211);P('side',side,241);
  clue(sx(57),366);P('secret',sx(57),366);
  tall(sx(581),367);P('hide',sx(581),368);
  radio(sx(466),337,'res');P('res',sx(466),338);
  P('npc',sx(198),ay-15);
  dressing(sx,stock,ax,ay,tech,hospital);
  porch()
 }
 function dressing(sx,stock,ax,ay,tech,hospital){
  const row=(y,w=85)=>{for(let x of [153,463])sofa(sx(x),y,w,accent)};
  const X=x=>sx(x);
  function greenery(){for(let x of [53,590])plant(X(x),159,1.46,true);plant(X(250),349,1.26,true)}
  function signal(x,y,style=0){
   box(x-49,y-21,98,43,steel);box(x-45,y-18,90,36,ink);
   for(let i=-40;i<=40;i++)R(x+i,y+Math.round(Math.sin(i*.31)*Math.sin(i*.07)*12),1,2,style?coral:mint);
   for(let i=0;i<7;i++)R(x-39+i*12,y+14,6,1,style?yellow:steel);
   light(x,y,48,style?coral:mint,.22)
  }
  function school(){
   for(let x of [198,411])for(let y of [157,298]){
    desk(sx(x),y,77,id==='cafe'?'tea':'work');chair(sx(x+7),y+21,wall)
   }
  }
  function shelving(){
   for(let x of [148,480])for(let y of [161,303])shelf(sx(x),y,114,stock,2)
  }
  switch(id){
   case 'elina':
    P('b',111,85);bed(X(72),153,accent);plant(X(390),89,1.4,true);
    divider(248,17,120);panel(20,159,124,39);panel(206,159,53,39);threshold(175,197,62);
    poster(X(87),165,26,23);plant(X(218),150,1.1,true);
    photos(321,39);tripod(X(413),189);tripod(X(585),192,true);
    sofa(X(193),339,99,accent);guitar(X(127),337);chair(ax+31,ay+22);
    desk(X(436),304,59,'tea');plant(X(540),307,1.4,true);plant(X(579),96,1.2,true);break;
   case 'dorm':
    bed(X(172),148,accent);bed(X(569),134,leaf);plant(X(390),89,1.4,true);
    photos(321,42);sofa(X(193),339,99,accent);guitar(X(127),337);chair(ax+31,ay+22);bike(X(533),311);
    shelf(X(366),150,72,'boxes',2);tall(X(55),192,'closet');break;
   case 'core':case 'reactor':case 'radio':case 'lab':case 'factory':
    for(let y of [92,184,291]){
     let a=X(91),b=X(564);line(a,y,X(245),y,ink,3);line(X(245),y,320,188,ink,3);line(b,y,X(403),y,blue,3);line(X(403),y,320,188,blue,3)
    }
    for(let x of [83,136,495,553])beacon(X(x),162);
    for(let x of [96,182,539])beacon(X(x),323);
    if(id==='core'||id==='reactor'){
     signal(320,39,id==='reactor');
     for(let i=0;i<3;i++){
      g.beginPath();g.strokeStyle=i===2?sun:'#14172c';g.lineWidth=i===2?1:3;g.ellipse(320,196,78+i*9,56+i*6,0,0,Math.PI*2);g.stroke()
     }
     for(let i=0;i<12;i++){let a=i*0.523599;R(319+Math.cos(a)*86,196+Math.sin(a)*61,4,3,i%2?sun:coral)}
     device(320,215,id==='core'?mint:coral)
    }else if(id==='lab'){
     desk(335,198,93,'none');box(319,160,33,18,steel);box(322,145,27,17,fog);box(324,147,23,10,blue);
     for(let x of [329,339])R(x,150,3,3,mint);R(335,140,1,5,steel);R(334,138,3,3,coral);
     for(let x of [310,350])box(x,164,10,7,fog);
     tripod(405,200)
    }else if(id==='radio'){
     signal(320,39);desk(320,192,95,'none');monitor(300,167);monitor(340,167);
     for(let i=0;i<10;i++)R(292+i*6,175,4,3,i%3?steel:mint);tripod(388,180)
    }else{
     stove(303,208);stove(348,208);crate(407,201);signal(320,39,1)
    }
    break;
   case 'ward':case 'hospital':
    signal(320,39);
    for(let x of [180,382,557]){bed(X(x),158,leaf,true);drip(X(x+33),120);heartbeat(X(x-40),145)}
    counter(X(162),349,105,'wash');plant(X(392),330,1.4,true);
    if(id==='hospital'){sofa(332,257,118,leaf);plant(246,257,1.28,true)}
    else{bed(338,283,leaf,true);drip(376,252);heartbeat(297,273)}
    break;
   case 'library':case 'archive':
    shelving();greenery();
    for(let x of [254,389]){shelf(X(x),115,69,stock);shelf(X(x),265,58,stock);shelf(X(x),335,58,stock,2)}
    for(let i of [0,1]){let xx=X(392)+i*14;line(xx,211,xx-6,269,ink,3);line(xx,211,xx-6,269,wood)}
    for(let i=0;i<6;i++)R(X(392)-i,215+9*i,15,2,wood);
    if(id==='archive')signal(320,39);break;
   case 'market':
    shelving();showcase(X(368),117,'fruit');showcase(X(244),285,'fruit');tall(X(572),102,'fridge');greenery();break;
   case 'mall':
    shelving();greenery();
    for(let v of [104,263]){
     base(335,v,110,9);R(280,v-45,111,3,steel);
     for(let x of [280,389]){R(x,v-42,3,41,ink);R(x-4,v-3,11,3,iron())}
     for(let i=0;i<5;i++){let x=290+i*21,c=[leaf,coral,steel,sand,accent][i];R(x,v-46,2,10,ink);box(x-6,v-36,14,26,c);R(x-9,v-34,20,7,c);R(x-4,v-36,9,2,wood)}
    }
    break;
   case 'post':
    shelving();
    for(let x of [185,317,411]){crate(X(x),124,40);crate(X(x+23),136,32);crate(X(x+8),105,27)}
    for(let i=0;i<4;i++){let x=X(355+i*19);box(x,28,18,22,accent);R(x+4,32,11,3,black);R(x+5,39,9,4,cream)}
    break;
   case 'bakery':
    for(let x of [178,223,268])stove(X(x),120);
    shelf(X(565),165,61,'bread');showcase(X(147),321,'bread');showcase(X(409),185,'bread');
    desk(295,255,66,'tea');chair(295,275);greenery();break;
   case 'cafe':
    school();greenery();counter(X(338),112,115,'kitchen');sofa(X(531),318,79);break;
   case 'college':
    school();greenery();chalkboard();
    for(let x of [77,538])tall(X(x),312);
    break;
   case 'studio':
    school();photos(321,42);tripod(X(546),156);tripod(X(575),174,true);shelf(X(91),322,69,'files');break;
   case 'cinema':
    for(let y of [151,306])row(y,114);
    box(236,16,168,76,ink);R(240,21,160,65,'#e9ae95');disc(339,42,12,cream);
    for(let i=0;i<160;i++){let h=Math.round(13+Math.sin(i*.09)*8+Math.cos(i*.13)*5);R(240+i,84-h,1,h,blue);if(i%5===1)R(240+i,82-h,1,4,sand)}
    B(236,16,168,77);P('d',320,93);light(320,51,122,'#ffcea5',.28);
    for(let x of [209,410])for(let j=0;j<4;j++){R(x+6*j,14,6,78,accent);R(x+6*j,14,2,78,dark)}
    break;
   case 'station':case 'metro':case 'depot':
    tram();P('d',320,86);
    box(286,15,68,19,steel);box(288,17,64,15,ink);
    for(let j=0;j<3;j++)for(let k=0;k<4;k++){
     let a=292+k*15,b=20+j*4;R(a,b,4+rand(8),1,id==='depot'?mint:sand)
    }
    if(id==='depot'){
     let xx=X(132),yy=ay-18;box(xx-11,yy-7,21,12,red());box(xx-14,yy-9,27,5,dark);
     disc(xx,yy,4,wood);disc(xx,yy,2,ink);R(xx-13,yy-8,5,5,red());R(xx+7,yy-8,5,5,red())
    }else if(id==='station'){
     box(ax-11,ay-31,19,15,steel);R(ax-9,ay-29,14,3,ink);R(ax-6,ay-28,7,7,cream);R(ax-6,ay-23,7,1,coral)
    }
    if(id!=='depot'){row(157,114);row(306,114);for(let x of [64,579]){tall(X(x),161);clock(X(x),120)}}
    else{for(let x of [84,164,411,521]){crate(X(x),311,48);crate(X(x+18),329)}bike(320,169);stove(X(497),174)}
    break;
   case 'laundry':
    for(let x of [92,142,192,242,458,508,558])stove(X(x),164,true);
    for(let x of [95,145,195])stove(X(x),332,true);
    counter(X(477),294,101,'wash');
    for(let j=0;j<3;j++)box(X(111),311-j*5,24,5,j%2?fog:cream);
    break;
   case 'repair':
    bike(X(188),150);bike(X(230),325);crate(X(187),339);
    for(let x of [414,472,530])stove(X(x),178);gymRack(X(116),303);signal(320,39);break;
   case 'gym':
    for(let x of [112,231,410,528])gymRack(X(x),147);
    gymRack(X(138),323);gymRack(X(516),307);
    for(let i=0;i<4;i++){let x=240+48*i;box(x,157,31,98,blue);R(x+3,164,25,2,steel);R(x+3,245,25,2,steel)}
    break;
   case 'music':
    piano(X(197),154);piano(X(514),310);greenery();
    for(let i=0;i<5;i++){let x=X(103+i*25);guitar(x,320);B(x-8,308,16,12)}
    for(let x=287;x<368;x+=24)guitar(x,59);
    break;
   case 'antique':
    clock(ax,ay-29);piano(X(151),157);shelf(X(495),167,83);sofa(X(437),297,135);greenery();
    for(let i=0;i<3;i++){let x=X(89+i*39);tall(x,320,'closet');clock(x,287)}
    break;
   case 'photo':
    box(ax-17,ay-26,35,12,steel);box(ax-14,ay-24,29,8,blue);R(ax-8,ay-23,15,6,cream);R(ax-7,ay-23,12,4,dark);tripod(X(196),150,true);tripod(X(530),161);tripod(X(167),319);tripod(X(408),305,true);
    box(239,17,162,121,ink);R(243,20,154,114,'#dfcfb9');B(239,17,162,80);
    photos(321,46);P('d',320,99);chair(320,123);greenery();break;
   case 'admin':
    signal(320,39);beacon(X(180),162);beacon(X(536),164);desk(X(228),304,84,'pc');sofa(X(423),292);break;
   default:row(318);shelf(X(177),152,65,stock);plant(X(396),137,1.38,true)
  }
  if(!tech&&!hospital)chandelier(X(581),14,16)
 }
 function device(x,y,color){
  base(x,y,92,36);
  for(let i=0;i<3;i++)oval(x,y-9-i*4,56-4*i,14,i===1?steel:ink);
  for(let dx of [-39,39]){
   box(x+dx-6,y-73,13,53,blue);R(x+dx-4,y-68,4,41,color);R(x+dx-6,y-57,12,3,steel)
  }
  disc(x,y-47,30,black);disc(x,y-47,28,steel);disc(x,y-47,25,blue);disc(x,y-47,22,black);disc(x,y-47,20,color);disc(x,y-47,16,ink);disc(x,y-47,10,color);disc(x,y-47,6,white);
  light(x,y-47,85,color,.54);motions.push([x-2,y-49,white])
 }
 R(0,0,W,H,'#101226');B(0,0,W,16);B(0,400,W,H-400);
 divider(9,15,386);divider(619,15,386);B(0,0,20,H);B(620,0,20,H);
 if(id==='home')home();else shared();
 for(let x of [21,615])R(x,60,4,339,'#1d17332d');
 R(20,399,600,4,ink);R(20,399,600,1,wall);
 let depth=g.createRadialGradient(315,168,85,315,201,355);
 depth.addColorStop(0,'#28144400');depth.addColorStop(.65,'#25144716');depth.addColorStop(1,'#110f344a');
 R(0,0,W,H,depth);
 for(let [x,y,r,c,alpha] of glows)glow(x,y,r,c,alpha);
 function foreground(ctx,px,py,t){
  for(let [x,y,c] of motions)if(Math.sin(t*3+x)>.16){ctx.fillStyle=c;ctx.fillRect(x,y,2,2)}
 }
 return {canvas:C,blocks,points,lights,foreground,cup:id==='home'?{window:{x:319,y:71},table:{x:96,y:288}}:null}
}
})();

