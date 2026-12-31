/* New Year's celebration overlay: fireworks, then Nonna's message, with a close button */
(function(){
  "use strict";
  var KEY="nyClosed2027";
  var force=/[?&]ny\b/.test(location.search);
  if(!force&&Date.now()>=Date.parse("2027-01-04T00:00:00-06:00"))return;
  try{if(!force&&sessionStorage.getItem(KEY))return}catch(e){}
  var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  var prevFocus=document.activeElement;

  var ov=document.createElement("div");
  ov.id="ny-overlay";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-labelledby","ny-title");
  ov.innerHTML='<canvas id="ny-canvas" aria-hidden="true"></canvas>'+
    '<button type="button" class="ny-close" aria-label="Close and enter the site"><span aria-hidden="true">✕</span> Close</button>'+
    '<div class="ny-card" id="ny-card"><div class="ny-inner"><img class="ny-hat" src="ny-hat.webp" alt="" width="330" height="100">'+
    '<h2 id="ny-title">Happy New Year!</h2>'+
    '<p>Thank you for all the wonderful memories we made together in 2026.<br>Here’s to more time around the table in 2027!</p>'+
    '<p class="ny-love">With all my love,</p><img class="ny-sign" src="ny-signature.webp" alt="Nonna Joyce" width="320" height="115">'+
    '<button type="button" class="ny-enter">Enter the kitchen</button></div></div>';
  document.body.appendChild(ov);
  document.documentElement.classList.add("ny-open");
  var closeBtn=ov.querySelector(".ny-close"),enterBtn=ov.querySelector(".ny-enter"),card=ov.querySelector("#ny-card");
  var raf=0,closed=false,timers=[];

  function close(){
    if(closed)return;closed=true;
    cancelAnimationFrame(raf);timers.forEach(clearTimeout);
    try{sessionStorage.setItem(KEY,"1")}catch(e){}
    ov.classList.add("ny-out");
    setTimeout(function(){ov.remove();document.documentElement.classList.remove("ny-open");
      if(prevFocus&&prevFocus.focus&&document.contains(prevFocus))try{prevFocus.focus()}catch(e){}},450);
  }
  closeBtn.addEventListener("click",close);enterBtn.addEventListener("click",close);
  document.addEventListener("keydown",function(e){
    if(closed)return;
    if(e.key==="Escape"){close();return}
    if(e.key==="Tab"){
      var f=[closeBtn];if(card.classList.contains("show"))f.push(enterBtn);
      var i=f.indexOf(document.activeElement);
      if(e.shiftKey){if(i<=0){f[f.length-1].focus();e.preventDefault()}}
      else if(i===f.length-1||i<0){f[0].focus();e.preventDefault()}
    }
  });
  closeBtn.focus();

  function showCard(){card.classList.add("show");if(!closed)enterBtn.focus({preventScroll:true})}
  if(reduce){ov.classList.add("ny-calm");showCard();return}

  /* ---------- fireworks + confetti ---------- */
  var cv=ov.querySelector("#ny-canvas"),ctx=cv.getContext("2d");
  var W=0,H=0,dpr=Math.min(window.devicePixelRatio||1,2);
  function size(){W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+"px";cv.style.height=H+"px";ctx.setTransform(dpr,0,0,dpr,0,0)}
  size();addEventListener("resize",size);
  var COL=["#f5b52e","#ffd36b","#ffe9a8","#5b6cff","#8fa0ff","#ffffff","#ff9f43"];
  var rockets=[],sparks=[],confetti=[],stars=[];
  function r(a,b){return a+Math.random()*(b-a)}
  function pick(a){return a[Math.floor(Math.random()*a.length)]}
  var small=W<600,MAXS=small?380:700;
  for(var i=0;i<(small?40:80);i++)stars.push({x:r(0,1),y:r(0,.7),s:r(.4,1.6),p:r(0,6.3)});
  function launch(x){rockets.push({x:x||r(W*.15,W*.85),y:H+10,vy:-r(H*.012,H*.016)-6,ty:r(H*.15,H*.5),c:pick(COL)})}
  function burst(x,y,c){
    var n=small?46:74,two=Math.random()<.5,c2=pick(COL),kind=Math.random();
    for(var i=0;i<n&&sparks.length<MAXS;i++){
      var a=i/n*6.283+r(-.05,.05),sp=kind<.3?r(2.2,2.8):r(1.2,4.2);
      sparks.push({x:x,y:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:1,d:r(.008,.016),c:two&&i%2?c2:c,w:r(1.2,2.4)});
    }
  }
  function conf(n){for(var i=0;i<n;i++)confetti.push({x:r(0,W),y:r(-H*.3,-10),vx:r(-.6,.6),vy:r(1.2,3),w:r(5,10),h:r(8,16),a:r(0,6.3),va:r(-.12,.12),c:pick(COL),sway:r(0,6.3)})}
  var t0=performance.now(),last=t0,nextLaunch=0,cardShown=false,confStarted=false,tw=0;
  function frame(now){
    if(closed)return;
    var t=now-t0,dt=Math.min(32,now-last)/16.67;last=now;tw+=.03;
    ctx.globalCompositeOperation="destination-out";ctx.fillStyle="rgba(0,0,0,.22)";ctx.fillRect(0,0,W,H);
    ctx.globalCompositeOperation="source-over";
    for(var i=0;i<stars.length;i++){var s=stars[i];ctx.globalAlpha=.35+.35*Math.sin(tw+s.p);ctx.fillStyle="#fff";ctx.fillRect(s.x*W,s.y*H,s.s,s.s)}
    ctx.globalAlpha=1;
    var rate=t<4200?260:(cardShown?900:600);
    if(t>=nextLaunch){launch(t<500?W/2:0);nextLaunch=t+r(rate*.5,rate*1.2);if(t<2500&&Math.random()<.5)launch()}
    for(var k=rockets.length-1;k>=0;k--){
      var ro=rockets[k];ro.y+=ro.vy*dt;ro.vy*=.985;
      ctx.fillStyle="#ffe9a8";ctx.beginPath();ctx.arc(ro.x,ro.y,2,0,6.283);ctx.fill();
      if(ro.y<=ro.ty||ro.vy>-2.2){burst(ro.x,ro.y,ro.c);rockets.splice(k,1)}
    }
    for(var j=sparks.length-1;j>=0;j--){
      var p=sparks[j];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.035*dt;p.vx*=.992;p.life-=p.d*dt;
      if(p.life<=0){sparks.splice(j,1);continue}
      ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.w*(.5+p.life*.5),0,6.283);ctx.fill();
    }
    ctx.globalAlpha=1;
    if(t>3600&&!confStarted){confStarted=true;conf(small?40:80)}
    if(confStarted&&confetti.length<(small?60:120)&&Math.random()<.35)conf(1);
    for(var q=confetti.length-1;q>=0;q--){
      var c=confetti[q];c.y+=c.vy*dt;c.sway+=.04*dt;c.x+=(c.vx+Math.sin(c.sway)*.8)*dt;c.a+=c.va*dt;
      if(c.y>H+20){confetti.splice(q,1);continue}
      ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.a);ctx.fillStyle=c.c;ctx.globalAlpha=.95;ctx.fillRect(-c.w/2,-c.h/2,c.w,c.h*Math.abs(Math.cos(c.a*.7)+.2));ctx.restore();
    }
    raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);
  timers.push(setTimeout(function(){cardShown=true;showCard()},4200));
  document.addEventListener("visibilitychange",function(){last=performance.now()});
})();
