'use strict';
function expand(v,choices=s?.choices||{}){
 return v.replace(/\{cup\}/g,choices.cup===1?'на столе':'на окне').replace(/\{decision:([^|]+)\|([^|]*)\|([^}]*)\}/g,(_,k,a,b)=>choices[k]===1?b:a)
}
function splitLine(v){let i=v.indexOf('|');return i<0?['',v]:[v.slice(0,i),v.slice(i+1)]}
function personID(n){
 let key={'Даниэль':'dan','072':'dan','SUBJECT 072':'dan','Элина':'elina','Алекс':'alex','Архивариус':'archivist','Наблюдатель':'watcher','Полый':'hollow'}[n]
 if(key)return key
 let id=ids.find(x=>Extras.people[x].name===n);return id?numberNPC(id):null
}
function say(lines,done=resume,film=false,at='',cap=''){
 if(!lines?.length){done();return}
 cinematic={lines:lines.map(v=>expand(v)),i:0,done,film,at,cap:cap||((s?.slot==='story'?'Глава '+num(s.ch+1)+'　 /　 ':'')+where(s?.loc||'city')),wait:0}
 state('talk');let a=$('talk');a.className=film?'film':'';a.onclick=nextLine
 drawLine()
}
function drawLine(){
 let q=cinematic,[n,t]=splitLine(q.lines[q.i]),who=personID(n),a=blank($('talk'))
 div(a,'cap',q.cap)
 if(q.lines.length>1)btn(a,'Пропустить',()=>endTalk(),'skip')
 let row=div(a,'bubble')
 if(who!==null){
  let c=Actors.portrait(who,who==='alex'?s?.outfit||0:0),b=el(row,'canvas');b.width=c.width;b.height=c.height;b.getContext('2d').drawImage(c,0,0)
 }
 let body=div(row,'grow'),speaker=div(body,'speaker',n||'НОВЕРИС')
 el(speaker,'small','muted',num(q.i+1)+' / '+num(q.lines.length))
 q.node=div(body,'speech',cfg.fast?t:'');q.text=t;q.progress=cfg.fast?t.length:0
 div(row,'next',q.i===q.lines.length-1?'Далее ›':'▶')
 if(n==='Элина')tone(660,.28,.05,659)
 else if(n==='VEIL'||n==='Архивариус')tone(135,.35,.056,103)
 else tone(285,.13,.046,195)
}
function updateTalk(dt){
 let q=cinematic;if(!q||!q.node)return
 if(q.progress<q.text.length){q.progress+=dt*72;q.node.textContent=q.text.slice(0,Math.floor(q.progress))}
}
function nextLine(){
 let q=cinematic;if(mode!=='talk'||!q)return
 if(q.progress<q.text.length){q.progress=q.text.length;q.node.textContent=q.text;return}
 if(++q.i>=q.lines.length)endTalk();else drawLine()
}
function endTalk(){let q=cinematic;if(!q)return;cinematic=null;blank($('talk'));q.done()}
function activateQuest(){
 let a=quest();if(!a)return
 s.avoid=false;s.solving=false;s.puzzle=null;s.readStep=false;s.quizOK=false;s.shotOK=false;s.answered=false;enemy=null
 if(a.hour!=null)s.minute=a.hour*60
 if(a.weather)s.weather=a.weather
 if(a.freeze){s.freeze=true;frozenT=worldT;shudder=.47;tone(260,1,.18,36)}
 if(a.message){s.messages.push({msg:expand(a.message),time:stamp(),day:day()});s.unread=true;ring()}
}
function doStep(){
 let a=quest()
 if(s.pin)s.pin=null
 if(a.film)unlock('films',s.ch+'-'+s.step)
 function moveOn(){s.readStep=true;save();taskFlow(a)}
 if(s.readStep)moveOn()
 else say(a.lines,moveOn,!!a.film,a.at)
}
function taskFlow(a){
 if(a.choice&&!s.answered){
  question('Что скажешь?',chapter().title,splitLine(expand(a.lines[a.lines.length-1]))[1],a.choice.map(([t,response],idx)=>[expand(t),()=>{
   s.choices[a.choiceId]=idx;s.answered=true;save();say([response],()=>taskFlow(a))
  },'','chat']),resume);return
 }
 if(a.quiz&&!s.quizOK){
  let z=a.quiz
  function quiz(miss){
   let b=question(expand(z.question),'Проверка улик',miss?'Подсказка. '+expand(z.hint):a.goal,z.options.map((v,i)=>[expand(v),()=>{
    if(i!==z.correct){tone(233,.34,.1,84);quiz(true)}else{s.quizOK=true;save();taskFlow(a)}
   }]),resume)
   btn(b,'Повторить разговор',()=>say(a.lines,()=>quiz(miss),false),'fullbtn subtle','book')
  }
  quiz(false);return
 }
 if(a.shot&&!s.shotOK){cameraApp(true);return}
 if(a.puzzle){openChallenge(a);return}
 afterTask(a)
}
function openChallenge(a){
 s.solving=true;save();state('puzzle')
 let k=s.ch*100+s.step+147
 Puzzles.open(blank($('puzzle')),a.puzzle,k,()=>{s.solving=false;s.puzzle=null;afterTask(a)},()=>{s.solving=false;save();resume()},s.puzzle||null,x=>{s.puzzle=x;save()})
}
function afterTask(a){if(a.after)say(a.after,()=>finishStep(a),!!a.film,a.at);else finishStep(a)}
function finishStep(a){
 if(a!==quest())return
 let txt=a.reward?'Получено · '+a.reward:a.note?'Улика в журнале':'Задание выполнено'
 if(a.gone)s.gone[a.gone]=true
 if(a.reward&&!s.bag.includes(a.reward))s.bag.push(a.reward)
 if(a.note)s.notes.push({title:chapter().title,text:expand(a.note)})
 s.history.push([s.ch,s.step]);s.step++;s.avoid=false;s.solving=false;s.puzzle=null
 spark();chime();enemy=null
 let end=s.step>=chapter().steps.length
 if(end){
  if(s.ch===Novel.length-1){s.finale=true;save();endingScreen();return}
  s.ch++;s.step=0
 }
 activateQuest();save();resume()
 if(end)introCard()
 else toast(quest().message?'Новое сообщение · '+splitLine(quest().message)[0]:txt)
}
const endings=[
 ['Освобождение','Отключить удержание. Оставить личный архив Элине.',[
 'Элина|Пока горит лампочка, я должна снова и снова спорить с тобой. Можно я просто помолчу?','Алекс|Можно.','|Алекс отключает удерживающий контур. Копия больше не просыпается по команде VEIL. На столе остаётся закрытый альбом.','|Механические часы на кухне делают один шаг. 03:17:43. За окном начинает падать дождь.']],
 ['Петля','Сохранить цикл ещё на один день. Элина останется внутри.',[
 'Алекс|Мне нужна ещё минута. В следующем цикле я придумаю что-нибудь.','Элина|Даниэль говорил то же самое.','|За окном капля возвращается на небо. Телевизор гаснет.','Даниэль|Доброе утро, Лёш. Тост будешь?','VEIL|Цикл 148. Синхронизация завершена. 03:17:42.']],
 ['Эхо','Отделить фотографии и голоса от системы, распустить связи между слоями.',[
 'Элина|Фотографии можно отдать друзьям. Записи из палаты я заберу сама.','|Элина отбирает кадры. Четыре снимка ложатся на стол, каждый хранит собственный звук.','|Утром Алекс включает атлас. Между звонком трамвая и затвором кто-то смеётся.','Алекс|Привет, Новерис.','|В этот раз запись не отвечает.']],
 ['Память','Дать Элине самой запустить независимую версию с правом остановки.',[
 'Алекс|Оставлю тебе обе кнопки. Решишь сама.','|Алекс отходит от терминала. Элина долго читает текст, затем нажимает «Начать».','Элина|Я помню, как мы познакомились. И знаю, что это чужое воспоминание. Давай сделаем своё?','|Камера щёлкает. На снимке пустая кухня, синяя чашка {cup} и два отражения в стекле.','Элина|А теперь выключи свет. Я хочу увидеть город ночью.']]]
function endingScreen(){
 let b=panel('Нулевая минута','VEIL  /  Последнее решение',pause)
 para(b,'Элина оставила тебе право отключить контур. Она сама решит, запускать ли отдельную копию. Сохранение перед выбором останется.')
 let z=div(b,'grid')
 endings.forEach(([name,desc],i)=>btn(z,name,()=>{
  unlock('endings',i);profile.cup=s.choices.cup;write('profile',profile);save()
  let keep=copy(s);s.replay=true;if(i!==1){s.freeze=false;s.minute=197.72;s.weather=i===0?'rain':'clear'}
  s.layer=0;s.gone.dan=i!==1
  s.loc='home';map=prepare(Inside('home'));Object.assign(s,map.safe(map.points.a));snapView=true
  say(endings[i][2],()=>{s=keep;map=prepare(Inside(s.loc));snapView=true
   question(name,'Финал '+(i+1)+' / 4　·　ECHO','Спасибо за прохождение. Открыта «Новая игра +». Твои находки и сцены остались в коллекции.',[['Другой выбор',endingScreen,'primary','wave'],['Главное меню',home,'','house']],home)
  },true,'a','Эпилог   /   '+name)
 },'','',desc))
}

function sideGoal(i){
 let q=Extras.quests[i],p=s.quests[i],cur=q.stops[p]
 return {loc:cur?.loc||q.from,at:cur?'side':'npc',goal:q.title+' · '+(cur?'Найди улику':'Вернись за наградой'),tag:'Поручение'}
}
function pendingSide(){
 let keys=Object.keys(s.quests).filter(i=>Extras.quests[i].stops[s.quests[i]]?.loc===s.loc)
 return keys.find(v=>Number(v)===s.pin?.i)??keys[0]
}
function activeKey(k){
 if(!map.points[k]||k==='spawn'||k==='window')return false
 if(quest()?.loc===s.loc&&quest().at===k)return true
 if(outdoors())return !!(places[k]||outside[k])
 if(k==='npc')return present()
 if(k==='res')return phaseOpen(1)
 if(k==='secret')return Extras.secrets.some((v,i)=>v.loc===s.loc&&!s.secrets.includes(i)&&v.layer===s.layer)
 if(k==='side')return pendingSide()!=null
 return !!pointNames[k]
}
function atGoal(k){let a=quest();return a&&s.loc===a.loc&&a.at===k}
function actionName(k){
 if(hiddenIn)return 'Выйти из укрытия'
 if(atGoal(k))return quest().shot?'Сделать снимок':'По сюжету · '+(k==='npc'&&present()?Extras.people[s.loc].name:'Осмотреть')
 if(outdoors())return places[k]?'Войти · '+places[k]:outside[k]
 if(k==='npc')return Extras.people[s.loc].name+' · Общение'
 if(k==='side')return Extras.quests[pendingSide()]?.title
 return pointNames[k]||'Осмотреть'
}
function detect(){
 let d=27,best=null,focus=target()
 for(let [k,p] of Object.entries(map.points)){
  if(!activeKey(k))continue
  let l=dist(p,s)
  if(l<27&&k===focus){best=k;break}
  if(l<d){best=k;d=l}
 }
 if(hiddenIn)best='hide'
 if(near!==best||best&&$('prompt').textContent===''){
  near=best;$('prompt').textContent=best?actionName(best):''
  $('act').classList.toggle('lit',!!best)
 }
}
function interact(k=null){
 if(mode!=='play')return
 stop()
 if(hiddenIn){hiddenIn=false;near=null;toast('Снова на ногах');return}
 if(!k){detect();k=near}
 if(!k||!activeKey(k)||dist(s,map.points[k])>27){toast('Подойди ближе или нажми на задание сверху',1.6);return}
 blip()
 if(atGoal(k)){
  let a=quest()
  if(a.layer!=null&&s.layer!==a.layer){toast('Нужен слой '+layers[a.layer]+'. Подойди к резонатору.');s.pin=null;refreshHUD();return}
  doStep();return
 }
 if(outdoors()){
  if(places[k]){tone(160,.18,.07,63);travel(k,'spawn');return}
  if(k==='stop'){openPhone('map');return}
  if(k==='park'){rest('Скамейка в парке');return}
  let txt={bridge:'Посреди воды пропал кусок моего отражения.',fountain:'У края чаши блестит монета. Кто-то загадал вернуться.',square:'Колокол на площади каждый час играет три ноты.',yard:'Между этажами соседнего дома натянуты верёвки с фотографиями.'}
  say(['Алекс|'+(txt[k]||outside[k])]);return
 }
 switch(k){
 case 'exit':{
  let p=getCity().points[s.loc];travel('city',{x:p.x,y:p.y+16});return
 }
 case 'npc':meet();return
 case 'side':{
  let i=pendingSide(),q=Extras.quests[i],p=s.quests[i]
  say(['|'+q.stops[p].text],()=>{
   s.quests[i]++;s.pin={type:'quest',i:+i};chime();save();resume();toast('Дальше · '+places[sideGoal(i).loc])
  },false,k,q.title);return
 }
 case 'secret':{
  let i=Extras.secrets.findIndex(v=>v.loc===s.loc),a=Extras.secrets[i]
  say(['|'+a.text],()=>{
   s.secrets.push(i);unlock('secrets',i);if(s.pin?.type==='secret')s.pin=null;s.money+=10;save();resume();spark();chime()
   if(s.secrets.length===Extras.secrets.length)question('Атлас собран','30 из 30','Все тайники найдены. По всему городу зажигаются маленькие огни.',['Продолжить прогулку'].map(t=>[t,resume,'primary']))
   else toast('Тайник '+s.secrets.length+'/30   ·   +10 сом')
  },false,k,a.title);return
 }
 case 'res':resonate();return
 case 'hide':hiddenIn=true;near=null;if(enemy){s.avoid=true;enemy=null;toast('Шаги удаляются…')}return
 case 'bed':rest('Кровать Алекса');return
 case 'closet':dress();return
 case 'pc':computer();return
 case 'tv':say([s.freeze?'VEIL|Субъект 073. Сигнал синхронизирован.':'|Утренний выпуск. В старом районе Новериса снова закрыли проход к радиовышке.'],resume,true,k);return
 case 'fridge':say(['|Сыр аккуратно нарезан. На тарелке крышка от тостера.','Алекс|Я уже боюсь заглянуть в сам тостер.'],()=>{s.minute+=5;s.snacks=(s.snacks||0)+1;resume();toast('Перекус · +5 минут')});return
 case 'mirror':randomFx='mirror';fxUntil=clock+1;say(['Алекс|'+(day()>1?'Я уже опустил руку. Почему он всё ещё машет?':'Ладно. Сойдёт и такая причёска.')]);return
 case 'balcony':weatherMenu();return
 case 'dan':say([s.gone.dan?'|На подоконнике ровный слой пыли. Ни одного следа.':'|Паяльник, моток провода и записка «Всё работает, ничего не трогать».']);return
 }
 if(s.loc==='college'&&k==='c'){study();return}
 if(shops[s.loc]&&k==='a'){shop();return}
 if(k==='c'){openPhone('story');return}
 if(k==='b'){openPhone('secrets');return}
 if(k==='d'){cameraApp();return}
 say(['|'+Extras.people[s.loc].job+' оставил здесь записку.','|«'+Extras.people[s.loc].line+'»'])
}
function resonate(){
 let info=['Обычный мир','Следы прошлого','Личные воспоминания','Опасная изнанка']
 let b=panel('Резонатор','Сейчас · '+layers[s.layer]),row=div(b,'grid')
 layers.forEach((n,i)=>{
  let a=btn(row,n,()=>{
   s.layer=i;enemy=null;hiddenIn=false
   for(let j=0;j<4;j++)tone(180+120*j+28*i,.43,.079,180+j*120,j*.078)
   fade();save();resume();spark();toast(n+' · '+info[i])
  },s.layer===i?'on':'','wave',phaseOpen(i)?info[i]:'Откроется в главе '+[1,6,10,8][i])
  a.disabled=!phaseOpen(i)
 })
 para(b,'Выйдя на улицу, ты вернёшься в REAL.','muted mini')
}
function meet(){
 let id=s.loc,p=Extras.people[id],q=Extras.quests.findIndex(v=>v.from===id),item=Extras.quests[q],i=s.quests[q],options=[]
 if(item&&i===item.stops.length){
  say([p.name+'|'+item.outro],()=>{
   s.quests[q]=-1;s.money+=item.money;s.bag.push(item.gift);s.pin=null;chime();save();resume()
   toast(item.gift+'   ·   +'+item.money+' сом',4)
  },false,'npc',item.title);return
 }
 if(item&&i==null)options.push(['Поручение · '+item.title,()=>question(item.title,p.name,item.intro,[
  ['Взяться · '+item.money+' сом',()=>{s.quests[q]=0;track({type:'quest',i:q})},'primary','check'],['Позже',resume]],meet),'primary','pin'])
 if(item&&i>=0)options.push(['Продолжить · '+item.title,()=>track({type:'quest',i:q}),'primary','pin'])
 if(shops[id])options.push(['Купить',shop,'','bag'])
 if(id==='college')options.push(['Практикум',study,'','book'])
 options.push(['До встречи',resume])
 let b=question(p.name,p.job,i===-1?item.later:p.line,options)
 let pic=Actors.portrait(numberNPC(id),0),c=el(null,'canvas','face');c.width=64;c.height=64;c.getContext('2d').drawImage(pic,0,0);let top=b.querySelector('p');top.style.minHeight='102px';c.style.cssText='float:left;margin-right:17px';b.prepend(c)
}
function track(pin){s.pin=pin;save();resume();toast(pin?'Маршрут отмечен · нажми на цель сверху':'Маршрут обновлён')}
function rest(name){
 question(name,'Время · '+stamp(),s.freeze?'Часы не идут. Можно сменить одежду или разобрать заметки.':'Время можно перемотать. Новый день начинается только по сюжету.',s.freeze?[['Гардероб',dress],['Журнал',()=>openPhone('story')]]:[['Отдохнуть час',()=>{s.minute+=60;resume();fade();save()}],['Поспать до утра',()=>{s.minute=420;resume();fade();save()}]],resume)
}
function dress(){
 let a=div(panel('Гардероб','Одежда Алекса'),'grid')
 outfits.forEach((n,i)=>{
  let b=btn(a,n,()=>{s.outfit=i;save();resume()},s.outfit===i?'on':'')
  let c=el(null,'canvas');c.width=32;c.height=40;c.style.width='48px';Actors.draw(c.getContext('2d'),'alex',16,35,'down',0,false,i);b.prepend(c)
 })
}
const shops={cafe:['Какао','Лимонад','Чизкейк'],bakery:['Булочка','Багет','Пирог'],market:['Яблоко','Сыр','Сок'],mall:['Брелок','Значок «Новерис»','Плёнка'],music:['Кассета','Струны','Наушники'],antique:['Компас','Заводная птица','Старые часы']}
function shop(){
 let a=panel(places[s.loc],s.money+' сом  /  Покупки'),z=div(a,'stack')
 shops[s.loc].forEach((n,i)=>{
  let cost=15+15*i,b=btn(z,n+'   ·   '+cost+' сом',()=>{s.money-=cost;s.bag.push(n);chime();save();shop()},'','bag')
  b.disabled=cost>s.money||s.bag.includes(n);if(s.bag.includes(n))b.textContent=n+'  ·  В рюкзаке'
 })
}
function study(){
 let kinds=['switch','pipes','lights','path','signal']
 if(s.school>=5){say(['Преподаватель|Весь практикум сдан. Работа на отлично!']);return}
 question('Практикум № '+(s.school+1),'Колледж  /  Информатика','Сдай лабораторную работу и получи 50 сом стипендии.',[
  ['Начать',()=>{state('puzzle');Puzzles.open(blank($('puzzle')),kinds[s.school],294+s.school,()=>{s.school++;s.money+=50;s.labSave=null;save();resume();toast('Практикум сдан · +50 сом');chime()},resume,s.labSave,v=>{s.labSave=v;save()})},'primary','play']])
}
function computer(){question('Компьютер Алекса','Второй курс  /  IT','Атлас звуков · домашняя сборка',[
 ['Домашнее задание',study,'','book'],['Снимки Элины',()=>openPhone('photos'),'','cam'],['Музыка',()=>openPhone('music'),'','music']])}
function weatherMenu(){
 if(s.slot==='story'){say(['|'+(s.freeze?'Над подоконником висит капля дождя.':'На балконе слышны трамвайные звонки и стук чашек из соседней кухни.')]);return}
 let b=div(panel('Погода и время','Новерис'),'grid')
 for(let [v,t] of [['clear','Ясно'],['rain','Дождь'],['mist','Туман'],['snow','Снег'],[8,'Утро'],[13,'День'],[18,'Вечер'],[22,'Ночь']])
 btn(b,t,()=>{if(typeof v==='number')s.minute=v*60;else s.weather=v;fade();save();resume()},'','moon')
}
function checkEvent(){
 if(enemy||s.entered<4||clock<fxUntil+4||toastTime>clock||s.eventCount===s.loc)return
 let i=Extras.events.findIndex((e,i)=>e.loc===s.loc&&(s.slot!=='story'||e.day<=day())&&!s.events.includes(i))
 if(i<0)return
 let e=Extras.events[i];s.events.push(i);unlock('events',i);s.eventCount=s.loc;fxUntil=clock+1.6;randomFx=e.fx
 if(e.fx==='ring'||e.fx==='bell')ring()
 else for(let i=0;i<4;i++)tone(e.fx==='steps'?94:212,.32,.08,50,i*.3)
 toast(e.txt,5.5)
}

