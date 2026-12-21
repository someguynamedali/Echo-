// Novéris, south rooftop. Scenery composed on a pixel grid.
window.TitleArt=(()=>{
 let bg,fg,sky,stars,blink,tower,windows=[],u,v,seed
 const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function paint(canvas,t){
  let c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  if(!bg||u!==w||v!==h)build(w,h)
  c.imageSmoothingEnabled=false;c.drawImage(bg,0,0)
  for(let [x,y,i] of stars){c.fillStyle='rgba(255,241,212,'+(.48+.38*Math.sin(t+i))+')';c.fillRect(x,y,1,1);if(i<.4){c.fillRect(x-1,y,3,1);c.fillRect(x,y-2,1,5)}}
  for(let [x,y,a] of windows)if(Math.sin(a+t*.42)>.7){c.fillStyle='#ffcf92';c.fillRect(x,y,2,2)}
  if(Math.sin(t*2.8)>0){c.fillStyle='#ff4e47';c.fillRect(...tower,2,2)}
  for(let j=0;j<5;j++){
   let x=Math.floor(((w+40)*2-((t*6+j*8+w*.09)%(w+40)))-w-40),y=Math.round(59+Math.sin(t*.53+j)*3-j*2)
   c.fillStyle='#4c335a';c.fillRect(x,y,1,1);for(let m of [-1,1])c.fillRect(x+(m<0?-2:1),y+(Math.sin(t*5+j)<0?-1:0),2,1)
  }
  // Last train on the elevated line
  let d=(Math.floor(t*21+w*.4)%(w+196))-165
  for(let j=0;j<4;j++){
   let x=d+j*40;c.fillStyle='#393057';c.fillRect(x,194,39,9);c.fillStyle='#ff8873';c.fillRect(x,194,38,1)
   c.fillStyle='#ffcf94';for(let i=2;i<36;i+=5)c.fillRect(x+i,196,3,3)
   c.fillStyle='#da5671';c.fillRect(x,200,38,1)
  }
  c.drawImage(fg,0,0)
  // airborne embers
  for(let j=0;j<22;j++){
   let x=(t*4+127*j)%w,y=183+Math.sin(t*.7+j)*6+(37*j%74)
   c.fillStyle=j%4?'#ffa08c99':'#ffdea7';c.fillRect(x|0,y|0,j%3?1:2,1)
  }
 }
 function build(w,h){
  seed=7124;u=w;v=h;stars=[];windows=[]
  const make=()=>{let a=document.createElement('canvas');a.width=w;a.height=h;return a}
  bg=make();fg=make();let c=bg.getContext('2d')
  const R=(x,y,W,H,k)=>{c.fillStyle=k;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(W),Math.ceil(H))}
  function line(x,y,b,d,k,m=1){let n=Math.max(Math.abs(b-x),Math.abs(d-y));for(let j=0;j<=n;j++)R(x+(b-x)*j/n+.5,y+(d-y)*j/n+.5,m,m,k)}
  function grad(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');R(x-r,y-r,r*2,r*2,g)}
  let g=c.createLinearGradient(0,0,0,171);['#171a4c','#4a3676','#a65489','#fd7c7a','#ffc37b','#ffdf95'].forEach((k,i)=>g.addColorStop(i/5,k));R(0,0,w,h,g)
  for(let j=0;j<w*.24;j++)stars.push([rng()*w|0,rng()*62|0,rng()*10])
  let sun=Math.round(w*.696)
  grad(sun,104,105,'#ff945aba')
  for(let y=-34;y<=34;y++){let a=Math.floor(Math.sqrt(1156-y*y));R(sun-a,103+y,a*2+1,1,y<7?'#fff3c3':'#ffe39d')}
  for(let j=0;j<w/17;j++){
   let x=rng()*w,y=rng()*103+9,n=rng()*50+4
   if(Math.abs(x-sun)<44&&y>52)continue
   for(let k=0;k<n;k+=3){
    let z=Math.floor((.32+.68*rng())*Math.sin(k*Math.PI/n)*n/7)
    R(x+k,y-z,4,z+1,y<50?'#614581':'#c5678b');if(rng()<.6)R(x+k-4,y+1,6,1,y<50?'#b45e8d':'#ffab82')
   }
  }
  for(let i=0;i<25;i++)R(rng()*w,86+rng()*46,rng()*37+3,1,'#ffdc9d96')
  for(let i=0;i<3;i++){
   let y=130;for(let x=0;x<w;x++){
    y+=rng()*2.4-1.2;let b=125+13*i+Math.sin(x/22+i)*6+Math.sin(x/45)*6+(y-130)*.45
    R(x,b,1,90,['#da7280','#a95c80','#87517a'][i])
   }
  }
  const bld=(x,b,z,s,i)=>{
   let y=b-z,light=x<sun,pal=[['#98517b','#b65e7e','#f49681'],['#653c70','#844979','#d96b87'],['#392f5d','#563763','#ae5879'],['#222245','#342653','#77436b'],['#141730','#242047','#614274']][i]
   R(x,y,s,z,pal[0]);R(light?x+s*.69:x,y,s*.31,z,pal[1]);R(x,y,s,1,pal[2])
   if(rng()>.4){R(x+3,y-3,s*.3,3,pal[0]);R(x+4,y-8,1,6,pal[0])}
   if(s>10)for(let r=y+4;r<b-3;r+=5)for(let a=x+2;a<x+s-3;a+=4){
     let n=rng();R(a,r,2,2,n>.79?(n>.9?'#ffcf89':'#fa8b86'):n>.4?pal[1]:'#281c4945')
     if(n<.027)windows.push([a|0,r|0,rng()*20])
   }
   if(i>=2){R(x-1,y-1,s+2,2,pal[1]);R(x-1,y-1,s+2,1,pal[2]);if(rng()>.55)for(let j=0;j<z-5;j+=7)R(x+2,y+4+j,s-4,1,pal[0])}
  }
  for(let i=0;i<4;i++){
   let x=-10;while(x<w){
    let s=7+rng()*(i*7+9),z=14+rng()*(28+i*11)
    bld(x,168+i*24,z,s,i);x+=s-1
   }
  }
  let x=Math.floor(w*.838),ink='#30264d'
  bld(x-13,197,106,27,2);bld(x-8,94,12,16,2)
  for(let j=-1;j<=1;j+=2){
    line(x,41,x+7*j,83,ink);line(x,41,x+5*j,83,ink)
    R(x+10*j,94,1,65,'#ff876f')
  }
  for(let j=0;j<5;j++){let z=j+1;line(x-z,52+j*6,x+z,58+j*6,ink);line(x+z,52+j*6,x-z,58+j*6,ink)}
  R(x,23,1,57,ink);R(x-5,49,11,3,ink);R(x-3,38,7,2,ink);R(x-8,70,17,4,ink);R(x-7,73,15,1,'#f89685')
  tower=[x,22];grad(x,23,9,'#ff627099')
  for(let i=0;i<7;i++)R(x-7,98+i*8,14,2,i===1?'#ffad7e':'#452e59')
  // Backlit reflections below the railway
  R(0,200,w,70,'#49345d');for(let j=0;j<w*2;j++)R(rng()*w,202+rng()*58,rng()*19+1,1,['#f68979','#33284e','#90608c','#d76f87'][j%4])
  c=fg.getContext('2d')
  R(0,202,w,5,ink);R(0,203,w,1,'#a35270')
  for(let j=0;j<w;j+=41){R(j,207,6,46,ink);line(j-8,207,j,216,ink,2);line(j+14,207,j+6,216,ink,2)}
  bld(w-52,248,85,44,3);bld(w-28,268,123,41,4)
  for(let j=0;j<4;j++)bld(w*.42+14*j,240,30+rng()*60,23,4)
  const rail='#16162e'
  let pole=w-29
  R(pole,42,4,115,rail);R(pole-12,52,29,3,rail);R(pole-8,68,20,2,rail)
  for(let j=0;j<4;j++){R(pole-10+7*j,48,2,5,rail);R(pole-11+7*j,47,4,2,rail)}
  for(let j=0;j<3;j++)for(let i=0;i<w*.54;i++){let r=i/(w*.54);R(pole-i,49+6*j+Math.sin(r*3.14)*(49+j*6)-r*90,1,1,'#201937')}
  for(let i=0;i<4;i++)R(w-24,168+i*6,13,3,'#e36372')
  let roof=(w*.502)|0;R(0,234,w,35,'#101226');R(roof,231,w-roof,3,'#282242');R(roof,231,w-roof,1,'#e57974')
  for(let a=roof;a<w;a+=20){R(a,229,1,5,rail);R(a,237,12,2,'#25203d')}
  for(let a=roof;a<w;a+=34){R(a,205,2,26,rail);R(a,204,2,1,'#c67075')}
  R(roof,207,w-roof,2,rail);R(roof,218,w-roof,1,rail);R(roof,206,w-roof,1,'#d06c76')
  for(let i=0;i<300;i++)R(rng()*w,244+rng()*17,rng()*7,1,rng()>.6?'#2c213a':'#16162b')
  // Alex looks out over the skyline
  if(window.Actors){
    c.imageSmoothingEnabled=false;c.save();c.translate((w*.691)|0,244);c.scale(2,2);Actors.draw(c,'alex',0,0,'up',0,false,0);c.restore()
  }
  for(let j=0;j<74;j++){let x=w-rng()*60,z=rng()*22;line(x,245,x+rng()*11-6,245-z,'#0c1224',2)}
 }
 return {paint}
})();
