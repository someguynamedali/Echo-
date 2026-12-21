'use strict';
const stage=document.getElementById('stage');
const view={width:0,height:0,phone:false,turned:false};
function phoneViewport(){
 const small=Math.min(innerWidth,innerHeight),large=Math.max(innerWidth,innerHeight);
 return small<=600 && (matchMedia('(any-pointer:coarse)').matches ||
   navigator.maxTouchPoints>0 || (small<=480 && large<=1050))
}
function layoutStage(){
 view.phone=phoneViewport();
 view.turned=view.phone&&innerWidth<innerHeight;
 view.width=view.turned?innerHeight:innerWidth;
 view.height=view.turned?innerWidth:innerHeight;
 stage.classList.toggle('phone',view.phone);
 stage.classList.toggle('turned',view.turned);
 stage.classList.toggle('compact',view.phone&&view.height<345);
 stage.classList.toggle('short',view.phone&&view.height<292);
 stage.classList.toggle('narrow',view.phone&&view.width<610);
 stage.style.width=view.width+'px';
 stage.style.height=view.height+'px';
 stage.style.setProperty('--sh',view.height*.01+'px');
 stage.style.setProperty('--sw',view.width*.01+'px');
 if(view.phone&&!touch){touch=true;hud.classList.add('touch');near=null}
}
// Android owns window orientation and immersive mode.
function enterLandscape(){layoutStage()}
