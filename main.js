'use strict';
let touch=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches,backOnFocus=false,blurred=false;
function layout(){
 let a=innerWidth,b=innerHeight
 turned=a<b;if(turned)[a,b]=[b,a]
 scale=Math.min(a/906,b/474)
 vw=a/scale;vh=b/scale;stage.style.width=vw+'px';stage.style.height=vh+'px'
 stage.style.transform=(turned?'translateX('+b+'px) rotate(90deg) ':'')+'scale('+scale+')'
 stage.classList.toggle('touch',touch)
 h=mode==='home'?270:Math.max(246,Math.min(324,Math.round(vh/1.91)))
 w=Math.round(h*vw/vh);screen2.width=w;screen2.height=h;g.imageSmoothingEnabled=false
 snapView=true;stop()
}
function uiPoint(e){return turned?{x:e.clientY/scale,y:(innerWidth-e.clientX)/scale}:{x:e.clientX/scale,y:e.clientY/scale}}
function home(){
 if(s)save();s=null;map=null;enemy=null;cinematic=null;state('home');layout()
 let tools=blank($('toptools'));square(tools,'game','Управление',()=>help(home));square(tools,'gear','Настройки',()=>options(home))
 let sound=square(tools,cfg.sound?'sound':'silent','Звук',()=>{cfg.sound=!cfg.sound;wakeAudio();prefs();sound.innerHTML=ico(cfg.sound?'sound':'silent');blip()})
 let list=blank($('startbuttons')),last=read('last','story'),data=read(last)
 let chapterName=data?(last==='story'?'Глава '+num(data.ch+1)+'　 /　 '+Novel[data.ch].title:slotNames[last]+'　 /　 '+where(data.loc)):'Глава 01　 /　 '+Novel[0].title
 $('footnote').textContent=chapterName.toUpperCase()
 if(data)btn(list,'Продолжить',()=>loadGame(data),'primary','play')
 btn(list,data?'Новая игра':'Начать игру',()=>choose('story'),data?'':'primary',data?'plus':'play')
 btn(list,'Режимы игры',modes,'','game')
 if(!data)btn(list,'Коллекция',collection,'','reel')
}
function modes(){
 let b=panel('Режимы игры','Новерис  /  Отдельные сохранения',home)
 let grid=div(b,'grid')
 for(let slot of slots){
  let saveData=read(slot)
  btn(grid,slotNames[slot],()=>saveData?question(slotNames[slot],where(saveData.loc),'Время в игре · '+elapsedText(saveData.playtime),[['Продолжить',()=>loadGame(saveData),'primary','play'],['Начать сначала',()=>choose(slot),'','plus']],modes):choose(slot),'',slot==='story'?'book':slot==='free'?'map':'star',slot==='story'?'12 глав и четыре финала':slot==='free'?'Город без сюжета и погонь':'Все слои и 30 тайников')
 }
 btn(grid,'Новая игра +',()=>profile.endings.length?choose('story',true):question('Новая игра +','Новый цикл','Заверши историю хотя бы один раз. Откроются новые реплики и доступ ко всем слоям с самого начала.',[['Понятно',modes]],modes),'','plus',profile.endings.length?'Знакомые улицы помнят тебя':'После первого финала')
 btn(grid,'Коллекция',collection,'','reel','Сцены, финалы и находки')
 if(window.AndroidLegacy)btn(grid,'Ранний выпуск',launchLegacy,'','wave','ECHO 2.0 · Больница')
}
function elapsedText(t){return Math.floor(t/3600)+' ч '+Math.floor(t%3600/60)+' мин'}
function choose(slot,plus=false){
 let old=read(slot)
 let intro=(old?'Текущий прогресс режима «'+slotNames[slot]+'» будет заменён. Коллекция останется. ':'')+(slot==='story'?'Выбери сложность. Её можно поменять в паузе.':slot==='free'?'Гуляй по городу, выполняй поручения и меняй погоду в телефоне.':'Ищи спрятанные предметы в разных слоях. Телефон поможет найти каждый.')
 question(plus?'Новая игра +':slotNames[slot],slot==='story'?'Новерис  /  07:00':'Все районы открыты',intro,
 slot==='story'?[['Обычная',()=>newGame(slot,false,plus),'primary','play','Исследование, загадки и погони'],['Спокойная',()=>newGame(slot,true,plus),'','moon','Больше времени, чтобы уйти от угрозы']]:[['Начать',()=>newGame(slot,true,false),'primary','play']],slot==='story'?home:modes)
}
function newGame(slot,calm,plus){
 s={slot,calm,plus,loc:'home',ch:0,step:0,day:1,minute:7*60,weather:'clear',layer:0,dir:'down',outfit:0,bag:['Связка ключей','Студенческий билет'],money:320,quests:{},visits:[],photos:[],secrets:[],events:[],messages:[],notes:[],gone:{},choices:{},lamp:false,hits:0,avoid:false,playtime:0,unread:false,pin:null,freeze:false,history:[],school:0}
 if(slot==='story')activateQuest()
 else s.minute=12*60
 write('last',slot);state('play');layout()
 travel('home',slot==='story'?{x:65,y:139}:'spawn')
 if(plus)say(['Даниэль|Алекс… на этот раз сделаем всё иначе?','Алекс|На какой ещё раз?','Даниэль|Ты уже спрашивал. Первый раз ты поставил чашку '+(profile.cup===1?'на стол.':'на окно.')],resume,true)
 else if(slot==='story')introCard()
 else toast('Карта и задания — в телефоне. Нажми на цель, чтобы идти к ней.',5)
}
function loadGame(data){
 s=copy(data);write('last',s.slot);state('play');layout();travel(s.loc,null,true)
 if(s.finale)endingScreen()
 else if(s.solving&&quest()?.puzzle)openChallenge(quest())
 else toast('Сохранение загружено')
}
function introCard(){
 let n=chapter()
 let b=panel(n.title,'Глава '+num(s.ch+1)+'   /   День '+day(),null)
 para(b,s.ch===0?'Ты Алекс, студент второго курса. Утро начинается со звонка твоей лучшей подруги Элины.':quest().goal)
 if(!s.ch)para(b,touch?'Двигайся левым стиком. Подойди к ромбу и нажми на ладонь справа. Можно просто нажать на место или на цель вверху.':'Двигайся с помощью WASD или мыши. Подойди к ромбу и нажми E. Нажми на цель вверху, чтобы идти к ней.','muted')
 btn(b,s.ch?'Продолжить':'Проснуться',()=>{fade();resume()},'primary fullbtn','play')
}
function pause(){
 if(!s)return
 save()
 let b=panel('Пауза',s.slot==='story'?'Глава '+num(s.ch+1)+'  /  '+chapter().title:slotNames[s.slot])
 para(b,where(s.loc)+'　·　'+elapsedText(s.playtime)+'　·　'+(saveBroken?'Сохранение недоступно':'Прогресс сохранён'),'muted')
 let a=div(b,'grid')
 btn(a,'Продолжить',resume,'primary','play');btn(a,'Телефон',()=>openPhone(),'','phone')
 btn(a,'Управление',()=>help(pause),'','game');btn(a,'Настройки',()=>options(pause),'','gear')
 btn(a,'Начать локацию заново',()=>{s.avoid=true;travel(s.loc,outdoors()?'home':'spawn')},'','pin')
 btn(a,'В главное меню',home,'','house')
}
function help(back=resume){
 let a=panel('Как играть','Памятка',back)
 for(let [k,t] of [['game','Передвигайся стиком слева, WASD или стрелками. Можно нажать на свободное место. Бег — значок бегущего человека или Shift.'],['pin','Золотой ромб — цель. Нажми на задание сверху, чтобы идти к нему. У входа открой дверь вручную.'],['act','Ладонь или E — взаимодействие. Если рядом несколько предметов, подойди ближе или нажми на сам предмет.'],['phone','Телефон — P, карта — M, пауза — Esc. На карте можно отмечать двери и быстро ездить к знакомым местам.'],['wave','Фонарик — F. Резонатор у выхода меняет слой. При погоне беги к цели или укройся в шкафу.'],['save','После каждого задания прогресс сохраняется. В меню три независимых сохранения для разных режимов.']]){
  let r=div(a,'row');r.innerHTML=ico(k);para(r,t,'grow')
 }
}
function options(back){
 let b=panel('Настройки','ECHO  /  Zero Minute',back),a=div(b,'grid')
 for(let [k,t] of [['sound','Звук'],['music','Музыка'],['fx','Эффекты'],['guide','Путь к цели'],['large','Крупный текст'],['fast','Автобег'],['vibe','Вибрация']]){
  if(k==='vibe'&&!window.EchoTouch)continue
  btn(a,t+' · '+(cfg[k]?'ВКЛ':'ВЫКЛ'),()=>{cfg[k]=!cfg[k];wakeAudio();prefs();options(back)},cfg[k]?'on':'')
 }
 if(s&&s.slot==='story')btn(a,s.calm?'Спокойная сложность':'Обычная сложность',()=>{s.calm=!s.calm;save();options(back)},'','moon')
}

function quickUI(){
 let q=blank($('quick'));square(q,'map','Карта',()=>openPhone('map'))
 let ph=square(q,'phone','Телефон',()=>openPhone());ph.id='cellphone'
 square(q,'pause','Пауза',pause)
 let z=blank($('actions'))
 let run=square(z,'run','Бег',()=>{});run.onpointerdown=e=>{run.setPointerCapture(e.pointerId);sprint=true;run.classList.add('lit')}
 run.onlostpointercapture=()=>{sprint=false;run.classList.remove('lit')}
 square(z,'lamp','Фонарик',lamp).id='torch'
 square(z,'act','Действие',()=>interact()).id='act'
 $('task').onclick=autoGo
 $('keys').textContent='WASD  Идти      E  Действие      Shift  Бег      F  Свет      P  Телефон      M  Карта      Esc  Пауза'
}
function statusText(){
 if(!s)return
 let a=currentTask(),label=where(s.loc),t=target(),task=$('task')
 let msg=a?a.goal:s.slot==='hunt'?'Все тайники найдены':'Исследуй город'
 let dest=a?.loc&&a.loc!==s.loc?(a.loc==='city'?outside[a.at]:places[a.loc]):''
 if(t==='res'&&a.layer!=null)msg='Резонатор → '+layers[a.layer]+' · '+msg
 if(dest)msg=dest+' · '+msg
 if(hiddenIn)msg='Нажми «Действие», чтобы выйти'
 let str=(a?.tag||layers[s.layer])+'  /  '+label+'  ·  '+stamp()
 let k=str+msg
 if(task.dataset.key!==k){blank(task);task.dataset.key=k;el(task,'small','',str.toUpperCase());el(task,'span','',msg);task.style.setProperty('--accent',colors[s.layer])}
}
function refreshHUD(){
 if(!s)return
 near=null;$('prompt').textContent='';$('threat').hidden=true;pathKey='';sel=null
 $('torch').classList.toggle('lit',!!s.lamp)
 let p=$('cellphone');p.innerHTML=ico('phone')+(s.unread?'<i class="badge"></i>':'')
 statusText()
}
function lamp(){if(mode==='play'){s.lamp=!s.lamp;blip();refreshHUD()}}
function stickMove(e){
 if(!stick||stick.id!==e.pointerId)return
 let p=uiPoint(e),dx=p.x-stick.x,dy=p.y-stick.y,d=Math.max(42,Math.hypot(dx,dy))
 stickX=dx/d;stickY=dy/d
 $('joy').querySelector('i').style.transform='translate('+stickX*42+'px,'+stickY*42+'px)'
}
function beginStick(e,dynamic){
 if(mode!=='play'||stick)return
 let p=uiPoint(e),joy=$('joy')
 stick={x:dynamic?p.x:vw*.04+66,y:dynamic?p.y:vh*.95-66,id:e.pointerId}
 if(dynamic){joy.style.left=p.x-66+'px';joy.style.bottom=vh-p.y-66+'px';joy.classList.add('drag')}
 e.target.setPointerCapture(e.pointerId);manualPath=[];stickMove(e)
}
function release(e){
 if(!stick||stick.id!==e.pointerId)return
 stick=null;stickX=stickY=0
 let a=$('joy');a.style.left=a.style.bottom='';a.classList.remove('drag');a.querySelector('i').style.transform=''
}
function tapWorld(e){
 if(mode!=='play')return
 let p=uiPoint(e),a={x:camX+p.x*w/vw/cam.zoom,y:camY+p.y*h/vh/cam.zoom}
 let key=Object.keys(map.points).filter(activeKey).sort((i,j)=>dist(a,map.points[i])-dist(a,map.points[j])).find(i=>dist(a,map.points[i])<22)
 if(key&&dist(s,map.points[key])<=27){interact(key);return}
 if(e.pointerType==='touch'&&p.x<vw*.41&&p.y>vh*.50&&!key){beginStick(e,true);return}
 if(hiddenIn){interact();return}
 manualPath=map.route(s,key?map.points[key]:a,key?18:4)
 if(!manualPath.length)toast('Здесь нет прохода',1.1)
}
function echoBack(){
 if(mode==='home')return false
 if(mode==='play')pause()
 else if(mode==='pop'){if(closePop)closePop()}
 else if(mode==='talk')nextLine()
 else if(mode==='puzzle')Puzzles.cancel()
 return true
}
function echoSuspend(){
 stop();if(mode==='play')pause()
 if(s)save()
 blurred=true
 if(audio&&audio.state==='running')audio.suspend().catch(()=>{})
}
function echoWake(){blurred=false;if(audio&&cfg.sound)wakeAudio()}
function inputs(){
 document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!touch){touch=true;stage.classList.add('touch')}blurred=false;wakeAudio()},{capture:true})
 $('joy').onpointerdown=e=>beginStick(e,false);screen2.onpointerdown=tapWorld
 window.addEventListener('pointermove',stickMove)
 for(let k of ['pointercancel','pointerup','lostpointercapture'])window.addEventListener(k,release)
 window.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.metaKey||e.ctrlKey)return
  wakeAudio();let k=e.code
  if(k==='Escape'){e.preventDefault();echoBack();return}
  if(['Enter','Space','KeyE'].includes(k)){
   if(e.target.tagName==='BUTTON'&&e.target.closest('#pop,#puzzle,#title')&&k==='Enter')return
   e.preventDefault()
   if(mode==='play')interact()
   else if(mode==='talk')nextLine()
   else if(mode==='home')$('startbuttons').firstChild.click()
   else if(mode==='pop'&&k!=='KeyE')$('pop').querySelector('.primary')?.click()
   return
  }
  if(mode!=='play')return
  keys[k]=true
  if(k==='KeyF')lamp()
  if(k==='KeyM')openPhone('map')
  if(k==='KeyP'||k==='Tab'){e.preventDefault();openPhone()}
  if(k==='KeyJ')openPhone('story')
  if(k==='KeyG')autoGo()
 })
 window.addEventListener('keyup',e=>keys[e.code]=false)
 window.onresize=layout;window.onpagehide=echoSuspend;window.onpageshow=echoWake
 window.onblur=()=>{stop();if(mode==='play')pause()}
 document.addEventListener('visibilitychange',()=>document.hidden?echoSuspend():echoWake())
 window.oncontextmenu=e=>e.preventDefault()
}
let prevTS=0,lastMode=''
function tick(ts){
 requestAnimationFrame(tick)
 if(blurred||document.hidden)return
 if(ts-prevTS<(mode==='play'?13:mode==='talk'?25:32))return
 let dt=Math.min((ts-prevTS)*.001,.062);prevTS=ts;clock+=dt
 ambience()
 if(mode==='home')TitleArt.paint(screen2,cfg.fx?clock:0)
 else if(s&&map){
  if(mode==='play')simulate(dt)
  if(mode==='talk'){worldT+=dt;updateTalk(dt)}
  if(mode==='play'||mode==='talk'||mode!==lastMode||snapView)paintWorld(dt)
 }
 lastMode=mode
}
function boot(){
 prefs();quickUI();inputs();Puzzles.sound=tone;home();requestAnimationFrame(tick)
}

window.AndroidLegacy=!!window.EchoTouch
function launchLegacy(){
 let f=el(document.body,'iframe');f.id='legacy';f.src='old/index.html'
 let k=btn(document.body,'↩ ECHO 2.1',()=>{f.remove();k.remove();home()});k.id='returnOld'
}
boot()
