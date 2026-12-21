(() => {
'use strict';
// Integer scan conversion keeps the hand-drawn silhouettes crisp at 1×.
const canvas=(w,h)=>{const c=document.createElement('canvas'); c.width=w;c.height=h;return c};
function ink(c){
 const R=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x|0,y|0,w|0,h|0)};
 const D=(x,y,k)=>R(x,y,1,1,k);
 function L(k,...p){
  for(let i=2;i<p.length;i+=2){
   const x=p[i-2], y=p[i-1],dx=p[i]-x,dy=p[i+1]-y,n=Math.max(Math.abs(dx),Math.abs(dy),1);
   for(let j=0;j<=n;j++)D(Math.round(x+j*dx/n),Math.round(y+j*dy/n),k)
  }
 }
 function P(k,...p){
  let min=100,max=-100;
  for(let a=1;a<p.length;a+=2){min=Math.min(min,p[a]);max=Math.max(max,p[a])}
  for(let y=min+.5;y<max;y++){
   let edges=[];
   for(let a=0,b=p.length-2;a<p.length;b=a,a+=2){
    if((p[a+1]>y)!==(p[b+1]>y))edges.push(Math.round(p[a]+(y-p[a+1])*(p[b]-p[a])/(p[b+1]-p[a+1])))
   }
   edges.sort((a,b)=>a-b);
   for(let a=0;a+1<edges.length;a+=2)R(edges[a],Math.floor(y),edges[a+1]-edges[a],1,k)
  }
 }
 function E(x,y,rx,ry,k){
  for(let j=-ry;j<=ry;j++){
   let m=Math.round(rx*Math.sqrt(1-(j*j)/((ry+.25)*(ry+.25))));
   R(x-m,y+j,m*2+1,1,k)
  }
 }
 return {R,D,L,P,E}
}
const pal=s=>s.split(' ').map(t=>'#'+t);
const I='#17142c',B='#332b50',W='#fff5d5',A='#69fff1',Y='#ffdf72',F='#ff715c';
const skin=[
 '773846 bd5d55 e78e69 ffb885 ffdea5','6b3244 a75157 d97763 f69f76 ffc88d',
 '673343 af565b e38570 ffb899 ffe1bd','48203a 793948 9e5050 c8785c f4ad72',
 '763949 ba6162 dc866f edae84 ffdfa5','48243c 6e3448 884850 b76653 e9956e'
].map(pal);
const hair=[
 '211c3c 302848 433a63 655482 9994c0','502039 7e3041 b04044 e8654d ff9a58',
 '6b373b a8543d d88246 f5ae52 ffdf88','383055 625475 9a8aa5 d9c7c4 fff2d5',
 '2c1c35 4a243c 713645 a55b56 e99067','35224a 523064 7b457c ae6699 ef9eb1',
 '1c2446 23365d 35517a 527d98 84ccd1','412139 743e43 ac6749 eba461 ffd998'
].map(pal);
const clothes=[
 '692940 a43a3c db5033 f57b37 ffb650','19354d 1f5860 22857f 3fc4a6 94f0c1',
 '20234c 2f3866 395bb1 478bde 76dbfc','292145 483360 695380 a98bb5 fedcdb',
 '5b2146 912650 c43761 e85e70 ffa089','724436 ae6232 d9922b f5ba41 ffe68a',
 '252a48 554861 988493 e2d2c6 fff8d2','17182f 22243f 343656 4e567e 828cb9'
].map(pal);
const presets={
 alex:[0,0,0,'sweep','pack'],elina:[2,1,1,'long','photo'],
 dan:[1,2,2,'tuft','phones'],archivist:[4,3,3,'neat','round']
};
// Citizens in building order: complexion, hair, clothing, haircut, prop.
const folks=[
 presets.dan,presets.elina,[4,4,4,'bun','round'],[2,7,6,'bob','cap'],[1,0,1,'bun','scarf'],[3,3,2,'neat','cap'],
 [4,4,7,'neat','round'],[1,0,3,'bun','round'],[1,6,5,'tuft','phones'],[5,4,7,'sweep','photo'],[3,4,0,'bun',''],[2,5,2,'bob','phones'],
 [4,0,1,'sweep','cap'],[4,1,7,'bob','round'],[0,2,4,'tuft',''],[1,4,2,'bob','cap'],[5,0,5,'neat','round'],[2,3,7,'bun','cap'],
 [4,3,2,'neat','cap'],[3,0,5,'bun','cap'],[1,0,7,'neat','cap'],[2,6,4,'long','phones'],[3,3,5,'neat','round'],[2,4,0,'neat','round'],
 [4,0,6,'bun',''],[2,4,3,'bob','round'],[3,6,1,'tuft',''],[0,4,3,'long','round'],[1,6,6,'neat','cap'],[5,3,1,'bob','phones']
];
const people=new Map();
function style(id,outfit){
 const key=id==='alex'?'alex'+outfit:id;
 if(people.has(key))return people.get(key);
 let i=Number.isInteger(id)?id:0, seq=(Object.hasOwnProperty.call(presets,id)&&presets[id])||folks[i]||[
  [4,1,2,3,0,2,5][i%7],(i*3+2)%8,(i*5+1)%8,
  ['neat','tuft','long','bob','sweep','bun'][i%6],
  ['cap','round','','scarf','hairpin','','phones'][i%7]
 ];
 let [s,h,j,cut,gear]=seq;
 if(id==='alex')j=[0,1,3,4][outfit]||0;
 const result={s:skin[s],h:hair[h],j:clothes[j],cut,gear,id,outfit,
  iris:id==='elina'?[I,'#13676d','#46d7c1']:id==='dan'?[I,'#31558c','#5caeec']:id==='alex'?[I,'#8c4142','#ffab46']:[I,hair[h][1],hair[h][3]]};
 people.set(key,result);
 return result
}
const portraits=new Map();
function portrait(id,outfit=0){
 if(id===0)id='dan';if(id===1)id='elina';
 const key=id==='alex'?'alex'+outfit:id;
 if(portraits.has(key))return portraits.get(key);
 const pic=canvas(64,64), ctx=pic.getContext('2d'), pens=ink(ctx);
 const {R,D,L,P,E}=pens;
 const {s,h,j,cut,gear,iris}=style(id,outfit);
 const el=id==='elina',dan=id==='dan',alex=id==='alex',elder=id==='archivist',
  long=cut==='long'||cut==='bob'||cut==='bun';
 const monster=id==='watcher'||id==='hollow';
 const foil=id==='watcher'?F:monster?A:el?Y:j[3];
 R(0,0,64,64,'#1b1d3e');
 P('#2e3055',0,0,54,0,0,53);
 P('#39345e',0,0,31,0,0,31);
 P('#282646',64,6,64,64,5,64);
 ctx.globalAlpha=.12;P(foil,0,0,43,0,0,42);ctx.globalAlpha=1;
 for(let i=0;i<64;i+=3){R(i,0,1,1,B);R(0,i,1,1,B)}
 for(let [x,y] of [[6,32],[55,7],[61,23],[11,4],[53,49],[4,56],[57,39]]){
  D(x,y,foil);D(x-2,y+2,'#57557d')
 }
 L('#5d5d85',0,39,39,0);L('#454467',26,63,63,26);
 if(monster){monsterPortrait(pens,id==='watcher');portraits.set(key,pic);return pic}
 // Back hair, silhouette and heavy collar.
 if(cut==='bun'){E(47,12,13,11,I);E(47,12,11,9,h[1]);L(h[3],40,9,45,5,50,5,53,7)}
 if(long){
  P(I,12,19,51,19,53,32,56,44,60,50,56,49,60,55,56,54,52,50,52,57,12,57,6,49,9,40,5,44,9,32);
  P(h[0],13,26,49,18,52,38,57,48,54,46,55,51,48,45,48,54,33,54,32,47,14,56,11,52,12,40,8,43);
  L(h[2],51,29,52,38,54,43);L(h[2],11,33,8,40)
 }
 P(I,0,64,4,58,16,52,21,47,24,46,38,42,47,43,54,50,60,55,64,61,64,64);
 P(j[1],1,64,7,58,17,54,23,47,38,44,48,46,58,55,63,64);
 P(j[3],4,64,10,58,16,56,11,64);L(j[4],4,61,9,58,16,55);
 P(j[0],12,64,19,54,32,49,43,45,53,48,46,64);
 P(I,18,64,22,45,39,38,45,47,42,55,37,64);
 P(s[0],23,45,39,39,42,49,33,58,26,57);
 P(s[1],26,48,39,42,38,51,32,57,28,57);P(s[2],27,51,36,50,31,55,28,55);
 P(I,21,55,28,57,35,55,36,64,21,64);
 L('#667095',23,55,28,58,32,57);
 // Jaw and cheek planes. Further rooms use the same warm reflected light.
 P(I,12,21,19,13,43,12,50,26,47,39,41,44,31,51,25,51,16,44,13,38);
 P(s[0],13,21,28,11,47,17,46,37,42,42,30,50,26,50,17,43,14,37);
 P(s[2],14,22,28,15,43,22,43,36,39,42,31,48,26,49,17,42,15,38);
 P(s[3],15,25,23,22,34,21,37,26,34,30,29,33,35,37,38,37,34,44,29,48,26,48,18,42,16,37);
 P(s[1],36,20,44,22,44,36,42,40,37,45,39,39,37,34,40,31);
 E(46,34,4,5,I);E(46,34,3,4,s[2]);L(s[0],45,33,47,32,48,33,46,35,46,36);
 L(s[4],44,32,46,30,48,31,49,33);if(long){R(46,38,2,3,Y);D(46,38,W)}
 P(s[1],14,21,42,18,42,28,31,23,33,29,26,24,21,28,23,24,16,29,16,25,14,31);
 P(s[2],15,25,28,19,23,25,19,27,16,28);
 R(16,36,5,2,s[2]);R(32,36,6,2,s[2]);R(34,36,3,1,s[1]);R(16,36,2,1,s[1]);
 L(s[2],25,33,25,36,23,38,26,39);R(24,38,2,1,s[0]);D(25,37,s[4]);
 L(s[4],19,39,21,40);R(30,37,3,1,s[4]);D(27,46,s[4]);
 function eye(x,y,w,off){
  R(x,y-1,w,5,s[1]);R(x,y,w,4,W);
  R(x+off,y,5,5,iris[0]);R(x+off+1,y+1,3,4,iris[1]);
  R(x+off+1,y+1,2,3,I);R(x+off+1,y+4,3,1,iris[2]);
  R(x+off,y+1,2,1,'#fffef5');D(x+off+4,y+3,W);
  R(x-1,y-1,w+2,1,I);R(x+1,y-2,w-1,1,I);
  if(long){R(x+w,y-2,2,1,I);D(x+w+2,y-3,I)}
  D(x+w-1,y+3,s[2]);D(x,y+3,s[2]);D(x+w-2,y+4,s[0])
 }
 const look=el||dan||typeof id==='number'&&id%3===0?1:0;
 eye(16,31,7,look);eye(29,31,10,2+look);
 if(el){
  L(h[0],15,26,18,25,22,26);L(h[0],30,26,35,24,40,25);
  L(s[0],24,42,28,43,32,41);R(26,44,3,1,s[4]);
 }else{
  L(h[0],15,25,22,27);L(h[0],15,26,22,28);
  L(h[0],29,27,36,25,40,26);L(h[0],29,28,36,26);
  L(s[0],23,43,26,42,30,42,32,dan?41:42);R(26,44,3,1,s[2]);
 }
 if(dan||[3,7,8,10,11,12,14,21,26].includes(id)){
  L(s[0],23,42,27,43,33,41);R(25,42,6,1,W);R(26,44,3,1,s[1])
 }
 if([5,6,9,12,16,18,20,22,23,28].includes(id)||elder){
  P(s[1],16,39,23,45,29,46,39,41,42,36,40,43,30,50,25,50,18,44);
  for(let n=0;n<15;n++)D(21+(n*3)%13,44+(n*7)%3,skin[0][0]);
  L(s[2],24,46,27,47,30,46)
 }
 if(gear==='round'){
  for(let [x,w] of [[14,10],[28,13]]){
   L(B,x,29,x+w,29,x+w,35,x+w-2,37,x+2,37,x,35,x,29);
   L('#c7f6f1',x+1,30,x+4,30,x+1,33)
  }
  R(24,30,4,1,B);R(41,30,5,1,B)
 }
 if(elder||[5,18,22].includes(id)){
  P(h[2],20,42,24,40,30,40,35,43,31,42,27,43,24,42);
  L(h[3],23,41,27,40,31,41);L(h[2],22,46,27,49,32,47)
 }
 // Dark silhouette, midtone locks and separate bands of light.
 if(long){
  P(I,9,34,9,29,7,24,10,13,16,7,25,4,31,5,35,3,44,6,51,12,54,19,53,27,55,37,52,35,52,48,46,53,48,47,42,52,45,43,42,46,42,36,40,27,35,21,34,16,30,22,24,26,28,21,18,26,15,26,15,36,18,43,15,41,14,49,10,46);
  P(h[1],10,33,9,22,12,13,21,6,28,6,32,7,36,5,45,8,51,15,52,24,51,31,53,39,51,37,49,48,46,49,48,43,44,47,46,37,44,27,40,30,40,25,36,20,34,13,29,20,20,24,14,24,13,33,15,41,13,46,11,42);
  P(h[2],11,26,11,17,17,10,27,7,33,8,28,12,34,10,29,17,19,23,24,17,15,22,13,26,12,40);
  P(h[2],34,10,37,6,45,9,51,17,51,24,47,19,49,31,45,25,46,32,41,23,40,17);
  P(h[3],12,20,16,12,26,8,21,12,29,10,21,16,24,13,17,18,18,15);
  P(h[3],36,7,44,10,49,15,45,13,48,17,42,13,42,16);
  L(h[4],13,17,17,12,20,11);R(21,10,3,1,h[4]);L(h[4],39,9,43,10,46,13);
  L(h[3],48,25,49,34,47,42);L(h[3],13,24,12,31,13,35);
  if(cut==='bob'){P(h[1],39,21,45,24,46,40,53,42,48,45,42,44,39,36);L(h[3],42,26,43,37,46,41)}
  if(el||gear==='hairpin'){
   P(I,42,17,45,18,49,16,48,21,51,24,46,24,43,27,42,23,39,21,42,20);
   P(Y,43,18,45,20,48,18,47,21,49,23,45,23,43,25,43,22,41,21,43,21);R(43,20,3,2,W);
   L('#ffeeaf',48,25,45,27)
  }
 }else{
  const tuft=cut==='tuft',neat=cut==='neat';
  P(I,11,32,8,26,10,20,6,22,9,15,15,10,11,8,19,7,26,3,35,4,39,2,39,5,47,7,53,14,55,23,52,21,52,30,48,28,45,31,43,37,40,32,39,23,33,17,33,23,29,21,23,27,25,21,17,26,18,23,15,26,14,32);
  P(h[0],11,28,12,18,9,19,17,10,14,9,24,8,28,5,33,6,37,4,37,7,46,8,51,14,53,21,49,18,51,28,46,26,43,32,41,28,41,23,32,15,31,21,28,19,25,23,27,19,20,23,21,20,15,24,14,29);
  P(h[1],10,19,17,12,23,10,22,8,29,6,36,8,44,9,49,14,51,21,45,16,46,21,40,16,40,21,33,14,29,18,31,14,21,21,23,17,13,23,17,17);
  P(h[2],12,18,20,11,25,10,29,7,35,8,33,11,38,10,34,13,29,13,24,17,26,13,16,19,19,15);
  P(h[2],36,10,40,9,46,12,48,16,43,14,44,17);
  L(h[3],14,16,19,12,21,12);R(23,11,4,1,h[3]);L(h[3],30,9,34,9);R(27,12,2,1,h[3]);
  R(19,13,3,1,h[4]);R(25,11,2,1,h[4]);
  L(h[3],41,10,46,12,48,15);L(h[2],43,23,44,26);
  if(tuft){
   P(I,9,16,6,9,16,11,20,4,23,6,31,0,35,9);
   P(h[2],10,16,8,11,18,13,20,6,24,8,30,2,31,8,25,13,21,11,17,17);
   L(h[4],10,12,17,14,20,9);L(h[4],23,10,29,4)
  }else if(neat){
   P(h[1],11,22,18,14,36,10,30,17,22,21,28,16,18,22,19,19);
   L(h[3],13,19,21,14,28,12)
  }else{
   P(I,10,24,6,29,7,25,4,24,10,19,7,18,12,15,14,18);
   P(h[1],8,24,15,16,16,20,12,22);
   L(h[3],7,24,12,20)
  }
 }

 // Neckwear, earphones and straps sit over the portrait.
 P(j[2],30,64,35,56,46,45,51,46,58,55,64,60,64,64);
 P(j[3],32,64,38,55,46,49,51,49,56,54,48,55,41,59,39,64);
 L(j[4],32,63,40,53,46,48,49,48);L(j[1],39,62,46,57,53,56);
 P(j[3],12,64,16,54,20,52,24,61,24,64);L(j[4],15,59,17,54,19,54);
 if(el){
  P('#b1a4b8',17,49,24,55,35,53,45,44,53,47,58,54,48,55,37,59,28,63,16,59,13,53);
  P(W,32,56,42,49,48,46,53,48,55,52,47,52,38,56,30,61);
  P('#faf2d6',14,54,18,50,22,56,24,60,18,58)
 }
 if(alex&&outfit>0){
  const stripe=[A,'#dffd9b','#8ff0ff','#ffc27c'][outfit];
  L(stripe,56,56,62,61);L(stripe,56,58,62,63);
  L(stripe,7,62,9,61,10,61)
 }
 if(alex||el){
  P(I,43,64,49,55,55,52,58,54,54,58,51,64);
  L('#5c6f91',45,63,51,56,55,54);R(46,60,5,2,el?Y:A);
  P(I,7,64,10,58,16,54,18,55,14,59,12,64);
  L('#6a7490',9,63,12,58,15,56)
 }
 if(el||gear==='scarf'){
  P('#733047',16,47,24,51,33,51,43,46,42,55,33,62,20,58,17,54);
  P(el?Y:F,17,49,24,52,32,52,42,48,40,53,31,57,24,56,18,54);
  L(W,19,51,24,53,30,53);L('#ec8847',22,56,30,58,39,54)
 }
 if(gear==='phones'){
  L(I,29,6,37,4,46,6,51,11,54,18,54,33);L(Y,37,5,45,7,50,12,52,19,52,26);
  E(49,32,7,9,I);E(49,32,5,7,'#4c5375');E(50,32,4,6,I);E(50,32,3,5,'#e28235');E(50,32,2,3,Y);
  R(50,30,1,4,W);L('#91b1ce',44,28,47,25,51,25)
 }
 if(gear==='cap'){
  P(I,4,24,11,17,14,10,22,5,36,3,48,7,53,14,52,23,32,18,16,24);
  P(j[2],13,17,16,11,24,6,37,5,47,8,52,15,51,21,33,16);
  P(j[4],5,22,15,17,33,16,18,21);L(j[3],23,7,18,11,16,15);R(24,10,5,4,W)
 }
 portraits.set(key,pic);return pic
}
function monsterPortrait({P,R,L,D,E},watch){
 const k=watch?F:A;
 for(let i=0;i<6;i++){R((i*13)%45,10+i*8,10+i*2,1,'#524169')}
 P(I,0,64,6,52,15,46,9,36,14,16,22,6,40,3,51,14,57,35,52,44,63,53,64,64);
 P(B,11,35,16,14,25,7,39,5,49,14,54,34,43,22,39,30,20,22);
 P('#090c20',11,37,17,24,29,18,41,24,47,42,36,54,18,48);
 P(B,4,62,17,48,29,56,47,42,58,52,43,51,35,60,45,57,40,64,20,64,17,56);
 L('#695679',13,25,16,16,24,8,37,5);L('#463954',42,8,49,18,52,29);
 if(watch){
  E(28,32,14,10,'#46132d');E(28,32,12,8,'#95213d');P(k,12,32,22,26,33,26,45,32,33,38,24,38);
  E(28,32,6,6,Y);E(28,32,3,6,'#280e2c');R(26,28,2,3,W);
  L(F,36,38,33,43,34,46,32,49);R(21,37,1,9,'#b42238');R(10,31,11,1,Y);R(42,31,16,1,F);
  for(let n=0;n<3;n++)R(4+n*3,38+n*4,8,1,'#ae3856')
 }else{
  P('#819cb2',12,28,18,16,33,14,45,24,41,37,29,52,22,46);
  P('#d8f3db',15,27,19,18,32,15,40,23,36,37,27,47,19,39);
  P(I,19,26,26,31,22,35,19,32);P(I,42,24,31,31,32,36,38,34);R(21,31,2,2,A);R(34,31,2,2,A);
  L(I,28,16,24,21,29,23,27,27);L(B,28,50,27,38,29,36);
  for(let x of [0,63]){let a=x? -1:1;P(A,x+20*a,21,x+8*a,11,x+7*a,3,x+10*a,10,x+16*a,14,x+15*a,4,x+25*a,20)}
 }
 L(k,14,49,26,58,43,50);D(27,60,k)
}
// Sprite sheet allocated as poses are encountered. Right-facing poses are
// mirrored at bake time, so each actor only costs a drawImage during play.
const SW=28,SH=38,cols=24,rows=18, sprites=new Map();
let atlas,pen,slot=0;
function bake(id,outfit,dir,frame){
 if(!atlas||slot===cols*rows){
  atlas=canvas(cols*SW,rows*SH);pen=atlas.getContext('2d');slot=0
 }
 const sx=slot%cols*SW,sy=Math.floor(slot/cols)*SH;slot++;
 pen.save();pen.translate(sx+14,sy+34);
 const paint=ink(pen);
 pen.globalAlpha=.31;paint.E(0,0,7,2,'#181129');pen.globalAlpha=.26;paint.E(0,0,5,1,'#181129');pen.globalAlpha=1;
 if(dir==='left')pen.scale(-1,1);
 if(id==='watcher'||id==='hollow')spirit(paint,id==='watcher',dir,frame);
 else {
  pen.translate(-8,-28);
  actor(pen,paint,style(id,outfit),dir,frame)
 }
 pen.restore();return [atlas,sx,sy]
}
function spirit({P,R,L,E,D},watch,dir,f){
 const a=watch?F:A,k=watch?'#872642':'#557991',lift=f===0?1:f===1?-1:0;
 const v=dir==='right'||dir==='left'?2:0;
 P('#11132a',-10,-1,-8,-13,-10,-9,-6,-21,5,-21,9,-15,11,-6,7,-10,9,-1,4,-6,1,0,-2,-3,-6,-1,-5,-7);
 P(B,-7,-9,-5,-18,4,-21,6,-14,4,-7,3,-10,0,-4,-4,-14);
 L(k,-7,-8,-5,-16,-1,-13,5,-17,6,-12);L(k,-4,-11,-2,-9,-1,-5);R(0,-13,1,3,a);
 for(let m of [-1,1]){L(I,m*6,-16,m*10,-12+lift,m*11,-4+lift);R(m*11,-5+lift,1,2,a);D(m*8,-23+lift,a)}
 const y=-22+lift;
 E(0,y,7,8,I);E(0,y-1,6,6,B);
 L(k,-5,y-3,-3,y-6,2,y-7);
 if(dir!=='up'){
  E(v,y+1,5,5,'#080919');
  if(watch){
   E(v,y+1,5,3,'#681d39');R(v-4,y,9,3,F);R(v-2,y-1,5,5,Y);R(v,y-1,1,5,I);R(v-1,y,1,2,W);R(v-3,y+3,1,3,F)
  }else{
   P('#d6ffe6',v-5,y-2,v,y-4,v+5,y-2,v+3,y+3,v,y+7,v-3,y+3);
   L(I,v-4,y-1,v-2,y+2);L(I,v+4,y-1,v+2,y+2);D(v,y+4,I)
  }
 }
 if(!watch)for(let m of [-1,1])L(A,m*4,y-3,m*7,y-7,m*7,y-10,m*8,y-8,m*10,y-10)
}
function actor(c,{R,D,L,E,P},p,dir,f){
 const {s,h,j,gear,cut}=p;
 const side=dir==='left'||dir==='right',back=dir==='up',blink=f===3;
 const phase=f===1?1:f===2?-1:0, long=cut==='long'||cut==='bob'||cut==='bun',pack=gear==='pack';
 function leg(x,step,near){
  let foot=x+(side?3*step:0),base=28-(step===-1?2:0);
  P(I,x-2,19,x+2,19,foot+2,base-2,foot-2,base-1);
  P(near?'#454269':'#2b2949',x-1,20,x+1,20,foot+1,base-2,foot-1,base-2);
  R(foot-2,base-3,4,3,I);R(foot+(side?0:-2),base-2,4,2,I);
  R(foot-1,base-2,3,1,near?j[2]:j[0]);R(foot-1,base-1,side?4:3,1,near?'#f2d9ac':'#988799');if(side)R(foot+2,base-2,1,1,j[3]);
  D(foot-1,base-4,near?'#6f7299':B)
 }
 leg(side?7:5,-phase,!side);leg(side?9:11,phase,true);
 c.save();if(phase)c.translate(0,-1);
 if(side&&pack){
  R(0,13,6,9,I);R(1,12,5,8,I);R(1,14,4,6,'#30516a');R(1,14,3,2,'#48819a');R(1,17,2,1,A)
 }
 if(long&&!back){
  E(side?5:8,11,side?5:7,7,I);E(side?5:8,11,side?4:6,6,h[0]);R(side?1:2,10,1,5,h[2])
 }
 function arm(x,step){
  let offset=side?step*3:0,hand=x+offset,yy=step===1?18:19;
  P(I,x-2,13,x+2,13,hand+2,yy+2,hand-2,yy+2);
  R(hand-2,yy-1,4,3,I);R(hand-1,yy,2,1,s[3]);
  P(j[2],x-1,14,x+1,14,hand+1,yy-1,hand-1,yy-1);
  R(x-1,14,2,2,j[3]);D(x-1,14,j[4]);R(hand-1,yy-1,2,1,j[1]);
  if(pack&&p.outfit)R(x-1,15,2,1,['', '#dffd9b','#8ff0ff','#ffc27c'][p.outfit]);
  if(!side){c.clearRect(x-2,13,4,1);R(x-1,13,2,1,I)}
 }
 if(!side){arm(2,phase);arm(14,-phase)}else arm(10,phase);
 // Jacket, stitched zip and canvas pack.
 R(3,12,10,10,I);R(4,13,8,8,j[1]);R(5,14,7,6,j[2]);R(5,15,6,4,j[3]);
 R(4,20,8,1,j[0]);R(5,20,5,1,j[1]);
 if(!back){
  let zip=side?11:7;
  R(zip,14,2,6,j[0]);R(zip,14,1,5,j[4]);D(zip,16,W);
  if(!side){
   R(6,13,4,2,I);R(7,14,2,1,'#eef7dd');
   if(pack){R(4,13,2,6,I);R(10,13,2,6,I);R(4,15,1,3,'#417287');R(10,15,1,3,'#417287');D(10,17,A)}
   if(gear==='photo'){L(I,4,14,7,17,11,14);R(5,16,7,4,I);R(5,16,6,1,'#c3c4c2');R(7,17,3,2,'#437fa1');D(8,17,A)}
  }
  if(gear==='scarf'||gear==='photo'){R(side?5:3,12,side?8:10,3,'#a44048');R(side?5:3,13,side?8:10,1,gear==='photo'?Y:F)}
 }else if(pack){
  R(3,13,10,9,I);R(4,14,8,7,'#264260');R(4,14,8,3,'#38627a');R(5,14,6,1,'#5690a4');
  R(6,16,4,2,I);R(7,16,2,1,Y);R(5,19,6,2,'#477890');R(5,19,3,1,A)
 }
 if(side)arm(7,-phase);
 if(p.id==='elina'){
  if(!back){R(3,13,3,1,W);R(10,13,3,1,W);D(4,14,W);D(11,14,W)}
  else{R(2,12,12,4,W);R(4,16,8,2,'#b4a3c0')}
 }
 if(long&&back){
  E(8,11,7,cut==='bob'?4:7,I);E(8,11,6,cut==='bob'?3:6,h[1]);
  R(4,9,1,cut==='bob'?4:6,h[3]);R(10,10,1,4,h[2])
 }
 // Hair volume and face.
 E(8,6,7,6,I);E(8,6,6,5,h[1]);
 if(!back){
  let xx=side?10:8;
  R(xx-4,7,9,6,I);R(xx-3,12,7,2,I);
  R(xx-4,7,9,4,s[1]);R(xx-3,8,7,5,s[2]);
  R(xx-2,8,6,4,s[3]);R(xx-1,12,4,1,s[3]);R(xx-2,10,4,1,s[4]);D(xx,11,s[1]);
  for(let a of side?[12]:[5,10]){
   if(blink){R(a,9,2,1,I);continue}
   R(a,8,2,3,I);D(a,8,s[4]);D(a+1,10,p.iris[1]);if(long)D(a+2,8,h[0])
  }
  if(side){D(14,9,s[3]);R(14,10,1,2,I);R(6,8,2,3,s[2])}
  if(gear==='round'){
   if(!side){L(B,3,8,3,10,4,11,7,11,7,8,9,8);L(B,9,8,9,11,12,11,13,10,13,8)}
   else L(B,8,8,11,8,11,11,14,11)
  }
 }
 if(back){R(3,8,10,3,h[0]);R(5,10,6,2,h[0]);L(h[2],3,6,6,8,11,6)}
 else {
  P(I,1,7,4,4,12,4,15,8,11,7,10,6,8,9,8,7,5,8,6,6,2,10);
  P(h[1],2,6,4,3,12,3,14,7,10,5,9,7,9,5,6,7,7,5,3,8)
 }
 P(h[2],2,6,4,3,8,1,12,2,14,5,10,3,8,5,8,3,5,6,6,4);
 R(5,2,4,1,h[3]);R(3,4,2,1,h[3]);D(6,2,h[4]);D(11,3,h[3]);
 if(cut==='tuft'||cut==='sweep'){
  P(I,1,8,0,5,2,6,1,2,5,3,7,0,11,0,8,2,6,5);
  L(h[2],2,3,4,5,7,2,9,1);R(3,3,2,1,h[3]);D(6,3,h[4])
 }
 if(cut==='bun'){E(4,3,4,3,I);E(4,3,3,2,h[2]);R(3,2,3,1,h[3])}
 if(p.id==='elina'&&back){R(5,16,6,1,W);R(6,17,4,1,'#d0c8ce')}
 if(gear==='photo'||gear==='hairpin'){
  const x=side?6:12;R(x-1,5,3,1,Y);R(x,4,1,3,Y);D(x,5,W)
 }
 if(gear==='phones'){
  L(I,2,7,3,3,7,1,10,1,13,5,14,8);
  for(let x of side?[6]:[2,14]){R(x-1,6,3,5,I);R(x,7,1,3,Y);D(x,7,W)}
 }
 if(gear==='cap'){
  R(2,3,12,4,I);R(4,1,9,4,I);R(3,3,10,3,j[2]);R(5,2,7,2,j[3]);R(7,3,2,2,W);R(side?6:2,6,side?10:12,1,j[4])
 }
 c.restore()
}
const cycle=[0,1,0,2];
function draw(ctx,id,x,y,dir='down',t=0,walking=false,outfit=0){
 if(id===0)id='dan';if(id===1)id='elina';
 const monster=id==='watcher'||id==='hollow';
 const frame=walking||monster?cycle[Math.floor(Math.abs(t)*(monster?4:10))%4]:((t+(typeof id==='number'?id*.61:0))%4.3>4.16?3:0);
 const key=id+'|'+(id==='alex'?outfit:0)+'|'+dir+'|'+frame;
 let image=sprites.get(key);
 if(!image){image=bake(id,outfit,dir,frame);sprites.set(key,image)}
 ctx.drawImage(image[0],image[1],image[2],SW,SH,Math.round(x)-14,Math.round(y)-34,SW,SH)
}
window.Actors={draw,portrait}
})();
