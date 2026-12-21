/* Novéris. One authored street plan, baked once at its native pixel resolution. */
(function(){
'use strict';
window.City=function(){
const W=2184,H=1360,canvas=document.createElement('canvas'),blocks=[],points={},lights=[];
canvas.width=W;canvas.height=H;
let pen=canvas.getContext('2d',{alpha:false});pen.imageSmoothingEnabled=false;
let seed=73151;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),
      int=(a,b)=>a+Math.floor(rand()*(b-a+1)),pick=a=>a[int(0,a.length-1)],
      I='#242039',P='#393252',B='#51435d',Y='#ffdc85',L='#fff2bd',C='#ff8169',M='#81e0cc',
      S='#35244552',D='#251d3959',G='#554160',T='#273456',U='#52638b';
function r(x,y,w,h,c){if(w<=0||h<=0)return;pen.fillStyle=c;pen.fillRect(Math.floor(x),Math.floor(y),Math.floor(w),Math.floor(h))}
function dot(x,y,c){r(x,y,1,1,c)}
function line(x,y,a,b,c,width=1){
 let n=Math.max(1,Math.abs(a-x),Math.abs(b-y));
 pen.fillStyle=c;
 for(let k=0;k<=n;k++)pen.fillRect(Math.round(x+(a-x)*k/n),Math.round(y+(b-y)*k/n),width,width);
}
function oval(x,y,w,h,c){
 for(let i=-h;i<=h;++i){let n=Math.round(w*Math.sqrt(1-i*i/((h+.27)*(h+.27))));r(x-n,y+i,2*n+1,1,c)}
}
function box(x,y,w,h,c,top,side){
 r(x,y,w,h,I);r(x+1,y+1,w-2,h-2,c);
 if(top){r(x+1,y+1,w-2,1,top);r(x+1,y+1,1,h-2,top)}
 if(side){r(x+w-3,y+2,2,h-3,side);r(x+2,y+h-3,w-4,2,side)}
}
function cable(x,y,b,v,sag,c){
 for(let i=x;i<b;i++){let k=(i-x)/(b-x);dot(i,y+(v-y)*k+4*sag*k*(1-k),c)}
}
function glow(x,y,radius,color,alpha=.26){
 let gr=pen.createRadialGradient(x,y,0,x,y,radius);gr.addColorStop(0,color);gr.addColorStop(1,color+'00');
 pen.globalAlpha=alpha;r(x-radius,y-radius,2*radius,2*radius,gr);pen.globalAlpha=1;
}
function block(x,y,w,h){blocks.push({x:Math.floor(x),y:Math.floor(y),w:Math.ceil(w),h:Math.ceil(h)})}
function light(x,y,r,color='#ffb959'){lights.push({x:Math.round(x),y:Math.round(y),r,color})}
function grain(x,y,w,h,n,palette,max=2){
 for(let i=0;i<n;i++)r(int(x,x+w-1),int(y,y+h-1),int(1,max),1,pick(palette));
}
function stamp(w,h,draw){
 let prev=pen,s=document.createElement('canvas');s.width=w;s.height=h;pen=s.getContext('2d');pen.imageSmoothingEnabled=false;draw();pen=prev;return s
}
// Hand-drawn five by seven letters. Used only on shop fronts and the station.
const letters={
 А:[14,17,17,31,17,17,17],Б:[31,16,16,30,17,17,30],В:[30,17,17,30,17,17,30],Г:[31,16,16,16,16,16,16],
 Д:[7,9,9,9,9,31,17],Е:[31,16,16,30,16,16,31],Ж:[21,21,21,14,21,21,21],З:[30,1,1,14,1,1,30],
 И:[17,17,19,21,25,17,17],Й:[10,4,17,19,21,25,17],К:[17,18,20,24,20,18,17],Л:[15,9,9,9,9,9,17],
 М:[17,27,21,21,17,17,17],Н:[17,17,17,31,17,17,17],О:[14,17,17,17,17,17,14],П:[31,17,17,17,17,17,17],
 Р:[30,17,17,30,16,16,16],С:[14,17,16,16,16,17,14],Т:[31,4,4,4,4,4,4],У:[17,17,17,15,1,1,14],
 Ф:[4,14,21,21,21,14,4],Х:[17,17,10,4,10,17,17],Ц:[18,18,18,18,18,31,1],Ч:[17,17,17,15,1,1,1],
 Ш:[21,21,21,21,21,21,31],Щ:[21,21,21,21,21,31,1],Ы:[17,17,17,29,21,21,29],Ь:[16,16,16,30,17,17,30],
 Э:[14,17,1,15,1,17,14],Ю:[18,21,21,29,21,21,18],Я:[15,17,17,15,5,9,17],
 V:[17,17,17,17,17,10,4],E:[31,16,16,30,16,16,31],I:[14,4,4,4,4,4,14],L:[16,16,16,16,16,16,31],
 0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],
 7:[31,1,1,2,4,4,4]
};
function type(text,x,y,c,size=1){
 let ax=x-Math.floor((text.length*6-1)*size/2);
 for(let ch of text){
  if(letters[ch])letters[ch].forEach((row,j)=>{for(let i=0;i<5;i++)if(row&(16>>i))r(ax+i*size,y+j*size,size,size,c)});
  ax+=size*6;
 }
}
function sign(x,y,text,bg,c=L,size=1){
 let m=text.length*3*size+6;
 box(x-m,y,2*m+1,7*size+8,bg,'#ffffff54','#1f163e52');
 type(text,x+1,y+5,I,size);type(text,x,y+4,c,size);
}
// Evergreen, pale canopy, peach blossom and copper foliage.
const leaf=[
 ['#24364b','#235655','#287966','#48a66f','#83c672','#c4e580'],
 ['#283650','#305961','#397d71','#66af7e','#aecb72','#f3db83'],
 ['#402641','#7b4161','#ac5271','#e37184','#ffa08d','#ffd599'],
 ['#462d48','#83445a','#bd5d57','#df7951','#f6a54f','#ffe384'],
 ['#21304a','#244259','#226364','#358375','#62ae7a','#8acb84']
];
function clump(x,y,w,h,c){
 for(let j=-h;j<=h;j+=2){let a=Math.floor(w*Math.sqrt(Math.max(0,1-(j/(h+1))**2)));r(x-a-int(0,2),y+j,a*2+int(1,4),2,c)}
}
function foliage(x,y,a,b,p){
 clump(x,y+1,a,b,p[0]);
 for(let i=0;i<12;i++){
  let t=i*Math.PI/6,u=Math.round(x+a*.73*Math.cos(t)),v=Math.round(y+b*.7*Math.sin(t));
  clump(u,v,Math.floor(a*.34),Math.floor(b*.35),p[0])
 }
 clump(x,y-2,a-1,b-1,p[1]);
 let lumps=[];
 for(let i=0;i<26;i++){
  let t=rand()*6.283,q=Math.sqrt(rand());
  let u=Math.floor(a*q*.81*Math.cos(t)),v=Math.floor(b*q*.81*Math.sin(t));
  lumps.push([u,v,int(3,Math.max(5,Math.floor(a*.42)))])
 }
 lumps.sort((a,b)=>b[1]-a[1]);
 for(let [u,v,w] of lumps){
  let h=Math.ceil(w*.72),k=v>b*.44||u>a*.65?1:v>b*-.34?2:3;
  clump(x+u,y+v,w,h,p[k]);
  clump(x+u-1,y+v-2,w-1,h-1,p[k+1]);
  for(let j=0;j<w;j++){
   let tx=x+u+int(-w,w-2),ty=y+v+int(-h,-1);
   r(tx,ty,int(1,3),int(1,2),p[k+int(0,2)])
  }
 }
}
const crowns=leaf.map(p=>Array.from({length:3},()=>stamp(66,84,()=>{
 let h=int(40,54);
 r(29,78-h,7,h,I);r(30,78-h,3,h-1,'#885056');r(30,78-h,1,h-3,'#d68968');
 line(30,61,19,45,I,4);line(30,61,19,45,'#a56b5c',2);
 line(32,65,46,39,I,4);line(32,64,45,39,'#6c414d',2);
 r(26,76,12,3,I);r(27,76,6,2,'#925659');
 foliage(32,80-h,24,int(19,23),p)
})));
const hedge=leaf.map(p=>stamp(30,22,()=>foliage(14,11,11,7,p)));
function tree(x,y,k=0){
 oval(x+13,y,31,9,S);oval(x+3,y,14,5,D);
 pen.drawImage(pick(crowns[k]),x-32,y-79);block(x-5,y-8,11,11);
 for(let i=0;i<10;i++)r(x+int(-20,20),y+int(-3,9),int(1,3),1,pick(leaf[k].slice(3)))
}
function bush(x,y,k=0){oval(x+2,y,14,4,S);pen.drawImage(hedge[k],x-15,y-19)}
function flowers(x,y,w,planter=true){
 if(planter){r(x+3,y-5,w+4,9,S);box(x,y-10,w,11,'#a26259','#ffbe7f','#713d53');r(x-1,y-9,w+2,3,'#ef975c');block(x,y-7,w,9)}
 let yy=y-(planter?9:0);
 for(let i=x+3;i<x+w-1;i+=4){
  r(i-3,yy-4,6,5,'#294b50');r(i-2,yy-int(5,8),4,6,'#498954');
  r(i,yy-5,4,2,'#aac655');r(i-2,yy-int(5,9),3,3,pick([Y,L,'#ff7368','#f9688a']));dot(i-2,yy-6,L)
 }
}
function bench(x,y){
 r(x-16,y-3,40,7,S);for(let i of [-14,12])r(x+i,y-15,3,16,I);
 for(let j of [-15,-11,-6,-3]){r(x-17,y+j,35,4,I);r(x-16,y+j,33,2,j===-3?'#ac5e45':'#cf7752');r(x-16,y+j,32,1,'#ffb668')}
 block(x-17,y-7,35,8)
}
function lamp(x,y,modern=false){
 oval(x+4,y,9,3,S);r(x-2,y-45,5,44,I);r(x-1,y-43,1,39,'#897588');box(x-4,y-8,9,9,P,'#8a7787');
 if(modern){r(x-1,y-48,13,4,I);r(x+3,y-46,10,2,L);glow(x+8,y-46,22,M,.42);light(x+8,y-46,52,M)}
 else{
  r(x-4,y-48,9,10,I);r(x-3,y-47,7,7,Y);r(x-2,y-47,4,6,L);
  r(x-6,y-50,13,3,I);r(x-3,y-52,7,3,I);r(x-1,y-54,3,3,I);
  glow(x,y-44,23,Y,.5);light(x,y-44,54)
 }
 block(x-3,y-4,7,5)
}
function bin(x,y,mail=false){
 r(x-4,y-5,18,8,S);
 box(x-6,y-17,13,18,mail?'#bf414e':'#416470',mail?'#ff8a63':'#79999b',I);
 r(x-4,y-14,8,3,I);r(x-5,y-18,10,2,mail?C:M);r(x-4,y-9,5,3,mail?L:'#748b90');
 block(x-6,y-8,13,9)
}
function bike(x,y,k=0){
 oval(x+2,y,18,3,S);
 for(let u of [x-9,x+9]){oval(u,y-6,6,6,I);oval(u,y-6,5,5,'#a89b9c');oval(u,y-6,4,4,'#706479')}
 line(x-9,y-6,x-3,y-14,I,2);line(x-9,y-6,x,y-6,k?C:Y,2);
 line(x-3,y-14,x,y-6,k?C:Y,2);line(x-3,y-14,x+6,y-14,k?C:Y,2);
 line(x,y-6,x+6,y-14,k?C:Y,2);line(x+9,y-6,x+5,y-18,I,2);r(x+3,y-19,6,2,I);r(x-7,y-16,7,2,I);
 block(x-13,y-6,27,6)
}
function fence(x,y,w){
 r(x,y-10,w,11,S);
 for(let i=x;i<x+w-3;i+=7){r(i,y-14,3,15,I);r(i,y-14,1,14,'#74667b');r(i,y-14,3,1,'#ba8779')}
 for(let j of [-11,-5]){r(x,y+j,w,3,P);r(x,y+j,w,1,'#8f7681')}
 block(x,y-3,w,5)
}
// Stone pavements, down to the cut curbs and drainage grilles.
function pavement(x,y,w,h,palette){
 let p=palette||['#af9696','#e4b89b','#9f858c'];
 r(x,y,w,h,p[0]);
 for(let j=y;j<y+h;j+=12){
  r(x,j,w,1,p[2]);r(x,j+1,w,1,p[1]+'69');
  for(let i=x+((j-y)%24?12:0);i<x+w;i+=24){
   r(i,j,1,Math.min(12,y+h-j),p[2]);
   r(i+1,j+2,Math.min(23,x+w-i-1),Math.min(10,y+h-j-2),pick(['#dbb88422','#4a375715','#ffd39116','#fff4be17']))
  }
 }
 grain(x,y,w,h,Math.floor(w*h/91),['#6c577856','#ffdeb486'],3)
}
function grass(x,y,w,h){
 r(x,y,w,h,'#559371');
 for(let j=0;j<w*h/93;j++){
  let px=int(x,x+w-7),py=int(y,y+h-5);
  r(px,py,int(2,8),int(1,3),pick(['#77ba795c','#356b6273','#92bd685c']));
  if(j%3===0){r(px+2,py,1,2,'#357662');r(px+1,py+2,4,1,'#9cca6a')}
 }
}
function road(x,y,w,h,vert){
 r(x,y,w,h,'#45425d');
 grain(x,y,w,h,Math.round(w*h/46),['#91879756','#211f4056','#66597e8f'],3);
 let len=vert?h:w;
 function strip(lead,off,a,b,c){if(vert)r(x+off,y+lead,b,a,c);else r(x+lead,y+off,a,b,c)}
 for(let j=0;j<len;j+=16){
  for(let s of [0,1]){
   let d=s?(vert?w:h)-5:0;
   strip(j,d,16,5,'#27283f');strip(j,d+1,15,3,'#958393');strip(j,d+1,15,1,'#d1ac98');
   strip(j,d+(s?-6:9),16,1,'#b29687')
  }
  if(j%32===0)strip(j,(vert?w:h)/2-1,15,2,'#e8bc75')
 }
 for(let i=0;i<len/4;i++){
  let a=int(0,len-24),b=int(8,(vert?w:h)-8);
  strip(a,b,int(2,22),1,pick(['#7261818a','#332f4d9d']))
 }
 for(let j=54;j<len;j+=236){
  strip(j,5,15,5,I);for(let k=0;k<5;k++)strip(j+k*3,5,1,5,U);
  strip(j+64,18,18,13,'#36354e');strip(j+65,19,16,10,'#514e67');
  for(let k=0;k<5;k++)strip(j+66+k*3,20,1,8,'#393851')
 }
}
const rows=[326,658,992,1316],avenues=[728,1456];
grass(0,0,W,H);
for(let a of avenues)road(a-38,0,76,H,true);
for(let b of rows)road(0,b-32,W,64,false);
for(let a of avenues)for(let b of rows){
 r(a-38,b-32,76,64,'#48435f');grain(a-38,b-32,76,64,69,['#756487','#34324e']);
 for(let d of [-1,1]){
  for(let j=-25;j<26;j+=8)r(a+d*54-7,b+j,15,4,'#e4ccad');
  for(let i=-26;i<=26;i+=8)r(a+i,b+d*48-7,4,15,'#e4ccad');
  r(a+d*69,b-22,2,44,'#cdb7a4');r(a-26,b+d*61,52,2,'#cdb7a4')
 }
}
for(let j of [-10,10]){
 r(0,326+j-1,W,4,'#232135');r(0,326+j,W,1,'#ac9ca3');r(0,326+j+2,W,1,'#756576')
}
for(let x=0;x<W;x+=80){r(x,318,30,17,'#63557646');r(x+1,330,12,1,'#87717d')}
block(0,0,W,9);block(0,H-9,W,9);block(0,0,10,H);block(W-10,0,10,H);
// Each shop has its own palette, footprint, upper windows and roofline.
// key, shop sign, width, height, x offset, setback, plaster, shadow, paint, highlight, roof
const lots=[
 [
 ['home','',184,144,-9,3,'#c96c56','#95485a','#335c71','#f6ac70','gable'],
 ['elina','',162,131,3,9,'#dd9a76','#ab605c','#3f7980','#ffcf91','mansard'],
 ['market','МАРКЕТ',187,92,12,0,'#d68a64','#914760','#379479','#ffbe75','sign'],
 ['bakery','БУЛОЧНАЯ',158,94,-12,7,'#e9856c','#a34d5d','#b04255','#ffd19b','gable'],
 ['laundry','ПРАЧЕЧНАЯ',171,110,-6,0,'#739ca5','#536285','#266789','#a4decd','flat'],
 ['repair','РЕМОНТ',189,79,6,9,'#bb7559','#864253','#545571','#e0a65b','factory']
 ],
 [
 ['library','БИБЛИОТЕКА',165,120,-11,0,'#b4776a','#7e495e','#74445c','#eeaf7a','temple'],
 ['college','КОЛЛЕДЖ',212,147,1,7,'#be654f','#81445a','#3c516c','#ffbe79','clock'],
 ['dorm','',167,162,10,0,'#bb816f','#835367','#36596e','#eab07e','flat'],
 ['photo','ФОТО',150,83,-8,0,'#df8d8a','#9f5770','#774a7a','#ffd0a2','sign'],
 ['gym','СПОРТ',195,109,-4,8,'#739fab','#485d85','#356c82','#a8d9cc','vault'],
 ['lab','РОБОТЫ',174,116,12,1,'#9299a7','#5e6687','#306377','#a8d4ca','solar']
 ],
 [
 ['cafe','ОРБИТА',151,99,-11,0,'#da7664','#9d4853','#a94356','#ffca7b','dome'],
 ['cinema','КИНО',201,131,0,3,'#b96576','#7b4666','#86365d','#f6b075','cinema'],
 ['mall','УНИВЕРМАГ',186,145,10,6,'#907ca1','#565076','#633967','#f6bb94','flat'],
 ['post','ПОЧТА',155,103,-7,8,'#ce8067','#90536a','#3c608a','#f8b47b','mansard'],
 ['music','МУЗЫКА',162,121,-2,2,'#a5768f','#734366','#803e77','#ffbf88','sign'],
 ['metro','МЕТРО',193,67,7,0,'#6b8499','#435174','#ab434d','#a7cfcb','vault']
 ],
 [
 ['depot','ДЕПО',190,94,-9,4,'#995852','#693b4c','#397276','#d68564','factory'],
 ['factory','',190,121,0,9,'#9d594f','#63394d','#45616f','#d78559','stack'],
 ['station','ВОКЗАЛ',184,127,7,0,'#ba7f62','#81465a','#456275','#f1bc7f','clock'],
 ['radio','',155,69,-8,7,'#86778b','#534765','#71405b','#df7860','mast'],
 ['antique','АНТИКВАР',159,111,-4,2,'#a5655e','#703a51','#367071','#e3a769','gable'],
 ['studio','РЕДАКЦИЯ',164,137,9,1,'#ba866b','#865365','#674964','#f1b67e','flat']
 ],
 [
 ['hospital','',196,148,-7,0,'#b5b0b5','#756b88','#417485','#ece0c1','clinic'],
 ['admin','VEIL',188,160,0,7,'#767f96','#4a5071','#264763','#a4ccd3','flat'],
 ['ward','073',166,130,12,1,'#9fa6ad','#696786','#3a7381','#b9decf','clinic'],
 ['archive','АРХИВ',172,119,-9,2,'#978a96','#695877','#475272','#c8b7af','temple'],
 ['reactor','',180,100,0,10,'#717b95','#43496c','#286071','#8fb9c7','stack'],
 ['core','VEIL',190,113,8,0,'#53617e','#343455','#21334f','#79afb5','dome']
 ]
];
function dial(x,y,w,lit=true){
 oval(x,y,w+2,w+2,I);oval(x,y,w,w,lit?'#cc8662':'#4a627c');oval(x,y,w-2,w-2,lit?'#ffdda0':'#294455');
 for(let j=0;j<12;j++){let a=j*Math.PI/6;dot(x+Math.cos(a)*(w-4),y+Math.sin(a)*(w-4),lit?B:M)}
 line(x,y,x+Math.floor(w*.67),y+2,lit?P:M,2);line(x,y,x-1,y+Math.floor(w*.48),lit?P:M);dot(x,y,I)
}
function cross(x,y,w,c){r(x-w,y-Math.floor(w/3),2*w+1,Math.floor(w/3)*2+1,c);r(x-Math.floor(w/3),y-w,Math.floor(w/3)*2+1,2*w+1,c)}
function rooftop(id,x,y,w,style,paint,hl,shade){
 const m=x+w/2;
 function tiles(l,t,width,h,roof){
  r(l,t,width,h,I);
  for(let j=1;j<h-2;j+=4){
   r(l+1,t+j,width-2,3,roof);
   for(let u=2+((j>>2)%2)*5;u<width-2;u+=10){
    r(l+u,t+j,Math.min(8,width-u-1),1,'#ef95905c');r(l+u,t+j,1,3,'#29173985')
   }
  }
 }
 function chimney(u,height){
  box(u,y-height,14,height+3,shade,hl,I);
  for(let j=0;j<height/7;j++)r(u+2,y-height+j*7,10,1,'#562944');
  box(u-2,y-height-2,18,5,P,'#be8584')
 }
 function gable(u,wide,h,bg){
  for(let j=h;j>=0;j--){
   let half=Math.floor(wide*(1-j/h)/2);
   r(u-half,y-j,half*2+1,1,bg);
   if(j%5===0)r(u-half,y-j,2*half,1,shade);
   r(u-half-3,y-j,5,2,I);r(u+half-2,y-j,5,2,I);
   r(u-half-3,y-j-1,4,1,hl);r(u+half-2,y-j-1,3,1,hl)
  }
 }
 if(style==='mast'){
  for(let j=0;j<6;j++){
   let t=y-18*j,a=20-j*3,b=a-3;
   line(m-a,t,m-b,t-18,I,3);line(m+a,t,m+b,t-18,I,3);
   line(m-a,t,m+b,t-18,j%2?C:'#abb4bf',2);line(m+a,t,m-b,t-18,j%2?C:'#abb4bf',2);r(m-a-2,t,a*2+7,3,I)
  }
  r(m,y-123,2,21,I);r(m-2,y-125,6,5,C);glow(m,y-122,17,C,.8);light(m,y-122,27,C)
 }
 if(style==='stack'||style==='factory'){
  for(let i=0;i<2;i++){
   let u=x+15+i*(w-48),height=(style==='stack'?62:25)-11*i;
   box(u,y-height,18,height+9,shade,hl,I);
   for(let k=7;k<height;k+=15){r(u+1,y-k-3,16,5,'#de8c71');r(u+12,y-k-3,4,5,shade)}
   box(u-2,y-height-1,22,6,B,'#cc8b83')
  }
  for(let i=0;i<3;i++){
   let l=x+Math.floor(i*w/3),width=Math.ceil(w/3);
   for(let j=0;j<width;j++){
    let h=6+Math.floor(18*j/width);
    r(l+j,y-h,1,h,paint);r(l+j,y-h,1,3,hl);r(l+j,y-h-1,1,1,I);
    if(j%10===0)r(l+j,y-h+4,2,h-4,P)
   }
   r(l+width-3,y-23,3,26,I)
  }
 }else if(['temple','clock','gable','mansard'].includes(style)){
  let deep=style==='temple'?7:22;
  chimney(x+w-30,deep+int(11,19));
  if(id==='home'||id==='dorm')chimney(x+16,deep+12);
  tiles(x-2,y-deep,w+4,deep+3,style==='gable'?'#84434d':paint);
  if(style==='mansard'){
   for(let q=x+22;q<x+w-12;q+=38){box(q-7,y-17,15,15,shade,hl);r(q-5,y-14,10,10,T);r(q-4,y-13,4,8,Y);r(q+1,y-13,3,8,P);r(q-10,y-19,20,4,I)}
  }else if(style==='clock'){
   box(m-23,y-41,47,48,shade,hl);gable(m,52,57,shade);box(m-20,y-36,41,39,paint,hl);dial(m,y-18,14);
   r(m-1,y-70,2,16,I);r(m+1,y-70,16,7,C);r(m+1,y-70,15,1,Y)
  }else{
   gable(m,style==='temple'?w+8:74,style==='temple'?31:40,style==='temple'?hl:shade);
   oval(m,y-13,9,9,I);oval(m,y-13,7,7,paint);for(let j=-5;j<=5;j+=3)r(m-4,y-13+j,9,1,'#ffca8a')
  }
 }else if(style==='dome'||style==='vault'){
  let radius=style==='vault'?w/2-6:40;
  pen.save();pen.beginPath();pen.rect(x-2,y-54,w+4,55);pen.clip();
  oval(m,y,radius+2,31,I);oval(m,y,radius,29,paint);
  for(let j=-radius+5;j<radius;j+=11){let h=Math.floor(29*Math.sqrt(1-j*j/(radius*radius)));line(m+j,y,m+j,y-h,hl,2);r(m+j+3,y-h+2,4,h-2,S)}
  pen.restore();
  if(id==='core'){oval(m,y-11,27,23,I);oval(m,y-11,24,21,'#304e70');oval(m,y-11,19,17,M);oval(m,y-11,16,14,T);oval(m,y-11,6,6,L);glow(m,y-11,50,M,.4)}
 }else{
  box(x+6,y-12,w-12,16,shade,hl);
  for(let j=x+10;j<x+w-18;j+=19)r(j,y-10,1,10,P);
  if(style==='clinic'){
   box(x+19,y-27,w-38,20,paint,hl);
   for(let j=x+22;j<x+w-29;j+=13){r(j,y-23,10,8,T);r(j,y-22,8,1,M)}
   box(m-16,y-37,33,34,L,'#ffffff',hl);cross(m,y-21,11,'#ea5455')
  }else if(style==='solar'){
   for(let j=x+15;j<x+w-45;j+=46){
    box(j,y-28,42,19,T,M);
    for(let k=2;k<41;k+=6)r(j+k,y-26,1,16,U);r(j+1,y-19,40,1,'#7c92be')
   }
  }else{
   if(style!=='mast'){
    let u=x+w-33;
    r(u,y-40,2,30,I);r(u-11,y-36,23,2,I);r(u-8,y-31,19,2,P);
    if(style==='cinema'){box(m-53,y-30,107,24,I,'#ef7967');type('КИНО',m,y-25,Y,2);for(let j=0;j<5;j++){r(m-44+j*4,y-25,2,12,C);r(m+27+j*4,y-25,2,12,C)}}
    else if(style==='sign'){
     box(m-34,y-30,69,25,paint,hl,I);r(m-29,y-25,59,14,T);cross(m,y-18,5,Y);
     if(id==='market'){r(m-16,y-25,34,14,T);type('24',m,y-25,Y,2)}
     if(id==='photo'){r(m-24,y-25,48,14,T);box(m-12,y-24,25,13,'#d8b5ae',L);oval(m,y-18,6,6,I);oval(m,y-18,4,4,'#7dbace');dot(m-2,y-20,L)}
     if(id==='music'){r(m-23,y-25,47,14,T);for(let j=-5;j<=5;j++){let h=int(2,12);r(m+j*4,y-18-(h>>1),2,h,j%2?M:C)}}
    }else{
     box(x+20,y-30,39,23,'#647389','#beb6af',P);
     for(let j=0;j<5;j++)r(x+23,y-26+j*3,32,1,P)
    }
   }
  }
 }
 box(x-4,y-5,w+8,8,paint,hl,I);r(x-2,y-2,w+3,1,'#ffffff56')
}
function pane(x,y,w,h,on,industrial=false){
 box(x-2,y-2,w+4,h+5,P,'#efba92',I);
 r(x,y,w,h,on?'#dc7059':'#3c456c');
 r(x+1,y+1,w-2,h-4,on?Y:'#59789b');
 if(on){
  r(x+1,y+3,w-2,Math.floor(h*.56),pick(['#ffecab','#ffd687','#ffbb73','#ffd58d']));
  if(rand()<.5){r(x+2,y+1,4,h-2,'#ad4554');r(x+w-6,y+1,5,h-2,'#a34758')}
  let u=x+int(3,w-6);r(u,y+h-7,4,6,'#784254');r(u-2,y+h-6,8,2,'#a8584e')
 }else{
  r(x+1,y+1,w-2,3,'#91afba');r(x+1,y+5,w-2,2,'#7896ae');
  for(let i=2;i<Math.min(h-1,w-5);i++)r(x+2+i,y+h-1-i,3,1,'#cddcdf5c');
  for(let i=2;i<w-2;i+=6){let d=int(3,9);r(x+i,y+h-d,5,d,'#354369')}
 }
 let spacing=industrial?8:Math.floor(w/2);
 for(let j=spacing;j<w-3;j+=spacing)r(x+j,y,2,h,P);
 r(x,y+5,w,2,P);r(x,y,w,2,S);
 if(industrial)for(let k=12;k<h;k+=7)r(x,y+k,w,1,T);
 r(x-3,y+h+1,w+6,2,'#efb983');r(x-3,y+h+3,w+6,2,I)
}
function display(x,y,w,h,key,side){
 box(x-2,y-2,w+4,h+4,I,'#eeb483');
 r(x,y,w,h,'#91506a');r(x+1,y+3,w-2,h-5,'#de805e');
 r(x+1,y+4,w-2,h-13,'#efaa6c');r(x+1,y+4,w-2,2,Y);
 if(key==='laundry'){
  for(let i=x+2;i<x+w-14;i+=16){box(i,y+h-19,15,17,'#9abac4',L);oval(i+7,y+h-10,5,5,P);oval(i+7,y+h-10,3,3,'#6ca6cb')}
 }else if(key==='post'||key==='library'||key==='antique'||key==='market'||key==='bakery'||key==='music'){
  for(let k=0;k<2;k++){
   let v=y+h-3-10*k;
   r(x+1,v,w-2,2,P);
   for(let u=x+2;u<x+w-5;u+=5){
    let a=int(4,8);
    if(key==='bakery'){oval(u+1,v-3,3,2,'#a85240');r(u,v-5,3,2,Y)}
    else{r(u,v-a,4,a,pick([C,Y,M,'#44658a','#f07b52',P]));r(u,v-a,3,1,L)}
   }
  }
 }else{
  for(let u=x+6;u<x+w-5;u+=16){r(u,y+3,1,7,P);r(u-4,y+10,9,3,'#844058');r(u-2,y+13,5,2,L);r(u-4,y+h-11,10,9,'#843745');r(u-2,y+h-14,6,4,T)}
 }
 r(x+Math.floor(w*.52),y,2,h,P);r(x,y+5,w,2,P);
 for(let i=4;i<Math.min(w-7,h-7);i++)r(x+1+i,y+h-1-i,5,1,'#ffeece43');
 r(x,y,w,4,S)
}
function canopy(x,y,w,paint,hl){
 r(x+1,y+3,w,13,S);
 for(let j=0;j<8;j++){
  let z=j>>1;
  r(x-z-1,y+j,w+2*z+2,2,I);r(x-z,y+j,w+2*z,1,paint);
  for(let k=1;k<w-2;k+=14)r(x+k-z,y+j,7,1,hl)
 }
 for(let i=x-3;i<x+w+3;i+=7){
  r(i,y+8,7,4,I);r(i+1,y+8,5,5,I);r(i,y+8,7,3,((i-x+3)/7)%2?paint:'#d88e70');r(i+1,y+10,5,2,((i-x+3)/7)%2?paint:hl)
 }
}
function billboard(x,y,paint){
 box(x,y,28,36,P,L,I);r(x+3,y+3,22,29,paint);oval(x+14,y+13,8,8,Y);
 for(let j=0;j<10;j++){r(x+4+j,y+23-j,2,j+4,T);r(x+13+j,y+13+j,2,14-j,I)}
 r(x+5,y+29,17,1,L);r(x+7,y+31,12,1,Y)
}
function building(data,x,y,zone){
 const [id,text,w,h,,off,wall,shade,paint,hl,style]=data;
 const l=x-w/2,t=y-h,right=l+w;
 const shops=['market','laundry','photo','cafe','music','bakery','post','antique','mall','studio'];
 const shop=shops.includes(id),apt=['home','elina','dorm'].includes(id);
 const warehouse=['repair','depot','factory','reactor','radio'].includes(id);
 const neo=zone===4||['lab','mall','gym','metro'].includes(id);
 let door=x+({home:-19,elina:15,repair:-37,depot:-45,factory:37,bakery:13,music:-10,radio:-21,studio:19}[id]||0);
 // Broad angled cast shadow under the structure; roof detail is part of the facade.
 for(let j=0;j<h;j++)r(l+Math.floor((h-j)*.25),t+j+15,w+6,1,S);
 r(l-4,y-8,w+10,15,D);
 box(l,t,w,h,wall,hl,shade);
 r(l+2,t+2,w-4,4,shade);r(right-10,t+2,8,h-4,shade);r(l+1,y-9,w-2,7,shade);r(l+2,y-9,w-5,2,hl);
 // A second finish on the ground floor.
 r(l+2,y-54,w-4,45,shop||warehouse?shade:wall);r(l+2,y-54,w-4,4,S);
 if(!neo)for(let j=5;j<h-6;j+=5){
  r(l+3,t+j,w-13,1,'#4b223322');
  for(let k=4;k<w-15;k+=12){
   let u=l+k+(j%10?5:0);r(u,t+j,1,5,'#45264239');
   if(rand()<.2)r(u+1,t+j+1,11,4,pick(['#64354925','#f9c6892e']))
  }
 }else{
  for(let k=8;k<w-6;k+=18)r(l+k,t,1,h-9,shade);for(let j=0;j<h-15;j+=13)r(l+2,t+j,w-6,1,'#ccc9ce50')
 }
 for(let u of [l+3,right-9]){
  r(u,t,6,h-6,shade);r(u,t,2,h-6,hl);
  if(!neo)for(let k=0;k<h-11;k+=10)r(u,t+k,7,4,'#ffd39245')
 }
 if(!warehouse&&h>81){
  let rows=h>=151?3:h>=120?2:1, span=Math.floor((h-53)/rows),cols=Math.floor((w-16)/(neo?31:34));
  let sw=Math.floor((w-18)/cols);
  for(let row=0;row<rows;row++){
   let v=t+row*span+10,z=Math.min(span-13,24);
   for(let col=0;col<cols;col++){
    let u=l+10+col*sw+Math.floor(sw/2),ww=neo?sw-6:20;
    pane(u-Math.floor(ww/2),v,ww,z,rand()<(neo?.34:.62),neo&&id!=='admin');
    if(apt||id==='antique'){
     if((row+col)%3===0){
      box(u-15,v+z-3,31,8,paint,hl,I);r(u-16,v+z+4,33,3,P);
      for(let j=-13;j<13;j+=4)r(u+j,v+z-2,1,6,I);
      flowers(u-11,v+z-2,22,false)
     }else if((col+row)%3===1){
      box(u+2,v+z-3,13,8,'#bfb4ac',L,B);for(let j=0;j<4;j++)r(u+j*2+4,v+z,1,3,P)
     }
    }
   }
   if(!neo&&row<rows-1)r(l+1,v+span-5,w-2,2,shade)
  }
 }else if(warehouse&&h>88){
  for(let u=l+15;u<right-33;u+=32)pane(u,t+11,24,h-76,rand()<.45,true)
 }
 if(id==='college'||id==='library'||id==='archive'||id==='station'){
  for(let u of [l+10,x-40,x+32,right-19]){
   box(u,y-55,10,54,hl,'#fff4c4',shade);box(u-2,y-7,14,7,shade,hl);box(u-2,y-54,14,6,shade,hl);
  }
 }
 if(apt){
  let ax=l+16,bx=right-15;
  cable(ax,t+22,bx,t+22,8,I);
  for(let i=0;i<5;i++){
   let a=ax+12+i*18,u=(a-ax)/(bx-ax),v=t+22+Math.floor(32*u*(1-u));
   let ink=pick(['#ffe0af',C,'#589bc1','#df657c',M]);
   r(a,v+1,10,12,S);r(a,v,9,int(7,11),ink);r(a-1,v,11,1,L);r(a+1,v-1,1,3,I);r(a+7,v-1,1,3,I)
  }
 }
 for(let side of [-1,1]){
  let start=side<0?l+13:door+23,end=side<0?door-23:right-13,span=end-start;
  if(span<11)continue;
  if(id==='cinema'){
   billboard(start+2,y-42,side<0?'#b44c71':'#357295');
   if(span>56)billboard(start+32,y-42,side>0?'#b44c71':'#357295')
  }else if(warehouse&&span>42||id==='metro'){
   box(start,y-41,span,40,P,'#ecae8b');
   for(let j=0;j<9;j++){r(start+2,y-39+j*4,span-4,3,paint);r(start+3,y-39+j*4,span-6,1,'#ffffff47')}
   r(start+4,y-31,span-8,7,T);
   for(let j=5;j<span-8;j+=11)r(start+j,y-30,8,5,rand()<.3?Y:U)
  }else if(shop){display(start,y-38,span,27,id,side);canopy(start-2,y-47,span+3,paint,hl)}
  else{
   for(let j=0;j<(span>43?2:1);j++){
    let width=span>43?Math.floor(span/2):span;
    let ww=Math.min(width-6,25);if(ww>4)pane(start+3+j*width,y-38,ww,24,rand()<.7,neo)
   }
  }
 }
 r(l-2,y-57,w+4,6,I);r(l-1,y-56,w+2,3,paint);r(l,y-56,w-2,1,hl);
 // Door, handle, threshold, intercom, two porch lights.
 box(door-15,y-40,31,42,paint,hl,P);
 box(door-11,y-36,23,36,id==='home'?'#924154':T,shade);
 let glass=neo?M:Y;
 for(let u of [door-9,door+1]){
  r(u,y-33,8,20,glass);r(u,y-32,7,16,neo?'#4887a0':'#ac6255');r(u,y-32,6,9,neo?'#7bbdbb':'#f8bf72');
  r(u,y-29,8,1,P);r(u,y-11,8,8,P)
 }
 r(door-1,y-35,2,33,I);r(door+2,y-18,2,5,L);r(door-18,y-21,4,7,I);r(door-17,y-20,2,2,M);
 r(door-18,y-2,37,5,I);r(door-17,y-2,35,2,hl);r(door-20,y+2,41,3,shade);r(door-20,y+2,41,1,hl);
 for(let u of [door-18,door+18]){box(u-2,y-34,5,8,glass,L);glow(u,y-30,15,glass,.37)}
 light(door,y-28,49,neo?M:'#ffb265');
 if(id==='cinema'){
  box(x-60,y-68,121,26,'#a53650',C,I);r(x-55,y-63,111,16,Y);type('НОВЕРИС',x,y-59,P);
  for(let j=-57;j<=57;j+=6)for(let k of [-66,-45])r(x+j,y+k,3,2,L)
 }else if(text){
  sign(x,y-59,text,paint,id==='admin'||id==='core'?M:L,text.length<=5?2:1)
 }else if(id==='hospital'){box(door-25,y-54,51,15,paint,M);cross(door,y-47,6,L)}
 else if(apt){box(door-22,y-45,45,7,paint,hl,P);r(door-15,y-39,31,2,Y)}
 else {for(let u=-16;u<18;u+=4)r(door+u,y-47,3,4,u%8===0?Y:I)}
 if(id==='factory'||id==='reactor'||id==='repair'){
  for(let u of [l+10,right-12]){r(u,y-66,4,65,I);r(u+1,y-66,1,65,hl);for(let j=0;j<4;j++)r(u-2,y-11-j*16,8,3,P)}
 }
 if(id==='cafe'){oval(x+38,t-6,16,7,I);oval(x+38,t-6,14,5,Y);oval(x+38,t-6,12,4,P);oval(x+38,t-7,8,8,C);r(x+34,t-12,5,2,L)}
 rooftop(id,l,t,w,style,paint,hl,shade);
 if(id==='home'||id==='elina'){
  let u=id==='home'?l+w-23:l+22;
  // Lit number plate and intercom.
  box(u-7,y-51,15,12,P,hl);type(id==='home'?'7':'4',u,y-49,L);
  r(l+10,y-54,3,43,P);r(l+10,y-54,1,43,'#df9985');
  for(let j=0;j<3;j++)r(l+9,y-20-j*13,5,2,I)
 }
 if(id==='photo'||id==='music'||id==='post'||id==='cafe'){
  let u=l+6;
  r(u-14,y-65,22,3,I);r(u-12,y-65,2,8,I);
  box(u-19,y-58,17,22,paint,hl,I);r(u-17,y-56,13,18,T);
  if(id==='cafe'){
   r(u-15,y-48,8,5,L);r(u-8,y-47,3,3,Y);r(u-14,y-42,6,1,L);r(u-12,y-54,1,4,Y);r(u-9,y-52,1,3,Y)
  }else if(id==='post'){
   r(u-16,y-51,11,8,L);line(u-16,y-51,u-11,y-47,B);line(u-6,y-51,u-11,y-47,B)
  }else if(id==='music'){
   r(u-10,y-53,2,10,C);r(u-9,y-53,4,3,C);oval(u-12,y-43,3,2,C)
  }else{
   r(u-16,y-51,11,8,L);r(u-13,y-53,5,3,L);oval(u-11,y-47,3,3,T);dot(u-12,y-48,M)
  }
  glow(u-11,y-47,15,id==='music'?C:Y,.22)
 }
 block(l,t-2,w,h+3);
 points[id]={x:door,y:y+10};
 if(id==='home'||id==='elina'||id==='bakery'||id==='cafe'||id==='library'||id==='hospital'){
  flowers(l+12,y+3,30);flowers(right-42,y+3,30)
 }else if(id==='post'){bin(door+35,y+2,true);bin(door+51,y+2,true)}
 else if(id==='repair'||id==='lab'||id==='dorm'){bike(right-45,y+4,0);bike(right-27,y+6,1)}
 else if(warehouse){for(let j=0;j<2;j++){let u=(door<x?right-42:l+10)+j*16;box(u,y-14,16,16,'#94574a','#e4ac6c',P);line(u+2,y-12,u+12,y-2,'#e4ac6c',2);block(u,y-6,16,8)}}
 else if(id==='music'||id==='photo'||id==='antique')billboard(l+7,y-32,paint);
}
function flagpole(x,y,color){
 r(x-1,y-55,3,55,I);r(x-2,y-2,5,3,B);
 for(let i=0;i<19;i++){let j=Math.round(Math.sin(i*.3)*2);r(x+i+1,y+j-53,1,12,color);r(x+i+1,y+j-53,1,2,'#ffffff66');r(x+i+1,y+j-43,1,2,S)}
 block(x-2,y-3,5,5)
}
function kiosk(x,y,ink){
 r(x-21,y-4,51,10,S);
 box(x-19,y-27,38,29,ink,Y,I);r(x-17,y-22,34,15,P);
 for(let j=-14;j<16;j+=6){r(x+j,y-16,5,9,pick([Y,C,L,M]));r(x+j,y-15,5,1,T)}
 canopy(x-19,y-32,39,ink,L);block(x-19,y-14,38,16)
}
function vending(x,y){
 r(x-7,y-8,23,12,D);box(x-10,y-35,21,36,'#bd4657',C,B);
 r(x-8,y-32,17,19,'#a5d6d9');for(let j=0;j<2;j++){
  for(let i=0;i<4;i++)r(x-7+4*i,y-30+8*j,3,6,pick([M,'#46a',C,B]));
  r(x-8,y-25+8*j,17,2,L)
 }
 r(x-7,y-10,8,4,I);r(x+3,y-11,4,3,M);r(x-7,y-4,12,2,'#712744');block(x-10,y-10,21,11)
}
function hydrant(x,y){
 oval(x+3,y,8,3,S);box(x-4,y-14,9,15,'#cc4950',C,I);r(x-6,y-11,13,3,'#a3484c');r(x-4,y-5,9,2,Y);r(x-2,y-16,5,3,C);block(x-4,y-6,9,7)
}
function stop(x,y){
 pavement(x-55,y-27,115,52);r(x-37,y-6,89,13,S);box(x-41,y-39,82,40,'#3e5d7d','#95d6d6',P);
 for(let i=0;i<3;i++){
  let u=x-38+i*26;
  r(u,y-36,23,30,'#77adb8');r(u,y-32,23,6,'#88c1c6');r(u,y-13,23,7,'#526288');
  for(let k=1;k<16;k++){r(u+22-k,y-35+k,2,1,'#cee1d8');r(u+20-k,y-35+k,1,1,'#a3cfc4')}
  r(u,y-21,23,1,'#d5ede4')
 }
 box(x-44,y-43,88,9,'#318095',M,P);r(x-40,y-35,80,2,Y);
 bench(x-14,y);box(x+17,y-29,17,20,L,Y,T);r(x+19,y-26,13,3,'#34668c');
 for(let i=0;i<5;i++)r(x+20,y-21+i*2,11,1,i%2?C:B);
 r(x+46,y-34,3,34,I);box(x+41,y-44,14,17,'#356399',L,I);r(x+44,y-40,8,7,L);r(x+45,y-39,6,3,T);dot(x+45,y-33,I);dot(x+49,y-33,I);
 block(x-41,y-11,90,12);
 light(x,y-34,53,'#9fffe8');points.stop={x,y:y+13}
}
function park(){
 const pale=['#bd9e8e','#ffdc96','#a7877f'];
 pavement(766,690,652,594,pale);
 grass(787,709,610,556);
 // A four-way walk radiates from the fountain. The southern alleys pass over the canal.
 for(let x of [852,1092,1332])pavement(x-22,690,44,594,pale);
 for(let y of [840,1155])pavement(766,y-18,652,48,pale);
 for(let i=0;i<40;i++){
  let x=int(790,1380),y=pick([int(712,795),int(895,914),int(1072,1120),int(1210,1250)]);
  if(Math.abs(x-1092)>55&&Math.abs(x-852)>24&&Math.abs(x-1332)>24)flowers(x,y,int(8,20),false)
 }
 for(let y of [784,921,1104,1242]){
  for(let x of [805,906,976,1020,1164,1206,1270,1379]){
   let dx=int(-9,9),dy=int(-9,7),hue=pick([0,1,0,2,3,4]);
   for(let k=-1;k<=1;k++){bush(x+17*k+dx,y+dy-1,k===1?hue:0)}
   tree(x+dx,y+dy,hue)
  }
 }
 for(let x of [901,963,1226,1282]){
  bench(x,821);bench(x,1140)
 }
 for(let x of [881,1049,1135,1303]){
  lamp(x,815);lamp(x,1137);flowers(x-14,877,29,false);flowers(x-16,1196,32,false)
 }
 for(let y of [743,1186]){
  cable(899,y,1284,y,19,I);
  for(let i=0;i<21;i++){
   let p=i/20,v=y+Math.round(76*p*(1-p)),x=899+Math.round(p*385);
   r(x,v,1,4,I);r(x-1,v+4,3,3,i%2?Y:L);glow(x,v+5,9,Y,.46)
  }
 }
 points.park={x:901,y:836};
 // Blue tiled fountain and reflected gold.
 let x=1092,y=831;
 oval(x,y,75,53,'#8b7574');oval(x,y,73,51,'#d1ad89');oval(x,y,68,46,'#b19182');
 for(let j=0;j<28;j++){
  let t=j*6.283/28;
  line(x+Math.round(50*Math.cos(t)),y+Math.round(30*Math.sin(t)),x+Math.round(73*Math.cos(t)),y+Math.round(50*Math.sin(t)),'#906d70')
 }
 oval(x+8,y+7,51,25,D);oval(x,y,50,26,P);oval(x,y-3,49,24,'#896879');oval(x,y-7,50,24,'#f9c99b');oval(x,y-8,45,20,T);
 oval(x,y-6,43,18,'#369ca6');oval(x,y-7,39,15,'#49bdba');
 grain(x-30,y-15,60,20,59,[M,'#c7f1da','#36839c'],4);
 r(x-7,y-34,15,29,P);r(x-6,y-34,11,27,'#d69076');r(x-5,y-34,4,25,'#ffe196');
 oval(x,y-28,18,7,B);oval(x,y-31,19,6,'#ffc98d');oval(x,y-33,16,4,'#3fb9c0');
 for(let dir of [-1,1]){
  for(let j=0;j<21;j++){
   let t=j/20;
   r(x+(j+12)*dir,y-31+Math.floor(31*t*t)-4,2,5,j%5===0?'#d8f8d8':M);
   r(x+j*dir*.54,y-35-Math.floor(58*t*(1-t)),2,2,j%5===0?M:'#d8f7df')
  }
  oval(x+dir*32,y-5,6,2,'#a5eee1')
 }
 r(x-1,y-54,3,22,M);r(x,y-55,1,16,L);glow(x,y-31,32,M,.3);light(x,y-29,64,M);
 block(x-47,y-26,94,48);points.fountain={x,y:y+33};

 // Canal is fully bounded except at the three timber bridges.
 r(781,937,622,111,P);r(782,941,620,106,'#94737b');r(785,947,614,95,'#28587a');
 for(let j=0;j<85;j++)r(786,952+j,612,1,pick(['#336685','#386c8c','#38708d','#35728f']));
 for(let j=0;j<770;j++){
  let u=int(787,1385),v=int(951,1037);
  r(u,v,int(2,13),int(1,2),pick(['#4d91a4','#274e78','#549ca6','#74bdb2','#36849a']))
 }
 for(let u of [816,935,1015,1164,1244,1368]){
  for(let j=0;j<20;j++)r(u+int(-4,3),951+int(0,70),int(1,6),1,pick(['#eaa47967','#efd489af','#a9dabc98']));
  lamp(u,940)
 }
 let start=781;
 for(let u of [852,1092,1332]){
  let width=u===1092?34:23;
  block(start,937,u-width-start,111);start=u+width;
  r(u-width-3,929,width*2+10,125,D);r(u-width-1,930,width*2+2,120,I);
  for(let j=0;j<120;j+=5){
   r(u-width,930+j,width*2,4,pick(['#9a6558','#b4775f','#be8066','#a9705f']));r(u-width,930+j,width*2,1,'#e49e6c');
   dot(u-width+4,932+j,I);dot(u+width-5,932+j,I)
  }
  for(let dir of [-1,1]){
   let a=u+dir*width;
   r(a-2,920,5,117,I);r(a-1,920,2,116,'#c36a5d');
   for(let j=0;j<=120;j+=24){
    box(a-4,913+j,9,19,'#9a4351','#eb865e',P);r(a-4,913+j,9,4,Y);r(a-3,913+j,6,2,L)
   }
  }
 }
 block(start,937,1403-start,111);points.bridge={x:1092,y:990};
 for(let j of [903,952,1148,1223]){
  let v=1017+int(-8,11);
  for(let i=0;i<7;i++){let u=j+int(-18,17),a=v+int(-7,7);oval(u,a,6,3,'#214f5d');oval(u,a-1,5,2,'#70af76');if(i===2)oval(u,a-3,2,2,'#ffac99')}
 }
 // Rose trellis in the southern park.
 for(let i of [-1,1]){
  let u=1092+i*38;
  for(let v of [1103,1178]){box(u-4,v-41,9,42,'#aa574a','#ffb265',P);block(u-4,v-7,9,8)}
 }
 for(let y of [1063,1137]){
  box(1037,y,110,8,'#87434d','#ffbb75',P);r(1043,y-3,98,3,'#cb635d');
  for(let j=0;j<10;j++)bush(1047+j*10,y+5,j%3?0:2)
 }
}
park();
const paths=[
 ['#bc9b8a','#fbd499','#9b7e83'],['#a18f91','#efbda1','#897583'],['#b4969b','#f9cdac','#957886'],
 ['#90808a','#bc9a8c','#776979'],['#85909e','#b5c1b4','#72788b']
];
for(let zone=0;zone<5;zone++){
 let origin=[0,728,1456,0,1456][zone];
 for(let row=0;row<2;row++){
  let idx=row+(zone>=3?2:0),end=rows[idx]-32,start=idx?rows[idx-1]+32:0;
  let left=origin+38;
  pavement(left,start,652,end-start,paths[zone]);
  if(zone===0||zone===1||zone===4){
   grass(left+13,start+11,626,Math.min(end-start-107,165)); 
   for(let j=0;j<35;j++)bush(left+int(20,630),start+int(32,55),pick([0,0,1,4]));
   for(let j=0;j<9;j++)tree(left+38+j*71,start+int(53,73),pick(zone===4?[4,0]:[0,1,2,3]));
  }else{
   for(let j=0;j<3;j++){
    let u=left+69+j*213,v=start+20;
    if(zone===3){fence(u-19,v+24,80);box(u,v,45,21,P,U);for(let k=1;k<5;k++)r(u+1,v+4*k,41,2,B)}
    else{tree(u,v+43,pick([0,2,3]));flowers(u+15,v+45,28)}
   }
  }
  // Rear paving cuts through the block so doors can be approached from either side.
  for(let n=0;n<3;n++){
   let data=lots[zone][row*3+n],cx=origin+156+208*n+data[4],cy=end-71-data[5];
   let [id,txt,w,h]=data,back=cy-h;
   if(back>start+26){
    for(let i=0;i<3;i++){
     let u=cx-w/2+int(5,w-23),v=back-15;
     if(rand()<.3)bush(u,v,4);
    }
   }
   if(zone===3){r(cx-w/2,cy+17,w,2,'#b69e7b');for(let j=0;j<w;j+=20)r(cx-w/2+j,cy+17,8,2,'#715e64')}
   building(data,cx,cy,zone);
   
   if(n===0&&zone===1)flagpole(cx-w/2+4,cy+9,C);
   if(n===1&&zone===1&&!row){flagpole(cx-83,cy+12,M);flagpole(cx+83,cy+12,C)}
   if(zone===4&&n===1){lamp(cx-65,cy+6,true);lamp(cx+65,cy+6,true)}
  }
  if(zone===0||zone===3){
   for(let n=0;n<2;n++){
    let a=origin+156+208*n+65,b=a+79,v=end-145;
    cable(a,v,b,v-8,16,P);cable(a,v+3,b,v-6,18,I);
    r(a-1,v-1,3,4,I);r(b-1,v-8,3,4,I)
   }
  }
  // Sidewalks deliberately leave a continuous clear walking lane in front of the doors.
  for(let n=0;n<3;n++){
   let u=origin+156+208*n,v=end-13;
   if(zone===2&&row&&n===1)continue;
   if(zone===0&&row&&n===2)continue;
   if(n!==1||zone!==0||row)lamp(u+49,v,zone===4||zone===1);
   if(zone===0&&n===1&&!row){
    bench(u-37,v);tree(u+67,v-2,2);points.yard={x:u,y:v-6};flowers(u+76,v+2,17,false)
   }else if(n===1&&zone===1&&!row){
    bike(u-66,v-3);bike(u-46,v+1,1);bike(u-29,v-3)
   }else if(n===1||n===0&&zone===3){
    bench(u-16,v);bin(u-46,v);
   }else if(n===2&&zone===1){
    vending(u-24,v);bin(u-43,v)
   }else{
    let xx=u-66;
    if(zone===3){hydrant(xx,v);bin(xx+20,v)}
    else{
     r(xx-19,v-10,40,17,'#76676e');grass(xx-18,v-9,37,14);
     tree(xx,v-3,pick(zone===4?[0,4]:[0,1,2,3]));
     if(zone!==4)flowers(xx-11,v+2,27,false)
    }
   }
  }
  for(let u of [left+10,left+642]){
   if(zone===3)bin(u,end-71);
   else tree(u,end-84,zone===4?4:pick([0,1,3]));
   lamp(u,start+35,zone===4)
  }
 }
}
stop(559,391);
kiosk(521,611,'#ac4e53');bike(608,611,1);lamp(640,611);
kiosk(1678,606,'#26726e');
points.square={x:1828,y:605};
for(let u of [1757,1883]){
 box(u-4,572,8,44,'#6a4556','#eabb72',I);light(u,577,38,C);block(u-4,609,8,8)
}
for(let v of [570,574]){
 cable(1757,v,1883,v,11,P);
 for(let j=0;j<=14;j++){let k=j/14,x=1757+9*j,y=v+Math.floor(44*k*(1-k));r(x,y,2,4,j%2?Y:M)}
}
for(let j=0;j<20;j++){
 let a=j*Math.PI/10,x=1820+Math.floor(Math.cos(a)*32),y=600+Math.floor(Math.sin(a)*18);
 r(x,y,4,2,'#ead18f')
}
for(let x of [16,W-16]){
 for(let y=34;y<H-20;y+=45){
  if(rows.some(b=>Math.abs(y-b)<43))continue;
  bush(x,y+6,4);tree(x,y,pick([0,1,3,4]))
 }
}
// Walk signals at the four corners. The sidewalks stay open behind them.
for(let u of avenues)for(let v of rows.slice(0,3)){
 for(let d of [-1,1]){
  let x=u+42*d,y=v+38*d;
  r(x-1,y-29,3,29,I);box(x-4,y-35,9,19,P,U,I);
  for(let j=0;j<3;j++)r(x-2,y-33+j*5,4,4,j===(d>0?0:2)?(d>0?C:M):I);
  block(x-2,y-4,5,5)
 }
}
// Moving details never alter the collision map. All vehicle frames are tiny baked sprites.
const cars=['#d45555','#df9b48','#508387','#668ab6','#a46788','#bbbcc3'].map(ink=>stamp(60,36,()=>{
 oval(30,30,28,5,S);
 for(let u of [14,44]){oval(u,28,6,6,I);oval(u,28,3,3,'#9a8494');dot(u,28,L)}
 box(4,13,50,15,ink,L,B);r(9,7,34,7,I);r(13,4,25,5,I);r(13,5,26,3,ink);
 r(12,8,30,9,T);r(13,8,28,3,'#85a7b7');r(26,8,2,9,I);r(24,7,2,11,ink);r(42,10,4,6,I);
 r(14,17,28,1,'#ffdeab81');r(7,19,3,3,C);r(50,19,4,3,L);r(51,24,5,3,'#d2b3a5');
 r(29,19,4,1,I);r(19,19,4,1,I);r(25,18,1,8,S);r(7,24,45,2,'#24194466')
}));
const tram=stamp(147,64,()=>{
 oval(74,56,72,7,D);r(10,51,127,6,I);
 for(let i of [13,44,92,125])box(i,50,11,10,I,U);
 line(63,14,76,4,I,2);line(76,4,88,14,I,2);r(68,3,18,2,P);
 box(4,14,139,40,'#285892','#8bd8e8',T);
 r(7,12,133,5,'#45678d');r(7,12,133,2,'#a7ced6');r(7,18,133,19,'#c9d1b7');
 for(let i=8;i<139;i+=12){
  if(i===32||i===104||i===116){
   box(i,20,12,31,T,U);r(i+2,22,8,14,'#ba8f70');r(i+2,22,8,6,Y);r(i+5,22,1,27,I)
  }else{
   box(i,20,11,16,T,U);r(i+1,21,9,10,Y);r(i+1,24,9,6,'#ed9763');r(i+2,29,5,4,'#7a5052');r(i+1,21,9,2,L);
   r(i,40,12,2,M)
  }
 }
 r(7,48,21,2,'#418ec2');r(134,44,6,3,L);r(7,44,5,3,C);glow(137,46,11,Y,.45)
});
function traffic(ctx,timeSeconds=0){
 let t=timeSeconds,tx=((t+6.23)%24),distance=tx<=6.4?tx*100:tx<8.8?640:640+(tx-8.8)*112;
 ctx.drawImage(tram,Math.floor(distance-155),288);
 for(let n=0;n<6;n++){
  let y=n<3?658:992;
  let x=Math.floor((t*(n%3===2?54:47)+n*431+189)%(W+80))-60;
  if(y===992&&x>704&&x<1470)continue;
  if(n%3===2){
   ctx.save();ctx.translate(W-x,y-39);ctx.scale(-1,1);ctx.drawImage(cars[n],0,0);ctx.restore()
  }else ctx.drawImage(cars[n],x,y-16);
 }
 ctx.fillStyle='#fff8c8';
 for(let i=0;i<22;i++){
  let f=(i*.754+t*1.76)%1;
  let x=1092+(i%2?1:-1)*(8+f*25),y=797-16*Math.sin(f*3.14)+f*f*30;
  ctx.fillRect(Math.floor(x),Math.floor(y),1,2)
 }
 ctx.fillStyle='#b0ebce';
 for(let i=0;i<26;i++){
  let u=813+(i*31)%573+Math.floor(6*Math.sin(t+i));
  if(Math.abs(u-1092)<42||Math.abs(u-852)<30||Math.abs(u-1332)<30)continue;
  ctx.fillRect(u,954+(i*43)%77,Math.floor(4+3*Math.sin(i+t*2)),1)
 }
}
return {canvas,blocks,points,lights,traffic}
};
})();
