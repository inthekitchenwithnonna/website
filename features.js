/* Nonna site features: recipe search/categories, recipe box, ratings, upcoming episodes, forms */
(function(){
  "use strict";
  var SHOW=4,STEP=4;
  function $(s,r){return (r||document).querySelector(s)}
  function $$(s,r){return [].slice.call((r||document).querySelectorAll(s))}
  function load(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
  function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}

  /* ---------- Recipes: saved box + ratings ---------- */
  var box=load("nonnaRecipeBox",[]);if(!Array.isArray(box))box=[];
  var ratings=load("nonnaRatings",{});if(!ratings||typeof ratings!=="object")ratings={};
  var sec=$("#recipes");
  var cards=sec?$$(".recipe-feature",sec):[];
  var state={q:"",cat:"all",shown:SHOW};

  function names(){var o={};cards.forEach(function(c){var h=$("h3",c);o[c.getAttribute("data-id")]=h?h.textContent:""});return o}
  var NAMES=names();

  function paintSave(){
    $$(".save-btn").forEach(function(b){
      var on=box.indexOf(b.getAttribute("data-save"))>-1;
      b.setAttribute("aria-pressed",on);
      var h=$(".heart",b),l=$(".lbl",b);
      if(h)h.textContent=on?"♥":"♡";
      if(l)l.textContent=on?"Saved":"Save";
      var nm=NAMES[b.getAttribute("data-save")]||"recipe";
      b.setAttribute("aria-label",(on?"Remove from recipe box: ":"Save to recipe box: ")+nm);
    });
    var n=$(".box-count");if(n)n.textContent=box.length;
  }
  function paintStars(){
    $$(".stars").forEach(function(g){
      var r=ratings[g.getAttribute("data-rate")]||0;
      $$(".star",g).forEach(function(s){
        var v=+s.getAttribute("data-star");
        s.setAttribute("aria-pressed",v===r);
        s.classList.toggle("on",v<=r);
      });
    });
  }
  document.addEventListener("click",function(e){
    var b=e.target.closest?e.target.closest(".save-btn"):null;
    if(b){
      var id=b.getAttribute("data-save"),i=box.indexOf(id);
      if(i>-1)box.splice(i,1);else box.push(id);
      save("nonnaRecipeBox",box);paintSave();
      if(state.cat==="saved")apply();
      return;
    }
    var st=e.target.closest?e.target.closest(".star"):null;
    if(st){
      var g=st.parentNode,rid=g.getAttribute("data-rate"),v=+st.getAttribute("data-star");
      if(ratings[rid]===v)delete ratings[rid];else ratings[rid]=v;
      save("nonnaRatings",ratings);paintStars();
    }
  });

  /* ---------- Recipes: search + categories + load more ---------- */
  var input=$("#recipe-search"),status=$("#recipe-status"),empty=$("#recipe-empty"),more=$("#load-more-recipes");
  var chips=$$(".chip");
  function hay(c){return (c.textContent+" "+(c.getAttribute("data-keywords")||"")+" "+(c.getAttribute("data-cats")||"")).toLowerCase()}
  var HAY=cards.map(hay);
  function matches(c,i){
    if(state.cat==="saved"){if(box.indexOf(c.getAttribute("data-id"))<0)return false}
    else if(state.cat!=="all"){if((c.getAttribute("data-cats")||"").split(",").indexOf(state.cat)<0)return false}
    var toks=state.q.toLowerCase().split(/\s+/).filter(Boolean);
    for(var k=0;k<toks.length;k++){if(HAY[i].indexOf(toks[k])<0)return false}
    return true;
  }
  function apply(){
    var filtering=state.q.trim()!==""||state.cat!=="all";
    var hits=0;
    cards.forEach(function(c,i){
      var ok=matches(c,i);
      c.classList.toggle("is-filtered",!ok);
      var collapsed=false;
      if(ok){hits++;if(!filtering&&hits>state.shown)collapsed=true}
      c.classList.toggle("is-collapsed",collapsed);
    });
    if(more){
      if(filtering||cards.length<=SHOW){more.hidden=true}
      else{more.hidden=false;more.textContent=state.shown>=cards.length?"Show fewer recipes":"Load more recipes";more.setAttribute("aria-expanded",state.shown>=cards.length)}
    }
    if(empty){
      empty.hidden=hits>0;
      if(hits===0){
        empty.textContent=state.cat==="saved"&&!state.q?"Your recipe box is empty. Tap “Save” on any recipe to add it here."
          :"No recipes match yet. Try another word or category.";
      }
    }
    if(status){status.textContent=filtering?(hits+" recipe"+(hits===1?"":"s")+" found"):""}
  }
  if(input)input.addEventListener("input",function(){state.q=input.value;apply()});
  chips.forEach(function(ch){ch.addEventListener("click",function(){
    state.cat=ch.getAttribute("data-cat");
    chips.forEach(function(x){x.setAttribute("aria-pressed",x===ch)});
    apply();
  })});
  if(more)more.addEventListener("click",function(){
    if(state.shown>=cards.length){state.shown=SHOW;apply();sec.scrollIntoView({behavior:"smooth"})}
    else{state.shown+=STEP;apply()}
  });
  paintSave();paintStars();apply();

  /* ---------- Upcoming episodes ---------- */
  var list=$("#upcoming-list"),uEmpty=$("#upcoming-empty");
  if(list){
    var items=$$(".upcoming-item",list).filter(function(li){return !isNaN(new Date(li.getAttribute("data-target")).getTime())});
    if(items.length){
      if(uEmpty)uEmpty.hidden=true;
      items.sort(function(a,b){return new Date(a.getAttribute("data-target"))-new Date(b.getAttribute("data-target"))});
      items.forEach(function(li){list.appendChild(li)});
      var pad=function(n){return n<10?"0"+n:""+n};
      var tick=function(){
        var live=false;
        items.forEach(function(li){
          var t=new Date(li.getAttribute("data-target")),d=t-Date.now();
          if(!li.getAttribute("data-built")){
            li.setAttribute("data-built","1");
            li.innerHTML='<div class="up-info"><strong></strong><span class="up-date"></span></div><div class="up-count" role="timer"></div>';
            $("strong",li).textContent=li.getAttribute("data-title")||"New episode";
            var opts={weekday:"long",month:"long",day:"numeric",hour:"numeric",minute:"2-digit",timeZone:"America/Chicago",timeZoneName:"short"};
            $(".up-date",li).textContent=(li.getAttribute("data-label")||"Premieres")+" "+t.toLocaleString("en-US",opts);
          }
          var c=$(".up-count",li);
          if(d<=0){c.textContent="Out now!";li.classList.add("is-live")}
          else{live=true;var s=Math.floor(d/1000),dd=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),ss=s%60;c.textContent=(dd>0?dd+"d ":"")+pad(h)+"h "+pad(m)+"m "+pad(ss)+"s"}
        });
        if(live)setTimeout(tick,1000-Date.now()%1000);
      };
      tick();
    }
  }

  /* ---------- Forms (Ask Nonna / Request a Recipe) ---------- */
  var ENDPOINT="https://formsubmit.co/ajax/info@nonnajoyce.com";
  $$(".nonna-form").forEach(function(f){
    f.addEventListener("submit",function(e){
      e.preventDefault();
      var msg=$(".form-msg",f),btn=$("button[type=submit]",f);
      msg.className="form-msg";
      var bad=$$("[required]",f).filter(function(i){return !i.value.trim()});
      var em=$("input[type=email]",f);
      if(bad.length){msg.textContent="Please fill in the required fields.";msg.classList.add("err");bad[0].focus();return}
      if(em&&em.value&&!em.checkValidity()){msg.textContent="That email address doesn’t look right.";msg.classList.add("err");em.focus();return}
      if($("[name=_honey]",f).value){return}
      var data={_subject:f.getAttribute("data-subject"),_template:"table",_captcha:"false"};
      $$("input,textarea",f).forEach(function(i){if(i.name&&i.name!=="_honey"&&i.value.trim())data[i.name]=i.value.trim()});
      btn.disabled=true;msg.textContent="Sending…";
      fetch(ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(data)})
        .then(function(r){if(!r.ok)throw new Error("bad");return r.json()})
        .then(function(j){if(j&&(j.success===true||j.success==="true")){f.reset();msg.textContent="Thank you! Your message was sent to Nonna.";msg.classList.add("ok")}else{throw new Error("bad")}})
        .catch(function(){msg.textContent="";msg.classList.add("err");msg.appendChild(document.createTextNode("Sorry, that didn’t send. Please email "));var a=document.createElement("a");a.href="mailto:info@nonnajoyce.com";a.textContent="info@nonnajoyce.com";msg.appendChild(a);msg.appendChild(document.createTextNode("."))})
        .then(function(){btn.disabled=false});
    });
  });
})();
