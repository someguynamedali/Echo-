'use strict';
const icons={
 reel:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4l-3 5m9-5-3 5m9-5-3 5M10 12l5 2.5-5 2.5z"/>',
 sneak:'<path d="M4 9c-1-6 5-9 6-3l-.6 6H5zM5 15h4v2H5zm9-2c0-6 6-8 6-2l-1 5h-4zm1 6h4v2h-4z"/>',
 mobile:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M10 5h4m-3 14h2"/>',
 play:'<path fill="currentColor" stroke="none" d="M5 2.8v18.4L21 12Z"/>',
 gear:'<path d="m9 4 1-2h4l1 2 2 1 2-.4 2 3.5-1.5 2v3.7l1.5 2-2 3.6-2-.5-2 1-1 2h-4l-1-2-2-1-2 .5-2-3.6 1.5-2v-3.7L3 8l2-3.5L7 5Z"/><circle cx="12" cy="12" r="3.5"/>',
 help:'<path d="M5 6h14c3 0 5 14 2 14-2 0-4-4-5-4H8c-1 0-3 4-5 4C0 20 2 6 5 6ZM5 11h5m-2.5-2.5v5m7-2h.5m2-2h.5"/>',
 phones:'<path d="M3 15v-3a9 9 0 1 1 18 0v3M3 13h4v8H5a2 2 0 0 1-2-2zm18 0h-4v8h2a2 2 0 0 0 2-2Z"/>',
 on:'<path d="M3 9h4l5-5v16l-5-5H3zm13-1q4 4 0 8m3-11q7 7 0 14"/>',
 off:'<path d="M3 9h4l5-5v16l-5-5H3zm13 0 6 6m0-6-6 6"/>',
 journal:'<path d="M5 2h15v20H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm-1 16h16M8 2v16m3-11h6m-6 4h4"/>',
 pause:'<path stroke-width="4" d="M8 4v16m8-16v16"/>',
 exit:'<path d="M5 5l14 14M5 19 19 5"/>',
 light:'<path d="M5 3h14v5l-4 5v8H9v-8L5 8zm0 5h14m-7 7v2"/>',
 run:'<circle cx="15" cy="4" r="2"/><path d="M5 10 9 7l4 1 3 5 5-2M13 8l-3 6 6 2-1 6M10 14l-4 5H2"/>',
 echo:'<path d="M2 10v4m4-8v12m4-16v20m4-15v10m4-12v14m4-9v4"/>',
 act:'<path d="m8 12 1-8q1-3 3 0v6l7 2q2 1 1 5l-2 5H9l-6-8q0-3 3-2l3 3"/>',
 bolt:'<path d="M14 2 4 14h7l-1 8 10-13h-7Z"/>',
 battery:'<rect x="1" y="6" width="19" height="12" rx="2"/><path d="M23 10v4m-18-4v4m4-4v4m4-4v4"/>',
 plus:'<path d="M4 12h16M12 4v16"/>'
};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>';
function logo(){
 let c=$('logo'),a=c.getContext('2d');a.save();a.scale(2,2);
 function letters(off,color){
  a.save();a.translate(off,0);a.fillStyle=color;
  for(let [x,y,w,h] of [[6,6,80,19],[6,47,68,18],[6,88,80,19],[6,6,22,101],[222,6,23,101],[285,6,23,101],[224,46,81,19]])a.fillRect(x,y,w,h);
  for(let x of [113,336]){
   a.beginPath();a.moveTo(x+13,6);a.lineTo(x+72,6);a.lineTo(x+86,20);a.lineTo(x+86,93);a.lineTo(x+72,107);a.lineTo(x+13,107);a.lineTo(x,94);a.lineTo(x,19);a.closePath();a.rect(x+22,25,42,63);a.fill('evenodd');
   if(x===113){a.clearRect(x+62,38,28,36)}
  }
  a.restore()
 }
 letters(-2,'#248582');letters(2,'#4fa9ad');letters(0,'#e3f2ee');
 for(let j=0;j<4400;j++){a.fillStyle='rgba(2,27,33,'+rnd()*.5+')';a.globalCompositeOperation='source-atop';a.fillRect(rnd()*425,rnd()*110,.4+rnd()*1.5,.6+rnd()*1.3)}
 a.restore();
 for(let [y,h,dx] of [[34,2,7],[86,3,-8],[121,7,10],[127,2,-5],[184,3,-9],[205,2,4]]){let d=a.getImageData(0,y,860,h);a.clearRect(0,y,860,h);a.putImageData(d,dx,y)}
}
let rc=$('rain').getContext('2d'),drops=[];
function rainSize(){
 const {width:w,height:h}=view;
 rc.canvas.width=w;rc.canvas.height=h;
 drops=Array.from({length:Math.min(500,w/3)},()=>[Math.random()*(w+200),Math.random()*h,Math.random()*1.5+.3])
}
function weather(dt){
 if(reduceMotion.matches)return;
 rc.clearRect(0,0,view.width,view.height);rc.strokeStyle='#9bd6eb36';rc.lineWidth=.75;rc.beginPath();
 for(let d of drops){
  d[0]-=dt*d[2]*79;d[1]+=dt*d[2]*470;
  if(d[1]>view.height+40){d[1]=-30;d[0]=Math.random()*(view.width+200)}
  rc.moveTo(d[0],d[1]);rc.lineTo(d[0]-d[2]*2,d[1]+d[2]*12)
 }
 rc.stroke()
}
let audio,master,wind;
const storeKey='veil.ep1.1',prefs='veil.options.1';
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
let cfg=Object.assign({volume:42,size:100,sense:100},read(prefs)||{});
function audioStart(){
 try{
 if(!audio){
  audio=new AudioContext();master=audio.createGain();master.connect(audio.destination);
  let buffer=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),arr=buffer.getChannelData(0);
  for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1;
  wind=audio.createBufferSource();wind.buffer=buffer;wind.loop=true;
  let filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=620;
  let gain=audio.createGain();gain.gain.value=.19;wind.connect(filter).connect(gain).connect(master);wind.start();
  for(let f of [55,55.35,82.4]){
   let osc=audio.createOscillator(),amp=audio.createGain();osc.frequency.value=f;amp.gain.value=.047;osc.connect(amp).connect(master);osc.start()
  }
  settingsApply()
 }
 if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{}
}
function sound(freq=420,dur=.15,amp=.1,end=freq*.6,delay=0,type='sine'){
 if(!audio||!master||!cfg.volume)return;
 let o=audio.createOscillator(),v=audio.createGain(),at=audio.currentTime+delay;
 o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(end,at+dur);o.type=type;
 v.gain.setValueAtTime(.0001,at);v.gain.exponentialRampToValueAtTime(amp,at+.012);v.gain.exponentialRampToValueAtTime(.0001,at+dur);
 o.connect(v).connect(master);o.start(at);o.stop(at+dur+.03)
}
function motif(){[262,392,523].forEach((n,i)=>sound(n,1,.17,n,i*.16))}
function settingsApply(){
 document.documentElement.style.setProperty('--size',cfg.size/100);
 if(master)master.gain.value=document.hidden?0:cfg.volume/100;
 $('sound').innerHTML=icon(cfg.volume?'on':'off');$('sound').ariaLabel=cfg.volume?'Выключить звук':'Включить звук'
}
let s,mode='home',touch=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0||innerWidth<760||phoneViewport(),
 walking=false,facing={x:0,y:1},hiding=false,held={},stick={x:0,y:0},enemy={},alertTime=0,exhaust=false,returnTo,entry=[],puzzle,near,toastUntil=0,oldRoom=7,dirty=0;
const panel=$('panel'),hud=$('hud');
function save(){saveCampaign()}
function resetInput(){held={};walking=false;stick.x=stick.y=0;$('nub').style.transform='';document.querySelectorAll('.held').forEach(a=>a.classList.remove('held'))}
function toast(msg,duration=3){$('toast').textContent=msg;toastUntil=t+duration}
function btn(text,fn,cls='',symbol='',node=panel){
 let b=document.createElement('button');b.className=cls;b.innerHTML=(symbol?icon(symbol):'')+text;b.onclick=()=>{sound(500,.09,.07);fn()};node.append(b);return b
}
function modal(tag,title,body,back=resume){
 hud.inert=true;$('home').inert=true;
 mode='modal';resetInput();$('shade').hidden=false;returnTo=back;
 panel.className='';quiet();
 panel.innerHTML='<div class="tag">'+tag+'</div><h1>'+title+'</h1>'+body;
 if(back)btn('',back,'close sq','exit').ariaLabel='Закрыть';
 panel.scrollTop=0;
 if(!reduceMotion.matches&&panel.animate)panel.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:185,easing:'ease-out'})
}
function home(){campaignHome()}
function start(data){setupCampaign(data)}
function resume(){quiet();hud.inert=false;mode='play';$('shade').hidden=true;resetInput();refresh()}
function pause(){
 if(!s)return;
 save();modal(chapterName(s.zone),'Пауза','<p>'+names[area(s.x,s.y)]+' · '+phases[s.phase]+'</p>');
 panel.classList.add('pauseMenu');
 btn('Продолжить',resume,'wide primary','play');btn('Журнал и карта',()=>journal(pause),'wide','journal');btn('Настройки',()=>options(pause),'wide','gear');btn('Управление',()=>help(pause),'wide','help');btn('Главное меню',home,'wide')
}
function options(back){
 modal('ECHO','Настройки','',back);
 for(let [key,label,min,max] of [['volume','Громкость',0,100],['size','Размер интерфейса',85,120],['sense','Чувствительность стика',60,160]]){
  let row=document.createElement('div');row.innerHTML='<label for="'+key+'">'+label+'<strong>'+cfg[key]+'%</strong></label><input id="'+key+'" type="range" min="'+min+'" max="'+max+'" step="1" value="'+cfg[key]+'">';panel.append(row);
  row.querySelector('input').oninput=e=>{cfg[key]=+e.target.value;row.querySelector('strong').textContent=cfg[key]+'%';settingsApply();write(prefs,cfg)}
 }
 const levels={story:'История',normal:'Обычная',night:'Кошмар'};
 btn('Сложность · '+levels[performanceMode],()=>{performanceMode={story:'normal',normal:'night',night:'story'}[performanceMode];write('veil.level',performanceMode);options(back)},'wide');
 btn('Виброотклик · '+(cfg.haptics===false?'выкл':'вкл'),()=>{cfg.haptics=cfg.haptics===false;write(prefs,cfg);impact(false);options(back)},'wide');
 if(window.speechSynthesis)btn('Озвучка · '+(cfg.voice?'вкл':'выкл'),()=>{quiet();cfg.voice=!cfg.voice;write(prefs,cfg);options(back);speak('Алекс, ты меня слышишь?','Элина')},'wide');
 btn('Готово',back,'wide primary')
}
function help(back){
 modal('Справка','Управление','<p>На телефоне двигайтесь стиком слева. Справа — действие, смена мира, фонарик и бег. Для бега удерживайте кнопку.</p><p><strong>WASD / стрелки</strong> · движение<br><strong>E</strong> · действие　 <strong>Q</strong> · смена мира<br><strong>F</strong> · свет　 <strong>Shift</strong> · бег<br><strong>J</strong> · телефон и карта　 <strong>Esc</strong> · пауза</p><p>Золотая стрелка ведёт к цели. Ромб отмечает предмет. В ECHO становятся видны следы прошлого. Фонарик заряжается, пока выключен.</p><p><strong>C</strong> · тихий шаг　 <strong>R</strong> · звуковая приманка. На телефоне нажми следы для тихого шага. Приманка есть на карте.</p><p>Красный сектор — взгляд Наблюдателя. Бег и свет привлекают его внимание. В шкафу можно переждать поиск.</p><p class="muted">Игра сохраняется на этом устройстве после каждой находки.</p>',back);
 btn('Понятно',back,'wide primary')
}
function journal(back=resume){phone(back)}
function collect(k){
 if(!s.found[k]){s.found[k]=true;fx.pickup(k);sound(840,.32,.11,1040);save()}
}
function record(k){
 let first=!s.found[k];collect(k);
 if(k==='warn')enemy.on=true;
 if(first&&(k==='warn'||k==='key')){movie(k==='warn'?1:2,()=>record(k));return}
 if(s.zone&&k===srcId(s.zone,1,0)&&first)toast('В инвентаре · '+zone().craft[0]);
 if(s.zone&&k===srcId(s.zone,1,1)&&first)toast('В инвентаре · '+zone().craft[1]);
 if(k==='clock1')for(let i=0;i<4;i++)sound(820,.08,.08,180,i*.55,'triangle');
 if(k==='film2')for(let i=0;i<10;i++)sound(i%2?490:410,.14,.1,470,i*.085);
 if(k==='film1'||k==='film3'||k==='console'){sound(162,.92,.12,61,.08,'triangle');sound(319,.9,.09,109,.4)}
 if(k==='chart73'||k==='photo'||k==='letter')for(let [i,n] of [523,494,392,330].entries())sound(n,1.4,.08,n,i*.31);
 let [title,body]=notes[k];
 modal((first?'Добавлено в журнал':'Журнал')+'  /  '+phases[s.phase],title,'<p>'+body+'</p><p class="muted">Далее · '+target().msg+'</p>');
 btn('Продолжить',resume,'wide primary')
}
function keypad(id){
 puzzle=id;entry=[];let p=puzzles[id];
 modal('VEIL  /  '+(id==='code'?'Доступ':id==='power'?'Питание':'Фонотека'),p.name,'<p>'+p.help+'</p><div class="screen" id="readout"></div><div id="feedback" class="err"></div><div class="grid" id="digits"></div>');
 if(id!=='code')$('digits').style.gridTemplateColumns='repeat(2,1fr)';
 for(let x of p.options)btn(x,()=>press(x),'','',$('digits'));
 if(id!=='code')btn('Сбросить',()=>press('Сброс'),'wide');
 let d=document.createElement('details');d.innerHTML='<summary>Подсказки из журнала</summary>'+p.clues.map(k=>'<p>'+(s.found[k]?notes[k][1]:'Нет записи · '+notes[k][0])+'</p>').join('');panel.append(d);readout()
}
function readout(){
 $('readout').style.fontSize=puzzle==='archive'?'.98em':'1.5em';$('readout').style.letterSpacing=puzzle==='archive'?'0':'.15em';
 $('readout').textContent=entry.concat(Array(4-entry.length).fill('—')).join(puzzle==='archive'?' · ':' ')
}
function press(x){
 let p=puzzles[puzzle];$('feedback').textContent='';
 if(x==='Сброс')entry=[];else if(x==='⌫')entry.pop();else{if(entry.length===4)entry=[];entry.push(x);sound(260+p.options.indexOf(x)*62,.3,.14,260+p.options.indexOf(x)*62)}
 readout();if(entry.length<4)return;
 if(entry.join()!==p.answer.join()){sound(109,.55,.2,58);$('feedback').textContent='Порядок неверный. Сверьтесь с уликами.';return}
 if(p.clues.some(k=>!s.found[k])){$('feedback').textContent='Последовательность верна. Сначала соберите недостающие записи в журнале.';return}
 motif();record(p.reward)
}
function finale(){
 let extra=['photo','bracelet','letter','last','personal'].filter(k=>s.found[k]).length;
 modal('03:17:42  /  Оператор 072','Последняя секунда','<p>Элина просила остановить запись. Если выключить ECHO, город снова пойдёт вперёд. Копия её голоса исчезнет вместе с петлёй.</p><p>'+(extra>=3?'Вы нашли достаточно личных вещей Элины, чтобы сохранить её голос отдельно.':'Для копии голоса нужны три личные улики. Найдено '+extra+' из 3. Ищите в палатах, на посту, в зале ожидания и лаборатории.')+'</p>');
 if(extra>=3)btn('Сохранить голос и отключить ECHO',()=>finish(true),'wide primary');
 btn('Отключить ECHO',()=>finish(false),extra>=3?'wide':'wide primary');btn('Вернуться к поиску',resume,'wide')
}
function finish(voice){s.voice=voice;motif();enterZone(1)}
function closest(){
 let best=47,result;
 for(let a of props){
  if(!a.label||!active(a)||a.r!==area(s.x,s.y))continue;
  let d=distance(a);
  if(d<best){result=a;best=d}
 }
 return result
}
function act(){
 if(mode!=='play')return;
 if(hiding){hiding=false;toast('Вы вышли из шкафа',1);return}
 let a=closest();if(!a){toast('Подойдите ближе к ромбу',1.4);return}
 if(a.phase!==-1&&a.phase!==s.phase){toast('Переключитесь в '+phases[a.phase]);return}
 let k=a.id;
 if(a.type==='locker'){hiding=true;s.lamp=false;enemy.state='search';enemy.timer=3;enemy.tx=enemy.x;enemy.ty=enemy.y;toast('Вы в укрытии. Дождитесь тишины.');return}
 if(a.act){districtAction(a);return}
 if(k==='clock')k+=s.phase;
 if(k.startsWith('battery')){s.charge=100;collect(k);toast('Батарея заменена · 100%');return}
 if(k==='gate'||k==='lab'){
  if(k==='gate'&&!s.found.fuse){toast('Сначала запустите реле в щитовой');return}
  if(k==='gate'&&!s.phase){toast('Шлюз существует только в ECHO');return}
  if(k==='lab'&&!s.found.key){toast('Нужна карта оператора из архива');return}
  collect(k);motif();toast('Дверь открыта');return
 }
 if(k==='end'){finale();return}
 if(puzzles[k]){let reward=puzzles[k].reward;if(s.found[reward])record(reward);else keypad(k);return}
 record(k)
}
function swap(){phaseChange((s.phase+1)%phaseMax(s.zone))}
function lamp(){
 if(mode!=='play'||hiding)return;
 if(!s.lamp&&s.charge<4){toast('Фонарь заряжается');return}
 s.lamp=!s.lamp;sound(680,.08,.11);refresh()
}
function refresh(){
 hud.classList.toggle('echo',!!s.phase);
 let stateName=phases[s.phase]+(s.phase===3?' '+Math.ceil(echoLeft):'');
 hud.dataset.phase=s.phase;
 const next=phases[(s.phase+1)%phaseMax(s.zone)];if($('echo').lastChild.textContent!==next)$('echo').lastChild.textContent=next;
 if($('phase').textContent!==stateName)$('phase').textContent=stateName;
 const total=s.zone===7?9:noteTotal,count=Object.keys(s.found).filter(k=>notes[k]).length;
 let labelCount=String(count).padStart(2,'0')+' / '+total;
 if($('count').textContent!==labelCount){
  $('count').textContent=labelCount;$('journal').ariaLabel='Телефон, записей '+count+' из '+total
 }
 $('batterybar').style.transform='scaleX('+s.charge/100+')';$('energybar').style.transform='scaleX('+s.energy/100+')';
 $('batterybar').classList.toggle('low',s.charge<18);$('energybar').classList.toggle('low',s.energy<18);
 $('light').classList.toggle('active',s.lamp);$('echo').classList.toggle('active',!!s.phase);
 let z=target(),r=area(s.x,s.y),a=closest();
 let text='<small>'+names[r].toUpperCase()+'</small>'+z.msg+(z.phase!==-1&&s.phase!==z.phase?' · '+phases[z.phase]:'');
 if($('objective').innerHTML!==text)$('objective').innerHTML=text;
 let label=hiding?'Выйти из шкафа':a?(a.phase!==-1&&s.phase!==a.phase?'Перейти в '+phases[a.phase]:a.label):'';
 if(label!==near){near=label;$('interaction').innerHTML='';if(label)btn((touch?'':'<kbd>E</kbd>')+label,actionKey,'','',$('interaction'))}
}
function actionKey(){let a=closest();if(!hiding&&a&&a.phase!==-1&&s.phase!==a.phase)phaseChange(a.phase);else act()}
function spawn(){
 enemy={on:!s.cell&&(!!s.zone||!!s.found.warn),x:830,y:500,dx:1,dy:0,state:'patrol',dir:1,timer:0,aware:0,beat:0};
 if(s.y>320&&s.y<640&&hyp(s.x-enemy.x,s.y-enemy.y)<220)enemy.x=s.x>720?220:1200
}
function caught(){
 s.x=720;s.y=837;s.lamp=false;s.energy=100;s.phase=0;spawn();fx.catchEffect();save();sound(100,.85,.3,27);
 modal('Петля восстановлена','Контакт · '+enemyName(),'<p>Вы снова здесь · '+names[7]+'. Все улики и открытые двери сохранены.</p><p>Выключите фонарь. Идите за спиной Наблюдателя и переждите поиск в шкафу.</p>',null);btn('Продолжить',resume,'wide primary')
}
function clearLine(x,y,u,v){
 let d=hyp(u-x,v-y);
 for(let i=4;i<d;i+=4)if(blocked(x+(u-x)*i/d,y+(v-y)*i/d,1))return false;
 return true
}
function move(a,dx,dy,r){
 if(!blocked(a.x+dx,a.y,r))a.x+=dx;
 if(!blocked(a.x,a.y+dy,r))a.y+=dy
}
function enemyTick(dt,running){
 let a=enemy;if(!a.on)return;
 let dx=s.x-a.x,dy=s.y-a.y,d=hyp(dx,dy),same=s.y>330&&s.y<631&&!hiding;
 let sight=same&&d<visionRange()&&((dx*a.dx+dy*a.dy)>d*.795||d<38)&&clearLine(s.x,s.y,a.x,a.y);
 let hearing=same&&running&&d<(s.zone===3?(s.choices.door===0?255:s.choices.door===1?122:195):135);
 if(sight||hearing){
  a.tx=s.x;a.ty=s.y;
  if(a.state==='patrol'||a.state==='return'){a.state='suspect';a.timer=performanceMode==='story'?2.6:performanceMode==='night'?.57:.96;sound(110,.7,.21,280)}
  if(a.state==='search'||a.state==='suspect'&&a.timer<=0){a.state='chase';sound(174,.44,.25,79)}
  if(a.state==='chase')a.timer=2.45
 }
 a.timer-=dt;a.beat-=dt;
 let x=a.tx,y=a.ty,speed=45;
 if(a.state==='patrol'){
  if(a.x>1348)a.dir=-1;if(a.x<90)a.dir=1;
  x=a.x+a.dir*90;y=500
 }else if(a.state==='suspect'){
  speed=0;if(a.timer<=0&&!sight&&!hearing){a.state='search';a.timer=3}
 }else if(a.state==='chase'){
  speed=77;
  if(d<19&&same&&clearLine(s.x,s.y,a.x,a.y)){caught();return}
  if(a.timer<0){a.state='search';a.timer=3}
 }else if(a.state==='search'){
  speed=39;if(a.timer<0){a.state='return';a.timer=4}
 }else{
  y=500;x=a.x;speed=58;
  if(Math.abs(y-a.y)<2||a.timer<0){a.state='patrol';a.y=500}
 }
 if(s.zone===4&&s.phase===2)speed*=.63;
 speed*=performanceMode==='story'?.57:performanceMode==='night'?1.27:1;
 let l=hyp(x-a.x,y-a.y);
 if(l>2){a.dx=(x-a.x)/l;a.dy=(y-a.y)/l;move(a,a.dx*speed*dt,a.dy*speed*dt,6)}
 else if(a.state==='search'){a.dx=Math.cos(t*2);a.dy=Math.sin(t*2)}
 let danger=d<270&&same||hiding&&d<260;
 let str=!danger?'':a.state==='chase'?'ПОГОНЯ':a.state==='suspect'?'ВАС ЗАМЕТИЛИ':a.state==='search'?'ИДЁТ ПОИСК':enemyName().toUpperCase()+' РЯДОМ';
 if($('danger').textContent!==str)$('danger').textContent=str;
 if(danger&&a.beat<0){a.beat=a.state==='chase'?.52:1.12;sound(95,.28,.29,36);sound(80,.24,.18,43,.18)}
}
function tick(dt){
 t+=dt;flash=Math.max(0,flash-dt*.85);
 if(mode!=='play')return;
 fx.snapshot();s.time+=dt;
 if(!hiding&&s.phase===3&&(echoLeft-=dt)<=0){phaseChange(0);toast('Сигнал потерян · REAL')}
 if(s.zone===3&&s.choices.door!==1&&t-lastFake>(s.choices.door===0?19:32)&&!s.cell){lastFake=t;sound(312,.48,.19,452);sound(312,.48,.19,452,.45);toast('«Алекс, беги на мой голос!» · Неизвестный номер',4);speak('Алекс, беги на мой голос!','Элина')}
 if(!s.zone&&!s.found.film2&&area(s.x,s.y)===8&&Math.floor((s.time-dt)/5)!==Math.floor(s.time/5)){
  for(let i=0;i<6;i++)sound(i%2?490:410,.13,.058,450,i*.09)
 }
 if(t>toastUntil&&$('toast').textContent)$('toast').textContent='';
 let dx=stick.x+(held.KeyD||held.ArrowRight?1:0)-(held.KeyA||held.ArrowLeft?1:0),dy=stick.y+(held.KeyS||held.ArrowDown?1:0)-(held.KeyW||held.ArrowUp?1:0);
 let len=hyp(dx,dy);walking=len>.1&&!hiding;
 if(s.energy>24)exhaust=false;
 let running=(held.ShiftLeft||held.ShiftRight)&&walking&&!exhaust&&!sneaking;
 if(walking){
  facing={x:dx/len,y:dy/len};let speed=(running?138:sneaking?51:84)*dt*Math.min(1,len*1.3);
  let old=stepDist;move(s,facing.x*speed,facing.y*speed,9);
  fx.contact(facing.x,facing.y,running);stepDist+=speed*.142;
  if(Math.floor(old/Math.PI)!==Math.floor(stepDist/Math.PI))sound(124,.115,running?.16:.071,47);
 }
 s.energy=limit(s.energy+(running?-24:15)*dt,0,100);
 if(!s.energy)exhaust=true;
 s.charge=limit(s.charge+(s.lamp?-1.75:1.18)*dt,0,100);
 if(!s.charge&&s.lamp){s.lamp=false;toast('Заряд кончился. Фонарь восстанавливается.')}
 let r=area(s.x,s.y);
 if(oldRoom!==r){
  oldRoom=r;s.visited[r]=true;
  if(!s.zone&&(r===3||r===5)&&!s.found.warn){record('warn');return}
  save()
 }
 enemyTick(dt,running);fx.update(dt);
 if((dirty++%5)===0)refresh();
 if(dirty%300===0)save()
}
function bind(){
 $('sound').onclick=()=>{cfg.volume=cfg.volume?0:42;settingsApply();write(prefs,cfg);sound()};
 $('phones').innerHTML=icon('phones')+'Рекомендуем играть в наушниках';
 $('sneak').innerHTML=icon('sneak');$('sneak').onclick=sneak;
 $('helpHome').innerHTML=icon('help');$('gearHome').innerHTML=icon('gear');
 $('journal').innerHTML=icon('mobile')+'<span id="count"></span>';$('journal').onclick=()=>journal();
 $('pause').innerHTML=icon('pause');$('pause').onclick=pause;
 $('stats').innerHTML=icon('battery')+'<div class="bar"><div id="batterybar"></div></div>'+icon('bolt')+'<div class="bar"><div id="energybar"></div></div>';
 $('keys').innerHTML=[['WASD','Ходьба'],['E','Действие'],['Q','ECHO'],['F','Свет'],['Shift','Бег'],['C','Тихо'],['J','Телефон'],['Esc','Пауза']].map(([k,v])=>'<span><kbd>'+k+'</kbd>'+v+'</span>').join('');
 for(let [k,label,fn] of [['light','Свет',lamp],['echo','ECHO',swap],['run','Бег',()=>{}],['act','Действие',actionKey]]){
  let b=btn(label,fn,'',k,$('pad'));b.id=k;
  if(k==='run'){
   b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.ShiftLeft=true;b.classList.add('held')};
   b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>{held.ShiftLeft=false;b.classList.remove('held')}
  }
 }
 let pad=$('stick'),pid;
 function steer(e){
  if(e.pointerId!==pid)return;
  let rect=pad.getBoundingClientRect(),r=rect.width*.34,x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2;
  if(view.turned)[x,y]=[y,-x];
  let factor=Math.max(1,hyp(x,y)/r);x/=factor;y/=factor;
  $('nub').style.transform='translate('+x+'px,'+y+'px)';stick.x=x/r*cfg.sense/100;stick.y=y/r*cfg.sense/100
 }
 pad.onpointerdown=e=>{pid=e.pointerId;pad.setPointerCapture(pid);steer(e)};
 pad.onpointermove=steer;pad.onlostpointercapture=pad.onpointerup=pad.onpointercancel=e=>{if(e.pointerId===pid){pid=null;stick.x=stick.y=0;$('nub').style.transform=''}};
 hud.classList.toggle('touch',touch);
 window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!touch){touch=true;hud.classList.add('touch');near=null;resize()}audioStart()},{capture:true});
 window.addEventListener('keydown',e=>{
  audioStart();if(e.repeat)return;
  let k=e.code;
  if(mode==='film'){
   if(k==='Escape'){e.preventDefault();if(!cut.waiting)closeMovie()}
   else if(!cut.waiting&&['Space','Enter','KeyE'].includes(k)&&!(document.activeElement.tagName==='BUTTON'&&cinema.contains(document.activeElement)&&k==='Enter')){e.preventDefault();advanceMovie()}
   return
  }
  if(mode==='modal'){
   if(k==='Escape'&&returnTo){e.preventDefault();returnTo()}
   else if($('digits')&&puzzle==='code'&&/^[0-9]$/.test(e.key))press(e.key);
   else if($('digits')&&k==='Backspace')press('⌫');
   else if(k==='KeyE'&&!$('digits')&&panel.querySelectorAll('.wide').length===1)panel.querySelector('.wide').click();
   return
  }
  if(mode==='home'){if(k==='Enter'&&document.activeElement.tagName!=='BUTTON')$('nav').firstChild.click();return}
  held[k]=true;
  if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Space'].includes(k))e.preventDefault();
  if(k==='Escape')pause();else if(k==='KeyQ')swap();else if(k==='KeyF')lamp();else if(k==='KeyE')actionKey();else if(k==='KeyJ')journal();else if(k==='KeyC')sneak();else if(k==='KeyR')distract()
 });
 window.addEventListener('keyup',e=>held[e.code]=false);
 function resetLayout(){
  if(view.turned!==(innerWidth<innerHeight&&phoneViewport())){
   pid=null;resetInput()
  }
  resize()
 }
 window.addEventListener('resize',resetLayout);
 document.addEventListener('fullscreenchange',resetLayout);
 window.addEventListener('blur',()=>{resetInput();if(mode==='play')pause()});
 window.addEventListener('pagehide',()=>{if(mode==='play'||mode==='film'&&cut&&!cut.replay)save()});
 document.addEventListener('visibilitychange',()=>{settingsApply();if(document.hidden){quiet();if(mode==='film'&&cut&&!cut.paused)toggleMovie()}if(document.hidden&&mode==='play')pause()});
 window.oncontextmenu=e=>e.preventDefault()
}
let backReady=false,last=0,acc=0,painted=0;
function loop(now){
 let dt=Math.min(.1,(now-last)/1000);last=now;acc+=dt;
 while(acc>=1/60){tick(1/60);acc-=1/60}
 if(mode==='play'){fx.pacing(dt);draw(acc*60)}
 else if(mode==='film'&&!document.hidden)paintMovie(dt);
 else if(!$('home').hidden&&now-painted>=32){weather(Math.min(.1,(now-painted)/1000));painted=now}
 requestAnimationFrame(loop)
}
