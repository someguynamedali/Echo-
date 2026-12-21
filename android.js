'use strict';
function echoBack(){
 if(mode==='home')return false;
 if(mode==='play')pause();
 else if(mode==='modal'&&returnTo)returnTo();
 else if(mode==='film'&&cut&&!cut.waiting)toggleMovie();
 return true
}
function echoSuspend(){
 resetInput();quiet();
 if(mode==='play')pause();
 if(mode==='film'&&cut&&!cut.waiting&&!cut.paused)toggleMovie();
 if(audio&&audio.state==='running')audio.suspend().catch(()=>{})
}
function echoWake(){
 settingsApply();
 if(audio&&audio.state==='suspended')audio.resume().catch(()=>{})
}
function impact(strong){
 if(cfg.haptics!==false&&!reduceMotion.matches&&window.EchoTouch)window.EchoTouch.impact(!!strong)
}
