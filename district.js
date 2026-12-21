'use strict';
const districts=[
 null,['#15212a','#3a5056','#74ebcc'],['#112337','#314352','#ffc675'],['#282732','#4b4542','#ff935c'],
 ['#372226','#764838','#ffcf75'],['#122732','#31525d','#63f7fa'],['#130e24','#372042','#fc5961'],['#191c2e','#394668','#ae9af7']
];
function districtFloor(r){
 let z=s.zone,[ink,tile,lit]=districts[z];
 if(z===1){floorArt(r);wallArt(r);R(0,0,W,H,'#08673a1e');return}
 R(0,0,W,H,gradient(0,0,350,250,ink,tile,ink));
 if(z===2){
  R(0,112,480,100,'#07162381');
  for(let x=0;x<480;x+=32){R(x,109,31,4,'#657783');R(x,211,31,5,'#6b757e');R(x,161,19,2,'#d2b9876a')}
  for(let x of [169,281])for(let y=117;y<210;y+=12)R(x,y,30,7,'#b2c0c86b');
  for(let j=0;j<8;j++)puddle(30+rnd()*404,74+rnd()*213,20+rnd()*31,4+rnd()*8,j%2?'#ffc36770':'#59c8fc44');
  for(let x of [45,422]){
   line(x,29,x,74,'#04111b',5);R(x-8,48,17,9,lit);light(x,59,76,'#ffaa5486');
   for(let k=0;k<32;k++)R(x-9+rnd()*14,66+rnd()*85,rnd()*8,1,'#ff98283d')
  }
 }else if(z===3){
  for(let y=0;y<320;y+=17)R(0,y,480,1,'#181b2080');
  R(0,113,480,92,'#121722');for(let x=0;x<480;x+=23){R(x,118,10,82,'#4b3731');R(x,118,3,82,'#604939')}
  for(let y of [127,185]){R(0,y,480,8,'#090e16');R(0,y,480,3,'#b3997c');R(0,y+3,480,2,'#544a49')}
  for(let y of [104,209])for(let x=0;x<480;x+=12)R(x,y,10,6,'#dea44cbb');
  for(let i=0;i<4;i++)cable(0,19+i*3,480,15+i*5,65+i*4)
 }else if(z===4){
  for(let y=0;y<320;y+=12)for(let x=-rnd()*110;x<480;x+=113){
   R(x,y,112,11,rnd()>.5?'#c581482a':'#0a020930');grime(x,y,110,10,24,'#e6a07026','#0003')
  }
  for(let [i,c] of ['#230f16','#995343','#d5a060','#80383b','#693136'].entries())R(105+i*3,96+i*3,270-6*i,132-6*i,c);
  for(let x=124;x<363;x+=24)for(let y=117;y<223;y+=22){
   strokePath('#e6b87780',1,x,y,x+10,y-8,x+20,y,x+10,y+8,x,y);R(x+9,y-1,3,3,'#da9746')
  }
  light(105,53,160,'#ffa94466');light(368,261,90,'#ed4d2836')
 }else if(z===6){
  for(let j=0;j<260;j++)R(rnd()*480,rnd()*320,rnd()*2,1,j%2?'#ff74a293':'#6f86fc83');
  for(let rad=30;rad<258;rad+=29){
   g.beginPath();g.ellipse(240,167,rad,rad*.66,0,0,Math.PI*2);g.strokeStyle='#ff717e48';g.lineWidth=2;g.stroke();
   for(let j=0;j<22;j++)R(239+Math.cos(j*.2856)*rad,167+Math.sin(j*.2856)*rad*.66,3,3,'#e5748a7a')
  }
  for(let off of [-4,4]){line(0,166+off,480,166+off,'#ef596745');line(240+off,0,240+off,320,'#ef596745')}
  light(240,165,123,'#fb375a55')
 }else{
  for(let y=0;y<320;y+=32)for(let x=0;x<480;x+=48){
   R(x,y,47,31,'#497e841f');R(x,y,47,1,'#8aa7ae4c');R(x,y+30,47,2,'#05132284');R(x+3,y+3,2,2,'#9cb7b48f')
  }
  for(let x of [176,304]){
   R(x,0,9,320,'#081721');R(x+3,0,2,320,lit);light(x,150,77,lit+'40');
   cable(x,37,240,177,90);cable(x,297,344,202,-134)
  }
  for(let y of [132,199])for(let j=0;j<480;j+=15)R(j,y,9,3,lit+'99')
 }
 grime(0,0,W,H,3500,'#aec6bf19','#02061733');
 for(let wall of walls)if(wall.r===r){
  let {w,h}=wall,x=wall.x-ox(r),y=wall.y-oy(r);
  R(x,y,w,h+5,'#010611a8');R(x,y,w,h,'#040e19');R(x+2,y+2,w-4,h-5,gradient(x,y,0,h,tile,ink));R(x+2,y+h-4,w-4,2,lit+'66');
  if(h===42){
   for(let j=x+10;j<x+w-25;j+=30){
    R(j,4,25,24,'#040919');R(j+2,6,9,17,rnd()>.67?lit+'bb':tile);R(j+13,6,9,17,tile);
    R(j,13,25,2,ink);R(j,27,24,3,tile)
   }
  }else if(w===14)for(let j=y+11;j<y+h;j+=22)R(x+5,j,3,6,lit+'77')
 }
 R(33,15,151,21,'#030f1a');R(32,15,3,21,lit);print(names[r].toUpperCase(),109,30,lit,11);
 light(98,37,75,lit+'22');print('0'+(r+1),441,31,lit,14);
}
function districtObject(a){
 let k=a.type;
 if(k==='portal'){
  R(-25,-37,50,36,'#172331');R(-22,-34,44,31,'#103738');
  for(let i=0;i<6;i++)R(-20,-30+i*5,40,2,'#06121b');
  strokePath('#86f6d4',2,-13,-18,0,-28,13,-18,0,-8,-13,-18);R(-2,-21,5,6,'#faffb1');light(0,-19,42,'#6dffb33d')
 }else if(k==='radio'){
  R(-26,-37,53,38,'#212633');R(-24,-34,49,28,'#826953');line(14,-34,25,-59,'#b2b6a4',2);
  for(let j=0;j<5;j++)R(-21,-23+j*3,24,2,'#242526');
  R(-21,-31,42,5,'#112934');R(-17,-30,24,2,'#88fae7');oval(14,-16,7,7,'#262423');oval(13,-17,5,5,'#e1c990')
 }else if(k==='gurney'||k==='sofa'){
  let couch=k==='sofa';R(-43,-42,86,42,'#141521');
  for(let x of [-38,-12,14]){R(x,-40,24,20,couch?'#a75843':'#85989d');R(x,-17,24,12,couch?'#7e3d33':'#9ca9a4')}
  for(let x of [-44,35])R(x,-29,9,26,couch?'#71382f':'#adb1ae');
  if(!couch){R(-34,-36,17,15,'#dad6c7');R(-11,-38,42,31,'#5a716f')}
 }else if(k==='car'){
  R(-44,-33,88,30,'#081022');R(-42,-33,84,24,'#495464');R(-27,-45,58,22,'#55707e');R(-24,-42,52,15,'#092332');
  R(-23,-42,23,2,'#99b9c4');R(-2,-42,3,17,'#516376');R(-20,-20,40,7,'#122537');
  for(let x of [-35,25]){R(x,-10,12,9,'#050711');R(x,-20,10,5,'#ff8761');light(x,-18,26,'#ff54305a')}
 }else if(k==='rail'){
  R(-43,-51,86,50,'#0d1422');R(-40,-50,80,37,'#92613c');
  for(let i of [-36,-10,16])R(i,-45,20,20,'#222430');
  R(-41,-22,83,5,'#f0c181');R(-40,-11,80,5,'#6a6663');print('M',0,-29,'#f8ab59',14)
 }else if(k==='pod'){
  for(let x of [-26,0,26]){R(x-12,-64,24,59,'#162a34');R(x-10,-59,20,48,'#305b68');R(x-8,-55,15,36,'#77cabe');R(x-6,-48,12,29,'#246773');R(x-7,-15,14,2,'#fd7762');light(x,-32,32,'#00fcda47')}
 }else if(k==='crystal'){
  for(let [x,y] of [[-24,36],[22,48],[0,64]]){
   g.fillStyle='#9c3758';g.beginPath();g.moveTo(x,-y);g.lineTo(x+15,-25);g.lineTo(x,-4);g.lineTo(x-13,-22);g.fill();strokePath('#ff9097',2,x,-4,x-13,-22,x,-y,x+3,-21,x,-4);light(x,-25,43,'#ff374764')
  }
 }
}
function districtAir(px,py){
 if(s.phase>=2){R(cx,cy,vw,vh,s.phase===2?'#ffb74339':'#ff27393f');glow(px,py,145,s.phase===2?'#ffbb5342':'#ff45494f')}
 if(reduceMotion.matches)return;
 if(s.zone===2){
  g.beginPath();g.strokeStyle='#b0ddfc56';g.lineWidth=1;
  for(let i=0;i<100*fx.quality;i++){
   let x=cx+((i*117.4321-t*51-cx*.22)%vw+vw)%vw,y=cy+((i*79.88+t*325-cy*.28)%vh+vh)%vh;
   g.moveTo(x,y);g.lineTo(x-1.5,y+9)
  }
  g.stroke()
 }
 if(s.phase===3)for(let i=0;i<8;i++)R(cx+(Math.sin(t*5+i)+1)*vw*.48,cy+(t*32+i*81)%vh,12+i*7,1,'#ffb99366');
 if(s.zone===6)glow(px,py,150,'#ff223847')
}
