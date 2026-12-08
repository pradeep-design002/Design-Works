// Scroll-spy: the active nav item expands into a pill
(function(){
  var links=[].slice.call(document.querySelectorAll('.tn-links a'));
  var map={};links.forEach(function(a){map[a.getAttribute('href').slice(1)]=a});if(map.projects)map.experience=map.projects;if(map.about)map.more=map.about;if(map.about)map.beyond=map.about;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(e.isIntersecting&&map[e.target.id]){links.forEach(function(a){a.removeAttribute('aria-current')});map[e.target.id].setAttribute('aria-current','true')}
  })},{rootMargin:'-45% 0px -50% 0px'});
  Object.keys(map).forEach(function(id){var s=document.getElementById(id);if(s)io.observe(s)});
})();
// Cursor tooltip over project cards (mouse only)
(function(){
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  var tip=document.getElementById('tip');
  document.querySelectorAll('.card').forEach(function(c){
    c.addEventListener('mouseenter',function(){tip.textContent=c.dataset.tip;tip.style.opacity=1});
    c.addEventListener('mouseleave',function(){tip.style.opacity=0});
    c.addEventListener('mousemove',function(e){tip.style.transform='translate('+(e.clientX+16)+'px,'+(e.clientY+16)+'px)'});
  });
})();

// Laptop: closed at first, opens as it scrolls into view
(function(){
  var lap=document.getElementById('laptop');if(!lap)return;
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function upd(){
    var sec=lap.closest('.xp'),r=sec.getBoundingClientRect(),vh=window.innerHeight;
    /* START: opening begins when the laptop sits 35% of the screen height below the center.
       HOLD: share of the pinned scroll used for opening; 1 means fully open exactly when the page moves on. Section height in CSS (.xp) sets the total length. */
    var START=-.06,HOLD=1,a=-START*vh,b=(sec.offsetHeight-vh)*HOLD;
    var p=still?1:Math.min(1,Math.max(0,(-r.top-a)/(b-a)));
    lap.style.setProperty('--open',p.toFixed(3));
  }
  addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
})();
// Hero: hover (mouse), focus (keyboard) or tap (touch) the head to turn it
(function(){
  var a=document.getElementById('heroArt');if(!a)return;var h=a.querySelector('.hot'),touch=false;
  function on(){a.classList.add('look')}function off(){a.classList.remove('look')}
  h.addEventListener('pointerdown',function(e){touch=e.pointerType!=='mouse'});
  h.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')on()});
  h.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')off()});
  h.addEventListener('focus',on);h.addEventListener('blur',off);
  /* click goes to About me; on touch, the first tap turns him around and a second tap goes */
  function goAbout(){var s=document.getElementById('about');if(s)scrollTo({top:s.getBoundingClientRect().top+scrollY-40,behavior:'smooth'})}
  h.addEventListener('click',function(){if(touch&&!a.classList.contains('look')){on();return}goAbout()});
  h.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();goAbout()}});
})();
// Hero shelf/desk items with data-go: click or Enter jumps to that section. For the laptop section it lands where the laptop is fully open.
(function(){
  document.querySelectorAll('.hero-art .prop[data-go]').forEach(function(el){
    function go(){
      var sec=document.getElementById(el.dataset.go);if(!sec)return;
      var y=sec.getBoundingClientRect().top+scrollY-40,pin=sec.querySelector('.in');
      if(sec.classList.contains('xp')&&pin&&getComputedStyle(pin).position==='sticky')y+=sec.offsetHeight-innerHeight;
      scrollTo({top:y,behavior:'smooth'});
    }
    el.addEventListener('click',go);
    el.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
  });
})();

// Work section: words light up one by one as you scroll (like the reference)
(function(){
  var sec=document.getElementById('experience');if(!sec)return;
  var words=[];
  [].forEach.call(sec.querySelectorAll('h2,.sub'),function(el){
    [].slice.call(el.childNodes).forEach(function(n){
      if(n.nodeType!==3)return;
      var f=document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(function(t){
        if(!t)return;
        if(/^\s+$/.test(t)){f.appendChild(document.createTextNode(t));return}
        var s=document.createElement('span');s.className='rw';s.textContent=t;f.appendChild(s);words.push(s);
      });
      el.replaceChild(f,n);
    });
  });
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){words.forEach(function(w){w.classList.add('on')});return}
  var head=sec.querySelector('h2'),ticking=false;
  function upd(){
    ticking=false;var vh=innerHeight,t=head.getBoundingClientRect().top;
    /* starts when the heading is 85% down the screen, finishes when it is 35% down */
    var p=Math.min(1,Math.max(0,(vh*.85-t)/(vh*.5)));
    var n=Math.round(p*words.length);
    words.forEach(function(w,i){w.classList.toggle('on',i<n)});
  }
  addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(upd)}},{passive:true});
  addEventListener('resize',upd);upd();
})();

// Recognition stack: the panels start as a normal queue (one under another, 96px apart). As you scroll, each one
// travels up with the page until it reaches its spot in the stack, then stays there while the next slides over it.
(function(){
  var sec=document.getElementById('appreciations');if(!sec)return;
  var track=sec.querySelector('.in'),ps=[].slice.call(sec.querySelectorAll('.stack .panel'));if(ps.length<2)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var GAP=28,QGAP=96,ticking=false,stage=sec.querySelector('.stage'),stack=sec.querySelector('.stack'),nat=[],hs=[];
  function size(){
    var h=0,y=0;nat=[];hs=[];
    ps.forEach(function(p){var ph=p.offsetHeight;hs.push(ph);nat.push(y);y+=ph+QGAP;h=Math.max(h,ph)});
    stack.style.height=(GAP*(ps.length-1)+h)+'px';
    var travel=nat[ps.length-1]-GAP*(ps.length-1);   /* scroll needed for the last panel to land */
    track.style.height=(stage.offsetHeight+travel+innerHeight*.08)+'px';
  }
  function upd(){
    ticking=false;var s=Math.max(0,-track.getBoundingClientRect().top);
    var ys=ps.map(function(p,i){return Math.max(i*GAP,nat[i]-s)});
    /* how far each panel has covered the one before it (0 = still in the queue, 1 = landed) */
    var cov=ps.map(function(p,i){return i===0?1:Math.min(1,Math.max(0,1-(ys[i]-i*GAP)/(hs[i-1]+QGAP-GAP)))});
    ps.forEach(function(p,i){
      var depth=0;for(var j=i+1;j<ps.length;j++)depth+=cov[j];
      p.style.transform='translateY('+ys[i].toFixed(1)+'px) scale('+(1-.04*depth).toFixed(4)+')';
      p.style.filter='brightness('+(1-.05*depth).toFixed(3)+')';
      p.style.zIndex=i+1;
    });
  }
  addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(upd)}},{passive:true});
  addEventListener('resize',function(){size();upd()});size();upd();
})();


// Resume button: Ctrl+Alt+R (Control+Option+R on Mac) opens the resume
(function(){
  var st=document.querySelector('.tn-cta');if(!st)return;
  function open(){st.classList.remove('hit');void st.offsetWidth;st.classList.add('hit');setTimeout(function(){st.classList.remove('hit')},350);
    var h=st.getAttribute('href');if(h&&h!=='#')window.open(h,'_blank','noopener')}
  addEventListener('keydown',function(e){if(e.ctrlKey&&e.altKey&&!e.metaKey&&!e.shiftKey&&e.code==='KeyR'){e.preventDefault();open()}});
  st.addEventListener('click',function(e){if(st.getAttribute('href')==='#'){e.preventDefault();open()}});
})();
// Live India time in the nav
(function(){
  var el=document.getElementById('tnTime');if(!el)return;
  var f;try{f=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:false})}catch(e){return}
  function t(){el.textContent=f.format(new Date())}t();setInterval(t,15000);
})();

// Dark section: the whole page theme follows the scroll (light to dark as it scrolls in, dark to light as it scrolls out)
(function(){
  var band=document.getElementById('zoom');if(!band)return;var root=document.documentElement,ticking=false;
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function upd(){
    ticking=false;var r=band.getBoundingClientRect(),vh=window.innerHeight;
    var pin=Math.min(1,Math.max(0,(vh*.9-r.top)/(vh*.7)));        /* 0 when the band's top is 90% down the screen, 1 when it is 20% down */
    var pout=Math.min(1,Math.max(0,(r.bottom-vh*.1)/(vh*.7)));    /* 1 until its bottom is 80% down, 0 when it is 10% down */
    var p=Math.min(pin,pout);if(still)p=p>.5?1:0;
    root.style.setProperty('--p',p.toFixed(3));root.classList.toggle('on-dark',p>.5);
  }
  function req(){if(!ticking){ticking=true;requestAnimationFrame(upd)}}
  addEventListener('scroll',req,{passive:true});addEventListener('resize',req);upd();
})();

// Process orbit: scale the fixed 1180px canvas to the column width (tablet and up)
(function(){
  var st=document.querySelector('.tm-stage');if(!st)return;
  function fit(){st.style.setProperty('--tm-s',Math.min(1,st.clientWidth/1180).toFixed(4))}
  fit();if(window.ResizeObserver)new ResizeObserver(fit).observe(st);else addEventListener('resize',fit);
})();

// About → Process hand-off and the gentle orbit (see the CSS note above)
(function(){
  var sec=document.getElementById('process'),cv=document.querySelector('.tm-canvas'),fan=document.querySelector('#about .fanned');
  if(!sec||!cv||!fan)return;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-width:810px)');
  var tiles=[].slice.call(fan.querySelectorAll('.ph')),tc=tiles[2],por=cv.querySelector('.tm-por');
  var CX=590,CY=300,RX=470,RY=118,ROT=-5,PI=Math.PI;
  function pos(a){var x=RX*Math.cos(a*PI/180),y=RY*Math.sin(a*PI/180),r=ROT*PI/180;return [CX+x*Math.cos(r)-y*Math.sin(r),CY+x*Math.sin(r)+y*Math.cos(r)]}
  function cl(v){return v<0?0:v>1?1:v}function seg(p,a,b){return cl((p-a)/(b-a))}function ez(t){return t*t*(3-2*t)}function E(p,a,b){return ez(seg(p,a,b))}function L(a,b,t){return a+(b-a)*t}
  // orbit: dashed line revealed by a solid mask that can be drawn on
  var full='M '+pos(0).join(' ')+' A '+RX+' '+RY+' '+ROT+' 0 1 '+pos(180).join(' ')+' A '+RX+' '+RY+' '+ROT+' 0 1 '+pos(360).join(' ');
  var half='M '+pos(0).join(' ')+' A '+RX+' '+RY+' '+ROT+' 0 1 '+pos(180).join(' ');
  function maskSvg(svg,d,id){svg.innerHTML='<defs><mask id="'+id+'" maskUnits="userSpaceOnUse" x="-50" y="-50" width="1280" height="820"><path class="tmx-msk" d="'+d+'" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="0"/></mask></defs><path d="'+d+'" mask="url(#'+id+')"/>';return svg.querySelector('.tmx-msk')}
  var mB=maskSvg(cv.querySelector('.tm-back'),full,'tmxB'),mF=maskSvg(cv.querySelector('.tm-front'),half,'tmxF');
  function draw(t){var v=(1-t).toFixed(4);mB.setAttribute('stroke-dashoffset',v);mF.setAttribute('stroke-dashoffset',v)}
  // cards and their home angles on the orbit
  var ANG={'Claude Design':90,'Perplexity':150,'Figma':30,'Miro':210,'ChatGPT':270,'GitHub':330};
  var cards=[].slice.call(cv.querySelectorAll('.tm-card')).map(function(c){var n=c.querySelector('.tm-chip').getAttribute('aria-label');return {el:c,name:n,a:ANG[n],front:!c.classList.contains('is-back'),f:1}});
  function card(n){return cards.filter(function(c){return c.name===n})[0]}
  var FLIP=[[0,'Perplexity'],[1,'Miro'],[3,'Figma'],[4,'GitHub']];
  var flipCards=FLIP.map(function(f){return card(f[1])});
  var extra=cards.filter(function(c){return flipCards.indexOf(c)<0});
  // overlays
  var fly=document.createElement('div');fly.className='tmx-fly';fly.setAttribute('aria-hidden','true');
  fly.innerHTML='<img class="ft" alt="" src="'+tc.querySelector('img').src+'"><img class="fc" alt="" src="images/process-portrait-full.webp">';document.body.appendChild(fly);
  var ft=fly.querySelector('.ft');
  var flips=FLIP.map(function(f){var t=tiles[f[0]],c=card(f[1]),d=document.createElement('div');d.className='tmx-flip';d.setAttribute('aria-hidden','true');
    var im=t.querySelector('img');d.innerHTML='<div class="in"><div class="f"><img alt="" src="'+im.src+'" style="'+(im.getAttribute('style')||'')+'"></div><div class="b"></div></div>';
    var cc=c.el.cloneNode(true);cc.removeAttribute('style');cc.classList.remove('is-back');d.querySelector('.b').appendChild(cc);document.body.appendChild(d);
    return {el:d,inner:d.firstChild,bc:cc,tile:t,card:c}});
  // spin (gentle, time based) and orbit draw (time based, once the portrait lands)
  var spin={off:0,v:0,want:false,raf:0,last:0},SPEED=7,orb={t:0,target:0,raf:0,last:0},DUR=.85,OUT=.35;
  function place(){cards.forEach(function(c){var a=c.a+spin.off,sn=Math.sin(a*PI/180),q=pos(a),t=ez(cl((sn+.2)/.4));
    c.el.style.setProperty('--x',(q[0]/1180*100).toFixed(3)+'%');c.el.style.setProperty('--y',((q[1]+(c.name==='Claude Design'?34*Math.max(0,sn):0))/720*100).toFixed(3)+'%');
    c.el.style.setProperty('--k',(.88+.12*t).toFixed(4));c.el.style.opacity=((.5+.5*t)*c.f).toFixed(3);c.el.style.zIndex=sn>0?5:2;c.el.style.filter=t<.5?'blur(.6px)':'none'})}
  function applyOrb(){var d=ez(seg(orb.t,0,.85));draw(d);
    extra.forEach(function(c){var at=(((c.a%360)+360)%360)/360,v=ez(seg(d,at-.06,at+.16));c.f=v});place();
    extra.forEach(function(c){var v=c.f;c.el.style.setProperty('--k',((c.front?1:.88)*(.82+.18*v)).toFixed(4));c.el.style.filter='blur('+((1-v)*6+(c.front?0:.6)).toFixed(2)+'px)'})}
  function orbTick(ts){var dt=orb.last?Math.min(.05,(ts-orb.last)/1000):0;orb.last=ts;var d=orb.target-orb.t,st=dt/(d<0?OUT:DUR);orb.t=Math.abs(d)<=st?orb.target:orb.t+Math.sign(d)*st;applyOrb();
    spin.want=orb.target===1&&orb.t>=1;if(spin.want&&!spin.raf)spin.raf=requestAnimationFrame(spinTick);
    if(orb.t!==orb.target)orb.raf=requestAnimationFrame(orbTick);else{orb.raf=0;orb.last=0}}
  function spinTick(ts){var dt=spin.last?Math.min(.05,(ts-spin.last)/1000):0;spin.last=ts;
    if(spin.want&&visible){spin.v+=(SPEED-spin.v)*Math.min(1,dt*1.6);spin.off=(spin.off+spin.v*dt)%360}
    else if(!spin.want){spin.v=0;var home=spin.off>180?360:0;spin.off+=(home-spin.off)*Math.min(1,dt*7);if(Math.abs(home-spin.off)<.05)spin.off=0}
    place();
    if(spin.want&&visible||spin.off!==0)spin.raf=requestAnimationFrame(spinTick);else{spin.raf=0;spin.last=0}}
  var visible=true;if(window.IntersectionObserver)new IntersectionObserver(function(es){visible=es[0].isIntersecting;if(visible&&spin.want&&!spin.raf)spin.raf=requestAnimationFrame(spinTick)}).observe(sec);
  // scroll progress from the About photos to the Process stage
  var on=false,cur=0,target=0,raf=0;
  function rect(el){var r=el.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}}
  function lerpR(a,b,t){return {x:L(a.x,b.x,t),y:L(a.y,b.y,t),w:L(a.w,b.w,t),h:L(a.h,b.h,t)}}
  function setR(el,r){el.style.transform='translate('+r.x.toFixed(2)+'px,'+r.y.toFixed(2)+'px)';el.style.width=r.w.toFixed(2)+'px';el.style.height=r.h.toFixed(2)+'px'}
  function readT(){var vh=innerHeight,fr=fan.getBoundingClientRect(),st=document.querySelector('.tm-stage').getBoundingClientRect();
    var S=fr.bottom-vh*.55,D=(st.bottom-vh)-S;return D<=0?(S<=0?1:0):cl(-S/D)}
  function porFull(){var r=rect(por),s=r.w/869;return {x:r.x-31*s,y:r.y-147*s,w:900*s,h:1033*s}}
  function render(t){
    var mid=t>0&&t<1;
    tiles.forEach(function(x,i){x.classList.toggle('tmx-hide',t>0&&i!==2?true:false)});tc.classList.toggle('tmx-hide',t>0);
    por.classList.toggle('tmx-hide',t<1);
    var a=ez(t);
    if(mid){fly.style.display='block';var r=lerpR(rect(tc),porFull(),a);setR(fly,r);fly.style.borderRadius=L(24,0,a)+'px';ft.style.opacity=1-E(t,.15,.7)}else fly.style.display='none';
    flips.forEach(function(f,k){var m=E(t,.04+k*.03,.88+k*.03),rr=E(t,.12+k*.03,.6+k*.03),done=t>=.999||m>=.999;
      f.card.f=t>=1?1:0;
      if(t<=0||done){f.el.style.display='none'}else{f.el.style.display='block';var a1=rect(f.tile),b1=rect(f.card.el),R=lerpR(a1,b1,m);setR(f.el,R);
        var cw=f.card.el.offsetWidth;f.bc.style.width=cw+'px';f.bc.style.transform='scale('+Math.min(1,R.w/cw).toFixed(4)+')';
        f.inner.style.transform='rotateY('+(180*rr)+'deg)';f.el.style.zIndex=m>.5?41:39;f.el.style.opacity=L(1,f.card.front?1:.5,m)}});
    orb.target=t>=1?1:0;if(orb.t!==orb.target&&!orb.raf)orb.raf=requestAnimationFrame(orbTick);if(!orb.raf)applyOrb();
    if(orb.target===0)spin.want=false;if(!spin.want&&spin.off!==0&&!spin.raf)spin.raf=requestAnimationFrame(spinTick);
  }
  function tick(){var d=target-cur;cur=Math.abs(d)<.001?target:cur+d*.2;render(cur);raf=Math.abs(target-cur)>.001?requestAnimationFrame(tick):0}
  function onScroll(){if(!on)return;target=readT();if(target>=1&&cur>.97)cur=1;if(!raf)raf=requestAnimationFrame(tick)}
  function setup(){var want=wide.matches&&!reduce.matches;
    if(want===on){if(on){target=readT();cur=target;render(cur)}return}
    on=want;
    if(!on){fly.style.display='none';flips.forEach(function(f){f.el.style.display='none'});tiles.forEach(function(x){x.classList.remove('tmx-hide')});por.classList.remove('tmx-hide');
      spin.want=false;spin.off=0;orb.t=1;orb.target=1;draw(1);cards.forEach(function(c){c.f=1;c.el.removeAttribute('style');c.el.style.setProperty('--x',(pos(c.a)[0]/1180*100).toFixed(2)+'%');c.el.style.setProperty('--y',((pos(c.a)[1]+(c.name==='Claude Design'?34:0))/720*100).toFixed(2)+'%')});return}
    target=readT();cur=target;orb.t=target>=1?1:0;render(cur);if(cur>=1){spin.want=true;if(!spin.raf)spin.raf=requestAnimationFrame(spinTick)}}
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',setup);
  (reduce.addEventListener?reduce.addEventListener('change',setup):reduce.addListener(setup));(wide.addEventListener?wide.addEventListener('change',setup):wide.addListener(setup));
  if(document.readyState==='complete')setup();else addEventListener('load',setup);
})();
