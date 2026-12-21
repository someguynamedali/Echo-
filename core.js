'use strict';
const $=id=>document.getElementById(id),stage=$('stage'),screen2=$('screen'),g=screen2.getContext('2d',{alpha:false}),
 clamp=(a,b,c)=>Math.min(c,Math.max(b,a)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),num=n=>('0'+n).slice(-2),copy=a=>JSON.parse(JSON.stringify(a)),
 places={home:'Квартира Алекса',elina:'Квартира Элины',market:'Минимаркет',bakery:'Пекарня',laundry:'Прачечная',repair:'Мастерская',college:'Колледж',library:'Библиотека',dorm:'Общежитие',photo:'Фотостудия',gym:'Спортзал',lab:'Кружок робототехники',cafe:'Кафе «Орбита»',cinema:'Кинотеатр',mall:'Универмаг',post:'Почта',music:'Музыкальный магазин',metro:'Метро',depot:'Трамвайное депо',factory:'Старый завод',station:'Вокзал',radio:'Радиовышка',antique:'Антикварная лавка',studio:'Старая редакция',hospital:'Больница',admin:'Бюро VEIL',ward:'Палата 073',archive:'Архив',reactor:'Резонаторная',core:'Ядро VEIL'},
 ids=Object.keys(places),areas=['Жилой квартал','Студгородок','Центр','Старый район','Комплекс VEIL'],
 outside={park:'Городской парк',stop:'Остановка',fountain:'Фонтан',bridge:'Мост',square:'Площадь',yard:'Двор'},
 pointNames={a:'Стол',b:'Полка',c:'Устройство',d:'Осмотреть стену',npc:'Поговорить',exit:'Выйти на улицу',hide:'Укрыться',res:'Резонатор',secret:'Исследовать',side:'Предмет поручения',bed:'Кровать',pc:'Компьютер',tv:'Телевизор',fridge:'Холодильник',mirror:'Зеркало',closet:'Сменить одежду',balcony:'Балкон',dan:'Комната Даниэля'},
 layers=['REAL','ECHO','MEMORY','RESIDUE'],colors=['#7ff1d2','#73dfff','#cc9fff','#ff747a'],
 tracks=['Над крышами','Последний трамвай','Чужая память'],
 outfits=['Янтарь','Хвоя','Сумерки','Вишня'],
 symbols={
  play:'M6 3L21 12L6 21Z',plus:'M4 12H20M12 4V20',go:'M3 12H20M13 5L20 12L13 19',
  sound:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18',silent:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
  gear:'M9 3L10 1H14L15 4L18 5L20 5L22 9L20 11V14L22 16L20 20L17 19L15 20L14 23H10L9 20L7 19L4 20L2 16L4 14V10L2 8L4 5L7 5ZM12 8A4 4 0 1 0 12.01 8',
  game:'M5 6H19Q22 6 23 18Q22 22 17 16H7Q2 22 1 18Q2 6 5 6ZM5 11H10M7.5 8.5V13.5M15 12H15.2M18 10H18.2',
  back:'M20 12H4L11 5M4 12L11 19',close:'M5 5L19 19M5 19L19 5',pause:'M8 5V19M16 5V19',
  map:'M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22ZM9 2V19M15 5V22',
  phone:'M6 2H18Q19 2 19 3V21Q19 22 18 22H6Q5 22 5 21V3Q5 2 6 2ZM10 18H14M10 5H14',
  act:'M9 12V4Q10.5 1 12 4V10L19 12Q21 13 19 18L17 22H10L3 13Q3 10 6 11L9 14Z',
  run:'M15 2A2 2 0 1 0 15.1 2M5 10L9 7L14 8L17 12L21 11M12 8L9 14L15 17L14 22M9 14L6 18H2',
  lamp:'M4 3H20V7L15 12V21H9V12L4 7ZM5 7H19M12 14V16',
  chat:'M2 4H22V17H10L5 21V17H2ZM7 9H17M7 13H12',
  cam:'M2 7H7L9 4H15L17 7H22V20H2ZM12 10A3.5 3.5 0 1 0 12.01 10',
  bag:'M4 10Q4 5 9 5H15Q20 5 20 10V21H4ZM9 5V2H15V5M8 20V14H16V20M9 10H15',
  book:'M5 3H20V21H5Q2 20 4 17V5ZM5 17H20M9 8H16M9 12H14',check:'M3 12L9 18L21 5',
  pin:'M12 22Q4 14 4 9A8 8 0 1 1 20 9Q20 14 12 22ZM12 6A3 3 0 1 0 12.01 6',
  wave:'M2 11V13M6 8V16M10 3V21M14 7V17M18 5V19M22 10V14',
  star:'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',
  moon:'M20 16A9 9 0 0 1 8 4A9 9 0 1 0 20 16Z',
  music:'M9 17V5L20 3V15M9 17A3 3 0 1 1 8.99 17M20 15A3 3 0 1 1 19.99 15',
  reel:'M2 4H22V20H2ZM2 9H22M6 4L9 9M12 4L15 9M18 4L21 9M10 12V17L14 14.5Z',
  save:'M3 3H17L21 7V21H3ZM8 3V9H16V3M8 21V14H16V21',house:'M2 11L12 2L22 11M5 9V21H19V9M10 21V14H14V21',
  people:'M12 3A4 4 0 1 0 12.01 3M4 21V19Q4 14 12 14Q20 14 20 19V21Z',eye:'M1 12Q12 -2 23 12Q12 26 1 12ZM12 9A3 3 0 1 0 12.01 9'
 };
function ico(key){return '<svg class="ico" viewBox="0 0 24 24" fill="'+(key==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(key==='pause'?4:1.85)+'" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+symbols[key]+'"/></svg>'}
function el(parent,tag,cls,txt){let a=document.createElement(tag);if(cls)a.className=cls;if(txt!==undefined)a.textContent=txt;if(parent)parent.appendChild(a);return a}
const div=(p,c,t)=>el(p,'div',c,t),para=(p,t,c)=>el(p,'p',c,t);
function btn(parent,txt,fn,cls='',icon='',small=''){
 let a=el(parent,'button',cls);if(icon)a.innerHTML=ico(icon)
 if(txt){let z=el(a,'span','',txt);if(small)el(z,'small','',small)}
 a.onclick=e=>{e.stopPropagation();if(!a.disabled){blip();fn(e)}};return a
}
function square(p,k,name,fn){let a=btn(p,'',fn,'square',k);a.setAttribute('aria-label',name);a.title=name;return a}
function blank(p){p.textContent='';return p}
function read(k,def=null){try{return JSON.parse(localStorage.getItem('nv.'+k))??def}catch(e){return def}}
function write(k,d){try{localStorage.setItem('nv.'+k,JSON.stringify(d));return true}catch(e){return false}}
const cfg=Object.assign({sound:true,music:true,track:0,fx:true,vibe:true,guide:true,fast:false,large:false},read('prefs')),
 profile=Object.assign({films:[],endings:[],photos:[],secrets:[],events:[]},read('profile')),
 slots=['story','free','hunt'],slotNames={story:'История',free:'Свободная прогулка',hunt:'Поиск тайн'};
let s=null,mode='home',w=0,h=0,vw=960,vh=480,scale=1,turned=false,clock=0,worldT=0,toastTime=0,closePop=null,cinematic=null,manualPath=[],near=null,walked=0,moving=false,keys={},stick=null,sprint=false,stickX=0,stickY=0,camX=0,camY=0,map=null,city=null,enemy=null,hiddenIn=false,frozenT=0,particles=[],hintText='',shudder=0,photoFlash=0,randomFx='',fxUntil=0,saveTimer=0,saveBroken=false,frames=0,sel=null;
const quest=()=>s&&s.slot==='story'?(Novel[s.ch]?.steps[s.step]||null):null,
 chapter=()=>Novel[s.ch],day=()=>s.slot==='story'?chapter().day:s.day,
 phaseOpen=i=>s.plus||s.slot!=='story'||s.ch>=[0,5,9,7][i],
 where=loc=>loc==='city'?'Новерис':places[loc],
 outdoors=()=>s&&s.loc==='city',
 numberNPC=id=>id==='home'?'dan':id==='elina'?'elina':ids.indexOf(id),
 present=()=>!((s.loc==='home'&&s.gone.dan)||(s.loc==='elina'&&s.gone.elina)),
 stamp=()=>s.freeze?'03:17:42':num(Math.floor(s.minute/60)%24)+':'+num(Math.floor(s.minute)%60);
function save(){if(!s||s.replay)return;saveTimer=0;s.updated=Date.now();if(!write(s.slot,s)&&!saveBroken){saveBroken=true;toast('Нет места для сохранения. Освободи память.',5)}}
function unlock(key,index){if(!profile[key].includes(index)){profile[key].push(index);write('profile',profile)}}
function prefs(){write('prefs',cfg);stage.classList.toggle('big',cfg.large);if(soundOut)soundOut.gain.value=cfg.sound?.58:0}
function toast(msg,n=2.6){$('toast').textContent=msg;toastTime=n}
function stop(){keys={};stick=null;stickX=stickY=0;sprint=moving=false;manualPath=[];$('joy').querySelector('i').style.transform='';$('joy').classList.remove('drag');$('joy').style.left=$('joy').style.bottom=''}
function state(next){
 if(next!=='play')stop()
 mode=next;for(let id of ['title','hud','pop','talk','puzzle'])$(id).hidden=({home:'title',play:'hud',pop:'pop',talk:'talk',puzzle:'puzzle'})[next]!==id
 if(next==='play'){cinematic=null;refreshHUD()}
}
function panel(title,kicker,back=resume,cls=''){
 state('pop');closePop=back;let a=div(blank($('pop')),'panel '+cls),top=el(a,'header'),b=div(top,'grow');
 div(b,'kicker',kicker);el(b,'h1','',title)
 if(back)square(top,'close','Закрыть',back)
 return div(a,'body')
}
function question(title,kicker,desc,options,back=resume){
 let b=panel(title,kicker,back);if(desc)para(b,desc);let z=div(b,'stack')
 for(let [t,f,c,i,sub] of options)btn(z,t,f,c||'',i||'',sub)
 return b
}
function resume(){state('play')}
function fade(){let f=$('fade');f.style.transition='none';f.style.opacity=.95;requestAnimationFrame(()=>requestAnimationFrame(()=>{f.style.transition='opacity .4s';f.style.opacity=0}))}
function vibrate(strong=false){if(cfg.vibe&&window.EchoTouch)window.EchoTouch.impact(strong)}
let audio,soundOut,noise,lastTick=-1,beat=0,footT=0,lowBus;
function wakeAudio(){
 if(!cfg.sound)return
 try{
 if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();soundOut=audio.createGain();soundOut.gain.value=.58;soundOut.connect(audio.destination)
 let buffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),a=buffer.getChannelData(0),v=0
 for(let i=0;i<a.length;i++){v=.92*v+.08*(Math.random()*2-1);a[i]=v}
 noise=audio.createBufferSource();noise.buffer=buffer;noise.loop=true;lowBus=audio.createGain();lowBus.gain.value=0;noise.connect(lowBus);lowBus.connect(soundOut);noise.start()
 }
 if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch(e){}
}
function tone(hz,d=.16,vol=.09,end=hz,delay=0,type='sine'){
 if(!audio||!cfg.sound)return
 let t=audio.currentTime+delay,o=audio.createOscillator(),a=audio.createGain()
 o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(Math.max(10,end),t+d)
 a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(vol,t+.018);a.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(a);a.connect(soundOut);o.start(t);o.stop(t+d+.01)
}
function blip(){tone(680,.084,.05,360)}
function chime(){[440,659,880].forEach((n,i)=>tone(n,.6,.1,n,i*.09));vibrate()}
function ring(){for(let j=0;j<2;j++){tone(784,.4,.13,784,j*.42);tone(988,.5,.085,988,.08+j*.42)}vibrate()}
function ambience(){
 if(!audio||!cfg.sound||document.hidden)return
 let threat=!!enemy&&mode==='play',night=s&&(s.layer===3||s.freeze),song=night?2:cfg.track,rain=s&&outdoors()&&s.weather==='rain',silence=fxUntil>clock&&randomFx==='silence'
 lowBus.gain.setTargetAtTime(silence?0:rain?.28:night?.06:.012,audio.currentTime,.5)
 if(clock<lastTick)return
 lastTick=clock+(threat?.49:song===2?.64:.48);beat++
 if(silence)return
 if(threat){tone(83,.26,.16,42);tone(72,.16,.12,44,.175)}
 if(!cfg.music||mode==='puzzle')return
 const ch=[[50,46,53,48],[53,48,50,46],[38,39,34,37]][song][(beat>>3)%4],key=n=>440*Math.pow(2,(n-69)/12)
 if(beat%8===0){tone(key(ch-12),4,.08);tone(key(ch+7),3.4,.036);tone(key(ch),3.1,.052)}
 const melody=[[12,19,26,-1,24,19,-1,14,12,19,24,21,-1,17,12,-1],[0,12,16,19,21,24,19,16,0,12,16,19,26,24,19,12],[0,-1,-1,13,-1,-1,7,-1,0,-1,12,-1,-1,6,-1,-1]][song][beat%16]
 if(melody!==-1)tone(key(ch+melody),song===2?2.2:1.4,.044,key(ch+melody),0,'triangle')
}

