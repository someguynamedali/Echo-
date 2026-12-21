'use strict';
// A puzzle stores a compact history of the moves. The same seed reproduces it on reload.
function randomFor(seed){
 let v=seed;return n=>{v=(v*16807)%2147483647;return Math.floor(v/2147483647*n)}
}
const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
function neighbor(i,d,N){
 const x=i%N+dirs[d][0],y=Math.floor(i/N)+dirs[d][1];
 return x<0||x>=N||y<0||y>=N?-1:y*N+x
}
const neighbors=(i,N)=>[0,1,2,3].map(k=>neighbor(i,k,N)).filter(k=>k>=0);
const rot=v=>((v<<1)&15)|(v>>3);
function wire(mask){
 const names=['вверх','вправо','вниз','влево'];
 let lines='',label=[];
 dirs.forEach(([x,y],i)=>{
  if(mask&(1<<i)){lines+='M12 12L'+(12+x*12)+' '+(12+y*12);label.push(names[i])}
 });
 return '<svg role="img" aria-label="Контакт '+label.join(', ')+'" viewBox="0 0 24 24"><path d="'+lines+'" stroke="currentColor" stroke-width="2.6" stroke-linecap="square" fill="none"/><circle cx="12" cy="12" r="3.1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="#0b2636"/></svg>'
}
function tree(N,rng){
 let stack=[0],edges=Array(N*N).fill(0),visited=new Set([0]);
 while(stack.length){
  let i=stack.at(-1),opts=[0,1,2,3].filter(k=>{let j=neighbor(i,k,N);return j>=0&&!visited.has(j)});
  if(!opts.length){stack.pop();continue}
  let k=opts[rng(opts.length)],j=neighbor(i,k,N);
  stack.push(j);visited.add(j);edges[i]|=1<<k;edges[j]|=1<<((k+2)%4)
 }
 return edges
}
function flow(c,N,start=0){
 let lit=new Set([start]);
 for(let x of lit)for(let k=0;k<4;k++){
  let j=neighbor(x,k,N);
  if(j>=0&&(c[x]&(1<<k))&&(c[j]&(1<<((k+2)%4))))lit.add(j)
 }
 return lit
}
function transfer(vol,cap,a,b){
 let m=Math.min(vol[a],cap[b]-vol[b]),out=vol.slice();out[a]-=m;out[b]+=m;return out
}
function jugPath(vol,p){
 let seen=new Set(),queue=[[vol,[]]];
 for(let [v,path] of queue){
  if(v.filter(x=>x===p[3]).length===2)return path;
  if(seen.has(''+v))continue;
  seen.add(''+v);
  for(let a=0;a<3;a++)for(let b=0;b<3;b++)if(a!==b&&v[a]&&p[b]>v[b])
   queue.push([transfer(v,p,a,b),path.concat(a*3+b)])
 }
 return []
}
function boards(q){
 let rounds={lights:2,pipes:2,path:2,tones:3,slide:2};
 return rounds[q.kind]||1
}
function challenge(q,z,round){
 let {kind:k,param:p}=q,r=randomFor(16983*z+q.index*243+round*1707+3),N=typeof p==='number'?p+round+1-boards(q):4;
 let d={k,N,p,cells:[],solution:[],history:[],round,done:false,tip:''};
 let c=d.cells,sol=d.solution;
 if(k==='pipes'||k==='path'){
  let original=tree(N,r);
  d.original=original;
  if(k==='pipes'){
   for(let [i,x] of original.entries()){
    let v=x;for(let j=r(4);j>0;j--)v=rot(v);
    c.push(v);while(v!==x){sol.push(i);v=rot(v)}
   }
  }else{
   d.cursor=0;let paths=[[0]],seen=new Set([0]);
   for(let path of paths){
    let i=path.at(-1);if(i===N*N-1){sol.push(...path.slice(1));break}
    for(let j=0;j<4;j++)if(original[i]&(1<<j)){
     let u=neighbor(i,j,N);if(!seen.has(u)){seen.add(u);paths.push([...path,u])}
    }
   }
  }
 }else if(k==='lights'){
  c.push(...Array(N*N).fill(1));
  for(let i=0;i<N*N;i++)if(r(10)<5){sol.push(i);for(let j of [i,...neighbors(i,N)])c[j]^=1}
  if(c.every(Boolean)){sol.push(0);for(let i of [0,...neighbors(0,N)])c[i]^=1}
 }else if(k==='slide'){
  c.push(...Array.from({length:N*N},(_,i)=>(i+1)%(N*N)));let prev=-1;
  for(let i=0;i<N*N*(round?4:2);i++){
   let pos=c.indexOf(0),ops=neighbors(pos,N).filter(x=>x!==prev),j=ops[r(ops.length)];
   sol.unshift(pos);prev=pos;[c[pos],c[j]]=[c[j],c[pos]]
  }
 }else if(k==='water'){c.push(p[0],0,0);sol.push(...jugPath(c,p))}
 else if(k==='tones'){for(let i=0;i<N;i++)sol.push(r(5))}
 else if(k==='pin')sol.push(...p.split(''));
 else if(k==='order'){sol.push(...p);d.options=p.slice(2).concat(p.slice(0,2)).reverse()}
 else if(k==='pic'){
  d.N=p.split('/').length;d.pattern=p.replaceAll('/','').split('').map(Number);c.push(...d.pattern.map(()=>0));
  d.pattern.forEach((x,i)=>{if(x)sol.push(i)})
 }else if(k==='tune'){
  c.push(0,0,0,0);p.forEach((v,i)=>{for(let j=0;j<v;j++)sol.push(i)})
 }
 return d
}
function applyMove(d,i){
 let {cells:c,N,k,p}=d;let ok=false;
 if(k==='lights'){
  for(let j of [i,...neighbors(i,N)])c[j]^=1;
  ok=c.every(Boolean)
 }else if(k==='pipes'){c[i]=rot(c[i]);ok=flow(c,N).size===c.length}
 else if(k==='slide'){
  let j=c.indexOf(0);if(!neighbors(j,N).includes(i))return false;
  [c[i],c[j]]=[c[j],c[i]];ok=c.every((v,x)=>v===(x+1)%c.length)
 }else if(k==='water'){
  let a=Math.floor(i/3),b=i%3;if(!c[a]||c[b]===p[b]||a===b)return false;
  d.cells=transfer(c,p,a,b);ok=d.cells.filter(v=>v===p[3]).length===2
 }else if(k==='pic'){c[i]^=1;ok=c.every((x,j)=>x===d.pattern[j])}
 else if(k==='tune'){let j=i%4;c[j]=(c[j]+(i>3?9:1))%10;ok=c.every((x,j)=>x===p[j])}
 else if(k==='path'){
  let dir=[0,1,2,3].find(k=>neighbor(d.cursor,k,N)===i);
  if(dir===undefined||!(d.original[d.cursor]&(1<<dir)))return false;
  d.cursor=i;ok=i===N*N-1
 }else{
  if(c.length>=d.solution.length)c.length=0;
  c.push(i);ok=c.length===d.solution.length&&c.every((x,j)=>x===d.solution[j])
 }
 d.history.push(i);d.done=ok;return true
}
const instructions={
 lights:'Зажги все лампы. Кнопка меняет себя и четырёх соседей по вертикали и горизонтали.',
 pipes:'Поверни участки кабеля и подключи всю сеть к верхнему левому контакту. Ток отмечен цветом.',
 slide:'Собери номера по строкам, начиная с 1. Нажимай плитку рядом с пробелом. Пробел должен остаться справа внизу.',
 path:'Проведи сигнал от белого круга к золотому кресту. Нажимай соседние клетки, переходить через стены нельзя.',
 pic:'Восстанови силуэт. Числа задают длины групп закрашенных клеток. Между группами оставь хотя бы один пробел.',
 tones:'Нажми «Слушать», затем повтори мелодию по звуку или подсветке. Можно слушать сколько угодно.',
 water:'Раздели воду поровну между двумя сосудами. Нажми сначала источник, затем приёмник. Вода течёт до упора.',
 tune:'Выбери четыре значения по найденным подсказкам. Верхние кнопки увеличивают число, нижние уменьшают.',
 order:'Расставь события по порядку. Сверяйся с записями справа или под схемой.',
 pin:'Введи код из четырёх цифр. Обе подсказки есть в записях.'
};
let challengeUI=null;
function revealHint(d){
 let {k,N,cells:c,history:h,solution:sol}=d,loc=i=>'строка '+(1+Math.floor(i/N))+', столбец '+(i%N+1);
 if(k==='pipes')return 'Поверни сегмент. '+loc(c.findIndex((v,i)=>v!==d.original[i]));
 if(k==='pic')return 'Измени клетку. '+loc(c.findIndex((v,i)=>v!==d.pattern[i]));
 if(k==='water'){let m=jugPath(c,d.p)[0];return m===undefined?'Сбрось сосуды.':'Перелей из '+(Math.floor(m/3)+1)+' в '+(m%3+1)+'.'}
 if(k==='lights'){
  let i=c.findIndex((_,i)=>h.concat(sol).filter(x=>x===i).length%2===1);return 'Переключи лампу. '+loc(i)
 }
 if(k==='path'){
  let trace=[[d.cursor]],seen=new Set([d.cursor]);
  for(let path of trace){
   let j=path.at(-1);if(j===N*N-1)return 'Следующая клетка. '+loc(path[1]);
   for(let l=0;l<4;l++)if(d.original[j]&(1<<l)){
    let u=neighbor(j,l,N);if(!seen.has(u)){seen.add(u);trace.push(path.concat(u))}
   }
  }
 }
 if(k==='slide'){
  // Rewind deviations from the known scramble before resuming its solution.
  let temp=d.initial.slice(),seq=d.solution.slice();
  for(let i of h){
   let j=temp.indexOf(0);if(seq[0]===i)seq.shift();else seq.unshift(j);
   [temp[i],temp[j]]=[temp[j],temp[i]]
  }
  return 'Сдвинь плитку '+c[seq[0]]+'.'
 }
 if(k==='tune'){let j=c.findIndex((x,i)=>x!==d.p[i]);return 'Шкала '+(j+1)+' должна показывать '+d.p[j]+'.'}
 return 'Порядок · '+sol.map(i=>k==='tones'?i+1:i).join('  ')
}
function minigame(q,round=0){
 let z=s.zone,cache=s.boards[q.id]||{round,history:[]};
 function loadBoard(){
  let d=challenge(q,z,cache.round);d.initial=d.cells.slice();
  for(let i of cache.history)if(!d.done)applyMove(d,i);
  return d
 }
 let d=loadBoard(),selected=-1,repeat=0;challengeUI=d;
 const k=q.kind,rounds=boards(q);
 modal('Узел '+(q.index+1)+' / '+areas[z].jobs.length,q.title,
 '<section class="challenge"><div><div class="tabletop"></div><div class="gameTools"></div></div><div class="guide"><strong>'+(rounds>1?'Этап '+(d.round+1)+' из '+rounds:'Инструкция')+'</strong><p>'+instructions[k]+'</p><div class="advice"></div><details><summary>Обе записи</summary>'+q.clues.map(c=>'<p>'+c.body+'</p>').join('')+'</details></div></section>',resume);
 panel.classList.add('workbench');
 const grid=panel.querySelector('.tabletop'),tools=panel.querySelector('.gameTools'),info=panel.querySelector('.advice');
 function persist(){s.boards[q.id]={round:d.round,history:d.history.slice()};save()}
 function showTip(txt){info.textContent=txt}
 function take(i){
  repeat++;grid.classList.remove('playing');
  if(!grid.isConnected||challengeUI!==d)return;
  if(!applyMove(d,i)){sound(125);showTip('Этот ход недоступен.');return}
  sound(k==='tones'?[262,330,392,494,587][i]:570,k==='tones'?.52:.12,.15,k==='tones'?[262,330,392,494,587][i]:350);
  if(d.done){
   motif();challengeUI=null;
   if(d.round+1<rounds){
    s.boards[q.id]={round:d.round+1,history:[]};save();minigame(q);return
   }
   delete s.boards[q.id];completeJob(q);return
  }
  persist();paint();
  if(['order','pin','tones'].includes(k)&&d.cells.length===d.solution.length){showTip('Попробуй ещё раз. Следующее нажатие начнёт новую попытку.');sound(133)}
  else showTip('')
 }
 function replay(){
  let id=++repeat;grid.classList.add('playing');
  d.solution.forEach((v,j)=>setTimeout(()=>{
   if(id!==repeat||challengeUI!==d||mode!=='modal'||!grid.isConnected)return;
   let b=grid.querySelectorAll('button')[v],f=[262,330,392,494,587][v];
   sound(f,.46,.21,f);b.classList.add('lit');
   setTimeout(()=>{b.classList.remove('lit');if(j===d.solution.length-1)grid.classList.remove('playing')},345)
  },j*535))
 }
 function paint(){
  let {N,cells:c}=d;
  grid.innerHTML='';grid.className='tabletop '+k;
  let cols=k==='tones'?5:k==='order'?2:k==='water'||k==='pin'?3:k==='pic'?N+1:N;
  grid.style.setProperty('--cols',cols);
  function tile(label,i,cls=''){return btn(label,()=>take(i),cls,'',grid)}
  function cell(label,cls=''){let u=document.createElement('span');u.innerHTML=label;u.className=cls;grid.append(u)}
  if(k==='lights'||k==='pipes'||k==='slide'){
   let powered=k==='pipes'?flow(c,N):null;
   c.forEach((v,i)=>tile(k==='pipes'?wire(v):k==='lights'?v?'●':'○':v||' ',i,k==='pipes'?powered.has(i)?'lit':'':k==='lights'?v?'lit':'':v===i+1?'fit':!v?'blank':''))
  }else if(k==='path'){
   for(let i=0;i<N*N;i++){
    let b=tile(i===d.cursor?'●':i===N*N-1?'✚':d.history.includes(i)?'·':'',i,i===d.cursor?'lit':i===N*N-1?'gold':'');
    ['Top','Right','Bottom','Left'].forEach((v,x)=>b.style['border'+v+'Color']=d.original[i]&(1<<x)?'transparent':'#98b9bd')
   }
  }else if(k==='water'){
   c.forEach((v,i)=>{
    let b=btn('<span class="glass" style="--fill:'+v*100/d.p[i]+'%">'+v+'</span><small>'+v+' / '+d.p[i]+'</small>',()=>{
     if(selected===-1){selected=i;paint()}else{let a=selected;selected=-1;if(a!==i)take(a*3+i);paint()}
    },selected===i?'lit':'','',grid)
   })
  }else if(k==='pic'){
   const groups=arr=>arr.join('').split('0').filter(Boolean).map(x=>x.length).join(' ')||'0';
   cell('');for(let i=0;i<N;i++)cell(groups(d.pattern.filter((_,j)=>j%N===i)).replaceAll(' ','<br>'));
   c.forEach((v,i)=>{if(i%N===0)cell(groups(d.pattern.slice(i,i+N)));tile(v?'■':'',i,v?'lit':'')})
  }else if(k==='tune'){
   c.forEach((v,i)=>tile('+',i));c.forEach(v=>cell(v,'digit'));c.forEach((v,i)=>tile('−',i+4))
  }else{
   cell(d.solution.map((_,i)=>c[i]===undefined?'_':k==='tones'?c[i]+1:c[i]).join(' · '),'spanAll');
   if(k==='order')d.options.forEach(v=>tile(v,v,c.includes(v)?'fit':''));
   if(k==='pin')'1234567890'.split('').forEach(v=>tile(v,v));
   if(k==='tones')for(let i=0;i<5;i++)tile(i+1,i)
  }
 }
 function rewind(all){
  repeat++;selected=-1;cache.history=all?[]:d.history.slice(0,-1);cache.round=d.round;d=loadBoard();challengeUI=d;persist();paint();showTip('')
 }
 if(k==='tones')btn('Слушать',replay,'primary','',tools);
 btn('Шаг назад',()=>rewind(false),'','',tools);btn('Сброс',()=>rewind(true),'','',tools);
 btn('Подсказка',()=>showTip(revealHint(d)),'','',tools);
 paint()
}

