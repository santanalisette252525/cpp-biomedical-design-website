/* Optional motion layer — safe to disable without breaking content or navigation.
   Officers can edit only the switches and numbers in this first block. */
(() => {
  "use strict";
  const SETTINGS = {
    enabled: true,          // Master switch; false disables animations
    dna: true,              // Homepage double helix
    particles: true,        // Floating dots in the other sections
    fades: true,            // Hero and scroll entrance animations
    pointerMotion: true,    // Cursor tracking and tilt
    clickRipples: true,     // Background particle responses to clicks
    speed: 1,               // 1 = original; 0.5 = half speed
    intensity: 1,           // 0–1; brightness of the procedural graphics
    cursorResponse: 1,      // 0–1; sensitivity of the science graphics
    helixSamples: 160       // Lower only if testing on slower devices
  };
  const root = document.documentElement;
  if (!SETTINGS.enabled) {
    root.classList.add('motion-paused');
    return;
  }
  if (!SETTINGS.fades) root.classList.add('no-scroll-entrance');
  try {
  const nav = document.querySelector('#navigation');
  // Homepage motion: gentle mouse tracking and scroll parallax.
  // Touch and reduced-motion devices retain a static layout.
  const hero = document.querySelector('.hero');
  const heroMotion = matchMedia(SETTINGS.pointerMotion ? '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)' : 'not all');
  let heroFrame = 0;
  function resetHeroMotion() {
    for (const key of ['--mx','--my','--spot-x','--spot-y','--scroll-shift']) hero.style.removeProperty(key);
  }
  hero.addEventListener('pointermove', event => {
    if (document.documentElement.classList.contains("motion-paused") || !heroMotion.matches || event.pointerType !== 'mouse') return;
    const bounds = hero.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
    hero.style.setProperty('--mx', ((x - .5) * 24) + 'px');
    hero.style.setProperty('--my', ((y - .5) * 18) + 'px');
  });
  hero.addEventListener('pointerleave', resetHeroMotion);
  heroMotion.addEventListener('change', resetHeroMotion);
  window.addEventListener('scroll', () => {
    if (document.documentElement.classList.contains("motion-paused") || !heroMotion.matches || heroFrame) return;
    heroFrame = requestAnimationFrame(() => {
      heroFrame = 0;
      const rect = hero.getBoundingClientRect();
      hero.style.setProperty('--scroll-shift', Math.min(35, Math.max(0, -rect.top * .075)) + 'px');
    });
  }, {passive:true});

  // Scroll reveals: animate independent items in reading order, never nest effects.
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  if (SETTINGS.fades && 'IntersectionObserver' in window && !motionPreference.matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {threshold:0.04, rootMargin:'0px 0px -20px 0px'});
    const groups = [
      '.mission-inner > *',
      '.about-copy > *, .about .photo-slot',
      '.section-head > *, .project-grid > *, .project-note',
      '.team > .container > .eyebrow, .team h2, .team .section-intro, .team-layout > div:first-child, .headshots > *',
      '.events > .container > .eyebrow, .events h2, .events .section-intro, .poster-grid > *',
      '.sponsors .split > div:first-child > :not(.support-list), .support-list > li, .sponsors .split > .photo-slot, .partners-title, .logo-grid > *',
      '.contact > .container > *'
    ];
    const targets = document.querySelectorAll(groups.join(','));
    targets.forEach(el => {
      const index = Array.from(el.parentElement.children).indexOf(el);
      el.style.setProperty('--reveal-delay', Math.min(index * 75, 225) + 'ms');
      el.classList.add('reveal');
      observer.observe(el);
    });
    document.addEventListener('focusin', event => {
      let target = event.target.closest('.reveal');
      if (target) {target.classList.add('visible');observer.unobserve(target);}
    });
    motionPreference.addEventListener('change', event => {
      if (event.matches) {targets.forEach(el => el.classList.add('visible'));observer.disconnect();}
    });
  }
  // Detect a fine pointer for interactive motion.
  const interactiveMotion = matchMedia(SETTINGS.pointerMotion ? '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)' : 'not all');
  // Reading progress, current navigation section and gentle scroll-tracking on photos.
  const siteHeader = document.querySelector('.site-header');
  const pageSections = Array.from(document.querySelectorAll('main > .section[id]'));
  const pageNavLinks = Array.from(nav.querySelectorAll('a[href^="#"]'));
  const trackedPhotos = Array.from(document.querySelectorAll('main > .section .photo-slot:not(.contain)'));
  let pageFrame = 0;
  function updatePageMotion() {
    pageFrame = 0;
    const total = document.documentElement.scrollHeight - innerHeight;
    siteHeader.style.setProperty('--page-progress', Math.max(0,Math.min(1,total>0?scrollY/total:0)));
    let activeId = '';
    const marker = siteHeader.offsetHeight + Math.min(innerHeight*.3,180);
    pageSections.forEach(section => {if(section.getBoundingClientRect().top <= marker) activeId=section.id;});
    if (total>0 && scrollY>=total-2) activeId='contact';
    pageNavLinks.forEach(link => {
      if (link.hash === '#'+activeId) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    if (interactiveMotion.matches && !document.documentElement.classList.contains("motion-paused")) {
      trackedPhotos.forEach(slot => {
        const r = slot.getBoundingClientRect();
        if (r.bottom<0 || r.top>innerHeight) return;
        const shift = Math.max(-1,Math.min(1,(innerHeight/2-r.top-r.height/2)/(innerHeight/2))) * Math.min(8,r.height*.024);
        slot.style.setProperty('--photo-y', shift+'px');
      });
    }
  }
  const queuePageMotion = () => {if(!pageFrame)pageFrame=requestAnimationFrame(updatePageMotion);};
  window.addEventListener('scroll',queuePageMotion,{passive:true});
  window.addEventListener('resize',queuePageMotion);
  interactiveMotion.addEventListener('change',() => {trackedPhotos.forEach(slot=>slot.style.removeProperty('--photo-y'));queuePageMotion();});
  queuePageMotion();

  // CINEMATIC LAYER: CSS rings and light, per-word reveals and 3D interactions.
  const motionToggle = document.querySelector('.motion-toggle');
  const motionEnabled = () => !motionPreference.matches && !root.classList.contains('motion-paused');
  motionToggle.hidden = false;
  function syncMotionToggle() {
    const enabled = motionEnabled();
    motionToggle.textContent = enabled ? 'Motion: on' : 'Motion: off';
    motionToggle.setAttribute('aria-pressed', String(enabled));
    motionToggle.disabled = motionPreference.matches;
    if (!enabled) resetHeroMotion();
  }
  motionToggle.addEventListener('click', () => {
    root.classList.toggle('motion-paused');
    syncMotionToggle();
    queuePageMotion();
    queueScenes();
  });
  motionPreference.addEventListener('change',syncMotionToggle);
  syncMotionToggle();

  pageSections.forEach(section => {
    const decor = document.createElement('div');
    decor.className = 'scene-decoration';
    decor.setAttribute('aria-hidden','true');
    decor.innerHTML = '<span class="scene-edge"></span>';
    section.prepend(decor);

  });

  // Split headings into word masks, keeping hard line breaks and accessible wording.
  if (SETTINGS.fades && 'IntersectionObserver' in window && motionEnabled()) {
    const titleObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('title-play');
        titleObserver.unobserve(entry.target);
      });
    },{threshold:0.15});
    document.querySelectorAll('main>.section h2').forEach(heading => {
      const accessibleTitle = heading.innerHTML.replace(/<br\s*\/?\s*>/gi,' ').replace(/<[^>]*>/g,'');
      heading.setAttribute('aria-label',accessibleTitle);
      const walker = document.createTreeWalker(heading,NodeFilter.SHOW_TEXT);
      const nodes = [];
      while(walker.nextNode()) nodes.push(walker.currentNode);
      let wordIndex = 0;
      nodes.forEach(node=>{
        const fragment = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(word=>{
          if(!word || /^\s+$/.test(word)){fragment.append(document.createTextNode(word));return;}
          const mask = document.createElement('span');
          const inner = document.createElement('span');
          mask.className='word-mask';inner.className='word-inner';inner.textContent=word;
          inner.style.setProperty('--word-delay',Math.min(wordIndex++*85,510)+'ms');
          mask.append(inner);fragment.append(mask);
        });
        node.replaceWith(fragment);
      });
      heading.classList.add('scene-title','title-armed');
      titleObserver.observe(heading);
    });
  }

  // 3D tilt only on deliberate mouse interactions; movement remains bounded.
  document.querySelectorAll('.poster-card,.headshots>div').forEach(card=>{
    function resetTilt(){card.style.removeProperty('--rx');card.style.removeProperty('--ry');}
    card.addEventListener('pointermove',event=>{
      if(!motionEnabled() || !interactiveMotion.matches || event.pointerType!=='mouse')return;
      const r=card.getBoundingClientRect();
      const x=Math.max(-1,Math.min(1,(event.clientX-r.left)/r.width*2-1));
      const y=Math.max(-1,Math.min(1,(event.clientY-r.top)/r.height*2-1));
      card.style.setProperty('--rx',(-y*5)+'deg');
      card.style.setProperty('--ry',(x*5)+'deg');
    });
    card.addEventListener('pointerleave',resetTilt);
    card.addEventListener('pointercancel',resetTilt);
    motionToggle.addEventListener('click',resetTilt);
  });
  // Chapter navigation rail, fully keyboard accessible, on wider screens.
  const rail = document.createElement('div');
  rail.className='scene-rail';rail.setAttribute('role','navigation');rail.setAttribute('aria-label','Section shortcuts');
  [['home','Home'],['about','About'],['projects','Projects'],['team','Team'],['events','Events'],['sponsors','Sponsors'],['contact','Get involved']].forEach(([id,label])=>{
    const link=document.createElement('a');link.href='#'+id;link.dataset.label=label;link.setAttribute('aria-label',label);rail.append(link);
  });
  document.body.append(rail);
  const railLinks=Array.from(rail.querySelectorAll('a'));
  let sceneFrame=0;
  function updateScenes(){
    sceneFrame=0;
    let current='home';
    const marker=siteHeader.offsetHeight+Math.min(innerHeight*.3,180);
    const enabled=motionEnabled();
    pageSections.forEach(section=>{
      const r=section.getBoundingClientRect();
      if(r.top<=marker)current=section.id;
      if(r.bottom<0||r.top>innerHeight)return;
      const progress=Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height)));
      section.style.setProperty('--scene-progress',enabled?Math.min(1,progress*2.4):1);
      section.style.setProperty('--scene-shift',enabled?(progress-.5)*110+'px':'0px');
    });
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)current='contact';
    railLinks.forEach(link=>{if(link.hash==='#'+current)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
  }
  function queueScenes(){if(!sceneFrame)sceneFrame=requestAnimationFrame(updateScenes);}
  window.addEventListener('scroll',queueScenes,{passive:true});
  window.addEventListener('resize',queueScenes);
  motionPreference.addEventListener('change',queueScenes);
  queueScenes();
  // Procedural biomedical-inspired motion: no image generator, image files, or external library.
  const SCIENCE_VISUALS=SETTINGS;
  const visualThemes={home:'helix',mission:'drift',about:'drift',projects:'drift',team:'drift',events:'drift',sponsors:'drift',contact:'drift'};
  const visualFields=[hero,document.querySelector('.mission'),...pageSections].filter(Boolean).filter(section => section===hero ? SETTINGS.dna : SETTINGS.particles).map(section=>{
    const canvas=document.createElement('canvas');canvas.className='particle-field science-field';canvas.setAttribute('aria-hidden','true');
    const ctx=canvas.getContext('2d');if(!ctx)return null;section.prepend(canvas);
    return {section,canvas,ctx,theme:visualThemes[section.id]||(section===hero?'helix':'drift'),
      dark:section.matches('.hero,.mission,.team,.sponsors'),width:0,height:0,
      phase:0,elapsed:0,mx:0,my:0,active:0,ripples:[],dust:[]};
  }).filter(Boolean);
  const TWO_PI=Math.PI*2,clamp01=n=>Math.max(0,Math.min(1,n));
  let sciencePointer={x:-10000,y:-10000},scienceFrame=0,lastScienceTime=0;
  window.addEventListener('pointermove',event=>{
    if(event.pointerType==='mouse'&&interactiveMotion.matches)sciencePointer={x:event.clientX,y:event.clientY};
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{sciencePointer={x:-10000,y:-10000};});
  window.addEventListener('blur',()=>{sciencePointer={x:-10000,y:-10000};});
  function scienceColor(field,opacity,accent=false){
    const rgb=field.dark?(accent?'115,226,161':'208,248,194'):(accent?'72,138,86':'30,105,61');
    return 'rgba('+rgb+','+clamp01(opacity*SCIENCE_VISUALS.intensity)+')';
  }
  function scienceDot(ctx,x,y,r,fill){
    ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,Math.max(.15,r),0,TWO_PI);ctx.fill();
  }
  function scienceRing(ctx,x,y,r,stroke,width=1){
    ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.beginPath();ctx.arc(x,y,Math.max(.15,r),0,TWO_PI);ctx.stroke();
  }
  function prepareScience(field){
    const w=field.section.clientWidth,h=field.section.clientHeight;
    if(!w||!h)return false;
    if(w===field.width&&h===field.height)return true;
    field.width=w;field.height=h;
    const ratio=Math.min(devicePixelRatio||1,1.5,Math.sqrt(2800000/Math.max(1,w*h)));
    field.canvas.width=Math.max(1,Math.round(w*ratio));field.canvas.height=Math.max(1,Math.round(h*ratio));
    field.ctx.setTransform(field.canvas.width/w,0,0,field.canvas.height/h,0,0);
    const n=Math.min(100,Math.max(18,Math.round(w*h/16000)));
    field.dust=Array.from({length:n},(_,i)=>({
      u:((i*.61803398875+.16)%1),v:((i*.41421356237+.23)%1),
      phase:(i*2.399963)%TWO_PI,r:.7+(i%7)/7*1.6,ox:0,oy:0,vx:0,vy:0
    }));
    return true;
  }
  // B-DNA-inspired structural illustration, not an atomic simulation.
  // Reference: Potaman & Sinden, DNA: Alternative Conformations and Biology,
  // NCBI Bookshelf NBK6545 — right-handed B-DNA, 10.5 bp/turn, diameter ~2 nm,
  // pitch ~3.4 nm, and distinct major and minor grooves.
  function drawFluidHelix(field,cx,cy,length,radius,phase,opacity=1,turns=3.1,angle=0){
    const {ctx,width:w,height:h}=field;
    const px=(field.mx*.5+.5)*w,py=(field.my*.5+.5)*h;
    const cos=Math.cos(angle),sin=Math.sin(angle);
    const localX=(px-cx)*cos+(py-cy)*sin;
    const localY=-(px-cx)*sin+(py-cy)*cos;
    const focus=clamp01(localX/length+.5);
    const near=field.active*Math.exp(-Math.pow(localY/(radius*2.8+1),2));
    // Scale the helical pitch relative to the diameter (3.4 nm : 2 nm).
    // Quantize the segment to an integer number of base pairs.
    const basePairs=Math.max(12,Math.round(length/(radius*3.4)*10.5));
    turns=(basePairs-1)/10.5;
    const count=Math.min(400,Math.max(SCIENCE_VISUALS.helixSamples,basePairs*3));
    const grooveAngle=2.28; // unequal angular separation is a schematic major/minor groove
    const dots=[];
    ctx.save();ctx.translate(cx,cy);ctx.rotate(angle);
    // The two backbones share a smoothly bending axial centerline.
    function point(u,side,rScale=1,offset=0){
      const x0=(u-.5)*length;
      const bulge=Math.exp(-Math.pow((u-focus)/.17,2))*near;
      const bend=Math.sin(u*TWO_PI*.79-phase*.67)*radius*.26+Math.sin(u*TWO_PI*1.86+phase*.48)*radius*.085;
      const centerY=bend+bulge*localY*.15;
      const theta=phase+u*TWO_PI*turns+bulge*.33+(side===1?grooveAngle:0)+offset;
      // Right-handed helical rotation in a local right-handed coordinate system.
      const z=Math.sin(theta),r=radius*rScale;
      return {x:x0+z*5,y:centerY-Math.cos(theta)*r*(.95+.05*z),z,u};
    }
    // Soft particle ribbons depict the two outer sugar-phosphate backbones.
    for(let i=0;i<=count;i++){
      const u=i/count,fade=.42+.58*Math.pow(Math.sin(Math.PI*u),.32);
      for(let side=0;side<2;side++){
        for(let layer=0;layer<5;layer++){
          const offset=(layer-2)*.055,rScale=.965+layer*.0175;
          const p=point(u,side,rScale,offset);
          dots.push({p,side,fade,kind:layer===2?'backbone':'grain',seed:(i*17+layer*31)%19});
        }
      }
    }
    // One base pair per axial rise; both halves meet in the interior.
    // No rigid solid bars: small paired clusters of points show the base-pair stack.
    for(let i=0;i<basePairs;i++){
      const u=i/(basePairs-1),fade=.42+.58*Math.pow(Math.sin(Math.PI*u),.32);
      const a=point(u,0,.96),b=point(u,1,.96);
      // Base pair joins two outer backbones and is not oriented as a third helix.
      for(let j=1;j<=12;j++){
        const f=j/13;
        dots.push({p:{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,z:a.z+(b.z-a.z)*f,u},
          side:f>.5?1:0,fade,kind:'base',seed:j});
      }
      dots.push({p:a,side:0,fade,kind:'junction',seed:0},{p:b,side:1,fade,kind:'junction',seed:0});
    }
    dots.sort((a,b)=>a.p.z-b.p.z);
    for(const d of dots){
      const depth=(d.p.z+1)/2;
      let r,alpha;
      if(d.kind==='base'){r=.67+depth*.71;alpha=(.29+.42*depth)*d.fade*opacity;}
      else if(d.kind==='junction'){r=1.18+depth*1.27;alpha=(.43+.53*depth)*d.fade*opacity;}
      else if(d.kind==='grain'){r=.39+depth*.63;alpha=(.34+.46*depth)*d.fade*opacity;}
      else{r=.87+depth*1.19;alpha=(.43+.53*depth)*d.fade*opacity;}
      scienceDot(ctx,d.p.x,d.p.y,r,scienceColor(field,alpha,d.side===1));
    }
    ctx.restore();
  }
  // Soft, gently dispersing dots — no connecting lines, no drawn cells.
  function drawDust(field,dt,amount=1){
    const {ctx,width:w,height:h}=field;
    const px=(field.mx*.5+.5)*w,py=(field.my*.5+.5)*h;
    const p=field.phase;
    for(const d of field.dust){
      const x=d.u*w+Math.sin(p*.65+d.phase)*18,y=d.v*h+Math.cos(p*.53+d.phase)*14;
      const dx=x+d.ox-px,dy=y+d.oy-py,dist=Math.hypot(dx,dy);
      const push=field.active*Math.max(0,1-dist/145)*2.5;
      const a=dist>.01?Math.atan2(dy,dx):d.phase;
      d.vx+=(-d.ox*.022-d.vx*.13+Math.cos(a)*push)*dt;
      d.vy+=(-d.oy*.022-d.vy*.13+Math.sin(a)*push)*dt;
      d.vx=Math.max(-10,Math.min(10,d.vx));d.vy=Math.max(-10,Math.min(10,d.vy));
      d.ox+=d.vx*dt;d.oy+=d.vy*dt;
      const alpha=(.24+.22*Math.sin(p*.49+d.phase)**2)*amount;
      scienceDot(ctx,x+d.ox,y+d.oy,d.r,scienceColor(field,alpha,d.phase>Math.PI));
    }
  }
  function renderScience(field,rect,dt){
    if(!prepareScience(field))return;
    const {ctx,width:w,height:h}=field;
    const px=sciencePointer.x-rect.left,py=sciencePointer.y-rect.top;
    const inside=interactiveMotion.matches&&px>=0&&px<=w&&py>=0&&py<=h;
    const response=SCIENCE_VISUALS.cursorResponse,ease=Math.min(1,dt*.075);
    field.mx+=((inside?(px/w-.5)*2*response:0)-field.mx)*ease;
    field.my+=((inside?(py/h-.5)*2*response:0)-field.my)*ease;
    field.active+=((inside?1:0)-field.active)*ease;
    field.phase+=dt*.019*SCIENCE_VISUALS.speed;field.elapsed+=dt/60;
    const phase=field.phase,dx=field.mx*18,dy=field.my*13;
    ctx.clearRect(0,0,w,h);
    if(field.theme==='helix'){
      // One large double helix spans diagonally, from upper right to lower left.
      // The angle adapts to the available space instead of forcing a horizontal strip.
      const r=Math.min(w*.15,h*.19,148);
      const horizontal=w*.81,vertical=h*1.12;
      const angle=Math.atan2(vertical,-horizontal);
      const length=Math.hypot(horizontal,vertical)*1.10;
      drawFluidHelix(field,w*.5+dx,h*.50+dy,length,r,phase,1.23,w<720?2.7:3.05,angle);
    }else{
      drawDust(field,dt,field.section.classList.contains('mission')?.63:1);
    }
    // Background clicks create a restrained scattering ripple.
    for(const ripple of field.ripples){
      ripple.age+=dt;
      for(let i=0;i<14;i++){
        const a=i*TWO_PI/14+phase*.08;
        const rr=ripple.age*2.7;
        if(ripple.age<56)scienceDot(ctx,ripple.x+Math.cos(a)*rr,ripple.y+Math.sin(a)*rr,1.25,scienceColor(field,(1-ripple.age/56)*.55));
      }
    }
    field.ripples=field.ripples.filter(r=>r.age<56);
  }
  function runScience(time){
    scienceFrame=0;if(!motionEnabled()||document.hidden)return;
    const dt=lastScienceTime?Math.max(.25,Math.min(2,(time-lastScienceTime)/16.667)):1;
    lastScienceTime=time;
    visualFields.forEach(field=>{
      const rect=field.section.getBoundingClientRect();
      if(rect.bottom>0&&rect.top<innerHeight)renderScience(field,rect,dt);
    });scienceFrame=requestAnimationFrame(runScience);
  }
  function syncScience(){
    if(scienceFrame)cancelAnimationFrame(scienceFrame);
    scienceFrame=0;lastScienceTime=0;
    if(motionEnabled()&&!document.hidden&&visualFields.length)scienceFrame=requestAnimationFrame(runScience);
  }
  visualFields.forEach(field=>{
    field.section.addEventListener('click',event=>{
      if(!SETTINGS.clickRipples||!motionEnabled()||event.target.closest('a,button,summary,input,textarea,select,dialog'))return;
      const rect=field.section.getBoundingClientRect();
      field.ripples.push({x:event.clientX-rect.left,y:event.clientY-rect.top,age:0});
      if(field.ripples.length>6)field.ripples.shift();
    });
  });
  motionToggle.addEventListener('click',syncScience);
  motionPreference.addEventListener('change',syncScience);
  document.addEventListener('visibilitychange',syncScience);
  syncScience();
  } catch (error) {
    // Keep the basic website readable and usable if an optional effect fails.
    root.classList.add('motion-paused');
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
    document.querySelectorAll('.title-armed').forEach(el => el.classList.add('title-play'));
    const toggle = document.querySelector('.motion-toggle');
    if (toggle) toggle.hidden = true;
    console.warn('Optional site motion was disabled:', error);
  }
})();
