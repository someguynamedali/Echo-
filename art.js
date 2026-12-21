'use strict';
// Baked at world resolution. Each room keeps the original walkable footprint.
const reflection=document.createElement('canvas'),sprites={},bloomCache=new Map();
function gradient(x,y,w,h,...colors){
 const p=g.createLinearGradient(x,y,x+w,y+h);
 colors.forEach((c,i)=>p.addColorStop(i/(colors.length-1),c));return p
}
function strokePath(color,width,...points){
 g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(points[0],points[1]);
 for(let k=2;k<points.length;k+=2)g.lineTo(points[k],points[k+1]);g.stroke()
}
function medical(x,y,n,c){
 R(x-n,y-3*n,n*2,n*6,c);R(x-3*n,y-n,n*2,n*2,c);R(x+n,y-n,n*2,n*2,c)
}
function cable(x,y,x2,y2,h){
 for(let [offset,color,w] of [[2,'#00081266',3],[0,'#06141d',2],[-1,'#46748177',.6]]){
  g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y+offset);
  g.bezierCurveTo(x+14,y+h+offset,x2-25,y2+h+offset,x2,y2+offset);g.stroke()
 }
}
function grime(x,y,w,h,n,c1,c2){
 for(let i=0;i<n;i++)R(x+rnd()*w,y+rnd()*h,1+Math.floor(rnd()*3),1,rnd()<.55?c1:c2)
}
function puddle(x,y,a,b,tint){
 g.save();g.translate(x,y);
 let d=0;
 for(let j=-b;j<=b;j++){
  d=d*.78+(rnd()-.5)*6;
  let width=Math.floor(a*Math.sqrt(1-j*j/(b*b))*(.8+rnd()*.24));
  R(d-width,j,width*2,1,'#020e1b5a');
  if(rnd()>.27)R(d-width,j,Math.floor(rnd()*width)+1,1,'#7dbfca38');
  if(rnd()>.3)R(d-width*.22+rnd()*width*.3,j,Math.floor(rnd()*width*.35)+1,1,tint);
 }
 g.restore()
}
function floorArt(r){
 g.save();g.beginPath();g.rect(0,0,W,H);g.clip();
 const base=['#2b383c','#254458','#254152','#325259','#244453','#315055','#303e46','#284957','#25434a'][r];
 R(0,0,W,H,'#0b1b28');
 for(let j=0;j<16;j++)for(let i=0;i<24;i++){
  let x=i*20,y=j*20;
  R(x,y,19,19,base);R(x,y,19,19,(i+j)%2?'#a4d3cb17':'#091c2628');
  R(x,y,19,1,'#93ccc539');R(x,y,1,19,'#92bdb325');R(x+18,y,1,19,'#081d244a');
  g.globalAlpha=rnd()*.24;R(x,y,20,20,'#001226');g.globalAlpha=1;
  grime(x,y,17,18,12,'#85b0b61f','#0f202531')
 }
 // Worn inlaid strips, seam repairs and ceramic chips.
 for(let k=0;k<34;k++){
  let x=rnd()*W,y=rnd()*H;
  for(let z=0;z<15;z++)oval(x+rnd()*33,y+rnd()*19,rnd()*11,rnd()*7,'#0e191f1f')
 }
 for(let k=0;k<22;k++){
  let x=rnd()*W,y=rnd()*H;
  for(let l=0;l<8;l++){
   let dx=rnd()*10-4,dy=rnd()*6;line(x,y,x+dx,y+dy,'#05141eb0');line(x,y+1,x+dx,y+dy+1,'#a1bbae40');x+=dx;y+=dy;
   if(rnd()>.7)R(x-2,y,4,2,'#142431')
  }
 }
 if(r===4||r===7){
  for(let x of [189,286]){R(x,40,5,280,'#0919239e');R(x+1,40,3,280,'#c3a669a1');R(x+1,40,1,280,'#ead59494');grime(x,40,3,278,125,'#453e28aa','#13212ab2')}
  if(r===7){g.globalAlpha=.38;medical(240,116,5,'#c9dad1');g.strokeStyle='#c9dad1';g.lineWidth=2;g.beginPath();g.arc(240,116,26,0,6.284);g.stroke();print('V E I L',240,158,'#c9dad1',12);g.globalAlpha=1}
 }
 if(r>=3&&r<=5)for(let y of [148,174])R(0,y,W,2,'#89c5b564');
 if(![4,7].includes(r)){let x=r%2?392:70;R(x-23,180,47,9,'#091f27');for(let i=-20;i<22;i+=3)R(x+i,181,1,7,'#597580')}
 for(let i=0;i<12;i++){
  let x=24+rnd()*423,y=63+rnd()*221;
  g.save();g.translate(x,y);g.rotate(rnd()*3);
  for(let n=0;n<1+rnd()*1.6;n++){
   R(2,2,9,12,'#03102399');R(0,0,9,12,n?'#8e9588':'#859496');
   for(let j=2;j<=7;j+=2)R(1,j,6,1,'#44545c');R(6,9,2,2,'#85433e');g.rotate(.48);g.translate(5,1)
  }g.restore()
 }
 // Directional pools cast by the hall fluorescents.
 for(let x of [160,324]){
  let u=x<240?-1:1;
  g.save();g.translate(x,42);g.scale(u,1);
  let beam=gradient(0,0,0,220,'#6dffe788','#39c4c337','#298fa500');
  g.fillStyle=beam;g.beginPath();g.moveTo(-19,0);g.lineTo(20,0);g.lineTo(122,221);g.lineTo(-54,221);g.fill();
  for(let i=0;i<55;i++){
   let z=rnd()*36-18;line(z,2,z*4+36,200,gradient(0,0,0,199,'#c2fcff36','#9cefff00'),rnd()*2)
  }
  light(0,28,110,'#40e5df66');g.restore()
 }
 puddle(322,155,41,13,'#79fff670');puddle(151,214,33,9,'#7de4ec65');puddle(328,272,60,9,'#59dcd64d');
 if(r===7||r===4||r===5)puddle(246,79,19,18,'#ff716750');
 for(let side of [-1,1]){
  let x=side===1?480:0;
  R(x,0,-side*94,H,gradient(x,0,-side*94,0,'#010714ba','#07112100'));
  if(adjacent(r).includes(r+side))light(x,160,86,'#3dcddb66')
 }
 R(0,224,W,96,gradient(0,224,0,96,'#00132900','#030c1d92'));
 for(let k=0;k<2;k++){
  let x=k?446:36;
  if(r===7||r===4||r===2)cable(x,42,x+(k?-76:69),k?76:141,50);
  if(r===0||r===1||r===3||r===5)cable(x,45,x+(k?-94:80),148,98);
 }
 g.restore()
}
function wallArt(r){
 for(let a of walls.filter(a=>a.r===r)){
  let x=a.x-ox(r),y=a.y-oy(r);
  R(x-4,y+7,a.w+8,a.h,'#06131b88');R(x,y,a.w,a.h,'#060c17');
  if(a.h===42){
   R(x,4,a.w,18,gradient(x,4,0,18,'#152b37','#52737a','#345463'));
   R(x,22,a.w,17,'#163647');R(x,22,a.w,3,'#86a8a2');R(x,26,a.w,1,'#0b1b25');R(x,37,a.w,3,'#274352');
   for(let j=0;j<a.w;j+=12){R(x+j,27,1,10,'#0b2834');R(x+j,7,1,15,'#27415255')}
   grime(x,6,a.w-2,30,420,'#a9c3be26','#0c181a58');
   for(let j=15;j<a.w-5;j+=84){R(x+j,4,6,35,'#0a1823a5');R(x+j,4,1,33,'#7c9b9b')}
   R(x,3,a.w,1,'#607e8877')
  }else if(a.w===14){
   let xx=x?x:x+9;R(xx,y,5,a.h,'#244454');R(xx+2,y,1,a.h,'#497484');
   for(let j=17;j<a.h-10;j+=47){R(xx-1,y+j,7,6,'#0a1620');R(xx-1,y+j,7,1,'#547f8d')}
  }else{R(x,y,a.w,2,'#476770');R(x,y+3,a.w,1,'#142432')}
 }
 for(let x of [160,324]){
  R(x-23,5,46,10,'#0d1b2b');R(x-21,8,42,5,'#378689');R(x-19,9,38,3,'#e9ffff');light(x,14,65,'#59fffdd1');
  R(x-16,9,32,3,'#efffff')
 }
 if(!adjacent(r).includes(r-3)){
  R(203,9,74,25,'#132327');R(205,11,70,20,'#1e4857');R(206,12,68,1,'#8facad');print(s.zone?'B'+(r+1)+' · VEIL':['ЩИТОВАЯ','VEIL','АРХИВ','072','','073','ПОСТ','','ХОЛЛ'][r],240,25,'#c0e7d7',11)
 }
 for(let side of [-1,1])if(adjacent(r).includes(r+side)){
  let x=side===1?464:4;for(let y of [117,198]){R(x,y,12,6,'#203948');R(x,y,12,2,'#adfff8');light(x+6,y,18,'#3be4f184')}
 }
 if(r===7||r===8||r===4){
  let x=r===4?435:54;R(x-14,6,28,28,'#0e2331');R(x-13,7,26,26,'#6e2935');medical(x,20,3,'#ffcfb4');light(x,20,32,'#ff514851')
 }
 if(r===7||r===6||r===8){cable(10,2,82,1,21);cable(387,1,469,2,15);cable(400,1,466,4,20)}
}
function ornament(a){
 let y=-a.h,xx=-a.w/2;
 if(a.type==='desk'||a.type==='monitor'){
  // Anglepoise desk lamp, metal rim and pools of light across the files.
  let x=a.type==='desk'?-29:31;
  if(a.type==='desk'){
   R(-14,y,29,20,'#523829');R(-14,y,29,2,'#ac7a55');R(-11,y-1,19,19,'#d5c398');
   for(let i=3;i<16;i+=3)R(-9,y+i,13,1,'#665d4a');R(-5,y-2,7,3,'#363c41');
   R(x-6,y,13,4,'#191d20');strokePath('#2b2421',3,x,y,x-6,y-13,x+3,y-24,x+9,y-24);
   strokePath('#b49168',1,x-1,y-2,x-7,y-14,x+3,y-25,x+8,y-25);
   R(x+5,y-25,9,4,'#35434a');R(x+2,y-22,15,4,'#162733');R(x+3,y-18,13,2,'#fff2bd');
   light(x+10,y-14,37,'#ff9b39a0');light(x+17,y+4,34,'#ffc86b8c');R(x+4,y-18,11,2,'#fff6ce')
  }else{
   light(0,y-11,58,'#3cffe984');R(-11,y-18,12,1,'#cbfff0');
   R(-26,y+12,5,5,'#222c32');R(-26,y+12,5,1,'#729493');
  }
  R(x+30*(x<0?2:-1),y+10,9,9,'#2c2524');R(x+30*(x<0?2:-1),y+10,9,5,'#8d998e');
  for(let z of [xx+4,xx+a.w-8])R(z,-10,3,6,'#8ba8a7')
 }else if(a.type==='bed'){
  R(xx+6,-67,a.w-12,49,gradient(0,-67,0,49,'#43adb044','#113846aa'));
  for(let x of [xx+2,-xx-4]){R(x,-71,2,42,'#b0c9c8');R(x-1,-55,4,4,'#54717a')}
  medical(0,-8,1,'#bf5654')
 }else if(a.type==='bench'||a.type==='chair'){
  for(let j=xx+2;j<-xx-6;j+=36){
   R(j,y+1,29,9,gradient(0,y+1,0,9,'#082b3c','#42878a'));R(j+1,y-13,28,1,'#91bab5');
   R(j-1,y-3,2,17,'#6b8c8d');R(j+3,-1,3,3,'#0b1922');R(j+23,-1,3,3,'#0b1922')
  }
 }else if(a.type==='locker'||a.type==='cabinet'){
  R(xx,-60,a.w,59,gradient(0,-60,0,59,'#57d1d929','#01162b72'));
  grime(xx+2,-57,a.w-6,53,80,'#8960437d','#22242460');
  if(a.type==='locker'){light(0,-40,26,'#45ffe85c');R(-6,-43,12,3,'#4df3cc')}
 }else if(a.type==='plant'){
  for(let i=0;i<21;i++){
   let x=rnd()*38-19,y=-28-rnd()*23;
   line(0,-17,x,y,'#193134');R(x-2,y-3,5,7,'#123739');R(x-1,y-5,3,7,i%2?'#347064':'#26574f');R(x,y-5,1,3,'#54a88a')
  }
 }
}
function scenery(){
 seed=345;back.width=reflection.width=W*3;back.height=reflection.height=H*3;g=back.getContext('2d',{willReadFrequently:true});
 for(let r=0;r<9;r++){
  g.save();g.translate(ox(r),oy(r));if(s.zone)districtFloor(r);else{floorArt(r);wallArt(r)}g.restore()
 }
 for(let a of props)if(a.w&&a.type!=='door'){
  let x=a.x-a.w/2,y=a.y-a.h;
  R(x-6,y+8,a.w+12,a.h+7,'#0006144d');R(x-2,y+6,a.w+5,a.h+4,'#0007118f');
  light(a.x,a.y-4,a.w*.95,'#020b17aa')
 }
 for(let a of props)if(a.type!=='door'&&!a.id.startsWith('battery')){
  g.save();g.translate(a.x,a.y);object(a);ornament(a);districtObject(a);g.restore()
 }
 // Map the luminance of the same artwork into an indigo/ultraviolet gradient.
 g=reflection.getContext('2d',{willReadFrequently:true});g.drawImage(back,0,0);
 let img=g.getImageData(0,0,1440,960),d=img.data;
 for(let i=0;i<d.length;i+=4){
  let r=d[i],b=d[i+2],v=(r+2*d[i]+b)/4;
  d[i]=v*.84+r*.2+4;d[i+1]=v*.59+Math.max(0,v-90)*.59;d[i+2]=v*1.28+b*.24+8
 }
 g.putImageData(img,0,0);
 for(let i=0;i<9;i++){
  let x=ox(i),y=oy(i);
  for(let j=0;j<11;j++){
   let xx=x+242+Math.sin(j*.45+i)*32+(j%2?5:-5),yy=y+52+j*21;
   g.save();g.translate(xx,yy);g.rotate(j%2?-.32:.32);oval(0,0,2.4,4,'#c6a1ff93');R(-2,5,4,3,'#cd9aff88');g.restore()
  }
  for(let j=0;j<16;j++){
   let xx=x+30+rnd()*420,yy=y+37,sz=rnd()*96;
   for(let n=0;n<6;n++){let xx2=xx+rnd()*14-7;line(xx,yy,xx2,yy+sz/6,'#180f38aa',2);xx=xx2;yy+=sz/6}
  }
  light(x+240,y+173,152,'#915cff34')
 }
 for(let j=0;j<960;j+=4)R(0,j,1440,1,'#0c03311c');
 g=ctx;makeSprites();visionMask()
}
function stamp(key,w,h,fn){
 let c=document.createElement('canvas'),prev=g;c.width=w;c.height=h;
 g=c.getContext('2d',{willReadFrequently:true});fn();g=prev;return sprites[key]=c
}
function pixelGrid(rows,x,y,palette){
 rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(palette[row[i]])R(x+i,y+j,1,1,palette[row[i]])})
}
function alexSprite(side,frame){
 let shadow='#070e19',wave=[0,2,3,2,0,-2,-3,-2][frame],up=side===0,profile=side===2;
 g.translate(18,49);
 for(let i of [-1,1]){
  let x=profile?wave*1.7*i:i*4,y=profile?Math.min(0,wave*i):wave*i;
  R(x-4,y-16,8,17,shadow);R(x-3,y-13,5,9,'#243146');R(x-3,y-13,2,7,'#3e5266');
  R(x-4,y-5,profile?10:8,6,shadow);R(x-3,y-4,6,2,'#51352c');R(x-3,y-2,profile?8:5,1,'#90634a')
 }
 if(frame)g.translate(0,-Math.floor(Math.abs(wave)*.7));
 let palette={k:shadow,b:'#713921',o:'#c85824',y:'#f49536',l:'#ffd87d',d:'#422727',s:'#335771',p:'#182b3a',a:'#8eacb1',h:'#122132',u:'#233849',m:'#35556b',t:'#609aa5',r:'#be683b',f:'#ffb372',w:'#ffd599'};
 pixelGrid([
  '...kkkddddddkkk...',
  '.kklyyyyyyyylookk.',
  'klyyooooooooooyyok',
  'klyoyyyyyyyyyyoybk',
  'klyobbbbbbbbbboybk',
  'kyyoyyyyyyyyyyoybk',
  'kyyoyyyyyyyyyyoybk',
  'koyoyyyyyyyyyooyok',
  'koookyyoyyoyykooob',
  'kboobyyoyyoyyboobk',
  'kbbdbyyyyyyyybdobk',
  '.kkkyyyyyyyyookkk.',
  '...kyooooooookk...',
  '..klyyyyyyyyobk...',
  '..kbbbbbbbbbdbk...',
  '..kkkkkkkkkkkkk...'
 ],-9,-27,palette);
 for(let i of [-1,1]){
  let x=profile?1+wave*i:i*9,y=profile?0:-i*wave;
  R(x-3,y-24,6,14,shadow);R(x-2,y-23,4,8,'#de7427');R(x-2,y-22,2,6,'#ffb143');R(x-2,y-18,4,2,'#ffe2a1');R(x-1,y-13,3,3,'#c38158')
 }
 if(up||profile)pixelGrid([
  '.kkkkkkkkkk.',
  'ktaaaaaaaask',
  'kssssssssspk',
  'kaaaaaaaaapk',
  'kppppppppppk',
  'ksmmmmmmmmpk',
  'kmpppppppppk',
  'kmpssssssppk',
  'kmpssllssppk',
  'kmpppppppppk',
  '.kkkkkkkkkk.'
 ],profile?-11:-6,-23,palette);
 else{R(-1,-23,2,10,'#763320');R(-5,-18,3,1,'#ffe3ad');R(3,-18,3,1,'#ffe3ad')}
 let hair=[
  '......kkk..k......',
  '....kkttmkkmk.....',
  '..kkttmmuuumukk...',
  '.ktmmuuuuuuhhhhk..',
  '..kmuuhuhhuuuhhkk.',
  '.ktmuuhuuuhhhhhhkk',
  'kmuuuhhhuhhhhkkk..'
 ];
 let face=up?[
  '.kmuuhuhhhhhhhhuk.',
  '.kmuuhhhhhhhhhhuk.',
  '.kmuuhhhhhhhhhhhk.',
  '.khuuhhhhhhhhhhhk.',
  '.khuuhhhhhhhhhhhk.',
  '..kkhhhhhhhhhhkk..',
  '...kkhhkhhhhkkk...',
  '.....kkkkkkk......'
 ]:profile?[
  '.kmuuuhhhkhhffrk..',
  '.kmuuhhhhrfffffk..',
  '.khuuhhhhrffkkfk..',
  '.khuhhhrffwfkkfwk.',
  '..khuhhrffwffffk..',
  '...khhhrffrrfffk..',
  '.....kkrrrrrrrk...',
  '......kddddddk....'
 ]:[
  '.kmuhhhhrrhkrrrkk.',
  '.kmuhhrrfffffffk..',
  '.khuhffwwwwwwffk..',
  '.krffkkffwffkkfrk.',
  '.krffkkfftffkkfrk.',
  '..krffffffffffrk..',
  '...krrffrrfffrrk..',
  '....kkrrrrrrrkk...'
 ];
 pixelGrid(hair.concat(face),-9,-42,palette);
 R(-7,-28,14,2,'#fbad43');R(-6,-26,12,1,'#7b3825');R(-6,-28,5,1,'#fff7ae')
}
function makeSprites(){
 for(let frame=0;frame<8;frame++){
  stamp('watcher'+frame,72,110,()=>bakeWatcher(frame));
  stamp('vision'+frame,96,120,()=>bakeVision(frame))
 }
 for(let side=0;side<3;side++)for(let f=0;f<8;f++)stamp('alex'+side+f,36,56,()=>alexSprite(side,f));
 stamp('battery',60,60,()=>{g.translate(30,50);object({type:"case",w:42,h:25});R(-9,-18,18,8,'#041a21');R(-7,-16,12,4,'#87ffd1')});
 stamp('door',100,48,()=>{
  R(5,2,90,46,'#061422');
  for(let x of [7,51]){
   R(x,5,42,40,gradient(0,5,0,41,'#688c92','#264150','#173041'));R(x,6,1,38,'#8dafb4');
   R(x+4,9,34,18,'#0b1820');R(x+5,10,32,16,gradient(0,10,0,16,'#0d2734','#356270'));
   for(let j=0;j<4;j++)R(x+5,11+j*4,32,1,'#162b39');
   for(let j=0;j<7;j++)R(x+6+j*5,10,1,16,'#13263499');
   R(x+4,29,34,4,'#0d212e');R(x+4,30,34,1,'#90abae');R(x+7,37,28,6,'#152b37');
   for(let i=0;i<4;i++)R(x+9+i*7,38,4,4,'#203949')
  }
  R(36,1,28,4,'#a22732');R(40,2,20,2,'#ffdfbe');R(46,25,8,9,'#081521');R(48,27,4,2,'#ff6d5f')
 });
 stamp('beam',190,184,()=>{
  g.beginPath();g.moveTo(0,90);g.lineTo(172,12);g.lineTo(172,172);g.lineTo(0,94);g.closePath();g.clip();
  light(2,92,172,'#fff6b69c');light(15,92,60,'#fffcdc4f')
 });
 stamp('shade',536,536,()=>{
  let p=g.createRadialGradient(268,268,22,268,268,268);
  p.addColorStop(0,'#04132600');p.addColorStop(.53,'#020c1a28');p.addColorStop(1,'#00051798');R(0,0,536,536,p)
 });
 stamp('shadeSmall',470,470,()=>g.drawImage(sprites.shade,0,0,470,470));
 for(let [name,c] of Object.entries({glint:'#ffc065',aqua:'#82fff4',lilac:'#e0b6ff'})){
  stamp(name,44,44,()=>{
   light(22,22,22,c+'59');light(22,22,12,c+'88');
   for(let y=-6;y<=6;y++){let a=6-Math.abs(y);R(22-a,22+y,2*a+1,1,'#081122');R(22-a,22+y,1,1,c);R(22+a,22+y,1,1,c)}
   R(21,20,3,5,c);R(20,21,5,3,c);R(22,22,1,1,'#fff')
  })
 }
 stamp('veil',350,160,()=>{g.scale(1,.45);light(175,175,175,'#71d5d943')})
}
function glow(x,y,r,c){
 let key=c+r,sp=bloomCache.get(key);
 if(!sp){sp=stamp(key,2*r,2*r,()=>light(r,r,r,c));bloomCache.set(key,sp)}
 g.drawImage(sp,Math.round(x-r),Math.round(y-r))
}
