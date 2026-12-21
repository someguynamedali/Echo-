'use strict';
const apps={map:['Карта','map'],story:['Задания','book'],chat:['Сообщения','chat'],side:['Поручения','pin'],bag:['Рюкзак','bag'],photos:['Галерея','cam'],secrets:['Тайники','star'],events:['Аномалии','eye'],people:['Контакты','people'],music:['Музыка','music'],bank:['Баланс','phone']}
function openPhone(tab='main'){
 if(hiddenIn){toast('Сначала выйди из укрытия');return}
 if(tab==='chat'){s.unread=false;save()}
 let b=panel(tab==='main'?'Телефон Алекса':apps[tab][0],stamp()+'   ·   '+where(s.loc)+'   ·   '+s.money+' сом',resume,'phone')
 let rail=div(b,'apps'),z=div(b,'phoneview scroll')
 let active=btn(rail,'Экран',()=>openPhone(),tab==='main'?'on':'','house')
 for(let [id,[n,i]] of Object.entries(apps)){
  let a=btn(rail,n+(id==='chat'&&s.unread?' •':''),()=>openPhone(id),tab===id?'on':'',i)
  if(id===tab)active=a
 }
 rail.scrollTop=Math.max(0,active.offsetTop-rail.offsetTop-92)
 z.classList.add('log')
 if(tab==='main'){
  let b=div(z,'block')
  div(b,'kicker','Новерис   /   День '+day()+'   /   '+({rain:'Дождь',snow:'Снег',mist:'Туман',clear:'Ясно'}[s.weather]||'Ясно'))
  para(b,currentTask()?.goal||slotNames[s.slot]);let appsGrid=div(z,'tiles');appsGrid.style.marginTop='12px'
  for(let [n,i,f] of [['Камера','cam',()=>cameraApp(false)],['Карта','map',()=>openPhone('map')],['Сообщения'+(s.unread?' •':''),'chat',()=>openPhone('chat')],['Поручения','pin',()=>openPhone('side')],['Дневник','book',()=>openPhone('story')],['Рюкзак','bag',()=>openPhone('bag')],['Музыка','music',()=>openPhone('music')],['Контакты','people',()=>openPhone('people')],['Погода','moon',weatherMenu]])btn(appsGrid,n,f,'filmcell',i)
  return
 }
 if(tab==='map'){atlas(z);return}
 let list=div(z,'stack')
 function block(t,body,kicker=''){
  let row=div(list,'block');if(kicker)div(row,'tag',kicker);el(row,'h3','',t);if(body)para(row,body);return row
 }
 if(tab==='story'){
  let a=quest()
  if(a){
   let d=block(a.goal,where(a.loc)+(a.layer!=null?'  ·  '+layers[a.layer]:''),'Глава '+num(s.ch+1)+'   ·   '+chapter().title+'   ·   '+(s.step+1)+'/'+chapter().steps.length)
   btn(d,'Следовать сюжету',()=>track(null),'primary','go')
  }
  if(s.finale)btn(list,'Последнее решение',endingScreen,'primary','wave')
  if(!a&&!s.finale)block(slotNames[s.slot],'Загляни в раздел поручений или открой карту.')
  if(s.pin)btn(list,'Снять метку',()=>track(null),'','close')
  for(let q of s.notes.slice().reverse())block(q.title,q.text)
  if(s.history.length)div(list,'tag','Завершённые сцены')
  for(let [i,j] of s.history.slice().reverse()){
   let q=Novel[i].steps[j]
   btn(list,q.goal,()=>say(q.lines,()=>openPhone('story'),false,null,Novel[i].title),'','book',where(q.loc))
  }
 }
 if(tab==='side'){
  let done=Object.values(s.quests).filter(v=>v===-1).length
  div(list,'tag','Выполнено '+done+' / '+Extras.quests.length)
  let rank=i=>s.quests[i]===-1?2:s.quests[i]>=0?0:1
  for(let i of Extras.quests.map((q,i)=>i).sort((i,j)=>rank(i)-rank(j))){
   let a=Extras.quests[i],p=s.quests[i],goal=sideGoal(i)
   let d=block(a.title,p===-1?a.later:p==null?'Спроси о поручении.':p===0?a.intro:a.stops[p-1].text,Extras.people[a.from].name+' · '+places[a.from]+' · '+(p===-1?'Выполнено':a.money+' сом'))
   if(p!==-1)btn(d,(p==null?'Взять задание':goal.at==='npc'?'За наградой':'Искать')+' · '+places[goal.loc],()=>track({type:'quest',i}),'','pin')
  }
 }
 if(tab==='chat'){
  if(!s.messages.length)block('Нет новых сообщений','Контакты можно найти в меню телефона.')
  let chats=div(list,'stack')
  for(let q of s.messages){
   let [n,v]=splitLine(q.msg),a=div(chats,'sms'+(n==='Алекс'?' mine':''))
   div(a,'meta',n+'   ·   '+q.time);div(a,'',v)
  }
  let a=div(list,'row');for(let k of ['elina','home'])btn(a,Extras.people[k].name,()=>contact(k),'','chat')
  z.scrollTop=z.scrollHeight
 }
 if(tab==='people'){
  for(let i of ids.filter(k=>['home','elina','college'].includes(k)||s.visits.includes(k)))btn(list,Extras.people[i].name,()=>contact(i),'','people',Extras.people[i].job+'  ·  '+places[i])
 }
 if(tab==='bag'){
  div(list,'tag','Вещей · '+s.bag.length)
  let a=div(list,'grid')
  for(let item of s.bag.slice().reverse()){
   let q=Extras.quests.find(v=>v.gift===item),row=div(a,'block')
   div(row,'',item);if(q)div(row,'muted mini','От '+Extras.people[q.from].name+' · '+q.title)
   if(['Бутерброд Элины',...shops.market,...shops.cafe,...shops.bakery].includes(item))btn(row,'Перекусить',()=>{s.bag.splice(s.bag.indexOf(item),1);s.minute+=4;save();openPhone('bag')},'fullbtn')
  }
 }
 if(tab==='photos'){
  btn(list,'Сделать снимок',()=>cameraApp(false),'primary','cam')
  if(!s.photos.length)para(list,'Снимки хранятся на этом устройстве. В альбоме помещается 12 последних кадров.','muted')
  for(let q of s.photos.slice().reverse()){
   let row=div(list,'block');let img=el(row,'img','develop');img.src=q.url
   div(row,'tag',q.caption)
  }
 }
 if(tab==='secrets'){
  div(list,'tag','Тайники   ·   '+s.secrets.length+' / 30')
  Extras.secrets.forEach((a,i)=>{
   if(s.secrets.includes(i))block(a.title,a.text,places[a.loc]+' / '+layers[a.layer])
   else{
    let unlock=phaseOpen(a.layer)
    btn(list,places[a.loc],()=>track({type:'secret',i}),'','star',layers[a.layer]+(unlock?' · Отметить':' · Пока недоступно')).disabled=!unlock
   }
  })
 }
 if(tab==='events'){
  div(list,'tag','Замечено   ·   '+s.events.length+' / 40')
  if(!s.events.length)para(list,'Проводи время в разных местах и прислушивайся к городу.')
  for(let i of s.events.slice().reverse()){let a=Extras.events[i];block(a.title,a.txt,where(a.loc))}
 }
 if(tab==='music'){
  for(let [i,n] of tracks.entries())btn(list,n,()=>{cfg.track=i;cfg.sound=cfg.music=true;beat=0;wakeAudio();prefs();openPhone(tab)},i===cfg.track&&cfg.music?'on':'','music')
  btn(list,cfg.music?'Выключить музыку':'Включить музыку',()=>{cfg.music=!cfg.music;cfg.sound=true;wakeAudio();prefs();openPhone(tab)},'','sound')
  para(list,'В застывшем городе звучит только «Чужая память».','muted')
 }
 if(tab==='bank'){
  block(s.money+' сом','За поручения, тайники и лабораторные начисляются игровые деньги. На них можно купить вещи или еду.','Счёт Алекса')
  div(list,'tag','Магазины и кафе')
  for(let k in shops)btn(list,places[k],()=>track({type:'map',key:k}),'','pin',shops[k].join(' · '))
 }
}
function contact(k){
 let p=Extras.people[k],gone=k==='home'&&s.gone.dan||k==='elina'&&s.gone.elina
 function push(name,v){s.messages.push({msg:name+'|'+v,time:stamp(),day:day()})}
 question(p.name,p.job,'Выбери сообщение.',[
  ['Где ты?',()=>{push('Алекс','Где ты?');if(!gone)push(p.name,k==='home'?'На месте. Паяю!':k==='elina'?'Снимаю. Если что, оставляй записку у меня дома.':'Загляни сюда · '+places[k]);else push('Сеть','Сообщение не доставлено');save();openPhone('chat')},'','chat'],
  ['Позвонить',()=>{ring();say([(gone?'Сеть|Абонент недоступен.':p.name+'|'+p.line)],()=>openPhone('people'))},'','phone'],
  ['Показать на карте',()=>track({type:'map',key:k}),'','map']
 ],()=>openPhone('people'))
}
function atlas(z){
 let m=getCity(),a=div(z,'atlas'),left=div(a,'mapbox'),list=div(a,'scroll'),canvas=el(left,'canvas')
 canvas.width=620;canvas.height=386;let c=canvas.getContext('2d'),d=canvas.width/m.canvas.width
 let me=outdoors()?s:m.points[s.loc],active=currentTask()
 let selected=active?(active.loc==='city'?active.at:active.loc):(outdoors()?'home':s.loc)
 let panel=div(left,'stack')
 function chooseMap(k){
  selected=k;let p=m.points[k],seen=s.visits.includes(k)
  c.drawImage(m.canvas,0,0,620,386);c.fillStyle='#090e2c55';c.fillRect(0,0,620,386)
  function dot(v,r,t){c.beginPath();c.arc(v.x*d,v.y*d,r,0,7);c.fillStyle=t;c.fill();c.strokeStyle='#0d1735';c.lineWidth=2;c.stroke()}
  for(let key of Object.keys(m.points))dot(m.points[key],4,s.visits.includes(key)?'#7cf4d3':'#e0e5fb')
  let route=m.route(me,p,15)
  c.beginPath();for(let a of route)c.lineTo(a.x*d,a.y*d)
  c.lineWidth=3;c.strokeStyle='#ffcf80';c.stroke()
  dot(p,9,'#ffac60');dot(me,7,'#63eeff')
  let n=places[k]||outside[k],b=blank(panel)
  div(b,'mint',n+'  ·  '+Math.ceil(route.length*.5)+' м')
  let row=div(b,'row')
  btn(row,'Отметить',()=>track({type:'map',key:k}),'primary','pin')
  btn(row,'Поехать',()=>{
   s.minute+=8;s.pin=s.pin?.type==='map'?null:s.pin
   travel('city',{x:p.x,y:p.y+(places[k]?16:0)});toast(n)
  },'','go').disabled=!!enemy||!(seen||!places[k]||s.slot!=='story')
  para(b,'Бирюзовый — ты, оранжевый — цель. Быстрый проезд доступен к знакомым зданиям и уличным остановкам.','muted mini')
  for(let node of list.querySelectorAll('button'))node.classList.toggle('on',node.dataset.k===k)
 }
 if(s.pin)btn(list,'Снять метку',()=>track(null),'','close')
 if(active)btn(list,'К заданию',()=>{resume();autoGo()},'primary','go')
 for(let [i,name] of [...areas,'На улице'].entries()){
  div(list,'kicker',name)
  for(let k of (i===5?Object.keys(outside):ids.slice(i*6,i*6+6))){
   let b=btn(list,places[k]||outside[k],()=>chooseMap(k));b.dataset.k=k
  }
 }
 canvas.onclick=e=>{
  let a=canvas.getBoundingClientRect(),p=turned?{x:(e.clientY-a.top)*m.canvas.width/a.height,y:(a.right-e.clientX)*m.canvas.height/a.width}:{x:(e.clientX-a.left)*m.canvas.width/a.width,y:(e.clientY-a.top)*m.canvas.height/a.height}
  chooseMap(Object.keys(m.points).sort((i,j)=>dist(p,m.points[i])-dist(p,m.points[j]))[0])
 }
 chooseMap(selected)
}

function cameraApp(mandatory=false){
 if(mode==='talk')cinematic=null
 sel='photo';paintWorld(0)
 let a=panel(mandatory?'Снимок для атласа':'Камера','Объектив Элины   /   '+stamp(),resume,'wide'),row=div(a,'camera')
 let frame=el(div(row,'finder'),'canvas')
 frame.width=screen2.width;frame.height=screen2.height
 let ctx=frame.getContext('2d');ctx.drawImage(screen2,0,0)
 let settings=div(row,'stack'),title=div(settings,'kicker',where(s.loc)),index=0
 let filters=['Оригинал','Монохром','Негатив']
 function show(){
  ctx.filter=['none','grayscale(1)','invert(1)'][index];ctx.drawImage(screen2,0,0);ctx.filter='none'
  title.textContent=where(s.loc)+'   /   '+filters[index]
 }
 show()
 if(mandatory)para(settings,'Закрепи улику в альбоме.','muted')
 btn(settings,'Снять',()=>{
  let thumb=document.createElement('canvas');thumb.width=384;thumb.height=Math.round(384*frame.height/frame.width);let k=thumb.getContext('2d');k.imageSmoothingEnabled=false;k.drawImage(frame,0,0,thumb.width,thumb.height)
  let caption=where(s.loc)+'  ·  '+layers[s.layer]+'  ·  '+stamp()
  s.photos.push({url:thumb.toDataURL('image/jpeg',.76),caption});let albums=s.photos
  if(albums.length>12)albums.shift()
  photoFlash=.85;tone(1000,.065,.13,70);vibrate()
  if(mandatory){s.shotOK=true;save();taskFlow(quest())}
  else{save();resume();toast('Снимок сохранён · Галерея')}
 },'primary','cam')
 btn(settings,'Фильтр',()=>{index=(index+1)%3;show()},'','wave')
 btn(settings,'Закрыть',resume,'','close')
}
function collection(page=0){
 let a=panel('Коллекция','Атлас Новериса',home,'wide')
 let tabs=div(a,'row')
 ;['Сцены','Финалы','Тайники','Аномалии'].forEach((v,i)=>btn(tabs,v,()=>collection(i),page===i?'on':''))
 let b=div(a,'stack');b.style.marginTop='10px'
 if(page===0){
  let list=div(b,'grid')
  Novel.forEach((ch,i)=>ch.steps.forEach((step,j)=>{
   if(!step.film)return
   let open=profile.films.includes(i+'-'+j)
   btn(list,open?step.goal:'Не открыто',()=>{
    let data=read('story')
    s=data||{choices:{},visits:[],gone:{},slot:'story',outfit:0,layer:0,minute:650,weather:'clear'}
    s.replay=true;s.loc=step.loc;s.ch=i;s.step=j;s.layer=step.layer||0;map=step.loc==='city'?getCity():prepare(Inside(step.loc))
    let a=map.safe(map.points[step.at]);s.x=a.x;s.y=a.y;s.dir='down';snapView=true;enemy=null;hiddenIn=false
    say(step.lines,()=>{s=null;map=null;collection()},true,step.at,ch.title)
   },'filmcell','reel','Глава '+num(i+1)+'  /  '+ch.title).disabled=!open
  }))
 }else if(page===1){
  endings.forEach(([title,desc,lines],i)=>{
   let p=div(b,'block'),ok=profile.endings.includes(i);el(p,'h3','',ok?title:'Финал '+(i+1)+'   ·   Не открыт')
   if(ok)for(let l of lines){let [n,t]=splitLine(expand(l,{cup:profile.cup}));para(p,n?n+' — '+t:t)}
  })
 }else{
  let id=page===2?'secrets':'events',arr=Extras[id]
  div(b,'tag','Найдено '+profile[id].length+' / '+arr.length)
  for(let i of profile[id]){let v=arr[i],row=div(b,'block');div(row,'tag',places[v.loc]);el(row,'h3','',v.title);para(row,v.text||v.txt)}
  if(!profile[id].length)para(b,'Исследуй город в любом режиме. Здесь останутся все находки.')
 }
}

