/* Novéris • self-contained puzzle terminal. All seeds and history are deterministic. */
(() => {
'use strict';
const mint='#6df0cd', amber='#ffcc74', coral='#ff906a';
const manual={
 pipes:['Питание линии','Поворачивай секции, чтобы ток от жёлтого контакта прошёл через всю сеть.'],
 lights:['Световая матрица','Зажги все огни. Нажатие меняет лампу и её соседей по вертикали и горизонтали.'],
 path:['Маршрут импульса','Веди импульс по коридорам. Собери оба кристалла и доберись до жёлтого выхода.'],
 tones:['Звуковой отпечаток','Послушай запись и повтори ноты. Подсветка клавиш дублирует звук.'],
 order:['Сбитое расписание','Расставь остановки по билетам. Начни с той, куда не ведёт ни одна стрелка.'],
 pairs:['Совпадения','Открывай карточки по две. Найди все пары одинаковых символов.'],
 code:['Шифр архива','Вычисли значения знаков. Введи цифры в порядке значков над клавиатурой.'],
 switch:['Щиток','Нажимай на тумблеры. Сложи указанные на них значения и получи обе нужные суммы.'],
 signal:['Настройка волны','Совмести бирюзовую волну с золотой. Меняй высоту, частоту и сдвиг.'],
 photo:['Порванный снимок','Выбери два фрагмента, чтобы поменять их местами. Восстанови снимок по образцу.']
};
const waves=['Высота','Частота','Сдвиг'], caps=[4,5,6];
const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
const numbers=n=>Array.from({length:n},(_,i)=>i);
const sum=a=>a.reduce((x,y)=>x+y,0);
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
function rng(seed){
 let u=(seed|0)^0x27d4eb2d;
 return n=>{u=(u+0x6d2b79f5)|0;let a=Math.imul(u^(u>>>15),1|u);a^=a+Math.imul(a^(a>>>7),61|a);return ((a^(a>>>14))>>>0)/4294967296*n|0}
}
function shuffle(a,r){
 for(let i=a.length-1;i>0;--i){const j=r(i+1);[a[i],a[j]]=[a[j],a[i]]}return a
}
function step(i,d,n){
 let x=i%n+dirs[d][0],y=Math.floor(i/n)+dirs[d][1];
 return x<0||y<0||x>=n||y>=n?-1:y*n+x
}
function tree(n,r){
 const cells=Array(n*n).fill(0), stack=[0];
 while(stack.length){
  let i=stack[stack.length-1],ks=numbers(4).filter(d=>{let j=step(i,d,n);return j!==-1&&!cells[j]});
  if(!ks.length){stack.pop();continue}
  const d=ks[r(ks.length)],j=step(i,d,n);
  cells[i]|=1<<d; cells[j]|=1<<((d+2)%4);stack.push(j)
 }
 return cells
}
const rotate=x=>(x*2&15)+(x>>3);
function linked(c,n,i){
 return numbers(4).filter(d=>c[i]&(1<<d)).map(d=>[step(i,d,n),d]).filter(([j,d])=>j!==-1&&(c[j]&(1<<((d+2)%4)))).map(([j])=>j)
}
function flow(c,n){
 const set=new Set([0]);
 for(const i of set)for(const j of linked(c,n,i))set.add(j);
 return set
}
function route(g,s){
 const {n,maze,stars}=g, q=[[s.pos,s.bits,-1]],seen=new Set();
 for(let [i,b,first] of q){
  const key=i*4+b;if(seen.has(key))continue;seen.add(key);
  if(i===n*n-1&&b===3)return first;
  for(const j of linked(maze,n,i))q.push([j,b|(j===stars[0]?1:j===stars[1]?2:0),first===-1?j:first])
 }
}
function flip(a,n,i){a[i]^=1;for(let d=0;d<4;d++){let j=step(i,d,n);if(j>=0)a[j]^=1}}
function volt(g,c){return [0,1].map(k=>sum(c.map((v,i)=>v*g.volt[i][k])))}
function reset(g){return {c:g.start.slice(),pick:-1,pos:0,bits:0}}
function generate(k,seed){
 const r=rng(seed), g={k,seed,n:0,start:[],goal:[]},a=g.start;
 if(k==='pipes'||k==='path'){
  const n=g.n=(k==='pipes'?4:5)+r(2);
  g.maze=tree(n,r);
  if(k==='pipes'){
   g.maze.forEach(v=>{for(let t=r(4);t>0;t--)v=rotate(v);a.push(v)});
   if(flow(a,n).size===n*n)a[0]=rotate(a[0])
  }else{
   g.stars=[r(2)*n+n-r(2)-1,(n-1-r(2))*n+r(2)]
  }
 }else if(k==='lights'){
  const n=g.n=r(3)?4:3;
  a.push(...Array(n*n).fill(1));
  g.solution=shuffle(numbers(a.length),r).slice(0,3+r(n+1));for(const i of g.solution)flip(a,n,i);
  if(a.every(Boolean)){g.solution.push(0);flip(a,n,0)}
 }else if(k==='photo'){
  const n=g.n=3+r(2);
  a.push(...shuffle(numbers(n*n),r));if(a.every((v,i)=>v===i))a.reverse()
 }else if(k==='tones'){
  g.n=5;g.goal=numbers(4+r(4)).map(()=>r(g.n))
 }else if(k==='order'){
  g.n=5+r(2);
  g.names=shuffle(['Парк','Рынок','Театр','Цех','Почта','Депо','Вокзал','Сад','Порт','Кино','Мост','Школа'],r).slice(0,g.n);
  g.goal=shuffle(numbers(g.n),r);
  g.tickets=shuffle(numbers(g.n-1),r).map(i=>[g.goal[i],g.goal[i+1]])
 }else if(k==='pairs'){
  g.n=r(2)?6:8;
  const halves=shuffle(numbers(8),r).slice(0,g.n);
  g.deck=shuffle(halves.concat(halves),r);a.push(...g.deck.map(()=>0))
 }else if(k==='code'){
  const digits=shuffle(numbers(10),r).slice(0,4);
  g.symbols=shuffle(numbers(4),r);
  g.goal=g.symbols.map(i=>digits[i]);
  g.clues=digits.map((v,i)=>i?[r(i),0]:[0,v]);
  for(let i=1;i<4;i++)g.clues[i][1]=digits[i]-digits[g.clues[i][0]];
  g.clueOrder=shuffle(numbers(4),r)
 }else if(k==='switch'){
  g.n=6;g.volt=numbers(6).map(()=>[1+r(8),1+r(8)]);
  a.push(0,0,0,0,0,0);const mask=shuffle([1,1,1,r(2),0,0],r);
  g.goal=volt(g,mask)
 }else if(k==='signal'){
  g.goal=caps.map(t=>r(t));a.push(...caps.map((t,i)=>(g.goal[i]+1+r(t-1))%t))
 }else throw Error('Unknown puzzle '+k);
 return g
}
function won(g,s){
 const {k,n}=g,c=s.c;
 if(k==='lights')return c.every(Boolean);
 if(k==='pipes')return flow(c,n).size===n*n;
 if(k==='path')return s.pos===n*n-1&&s.bits===3;
 if(k==='photo')return c.every((v,i)=>v===i);
 if(k==='pairs')return c.every(Boolean);
 if(k==='switch')return same(volt(g,c),g.goal);
 return same(c,g.goal)
}
function take(g,s,i){
 const {k,n}=g,c=s.c;
 if(!Number.isInteger(i)||i<0)return false;
 if(k==='tones'||k==='order'||k==='code'){
  if(i>=(k==='code'?10:n))return false;
  if(c.length>=g.goal.length)c.length=0;
  if(k==='order'&&c.includes(i))return false;
  c.push(i)
 }else if(k==='path'){
  if(!linked(g.maze,n,s.pos).includes(i))return false;
  s.pos=i;if(i===g.stars[0])s.bits|=1;if(i===g.stars[1])s.bits|=2
 }else if(k==='signal'){
  if(i>=6)return false;
  const j=i>>1;c[j]=(c[j]+caps[j]+(i%2?1:-1))%caps[j]
 }else{
  if(i>=c.length)return false;
  if(k==='pipes')c[i]=rotate(c[i]);
  if(k==='lights')flip(c,n,i);
  if(k==='switch')c[i]^=1;
  if(k==='photo'||k==='pairs'){
   if(k==='pairs'&&c[i])return false;
   if(s.pick<0){s.pick=i;return true}
   const j=s.pick;s.pick=-1;
   if(j!==i){
    if(k==='photo')[c[i],c[j]]=[c[j],c[i]];
    else if(g.deck[i]===g.deck[j])c[i]=c[j]=1
   }
  }
 }
 return true
}
function restore(g,moves){
 const s=reset(g);for(const i of moves)take(g,s,i);return s
}
function suggest(g,s,hist){
 const {k,n}=g,c=s.c;
 if(k==='path')return route(g,s);
 if(k==='pipes')return c.findIndex((v,i)=>v!==g.maze[i]);
 if(k==='lights'){
  const parity=c.map(()=>0);for(const j of g.solution)parity[j]^=1;for(const j of hist)parity[j]^=1;
  return parity.findIndex(Boolean)
 }
 if(k==='switch'){
  let best=Infinity,index=-1;
  for(let m=0;m<1<<n;m++){
   const a=c.map((_,i)=>m>>i&1);if(!same(volt(g,a),g.goal))continue;
   let diff=a.map((v,i)=>v^c[i]);if(sum(diff)<best){best=sum(diff);index=diff.findIndex(Boolean)}
  }
  return index
 }
 if(k==='photo'){
  if(s.pick===-1)return c.findIndex((v,i)=>v!==i);
  return c.indexOf(s.pick)
 }
 if(k==='pairs')return s.pick<0?c.indexOf(0):g.deck.findIndex((v,i)=>i!==s.pick&&v===g.deck[s.pick]);
 if(k==='signal'){
  const j=c.findIndex((v,i)=>v!==g.goal[i]),span=caps[j];
  return 2*j+Number((g.goal[j]-c[j]+span)%span<=span/2)
 }
 if(c.some((v,i)=>g.goal[i]!==v))return 'undo';
 return g.goal[c.length]
}

function snapshot(seed){
 const c=document.createElement('canvas');c.width=144;c.height=144;
 const p=c.getContext('2d'),r=rng(seed*79+193);
 const [sky,cloud,sun,water]=[['#3a3168','#f57a70','#ffdf8c','#333368'],['#23446b','#86bfce','#fff1bf','#255474'],['#181a43','#6e61a6','#d0ecff','#151d4b']][r(3)];
 function rect(x,y,w,h,color){p.fillStyle=color;p.fillRect(Math.floor(x),Math.floor(y),w,h)}
 for(let i=0;i<24;i++){rect(0,i*4,144,4,sky);p.globalAlpha=i/24;rect(0,i*4,144,4,cloud);p.globalAlpha=1}
 for(let i=0;i<45;i++)rect(r(144),r(55),1,1,'#fffada99');
 const sx=30+r(84),sy=24+r(15);
 for(let y=-15;y<=15;y++){let dx=Math.floor(Math.sqrt(225-y*y));rect(sx-dx,sy+y,dx*2+1,1,sun)}
 for(let i=0;i<21;i++)rect(r(144),r(52)+10,7+r(36),1+r(2),i%2?'#ffd6b361':'#fff1ce50');
 for(let j=0;j<2;j++)for(let x=-8;x<144;){
  let w=9+r(19),h=12+r(42)-j*9,y=95-h,col=j?'#181d43':'#40365a';
  rect(x,y,w,h,col);rect(x,y,w,1,'#ffad7a');rect(x+2,y-4,5,4,col);rect(x+w-5,y-10,1,10,col);
  rect(x+w-5,y-11,1,1,coral);
  for(let u=x+2;u<x+w-1;u+=4)for(let v=y+4;v<93;v+=5)if(r(5)<2)rect(u,v,2,3,[amber,mint,cloud][r(3)]);
  x+=w+1
 }
 rect(0,95,144,49,water);
 for(let j=0;j<49;j++)p.drawImage(c,0,94-j,144,1,r(9)-4,95+j,144,1);
 rect(0,95,144,49,'#3534698c');for(let i=0;i<110;i++)rect(r(144),95+r(48),2+r(12),1,i%2?'#ffcc9466':'#3b4987');
 const tx=r(94),y=72+r(20);
 rect(0,y+14,144,4,'#14192d');rect(0,y+14,144,1,'#99b7d5');
 for(let x=3;x<144;x+=32){rect(x,y+18,4,126-y,'#131933');rect(x-2,y+18,8,4,'#131933')}
 rect(tx,y+1,48,13,'#dd5449');rect(tx+2,y,44,3,'#ffcf84');rect(tx+6,y-2,12,2,'#1d2442');
 for(let i=0;i<7;i++)rect(tx+2+i*6,y+4,4,5,i%2?mint:sun);rect(tx+44,y+10,4,2,'#fffed1');
 const pole=r(2)?14:124;
 rect(pole,47,3,97,'#11172d');rect(pole-4,45,11,3,'#151933');rect(pole-3,38,9,7,sun);rect(pole-4,35,11,3,'#101831');
 for(let i=0;i<9;i++)rect(i*18,131,3,14,'#121830');
 rect(0,130,144,3,'#171d39');rect(0,130,144,1,coral);
 for(let i=0;i<144;i++)rect(i,Math.round(12+Math.sin(i/50)*9),1,1,'#10152b');
 return c
}
const drawings=[
 'M2 5H4V3H7V5H9V3H12V5H14V9H12V11H10V13H6V11H4V9H2Z',
 'M1 6H6V3H8V1H9V3H11V6H15V9H12V12H10V15H7V12H5V9H1Z',
 'M1 7H3V5H5V3H7V1H9V3H11V5H13V7H15V10H13V9H12V15H9V10H7V15H4V9H3V10H1Z',
 'M5 1H14V5H9V12H7V14H2V10H4V9H5Z',
 'M8 1H12V3H10V5H8V7H13V9H11V11H9V13H7V15H5V12H6V9H2V7H4V5H6V3H8Z',
 'M7 1H9V5H11V3H13V7H15V12H13V14H3V12H1V7H3V5H5V8H7Z',
 'M2 2H8V4H10V8H8V10H6V12H10V10H13V14H4V10H2V8H1V4H2ZM4 5V7H7V5Z',
 'M1 4H4V2H8V4H10V6H15V9H13V12H11V10H9V9H7V11H3V9H1ZM3 5V8H6V5Z'
];
const colors=['#ff8a91',amber,mint,'#b6afff','#f89e71','#f4adff','#84ccff','#e0f269'];
const glyph=(id)=>'<svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges" fill="'+colors[id]+'" fill-rule="evenodd"><path d="'+drawings[id]+'"/></svg>';
function wire(mask,source){
 let lines='';
 dirs.forEach(([x,y],d)=>{if(mask&(1<<d))lines+='M12 12L'+(12+x*13)+' '+(12+y*13)});
 return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none"><path d="'+lines+'" stroke="currentColor" stroke-width="2.7"/><circle cx="12" cy="12" r="3.5" fill="'+(source?amber:'currentColor')+'"/><circle cx="12" cy="12" r="1.45" fill="#141931"/></svg>'
}
function node(tag,cls,parent,html){
 const e=document.createElement(tag);if(cls)e.className=cls;
 if(html!==undefined)e.innerHTML=html;
 if(parent)parent.appendChild(e);
 return e
}
function button(parent,cls,html,fn,label){
 const b=node('button',cls,parent,html);b.type='button';b.onclick=fn;
 if(label)b.setAttribute('aria-label',label);
 return b
}
const css=`
.npz{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr);place-items:center;pointer-events:auto;background:#070c21d9;font-family:Arial,sans-serif;touch-action:manipulation;color:#edf3ff;user-select:none;-webkit-user-select:none;--mint:#6df0cd;--gold:#ffcc74;--coral:#ff906a;--muted:#a4afd2;--u:1px;--size:200px;font-size:calc(14*var(--u));letter-spacing:normal;text-align:left;line-height:1.32;z-index:10}
.npz *{box-sizing:border-box}
.npz .np-card{width:calc(100% - 16px);height:calc(100% - 16px);max-width:1010px;max-height:530px;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:calc(var(--u)*39) minmax(0,1fr);background:linear-gradient(118deg,#1c2446,#10152b 75%);border:1px solid #586793;clip-path:polygon(0 9px,9px 0,calc(100% - 9px) 0,100% 9px,100% calc(100% - 9px),calc(100% - 9px) 100%,9px 100%,0 calc(100% - 9px))}
.npz .np-h{padding:0 0 0 1em;display:flex;align-items:center;gap:.8em;background:linear-gradient(90deg,#212c53,#18203f);border-bottom:1px solid #47577f;min-height:0}
.npz .np-h b{font-size:1.2em;letter-spacing:.007em;color:#f4f5ff}
.npz .np-h i{width:.64em;height:.64em;background:var(--mint);box-shadow:0 0 11px #6df0cd6e}
.npz .np-h small{color:var(--muted);margin-left:auto;letter-spacing:.14em;font:700 .85em monospace;white-space:nowrap}
.npz button{position:relative;appearance:none;min-width:0;min-height:0;width:auto;height:auto;margin:0;padding:0;outline:none;border-radius:0;border:1px solid #44537f;background:#242f57;color:#ebf2ff;font:700 1em/1.12 Arial,sans-serif;letter-spacing:normal;display:flex;align-items:center;justify-content:center;gap:.38em;text-transform:none;box-shadow:inset 0 -2px #080e2544;text-shadow:none;white-space:nowrap;touch-action:manipulation;cursor:pointer;-webkit-tap-highlight-color:transparent}
.npz button:focus-visible{outline:2px solid #fff;outline-offset:-3px}
.npz button:disabled{opacity:.43;cursor:default}
.npz button:active:not(:disabled){filter:brightness(1.35)}
.npz button.np-x{font-size:1.48em;width:2.3em;height:100%;border-width:0 0 0 1px;background:#171d39;color:var(--coral)}
.npz .np-content{display:grid;grid-template-columns:54% 46%;padding:.7em;gap:0;min-height:0}
.npz .np-field{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:.58em;position:relative;min-width:0;min-height:0;background:linear-gradient(#41568122 1px,transparent 1px),linear-gradient(90deg,#41568122 1px,transparent 1px),radial-gradient(ellipse,#20284c,#0b1129);background-size:16px 16px,16px 16px,100% 100%;border:1px solid #36436a}
.npz .np-field:before,.npz .np-field:after{content:"";height:9px;width:9px;position:absolute;border:2px solid #8292bf;pointer-events:none}
.npz .np-field:before{left:-1px;top:-1px;border-right:none;border-bottom:none}
.npz .np-field:after{right:-1px;bottom:-1px;border-left:none;border-top:none}
.npz .np-info{display:flex;flex-direction:column;min-width:0;min-height:0;padding:.18em .2em 0 1em;gap:.5em}
.npz .np-text{font-weight:500;color:#ebeeff;font-size:1em;line-height:1.35}
.npz .np-tools{display:grid;grid-template-columns:1fr 1fr 1.6fr;gap:.32em;flex-shrink:0;height:calc(var(--u)*38)}
.npz .np-tools button{font-size:.93em;clip-path:polygon(0 4px,4px 0,100% 0,100% calc(100% - 4px),calc(100% - 4px) 100%,0 100%)}
.npz .np-tools .np-tip{background:var(--mint);color:#112743;border-color:var(--mint)}
.npz .np-mid{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;gap:.38em;flex-direction:column;overflow:auto;touch-action:pan-y}
.npz .np-txt{display:flex;align-items:center;width:100%;min-height:2.62em;color:var(--mint);font-size:.93em;line-height:1.25;padding:.2em .58em;border-left:2px solid currentColor;background:#0b142b88}
.npz .np-txt.tip{color:var(--gold)}
.npz .np-txt.error{color:var(--coral)}
.npz .np-grid{display:grid;gap:3px;grid-template-columns:repeat(var(--cols),minmax(0,1fr));grid-template-rows:repeat(var(--rows),minmax(0,1fr));width:var(--size);height:var(--size)}
.npz .np-grid button{width:100%;height:100%;background:#202b50}
.npz button.np-focus:after{content:'';inset:1px;position:absolute;border:2px solid #ffcc74;box-shadow:inset 0 0 8px #ffb9506e;pointer-events:none}
.npz .np-grid .lit,.npz .np-switch .lit{background:#13464d;color:var(--mint);border-color:#388e90}
.npz .np-wire,.npz .np-path{gap:0}
.npz .np-wire button{color:#98a7d0;box-shadow:none;border:0;box-shadow:inset 0 0 0 1px #43517c99}
.npz .np-wire svg{width:100%;height:100%;position:absolute;inset:0;display:block}
.npz .np-wire button.lit{box-shadow:inset 0 0 0 1px #378b8a88}
.npz .np-wire button:first-child{box-shadow:inset 0 0 0 2px var(--gold)}
.npz .np-orb{height:54%;aspect-ratio:1;border:2px solid #818cbb;background:#121a36;border-radius:50%}
.npz .lit .np-orb{background:var(--mint);border:3px solid #4bb698;box-shadow:0 0 13px #6df0cd70,inset 0 0 0 2px #aaffed}
.npz .np-path button{box-shadow:none;border:1.5px solid transparent;background:#171f42;color:#a8b9ec;font-size:1.35em}
.npz .np-path .np-steps{background:#234654;color:#73efcf}
.npz .np-path .np-here{background:var(--mint);color:#0e2a38}
.npz .np-path .np-exit{background:#59452b;color:var(--gold)}
.npz .np-path .np-star{color:var(--mint)}
.npz .np-photo{gap:2px}
.npz canvas{image-rendering:pixelated;position:static;display:block}
.npz .np-photo canvas{width:100%;height:100%}
.npz .np-photo button{border:none}
.npz .np-photo button.chosen{outline:3px solid #6df0cd;z-index:2;filter:brightness(1.25)}
.npz .np-ref{height:100%;width:auto;max-width:100%;aspect-ratio:1;object-fit:contain;border:1px solid #7281ab}
.npz .np-cardback{font:700 1.4em monospace;color:#8297c4;transform:rotate(45deg);border:1px solid #697ba4;width:.87em;height:.87em;display:grid;place-items:center}
.npz .np-cardback:before{content:'';width:40%;height:40%;background:#889dcd}
.npz .np-grid .np-found{background:#173541;border-color:#386575}
.npz .np-grid .np-pick{border-color:var(--gold);background:#443356}
.npz .np-pairs svg{width:63%;height:63%}
.npz .np-progress{display:flex;gap:5px;width:100%;height:.55em}
.npz .np-progress i{background:#364069;flex:1}
.npz .np-progress i.on{background:var(--mint);box-shadow:0 0 8px #6df0cd33}
.npz .np-stat{font:700 .9em monospace;align-self:start;color:#9fb1d9;letter-spacing:.07em}
.npz .np-code{width:93%;display:grid;grid-template-columns:repeat(5,1fr);gap:4px;height:43%}
.npz .np-slots{width:93%;display:flex;justify-content:center;gap:.32em}
.npz .np-slots span{display:flex;align-items:center;justify-content:center;flex:1;background:#121a36;border:1px solid #485786;color:var(--gold);font:bold 1.16em monospace;gap:.28em;height:2.3em}
.npz .np-slots svg{width:1.17em;height:1.17em}
.npz .np-calc{display:grid;width:100%;grid-template-columns:1fr 1fr;gap:.45em}
.npz .np-calc div{display:flex;align-items:center;justify-content:center;background:#232c50;height:2.2em;gap:.35em;font:700 1.1em monospace}
.npz .np-calc svg{width:1.16em;height:1.16em}
.npz .np-tones{display:flex;width:94%;gap:4px;height:44%}
.npz .np-tones button{flex:1;flex-direction:column;border-top:3px solid var(--tone);color:var(--tone)}
.npz .np-tones button.playing,.npz .np-tones button:active{background:var(--tone);color:#10152b}
.npz .np-tones i{display:block;height:.3em;width:46%;background:currentColor}
.npz .np-replay{width:100%;height:2.75em;flex-shrink:0;border-color:#a690ff;background:#382f65;color:#efe4ff}
.npz .np-order{width:94%;display:grid;grid-template-columns:1fr 1fr;gap:.38em;height:60%}
.npz .np-trip{display:flex;width:93%;height:2.2em;gap:.35em}
.npz .np-trip span{font:700 1em monospace;display:grid;align-items:center;text-align:center;background:#212b50;flex:1;color:#8a9ac7}
.npz .np-trip .on{background:#214854;color:var(--mint)}
.npz .np-order button.lit{color:var(--mint);background:#163343}
.npz .np-stops{display:grid;grid-template-columns:1fr 1fr;gap:.4em;width:100%}
.npz .np-stops div{font-size:.92em;white-space:nowrap;text-align:center;padding:.3em .1em;background:#272e53;color:#c9dafd}
.npz .np-stops em{font-style:normal;color:var(--coral)}
.npz .np-switch{width:94%;height:73%;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px}
.npz .np-switch button{font:700 1.18em monospace;flex-direction:column;gap:.44em}
.npz .np-switch i{width:1.05em;height:42%;background:#0d122a;display:flex;align-items:end;border:1px solid #48517c}
.npz .np-switch i:before{content:'';height:46%;width:100%;background:#7683ad;border-top:3px solid #aabadd}
.npz .np-switch button.lit i{align-items:start}
.npz .np-switch .lit i:before{background:#39ae99;border-color:#81ffec}
.npz .np-switch b,.npz .np-sums b{color:var(--gold)}
.npz .np-switch strong,.npz .np-sums strong{color:#95cbff}
.npz .np-sums{font:700 1.1em monospace;display:flex;gap:1.25em}
.npz .np-scope{display:block;width:92%;height:43%;background:#0b1128;border:1px solid #53618a}
.npz .np-dials{display:flex;gap:.39em;width:95%;height:41%}
.npz .np-dials div{display:grid;flex:1;grid-template-columns:1fr 1fr;gap:.2em;grid-template-rows:1.6em 1fr}
.npz .np-dials b{font-size:.92em;color:#dbdfff;grid-column:span 2;text-align:center;align-self:center}
.npz .np-dials button{font-size:1.28em}
.npz .np-dials .ok{color:var(--mint)}
.npz .np-meter{display:flex;flex-direction:column;width:100%;gap:.48em}
.npz .np-meter div{display:flex;justify-content:space-between;font-size:.98em}
.npz .np-meter span{color:var(--gold)}
.npz .np-meter .ok{color:var(--mint)}
.npz .np-grid button,.npz button.np-x{clip-path:none}
.npz .np-info,.npz .np-h b{font-family:Plex,Arial,sans-serif}
.npz .np-steps:not(.np-here)::before{content:'';background:#6df0cd44;width:22%;aspect-ratio:1;position:absolute;pointer-events:none}
.npz .np-switch button{clip-path:none}
.npz .np-switch i{align-items:flex-end}
.npz .np-switch .lit i{align-items:flex-start}
.npz .np-info>*:not(.np-mid){flex-shrink:0}
@media (prefers-reduced-motion:no-preference){.npz .np-card{animation:npz-in .18s ease-out}@keyframes npz-in{from{opacity:.3;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}}
`;
let current=null,audio=null;
const notes=[262,330,392,494,587];
function tone(i){
 const hz=notes[i];
 if(typeof API.sound==='function'){API.sound(hz,.34);return}
 try{
  audio=audio||new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  const o=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
  o.frequency.value=hz;gain.gain.setValueAtTime(.001,t);
  gain.gain.exponentialRampToValueAtTime(.095,t+.018);gain.gain.exponentialRampToValueAtTime(.001,t+.36);
  o.connect(gain).connect(audio.destination);o.start();o.stop(t+.38)
 }catch(_){}
}
function wave(c,ref){
 let line=(v,color,w,dash)=>{
  let d='';
  for(let i=0;i<=300;i++){
   const y=50-(17+8*v[0])*Math.sin(2*Math.PI*(i*(v[1]+1)/300+v[2]/6));
   d+=(i?'L':'M')+i+' '+y.toFixed(1)
  }
  return '<path fill="none" d="'+d+'" stroke="'+color+'" stroke-width="'+w+'" '+dash+'/>'
 };
 let grid='';for(let i=0;i<=300;i+=20)grid+='M'+i+' 0v100';
 for(let i=10;i<100;i+=20)grid+='M0 '+i+'h300';
 return '<svg class="np-scope" viewBox="0 0 300 100" preserveAspectRatio="none"><path stroke="#334266" d="'+grid+'"/>'+line(c,mint,3,'')+line(ref,amber,2.6,'stroke-dasharray="5 3"')+'</svg>'
}
function open(host,k,seed,done,cancel,saved,save){
 if(current)current.close();
 const g=generate(k,Number(seed)|0),n=g.n;
 const full=['order','tones','code'].includes(k);
 let hist=[],s=reset(g),closed=false,observer=null,playing=false,pairWait=null;
 if(saved&&saved.v===1&&saved.k===k&&saved.seed===g.seed&&Array.isArray(saved.moves)){
  for(const i of saved.moves){
   if(!take(g,s,i)||won(g,s)){s=restore(g,hist);break}
   hist.push(i)
  }
 }
 const photo=k==='photo'?snapshot(g.seed):null;
 const root=node('div','npz',host);root.setAttribute('role','dialog');root.setAttribute('aria-label',manual[k][0]);
 node('style','',root,css);
 const frame=node('div','np-card',root);
 const head=node('div','np-h',frame,'<i></i><b>'+manual[k][0]+'</b><small>VEIL / '+String(Math.abs(g.seed)%1000).padStart(3,'0')+'</small>');
 button(head,'np-x','×',leave,'Вернуться в игру');
 const content=node('div','np-content',frame),field=node('div','np-field',content),info=node('div','np-info',content);
 node('div','np-text',info,manual[k][1]);
 const mid=node('div','np-mid',info),message=node('div','np-txt',info),tools=node('div','np-tools',info);
 message.setAttribute('aria-live','polite');
 const back=button(tools,'','Назад',()=>rewind(false),'Отменить ход'),restart=button(tools,'','Сброс',()=>rewind(true),'Начать заново');
 button(tools,'np-tip','Подсказка',help);
 const buttons=[],timers=new Set();
 function layout(){
  const w=root.clientWidth||960,h=root.clientHeight||480;
  root.style.setProperty('--u',Math.max(.85,Math.min(1.58,w/630,h/307))+'px');
  const size=Math.min(field.clientWidth,field.clientHeight)-12;
  if(size>0)root.style.setProperty('--size',size+'px')
 }
 function delay(fn,ms){
  const id=setTimeout(()=>{timers.delete(id);if(!closed&&root.isConnected)fn()},ms);timers.add(id)
 }
 function stop(){
  for(const id of timers)clearTimeout(id);timers.clear();playing=false;pairWait=null
 }
 function close(){
  if(closed)return;closed=true;stop();
  if(observer)observer.disconnect();
  window.removeEventListener('resize',layout);
  root.remove();if(current===session)current=null
 }
 function leave(){if(closed)return;close();if(cancel)cancel()}
 function persist(){if(save)save({k,seed:g.seed,v:1,moves:hist.slice()})}
 function status(text,cls=''){message.className='np-txt '+cls;message.textContent=text}
 function progress(text,count,total){
  node('div','np-stat',mid,text+' · '+count+' / '+total);
  node('div','np-progress',mid,numbers(total).map(i=>'<i class="'+(i<count?'on':'')+'"></i>').join(''))
 }
 function rewind(all){
  if(closed)return;stop();if(all)hist=[];else hist.pop();
  s=restore(g,hist);persist();paint()
 }
 function help(){
  if(closed)return;
  if(pairWait||playing){stop();paint()}
  const i=suggest(g,s,hist);
  const b=i==='undo'?back:buttons[i];
  if(!b)return;
  b.classList.add('np-focus');
  let hint=i==='undo'?'Отмени последний ввод, чтобы исправить ошибку.':({
   pipes:'Поверни отмеченную секцию на четверть оборота.',
   path:'Нажми на соседнюю клетку в золотой рамке.',
   pairs:s.pick<0?'Начни с отмеченной карточки.':'Вот вторая карта той же пары.',
   photo:s.pick<0?'Выбери этот фрагмент.':'Нажми сюда для обмена.',
   switch:'Переключи тумблер в золотой рамке.',
   signal:waves[i>>1]+' · нажми «'+(i%2?'+':'−')+'».',
   order:'Следующая остановка — '+g.names?.[i]+'.',
   tones:'Нажми клавишу '+(i+1)+'.',
   code:'Следующая цифра — '+i+'.',
   lights:'Нажми на выделенную лампу.'
  })[k];
  status(hint,'tip')
 }
 function move(i){
  if(closed||playing)return;
  if(pairWait){stop();paint()}
  const old=s.pick;
  if(!take(g,s,i)){
   if(k==='path')status('Выбери соседнюю клетку без стены.','error');
   else if(k==='order')status('Эта остановка уже выбрана.','error');
   return
  }
  hist.push(i);
  if(k==='tones')tone(i);
  if(won(g,s)){close();if(done)done();return}
  if(k==='pairs'&&old>=0&&i!==old&&!s.c[i]){
   pairWait=[old,i];delay(()=>{pairWait=null;paint()},780)
  }
  persist();paint()
 }
 function play(){
  if(closed)return;
  stop();paint();playing=true;
  status('Смотри на клавиши…','tip');
  g.goal.forEach((v,j)=>{
   const show=()=>{
    tone(v);buttons[v].classList.add('playing');status('Нота '+(j+1)+' из '+g.goal.length+'   •   '+(v+1),'tip');
    delay(()=>{
     buttons[v].classList.remove('playing');
     if(j===g.goal.length-1){playing=false;status('Твоя очередь. Повтори мелодию.')}
    },410)
   };
   if(j)delay(show,j*620);else show()
  })
 }
 function tile(parent,i,html,cls='',name=''){
  const b=button(parent,cls,html,()=>move(i),name);buttons[i]=b;return b
 }
 function paint(){
  const c=s.c;
  field.textContent='';mid.textContent='';buttons.length=0;
  back.disabled=restart.disabled=!hist.length;back.classList.remove('np-focus');
  if(['pipes','path','photo','pairs','lights'].includes(k)){
   const cols=k==='pairs'?4:n,rows=k==='pairs'?n/2:n;
   const board=node('div','np-grid np-'+(k==='pipes'?'wire':k),field);
   board.style.setProperty('--cols',cols);board.style.setProperty('--rows',rows);
   if(k==='pairs'&&rows===3)board.style.width='min(95%,calc(var(--size)*1.31))';
   const label=i=>'Ряд '+(1+Math.floor(i/cols))+' · столбец '+(1+i%cols);
   if(k==='pipes'){
    const set=flow(c,n);
    c.forEach((v,i)=>tile(board,i,wire(v,i===0),set.has(i)?'lit':'',label(i)));
    progress('ПОДКЛЮЧЕНО',set.size,c.length);status('Бирюзовые участки под напряжением.')
   }else if(k==='lights'){
    c.forEach((v,i)=>tile(board,i,'<i class="np-orb"></i>',v?'lit':'',label(i)+(v?' горит':' не горит')));
    progress('ГОРИТ',sum(c),c.length);status('Если нажать дважды, свет вернётся в прежнее состояние.')
   }else if(k==='path'){
    const near=linked(g.maze,n,s.pos),seen=new Set([0,...hist]);
    g.maze.forEach((v,i)=>{
     const j=g.stars.indexOf(i),has=j!==-1&&!(s.bits&(1<<j)),end=i===n*n-1;
     const b=tile(board,i,i===s.pos?'●':end?'★':has?'◆':seen.has(i)?'·':'',
      i===s.pos?'np-here':end?'np-exit':has?'np-star':near.includes(i)?'np-steps':'',label(i));
     ['Top','Right','Bottom','Left'].forEach((x,m)=>{if(!(v&(1<<m)))b.style['border'+x+'Color']='#8294c8'})
    });
    progress('КРИСТАЛЛЫ',(s.bits&1)+(s.bits>>1),2);
    status(s.bits===3?'Доберись до звезды внизу справа.':s.pos===n*n-1?'Сначала забери оба кристалла.':'Круг — это ты. Кристаллы отмечены ромбами.')
   }else if(k==='photo'){
    const side=144/n;
    c.forEach((v,i)=>{
     const b=tile(board,i,'',i===s.pick?'chosen':'',label(i));
     const part=node('canvas','',b);part.width=part.height=side;
     part.getContext('2d').drawImage(photo,v%n*side,Math.floor(v/n)*side,side,side,0,0,side,side)
    });
    photo.className='np-ref';mid.appendChild(photo);
    status('На месте · '+c.filter((v,i)=>v===i).length+' из '+c.length)
   }else{
    c.forEach((v,i)=>{
     const open=v||i===s.pick||pairWait?.includes(i);
     const b=tile(board,i,open?glyph(g.deck[i]):'<span class="np-cardback"></span>',v?'np-found':open?'np-pick':'',label(i));
     if(v)b.disabled=true
    });
    progress('СОВПАДЕНИЯ',sum(c)/2,n);
    if(pairWait)status('Разные знаки. Попробуй другую пару.','error');
    else status(s.pick===-1?'Открой любую закрытую карту.':'Найди второй такой же знак.')
   }
  }else if(k==='code'||k==='tones'){
   const slots=node('div','np-slots',field);
   g.goal.forEach((_,j)=>node('span','',slots,(k==='code'?glyph(g.symbols[j]):'')+(c[j]===undefined?'_':k==='code'?c[j]:c[j]+1)));
   if(k==='code'){
    const pad=node('div','np-code',field);
    for(let i=1;i<=10;i++)tile(pad,i%10,String(i%10));
    const clues=node('div','np-calc',mid);
    for(const j of g.clueOrder){
     let [idx,d]=g.clues[j];
     node('div','',clues,glyph(j)+' = '+(j?glyph(idx)+(d<0?' − ':' + '):'')+Math.abs(d))
    }
    status('Начни со знака с известной цифрой.')
   }else{
    const keys=node('div','np-tones',field);
    for(let i=0;i<n;i++){
     const b=tile(keys,i,'<i></i>'.repeat(i+1)+'<b>'+(i+1)+'</b>');b.style.setProperty('--tone',colors[i])
    }
    button(mid,'np-replay','▷　Слушать запись',play);status('Запись можно повторять сколько угодно.')
   }
  }else if(k==='order'){
   const trip=node('div','np-trip',field);
   numbers(n).forEach(i=>node('span',i<c.length?'on':'',trip,i<c.length?g.names[c[i]].slice(0,2):'–'));
   const card=node('div','np-order',field);
   g.names.forEach((v,i)=>{
    let j=c.indexOf(i);tile(card,i,j===-1?v:(j+1)+' · '+v,j===-1?'':'lit')
   });
   const tickets=node('div','np-stops',mid);
   g.tickets.forEach(([a,b])=>node('div','',tickets,g.names[a]+' <em>→</em> '+g.names[b]));
   status('Стрелка показывает направление пути.')
  }else if(k==='switch'){
   const v=volt(g,c);
   node('div','np-sums',field,'<b>А　'+v[0]+' / '+g.goal[0]+'</b><strong>Б　'+v[1]+' / '+g.goal[1]+'</strong>');
   const row=node('div','np-switch',field);
   g.volt.forEach(([a,b],i)=>tile(row,i,'<b>'+a+'</b><i></i><strong>'+b+'</strong>',c[i]?'lit':'','Тумблер '+(i+1)+(c[i]?' включён':' выключен')));
   const meter=node('div','np-meter',mid);
   g.goal.forEach((x,j)=>{
    const d=x-v[j];node('div','',meter,'Линия '+(j?'Б':'А')+'<span class="'+(d?'':'ok')+'">'+(d?d>0?'Не хватает '+d:'Лишних '+(-d):'Готово')+'</span>')
   });
   status('Сверху линия А, снизу линия Б. Тумблер вверх включает обе.')
  }else if(k==='signal'){
   field.innerHTML=wave(c,g.goal);
   const row=node('div','np-dials',field);
   waves.forEach((label,i)=>{
    const box=node('div','',row);
    node('b',c[i]===g.goal[i]?'ok':'',box,label+' '+(c[i]+1));
    tile(box,i*2,'−','','Уменьшить · '+label);tile(box,i*2+1,'+','','Увеличить · '+label)
   });
   progress('СОВПАДАЕТ',c.filter((v,i)=>v===g.goal[i]).length,3);
   status('Совпавшие параметры выделены бирюзовым.')
  }
  if(full&&c.length===g.goal.length)status('Ошибка. Отмени ход или начни новый ввод.','error')
 }
 const session={close,cancel:leave};current=session;
 window.addEventListener('resize',layout);
 if(window.ResizeObserver){observer=new ResizeObserver(layout);observer.observe(root)}
 layout();paint();return session
}
const API=window.Puzzles={open,cancel:()=>current?.cancel(),close:()=>current?.close(),sound:null};
})();
