'use strict';
const hospital={rooms:names.slice(),props:props.slice(),walls:walls.slice(),doors:doors.slice(),links:links.slice()};
const cpKey='veil.ep2.1',bonusKey='veil.731';
let loadedArea='',stepGuide=null,echoLeft=20,lastFake=-10,sneaking=false,decoyUntil=0;
const zone=()=>areas[s.zone];
function saveCampaign(){
 if(!s)return;
 let {photos,...progress}=s;
 if(!write(s.zone===7?bonusKey:cpKey,progress))toast('Не удалось сохранить игру на этом устройстве',5)
}
function readCampaign(){
 let old=read(cpKey)||read(storeKey);
 if(!old||!old.found||!old.visited||!Number.isFinite(old.x)||old.x<0||old.x>=1440||old.y<0||old.y>=960)return null;
 return old
}
function chooseLevel(){
 modal('VEIL  /  06 глав','Выбери сложность','<p>Сложность можно изменить во время игры. Таймера прохождения нет.</p>',home);
 for(let [key,txt] of [['story','История · спокойное исследование'],['normal','Обычная · патрули и погони'],['night','Кошмар · усиленная охрана']])
  btn(txt,()=>{performanceMode=key;write('veil.level',key);start()},'wide '+(key==='story'?'primary':''))
}
function campaignHome(){
 $('home').inert=false;$('home').hidden=false;$('shade').hidden=hud.hidden=cinema.hidden=true;
 mode='home';resetInput();quiet();cut=null;
 let data=readCampaign(),node=$('nav');node.innerHTML='';
 let oldEnding=data?.ended&&data.v===1;
 let ch=oldEnding?2:chapterId(data?.zone||0);
 $('epName').textContent=oldEnding?'Мёртвый город':areas[data?.zone||0]?.title||'Пробуждение';
 $('chapter').textContent='Глава 0'+ch;
 if(data)btn(data.ending?'К финалу':oldEnding?'В город':'Продолжить',()=>start(data),'primary','play',node);
 btn('Новая игра',()=>{
  if(!data){chooseLevel();return}
  modal('Новая игра','Начать заново?','<p>При выборе сложности текущее прохождение заменится новым. Галерея останется.</p>',home);
  btn('Выбрать сложность',chooseLevel,'wide primary');btn('Отмена',home,'wide')
 },data?'':'primary',data?'plus':'play',node);
 btn('Кинозал',gallery,'','reel',node);
 $('gearHome').onclick=()=>options(home);$('helpHome').onclick=()=>help(home);
 const bonus=$('bonus');bonus.hidden=![19,20,21,22].some(k=>unlocked[k]);bonus.onclick=bonusStart
}
function bonusStart(){
 let old=read(bonusKey);
 if(old&&!old.bonusEnd)start(old);
 else start({zone:7,newBonus:true})
}
function setupCampaign(data){
 enterLandscape();
 let oldEnding=data?.v===1&&data.ended;
 s=Object.assign({x:720,y:852,phase:0,lamp:false,energy:100,charge:100,time:0,found:{},visited:{7:true},
  boards:{},texts:[],choices:{},zone:0,photos:[],craft:{},files:{},board:{},scanned:{},uv:false},data||{});
 s.v=2;s.ended=false;stepGuide=null;
 const photoKey=s.zone===7?'veil.photos.731':'veil.photos.732';
 if(!data||s.newBonus)write(photoKey,[]);else s.photos=read(photoKey)||[];
 if(oldEnding){s.zone=2;s.files[1]=true;s.visited={7:true};s.x=720;s.y=838;s.phase=0;s.legacy=true}
 if(s.ending&&s.pending===undefined)delete s.ending;
 let intro=!data||oldEnding||s.newBonus;delete s.newBonus;
 if(intro)s.pending=zone().opening;
 if(s.zone&&!s.files[s.zone]){s.files[s.zone]=true;s.texts.push(zone().intro)}
 rebuildZone();
 save();
 if(s.pending!==undefined){
  const id=s.pending;
  movie(id,id===0?introHospital:id>=19&&id<=22?()=>epilogue(id):id===24?bonusDone:resume)
 }else toast('Глава '+chapterId(s.zone)+' · '+zone().place,2)
}
function introHospital(){
 modal('VEIL  /  03:17:42','Палата 073','<p>В коридоре звонит телефон. На запястье выведено «Алекс, 072».</p><p>Иди за золотой стрелкой к стойке. '+(touch?'Слева стик, справа кнопки действия и смены мира.':'Используй WASD или стрелки. Нажми E у стойки, Q для смены мира.')+'</p><p>В телефоне есть карта, улики и подсказки. Игра сохраняется автоматически.</p>',null);
 btn('Встать',resume,'wide primary')
}
function enterZone(z){
 s.zone=z;s.x=720;s.y=850;s.phase=0;s.lamp=false;s.energy=s.charge=100;
 s.visited={7:true};s.cell=null;stepGuide=null;s.files[z]=true;if(s.texts.at(-1)!==zone().intro)s.texts.push(zone().intro);
 rebuildZone();movie(zone().opening)
}
function buildDistrict(){
 const z=s.zone,a=zone();
 names.splice(0,9,...a.rooms);
 links.length=walls.length=doors.length=props.length=0;
 if(!s.cell){
  links.push(...hospital.links);
  if(z%2===0)links.push([3,6],[5,8]);
  if(z===2||z===5)links.push([0,1],[1,2]);
  if(z===3||z===6)links.push([0,1],[5,8]);
  if(z===4||z===7)links.push([1,2]);
  let seen=new Set();for(let i=links.length-1;i>=0;i--){let k=links[i].join('-');if(seen.has(k))links.splice(i,1);else seen.add(k)}
 }
 createWalls();
 if(s.cell){
  names[7]=a.side[s.cell-1][0];
  placeNode(7,'case',111,120,54,31,'hiddenCase','Просмотреть свидетельство',-1,{act:'evidence'});
  placeNode(7,'monitor',354,119,81,37,'returnDoor','Выйти из тайника',-1,{act:'return'});
  for(let x of [90,163,312,385])cabinet(7,x,278);
  return
 }
 let flip=z===4&&s.found[puzzleId(4,1)];
 const mapping=flip?[2,1,0,3,4,5,8,7,6]:[0,1,2,3,4,5,6,7,8];
 names.splice(0,9,...mapping.map(i=>a.rooms[i]));
 const spots=[[105,114],[362,265],[362,114],[105,265],[240,109],[240,265]];
 let slots=Array(9).fill(0);
 function put(room,type,id,label,phase,kind,info){
  let r=mapping[room],i=slots[r]++,spot=spots[(i<4?(i+room+z)%4:i)],x=spot[0],y=spot[1];
  let size={case:[48,26],monitor:[86,40],desk:[90,37],panel:[68,38],core:[108,50],portal:[50,34],radio:[54,29]}[type];
  placeNode(r,type,x,y,...size,id,label,phase,{act:kind,info})
 }
 for(let q of a.jobs)put(q.r,['panel','monitor','radio','monitor','core'][q.index],q.id,q.title,q.p,'job',q);
 for(let q of a.jobs)q.clues.forEach((c,i)=>put(c.r,i?'case':'desk',c.id,c.title,c.p,'note',c));
 let sideRooms=[[0,0],[3,4],[4,8],[7,2],[8,6],[1,7],[3,5]][z];
 a.side.forEach((d,i)=>put(sideRooms[i],'portal','pass'+z+i,'Тайник · '+d[0],-1,'pass',i));
 put([0,7,8,1,1,1,1,0][z],'core','next',a.exit,-1,'next');
 for(let r=0;r<9;r++){
  if(r>=3&&r<6)locker(r,48);
  let pos=spots.slice(0,4).filter(([x,y])=>!props.some(p=>p.r===r&&Math.abs(p.x-ox(r)-x)<50&&Math.abs(p.y-oy(r)-y)<46));
  for(let [i,[x,y]] of pos.entries()){
   let type=(['','gurney','car','rail','sofa','pod','crystal','pod'][z]);
   if(i===0||i===1&&z!==2)prop(r,'',type,x,y,87,38);
   else if(i===1)plant(r,x,y)
  }
 }
}
function placeNode(r,type,x,y,w,h,id,label,phase,extra){
 Object.assign(prop(r,id,type,x,y,w,h,label,phase),extra)
}
function rebuildZone(){
 let id=s.zone+'-'+(s.cell||0)+'-'+(s.zone===4&&!!s.found[puzzleId(4,1)]);
 if(id!==loadedArea){
  for(let key of Object.keys(byId))delete byId[key];
  if(!s.zone){
   names.splice(0,9,...hospital.rooms);
   for(let [arr,v] of [[props,hospital.props],[links,hospital.links],[doors,hospital.doors],[walls,hospital.walls]])arr.splice(0,arr.length,...v);
   for(let p of props)if(p.id)byId[p.id]=p
  }else buildDistrict();
  scenery();backReady=true;loadedArea=id
 }
 near=null;flash=0;exhaust=hiding=sneaking=false;facing={x:0,y:-1};oldRoom=area(s.x,s.y);echoLeft=20;
 if(blocked(s.x,s.y)){s.x=720;s.y=850}
 spawn();fx.reset();decoyUntil=0;lastFake=t;
 $('home').hidden=true;hud.hidden=false;$('toast').textContent='';$('danger').textContent='';$('sneak').classList.remove('active');
 resume();draw()
}
function objective(){
 if(!s.zone)return hospitalTarget();
 let a=zone(),q=a.jobs.find(q=>!s.found[q.id]);
 let tag=(id,msg)=>({key:id,msg,a:byId[id],phase:byId[id]?.phase??-1});
 if(s.cell)return s.found['side'+s.zone+(s.cell-1)]?tag('returnDoor','Вернись из тайника'):tag('hiddenCase','Изучи свидетельство');
 if(stepGuide&&byId[stepGuide]&&!s.found['side'+stepGuide.slice(4)])return tag(stepGuide,'Проверь тайник камерой телефона');
 if(!q)return tag('next',s.files[6]&&s.zone<6?'Вернуться в ядро':a.exit);
 let clue=q.clues.find(c=>!s.found[c.id]);
 if(clue)return tag(clue.id,'Найди улику «'+clue.title+'»');
 if(q.index===1&&!s.craft[s.zone])return tag(q.id,'Соедини предметы в инвентаре');
 if(q.index===3&&!s.board[s.zone])return tag(q.id,'Свяжи улики на доске в телефоне');
 return tag(q.id,'Реши задачу «'+q.title+'»')
}
function phaseChange(p){
 if(mode!=='play')return;
 if(hiding){toast('Сначала выйди из шкафа');return}
 s.phase=p;echoLeft=20;flash=reduceMotion.matches?0:.18;fx.echoTime=t;fx.burst(s.x,s.y-20,3,16);
 sound(p?180:650,.7,.21,p?680:132);refresh();save()
}
function activeJob(){return zone().jobs.find(q=>!s.found[q.id])}
function districtAction(a){
 const z=s.zone,info=a.info;
 if(a.act==='note'){record(a.id);return}
 if(a.act==='job'){
  if(s.found[a.id]){record(a.id);return}
  let q=activeJob();
  if(q!==info){toast('Сначала · '+q.title);return}
  let miss=q.clues.find(c=>!s.found[c.id]);
  if(miss){toast('Нет улики «'+miss.title+'»');return}
  if(q.index===1&&!s.craft[z]){inventory();return}
  if(q.index===3&&!s.board[z]){board();return}
  minigame(q);return
 }
 if(a.act==='pass'){
  if(!s.scanned[a.id]){
   modal('След памяти','За стеной','<p>На полу выцветшая краска. Посмотри через камеру телефона в УФ-режиме.</p>');
   btn('Открыть камеру',camera,'wide primary');return
  }
  s.lastSpot=[s.x,s.y,s.phase];s.cell=info+1;s.x=720;s.y=850;s.phase=0;rebuildZone();save();return
 }
 if(a.act==='return'){leaveCell();return}
 if(a.act==='evidence'){sideQuestion();return}
 if(a.act==='next'){
  if(activeJob()){toast('Осталось узлов · '+zone().jobs.filter(q=>!s.found[q.id]).length);return}
  if(z===6){lastChoice();return}
  if(s.files[6]&&z<6){travel(6);toast('Возвращение в ядро');return}
  if(z===7){movie(24,bonusDone);return}
  let sc=[0,1].filter(i=>!s.found['side'+z+i]).length;
  modal(chapterName(z),zone().exit,'<p>Всё готово. '+(sc?'Осталось тайников · '+sc+'. Вернуться за уликами можно из ядра.':'Все свидетельства сохранены.')+'</p>');
  btn('Продолжить путь',()=>enterZone(z+1),'wide primary');btn('Ещё осмотреться',resume,'wide')
 }
}
function leaveCell(){
 [s.x,s.y,s.phase]=s.lastSpot;s.cell=null;stepGuide=null;rebuildZone();save()
}
const filmTriggers={1:{},2:{1:5,4:6},3:{3:8,4:9},4:{1:11,3:12},5:{2:14,4:15},6:{2:17,4:18},7:{}};
function completeJob(q){
 collect(q.id);
 if(s.zone===4&&q.index===1){
  s.x=720;s.y=850;rebuildZone();s.texts.push('Пустота отразила верхний и нижний этажи. Карта обновлена.');save()
 }
 let filmID=filmTriggers[s.zone][q.index];
 if(filmID!==undefined){movie(filmID,()=>record(q.id));return}
 record(q.id)
}
function sideQuestion(){
 let i=s.cell-1,key='side'+s.zone+i,d=zone().side[i];
 if(s.found[key]){record(key);return}
 modal('Свидетельство · '+s.zone+'.'+(i+1),d[0],'<p>'+d[1]+'</p><strong>'+d[2]+'</strong><p id="sideTip"></p>');
 for(let j of ((i+s.zone)%2?[3,4]:[4,3]))btn(d[j],()=>{
  if(j===3){motif();stepGuide=null;record(key)}else{$('sideTip').textContent='Сверься с журналом и попробуй ещё раз.';sound(115)}
 },'wide')
}
function evidenceCount(){return Object.keys(s.found).filter(k=>/^side\d\d$/.test(k)).length}
function lastChoice(){
 let count=evidenceCount();
 modal('03:17:43  /  Ядро','Последнее слово','<p>Каждый голос ждёт ответа. Свидетельств · '+count+' из 12.</p><p>После финала можно вернуться к этому решению.</p>');
 for(let [i,text] of ['Забвение · стереть запись','Вечность · остаться в VEIL','Цикл · начать отсчёт заново','Свобода · дать слово всем'].entries()){
  if(i===3&&count<12)continue;
  btn(text,()=>{s.ending=19+i;movie(19+i,()=>epilogue(19+i))},i===3?'wide primary':'wide')
 }
 if(count<12)btn('Найти остальные свидетельства',secrets,'wide primary');
 btn('Вернуться',resume,'wide')
}
function epilogue(id){
 hud.hidden=true;$('home').hidden=false;s.ending=id;delete s.pending;save();
 modal('Финал '+(id-18)+' из 4 · '+Math.floor(s.time/60)+' мин в движении',reels[id][0],'<p>Найдено свидетельств · '+evidenceCount()+' / 12</p><p>Теперь можно увидеть эту ночь глазами 071. Основное сохранение останется в ядре.</p>',home);
 btn('Попытка №731',bonusStart,'wide primary');btn('Главное меню',home,'wide')
}
function bonusDone(){
 s.bonusEnd=true;save();modal('Архив 071','Смена окончена','<p>Три следа оставлены. На другой стороне стекла Алекс делает первый шаг.</p>',home);
 btn('Главное меню',home,'wide primary')
}

