from preview import *
ev("newGame('story',true,false);resume();save()")
p.reload()
print(ev("loadGame(read('story'));[s.loc,s.step,mode]"))
print(ev("""()=>{
let skipped=0;
for(let i=0;i<800&&!s.finale;i++){
let a=quest()
if(mode==='play'){
 if(s.loc!==a.loc)travel(a.loc,'spawn')
 if(a.layer!=null)s.layer=a.layer
 let pt=map.points[a.at]
 if(dist(s,pt)>22){let route=map.route(s,pt,19);if(!route.length)return ['no route',a];Object.assign(s,route.at(-1))}
 interact(a.at)
 if(mode==='play')return ['blocked',a,dist(s,pt)]
}else if(mode==='talk')endTalk()
else if(mode==='puzzle'){Puzzles.close();skipped++;afterTask(a)}
else if(mode==='pop'){
 let b=$('pop').querySelector('.body .primary')||$('pop').querySelectorAll('.body .stack button')[a.quiz&&!s.quizOK?a.quiz.correct:0]
 if(!b)return [mode,a,$('pop').innerText];b.click()
}else return [mode,a]
}
return [s.ch,s.history.length,s.finale,skipped,mode,s.photos.length,read('story').history.length]
}"""))
assert ev('s.finale && s.history.length===118 && read("story").history.length===118') and not errors
print('errors',len(errors))
br.close()
pw.stop()
