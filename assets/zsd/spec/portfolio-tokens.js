(()=>{const page=document.querySelector('.zt-page');if(!page)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),visible=()=>location.hash.replace(/\/$/,'')==='#case/moy-zsd'&&!document.hidden;
const hero=page.querySelector('[data-zt-cover]'), movie=hero.querySelector('.zt-cover-native');let coverOnscreen=false;
function syncPlayback(v,b){const running=!v.paused&&!v.ended;b.toggleAttribute('data-playing',running);if(b.textContent)b.textContent='';b.setAttribute('aria-label',running?'Приостановить анимацию':'Воспроизвести анимацию');return running}
function uiCover(){hero.classList.toggle('is-running',!movie.paused&&!movie.ended);}
function coverDraw(){const run=coverOnscreen&&visible()&&!reduced.matches;if(run){movie.muted=true;movie.play().then(uiCover,uiCover)}else movie.pause();uiCover();}
movie.addEventListener('loadeddata',()=>{hero.classList.add('zt-native-ready');uiCover()});
const playbackEvents=['play','playing','pause','ended','emptied','timeupdate','seeking','seeked'];
for(const name of playbackEvents)movie.addEventListener(name,uiCover);
movie.addEventListener('error',()=>{hero.classList.remove('zt-native-ready');uiCover()});

const videos=[...page.querySelectorAll('[data-zt-video]')].map(v=>({v,button:v.closest('figure').querySelector('.zt-film-control'),inside:false,manual:false}));
function drawVideo(o){syncPlayback(o.v,o.button);}
function playVideo(o,force=false){if(!visible()||(!force&&(!o.inside||o.manual||reduced.matches)))return;if(!o.v.getAttribute('src'))o.v.src=o.v.dataset.ztVideo;o.v.muted=true;o.v.play().then(()=>drawVideo(o),()=>drawVideo(o));drawVideo(o);}
for(const o of videos){o.button.addEventListener('click',()=>{if(o.v.paused||o.v.ended){o.manual=false;playVideo(o,true)}else{o.manual=true;o.v.pause();drawVideo(o)}});for(const name of [...playbackEvents,'error'])o.v.addEventListener(name,()=>drawVideo(o));drawVideo(o);}
const io=new IntersectionObserver(events=>{for(const e of events){if(e.target===hero){coverOnscreen=e.isIntersecting;coverDraw();continue}const o=videos.find(x=>x.v===e.target);if(!o)continue;if(e.intersectionRatio>=.43){o.inside=true;playVideo(o)}else if(e.intersectionRatio<.2){o.inside=false;o.manual=false;o.v.pause();drawVideo(o)}}},{threshold:[0,.2,.43]});
io.observe(hero);for(const o of videos)io.observe(o.v);
function global(){coverDraw();for(const o of videos){if(visible()&&!reduced.matches)playVideo(o);else o.v.pause();drawVideo(o)}}
document.addEventListener('visibilitychange',global);window.addEventListener('hashchange',global);reduced.addEventListener('change',global);
for(const [i,fig] of [...page.querySelectorAll('.zt-figure')].entries()){
 const list=[...fig.querySelectorAll('.zt-notes li')],pins=[...fig.querySelectorAll('.zt-mark')];
 const triggers=list.map((note,j)=>{
  if(!pins[j])return null;
  const button=document.createElement('button');button.type='button';button.className='zt-note-trigger';
  button.append(...note.childNodes);note.append(button);
  button.setAttribute('aria-pressed','false');
  pins[j].id='zt-pin-'+i+'-'+j;note.id='zt-note-'+i+'-'+j;
  button.setAttribute('aria-controls',pins[j].id);
  note.addEventListener('click',()=>{fig.dataset.ztNoteOrigin='true';try{pins[j].click()}finally{delete fig.dataset.ztNoteOrigin}});
  return button;
 });
 pins.forEach((b,j)=>{if(!list[j])return;b.setAttribute('aria-controls',list[j].id);b.addEventListener('click',()=>{
  const on=b.getAttribute('aria-pressed')!=='true';
  pins.forEach((p,k)=>{const selected=on&&k===j;p.setAttribute('aria-pressed',String(selected));list[k]?.toggleAttribute('data-active',selected);triggers[k]?.setAttribute('aria-pressed',String(selected))});
 });});
}
const audit=page.querySelector('.zt-audit');
if(audit){
 const slides=[...audit.querySelectorAll('.zt-audit-slide')],tabs=[...audit.querySelectorAll('[data-zt-audit-tab]')];
 const previous=audit.querySelector('[data-zt-prev]'),next=audit.querySelector('[data-zt-next]'),count=audit.querySelector('[data-zt-count]');let active=0;
 const ns='http://www.w3.org/2000/svg';
 const connector=document.createElementNS(ns,'svg');
 connector.classList.add('zt-audit-connector');connector.setAttribute('aria-hidden','true');
 const line=document.createElementNS(ns,'path'),dot=document.createElementNS(ns,'circle');
 const defs=document.createElementNS(ns,'defs'),mask=document.createElementNS(ns,'mask');
 mask.id='zt-audit-pin-mask';mask.setAttribute('maskUnits','userSpaceOnUse');mask.setAttribute('maskContentUnits','userSpaceOnUse');defs.append(mask);connector.append(defs);line.setAttribute('mask','url(#zt-audit-pin-mask)');
 line.setAttribute('pathLength','1');dot.setAttribute('r','3.5');connector.append(line,dot);
 let frame=0, lastPin=null;
 function rounded(points){
   let d='M'+points[0].join(' ');
   for(let i=1;i<points.length-1;i++){
     const a=points[i-1],b=points[i],c=points[i+1],ab=Math.hypot(b[0]-a[0],b[1]-a[1]),bc=Math.hypot(c[0]-b[0],c[1]-b[1]),r=Math.min(14,ab/2,bc/2);
     if(!ab||!bc)continue;
     const u=[b[0]+(a[0]-b[0])*r/ab,b[1]+(a[1]-b[1])*r/ab],v=[b[0]+(c[0]-b[0])*r/bc,b[1]+(c[1]-b[1])*r/bc];
     d+=' L'+u.join(' ')+' Q'+b.join(' ')+' '+v.join(' ');
   }
   return d+' L'+points[points.length-1].join(' ');
 }
 function drawConnector(animate=false,reverse=false){
   const slide=slides[active],pin=slide?.querySelector('.zt-mark[aria-pressed=true]'),note=slide?.querySelector('.zt-notes li[data-active]');
   if(!audit.open||!pin||!note||slide.hidden){connector.hidden=true;connector.style.display='none';lastPin=null;return;}
   if(connector.parentNode!==slide)slide.append(connector);
   connector.hidden=false;connector.style.display='block';
   const rect=slide.getBoundingClientRect(),p=pin.getBoundingClientRect(),n=note.getBoundingClientRect(),shell=pin.closest('.zt-device-shell').getBoundingClientRect();
   if(!rect.width||!rect.height)return;
   connector.setAttribute('viewBox','0 0 '+rect.width+' '+rect.height);
   const absX=x=>x-rect.left,absY=y=>y-rect.top,px=absX(p.right),py=absY((p.top+p.bottom)/2),ny=absY((n.top+n.bottom)/2);
   const shells=[...slide.querySelectorAll('.zt-device-shell')].map(e=>e.getBoundingClientRect());
   let d,end;
   if(n.left>shell.right+8){
     end=[absX(n.left),ny];
     const blocker=shells.find(q=>q.left>shell.right&&q.right<n.left);
     if(blocker){
       const gap=absX((shell.right+blocker.left)/2),gutter=absX((blocker.right+n.left)/2),top=absY(Math.min(shell.top,blocker.top))-10;
       d=rounded([[px,py],[gap,py],[gap,top],[gutter,top],[gutter,ny],end]);
     }else{
       const mid=(px+end[0])/2;
       d='M'+px+' '+py+' C'+mid+' '+py+' '+mid+' '+ny+' '+end.join(' ');
     }
   }else{
     // Stacked layouts: run through the right-hand gutter, not across another phone or text card.
     end=[absX(n.right),ny];
     const gutter=Math.max(...shells.map(q=>absX(q.right)),end[0])+8;
     d=rounded([[px,py],[gutter,py],[gutter,ny],end]);
   }
   mask.setAttribute('x','-20');mask.setAttribute('y','-20');mask.setAttribute('width',rect.width+40);mask.setAttribute('height',rect.height+40);
   const area=document.createElementNS(ns,'rect');area.setAttribute('x','-20');area.setAttribute('y','-20');area.setAttribute('width',rect.width+40);area.setAttribute('height',rect.height+40);area.setAttribute('fill','white');
   const holes=[...slide.querySelectorAll('.zt-mark')].filter(b=>b!==pin).map(b=>{const r=b.getBoundingClientRect(),c=document.createElementNS(ns,'circle');c.setAttribute('cx',absX((r.left+r.right)/2));c.setAttribute('cy',absY((r.top+r.bottom)/2));c.setAttribute('r',Math.max(r.width,r.height)/2+1);c.setAttribute('fill','black');return c;});
   mask.replaceChildren(area,...holes);
   line.setAttribute('d',d);dot.setAttribute('cx',end[0]);dot.setAttribute('cy',end[1]);
   if(animate&&lastPin!==pin&&!reduced.matches){line.getAnimations().forEach(a=>a.cancel());dot.getAnimations().forEach(a=>a.cancel());line.animate([{strokeDashoffset:reverse?-1:1},{strokeDashoffset:0}],{duration:420,easing:'cubic-bezier(.22,.7,.25,1)'});if(!reverse)dot.animate([{opacity:0},{opacity:0,offset:.7},{opacity:1}],{duration:420});}
   lastPin=pin;
 }
 function queueConnector(){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>drawConnector(false))}
 audit.addEventListener('click',e=>{if(e.target.closest('.zt-mark'))drawConnector(true,e.target.closest('.zt-audit-slide')?.dataset.ztNoteOrigin==='true')});
 audit.addEventListener('toggle',queueConnector);
 window.addEventListener('resize',queueConnector,{passive:true});
 if('ResizeObserver'in window){const obs=new ResizeObserver(queueConnector);slides.forEach(slide=>{obs.observe(slide);slide.querySelectorAll('.zt-notes li,.zt-device-shell').forEach(e=>obs.observe(e))});}
 document.fonts?.ready.then(queueConnector);
 function step(i,focus){
  active=Math.max(0,Math.min(slides.length-1,i));
  slides.forEach((s,j)=>{s.hidden=j!==active});
  tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===active)));
  previous.disabled=active===0;next.disabled=active===slides.length-1;
  count.textContent=(active+1)+' из '+slides.length;
  if(focus) tabs[active].focus({preventScroll:true});
  queueConnector();
 }
 tabs.forEach((b,i)=>b.addEventListener('click',()=>step(i,false)));
 previous.addEventListener('click',()=>step(active-1,true));next.addEventListener('click',()=>step(active+1,true));
 audit.querySelector('.zt-audit-tabs').addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(active+(e.key==='ArrowRight'?1:-1),true)}});
 step(0,false);
}
const fleetCard=page.querySelector('.zt-fleet-demo');
if(fleetCard){
 const work='assets/zsd/spec/fleet-clean-work-arrow@3x.png?v=8',personal='assets/zsd/spec/fleet-clean-personal-arrow@3x.png?v=7',atlas='assets/zsd/spec/fleet-component-states-arrow@3x.png?v=8';
 const states=[
  ['Рабочий','45634563','Активен',0,'Все дороги России',360,'Легковой 10%',600,2,work,'Автопродление 29.12.2026',null],
  ['Личный','58745093','Неактивен',160,'Только ЗСД и ШМСД',240,'Без тарифной опции',480,0,personal,'',null],
  ['Мой','45634563','Заблокирован',80,'Все дороги России',360,'Легковой 25%',720,2,work,'Действует до 15.12.2026',75],
  ['Жена','58745093','Активен',0,'Только ЗСД и ШМСД',240,'Легковой 50%',840,1,personal,'Автопродление 06.01.2027',0],
  ['Рабочий','45634563','Неактивен',160,'Все дороги России',360,'Грузовой 10%',1080,2,work,'Автопродление 09.01.2027',null],
  ['Личный','58745093','Заблокирован',80,'Только ЗСД и ШМСД',240,'Легковой 100%',960,1,personal,'Действует до 18.01.2027',null]
 ];
 const $=s=>fleetCard.querySelector(s),buttons=[...fleetCard.querySelectorAll('[data-fleet-field]')],marks=[...fleetCard.querySelectorAll('[data-fleet-mark]')];
 const stage=$('.zt-fleet-stage'), base=$('[data-fleet-base]'), overlay=$('[data-fleet-overlay]'), detail=$('#zt-fleet-field-detail'), play=$('[data-fleet-play]');
 const statusSprite=$('[data-fleet-sprite=status]'),roadsSprite=$('[data-fleet-sprite=roads]'),optionSprite=$('[data-fleet-sprite=option]'),plateMask=$('[data-fleet-no-plates]'),nameLayer=$('[data-fleet-name-layer]'),nameSprite=$('[data-fleet-name-sprite]'),fixedPlate=$('[data-fleet-fixed-plate]');
 let step=0, selected='', visibleDemo=false, userPlaying=!reduced.matches, ready=false, timer=0, touched=false;
 function textFor(s){
  const [name,number,status,,roads,,tariff,,plates,,date]=s;
  return {identity:name+', № '+number,status,plates:plates===2?'МЕ 073 Н 147 и ХР 435 Н 078':plates===1?'МЕ 073 Н 147':'Госномера не привязаны',roads,option:date?tariff+'. '+date:tariff,properties:'Стрелка открывает свойства транспондера «'+name+'».'};
 }
 function draw(){
  const s=states[step], [name,number,status,sy,roads,ry,tariff,ty,plates,img,date,nameY]=s;
  base.setAttribute('href',img);
  statusSprite.setAttribute('viewBox','0 '+sy+' 270 64');
  roadsSprite.setAttribute('viewBox','0 '+ry+' 304 112');
  optionSprite.setAttribute('viewBox','0 '+ty+' 357 112');
  plateMask.setAttribute('visibility',plates===0?'visible':'hidden');
  overlay.setAttribute('visibility',step===0?'hidden':'visible');
  nameLayer.setAttribute('visibility',nameY===null?'hidden':'visible');
  if(nameY!==null)nameSprite.setAttribute('viewBox','400 '+nameY+' 400 59');
  fixedPlate.setAttribute('visibility','hidden');
  stage.dataset.fleetState=String(step);
  const statusShift=sy===80?-41.4:sy===160?-14.5:0;
  $('[data-fleet-mark=status]').setAttribute('transform','translate('+statusShift+' 0)');
  $('[data-fleet-field=status]').style.setProperty('--shift-x',statusShift/13.7+'%');
  const items=textFor(s);
  stage.setAttribute('role','group');stage.setAttribute('aria-label',name+', № '+number+'. '+status+'. '+items.plates+'. '+roads+'. '+items.option);

  detail.textContent=selected?items[selected]:'';

 }
 function showCallout(){
  const index=step%marks.length;
  const key=marks[index]?.dataset.fleetMark;
  marks.forEach((g,i)=>g.setAttribute('visibility',i===index?'visible':'hidden'));
  buttons.forEach(b=>{b.hidden=b.dataset.fleetField!==key;b.setAttribute('aria-pressed',String(b.dataset.fleetField===selected));b.toggleAttribute('data-fleet-selected',b.dataset.fleetField===selected)});
  stage.dataset.activeCallout=key;
 }
 function arm(){
  clearInterval(timer);timer=0;
  play.textContent=userPlaying?'Ⅱ':'▶';
  play.setAttribute('aria-label',userPlaying?'Приостановить смену состояний':'Включить смену состояний');
  if(ready&&visibleDemo&&userPlaying&&visible())timer=setInterval(advance,1200);
 }
 function advance(){if(!ready||!visibleDemo||!visible())return;step=(step+1)%states.length;selected='';draw();showCallout();}
 for(const b of buttons)b.addEventListener('click',()=>{const key=b.dataset.fleetField;selected=selected===key?'':key;buttons.forEach(x=>{const on=x.dataset.fleetField===selected;x.setAttribute('aria-pressed',String(on));x.toggleAttribute('data-fleet-selected',on)});draw();});
 play.addEventListener('click',()=>{touched=true;userPlaying=!userPlaying;arm();});
 const obs=new IntersectionObserver(([e])=>{visibleDemo=e.isIntersecting;arm()},{threshold:.45});obs.observe(stage);
 document.addEventListener('visibilitychange',arm);reduced.addEventListener('change',()=>{if(!touched||reduced.matches)userPlaying=!reduced.matches;arm();});window.addEventListener('hashchange',arm);
 Promise.all([work,personal,atlas,'assets/zsd/spec/fleet-callouts-layer@3x.png?v=7'].map(src=>{const img=new Image();img.src=src;return img.decode()})).then(()=>{ready=true;draw();showCallout();arm()}).catch(()=>{userPlaying=false;play.disabled=true;draw();arm()});
}

const impactMetrics=[...page.querySelectorAll('#zsd-outcome .zt-impact-metric')];
if(impactMetrics.length&&'IntersectionObserver' in window){
 const impactObserver=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting){e.target.setAttribute('data-zt-appeared','');impactObserver.unobserve(e.target)}}},{threshold:.55});
 impactMetrics.forEach(metric=>impactObserver.observe(metric));
}})();






/* Stable vertical road along disclosure blocks, generous tunnels and an animated exit. */
(()=>{
 const page=document.querySelector('#page-moy-zsd .zt-page');
 if(!page||page.querySelector('.zt-journey-road'))return;
 const ns='http://www.w3.org/2000/svg';
 const el=(name,attrs={})=>{const n=document.createElementNS(ns,name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n;};
 const svg=el('svg',{class:'zt-journey-road','aria-hidden':'true',focusable:'false'});
 const defs=el('defs'),mask=el('mask',{id:'zt-journey-underground',maskUnits:'userSpaceOnUse',maskContentUnits:'userSpaceOnUse'}),back=el('rect',{fill:'white'});
 mask.append(back);defs.append(mask);
 for(const entry of [true,false]){
   const g=el('linearGradient',{id:'zt-journey-shadow-'+(entry?'entry':'exit'),x1:'0%',y1:entry?'0%':'100%',x2:'0%',y2:entry?'100%':'0%'});
   g.append(el('stop',{offset:'0%','stop-color':'var(--ink-soft)','stop-opacity':0}),el('stop',{offset:'100%','stop-color':'var(--ink-soft)','stop-opacity':.10}));defs.append(g);
 }svg.append(defs);
 const junction=el('g',{class:'zt-journey-junction',mask:'url(#zt-journey-underground)'}),branchMask=el('mask',{id:'zt-junction-fade',maskUnits:'userSpaceOnUse',maskContentUnits:'userSpaceOnUse'}),branchGrad=el('linearGradient',{id:'zt-junction-gradient',gradientUnits:'userSpaceOnUse'}),branchMaskRect=el('rect',{fill:'url(#zt-junction-gradient)'});
 for(const [offset,opacity] of [[0,0],[.14,1],[.84,1],[1,0]])branchGrad.append(el('stop',{offset,'stop-color':'white','stop-opacity':opacity}));
 branchMask.append(branchMaskRect);defs.append(branchGrad,branchMask);svg.append(junction);
 const surface=el('path',{class:'zt-journey-surface'}),dash=el('path',{class:'zt-journey-dash'}),aboveGround=el('g',{mask:'url(#zt-journey-underground)'});aboveGround.append(surface,dash);svg.append(aboveGround);
 const portals=el('g',{class:'zt-journey-tunnels'});svg.append(portals);
 const carLayer=el('g',{mask:'url(#zt-journey-underground)'}),car=el('g',{class:'zt-journey-car'});
 car.append(el('image',{href:'assets/zsd/spec/zsd-journey-car.png?v=1',x:-12,y:-24,width:24,height:48,preserveAspectRatio:'xMidYMid meet'}));carLayer.append(car);svg.append(carLayer);page.append(svg);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let raf=0,dirty=true,total=0,start=0,end=1,scale=1,ranges=[],exitStart=null;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=t=>t*t*(3-2*t);
 function measure(rect){
   const w=page.clientWidth,h=page.clientHeight;if(!w||!h)return false;
   const extend=innerWidth>=1200?44:0;svg.setAttribute('viewBox',(-extend)+' 0 '+(w+extend*2)+' '+h);
   mask.setAttribute('x',-extend);mask.setAttribute('y',0);mask.setAttribute('width',w+extend*2);mask.setAttribute('height',h+80);back.setAttribute('x',-extend);back.setAttribute('y',0);back.setAttribute('width',w+extend*2);back.setAttribute('height',h+80);
   const narrow=w<=720,margin=extend?-20:narrow?10:13;scale=(narrow?.64:w<950?.82:1)*.9;
   const hero=page.querySelector('.zt-hero').getBoundingClientRect(),context=page.querySelector('#zsd-context').getBoundingClientRect(),discovery=page.querySelector('#zsd-discovery').getBoundingClientRect();
   start=Math.max(0,hero.bottom-rect.top-Math.min(220,hero.height*.45));end=h+48;
   const left=margin,right=w-margin,span=right-left;
   const x0=hero.right-rect.left-Math.min(55,hero.width*.1),preY=Math.max(start+Math.abs(x0-right)*2.5,context.top-rect.top-26),y0=Math.max(preY+50,discovery.bottom-rect.top+22);
   let d='M '+x0+' '+start;
   function curve(x,y,x1,y1){const g=y1-y;return ' C '+x+' '+(y+g/3)+' '+x1+' '+(y1-g/3)+' '+x1+' '+y1}
   d+=curve(x0,start,right,preY)+' L '+right+' '+y0;svg.dataset.disclosureRoadX=String(right);svg.dataset.disclosureRoadStart=String(preY);svg.dataset.disclosureRoadEnd=String(y0);
   // Only the vertical straight grows when a disclosure opens.
   const lanes=[.84,.05,.15,.70,.95,1],weights=[.12,.16,.06,.12,.18,.16,.2];
   const xs=lanes.map(t=>left+t*span),distances=xs.map((x,i)=>Math.abs(x-(i?xs[i-1]:right)));
   const available=end-y0,min=distances.map(x=>x*2.35+45),minSum=min.reduce((a,b)=>a+b,0);
   const blank=Math.max(0,available-minSum),straight=blank*.58,extra=blank*.42;
   const factor=available<minSum?available/minSum:1,sumDist=distances.reduce((a,b)=>a+b,0)||1;
   let x=right,y=y0;
   for(let i=0;i<xs.length;i++){const stop=straight*weights[i];if(stop>1){y+=stop;d+=' L '+x+' '+y}const len=min[i]*factor+extra*distances[i]/sumDist,nextY=y+len;d+=curve(x,y,xs[i],nextY);x=xs[i];y=nextY}
   if(end-y>1)d+=' L '+x+' '+end;else end=y;
   const roadWidth=narrow?18:extend?31:24;surface.setAttribute('stroke-width',roadWidth);surface.setAttribute('d',d);dash.setAttribute('d',d);total=surface.getTotalLength();
   junction.replaceChildren();
   const stage=page.querySelector('.zt-fleet-stage');
   if(stage){
    const r=stage.getBoundingClientRect(),L=r.left-rect.left,T=r.top-rect.top,W=r.width,H=r.height;
    if(W>0&&H>0){
     const atY=y=>{let lo=0,hi=total;for(let i=0;i<18;i++){const mid=(lo+hi)/2;if(surface.getPointAtLength(mid).y<y)lo=mid;else hi=mid;}return surface.getPointAtLength((lo+hi)/2)};
     // Asymmetric partial cloverleaf, mirrored to fit the transponder illustration.
     // The central crossing stays behind the transponder, while broad merge curves
     // extend beyond its edges. No ramp doubles back onto the same road.
     const center=atY(T+H*.48),crossSlope=.48;
     const crossPoint=x=>({x,y:center.y+(x-center.x)*crossSlope});
     const U=crossPoint(Math.max(-extend+4,L-W*.08)),V=crossPoint(Math.min(w+extend-4,L+W*1.10));
     branchGrad.setAttribute('x1',U.x);branchGrad.setAttribute('y1',U.y);branchGrad.setAttribute('x2',V.x);branchGrad.setAttribute('y2',V.y);
     branchMask.setAttribute('x',-extend);branchMask.setAttribute('y',0);branchMask.setAttribute('width',w+2*extend);branchMask.setAttribute('height',h);
     branchMaskRect.setAttribute('x',-extend);branchMaskRect.setAttribute('y',0);branchMaskRect.setAttribute('width',w+2*extend);branchMaskRect.setAttribute('height',h);
     const branchWidth=roadWidth*.69,rampWidth=branchWidth*.63;
     const xy=p=>p.x+' '+p.y;
     const cross='M '+xy(U)+' L '+xy(V);
     const surfaces=el('g'),markings=el('g');junction.append(surfaces,markings);
     function road(d,width=branchWidth,fade=false,kind='cross'){
       const attrs=fade?{mask:'url(#zt-junction-fade)'}:{};
       const fillGroup=el('g',attrs),dashGroup=el('g',attrs);
       fillGroup.append(el('path',{class:'zt-junction-road',d,'stroke-width':width,'data-kind':kind}));
       dashGroup.append(el('path',{class:'zt-junction-dash',d,'data-kind':kind}));
       surfaces.append(fillGroup);markings.append(dashGroup);
     }
     road(cross,branchWidth,true);
     const unit=(x,y)=>{const len=Math.hypot(x,y)||1;return {x:x/len,y:y/len}};
     const crossUnit=unit(1,crossSlope);
     const run=(p,v,l)=>({x:p.x+v.x*l,y:p.y+v.y*l});
     const tangentY=y=>{const a=atY(y-4),b=atY(y+4);return unit(b.x-a.x,b.y-a.y)};
     // Model an acceleration/deceleration taper, not a stroke that simply intersects
     // another stroke. The first/last portions run nearly parallel to the road.
     function withMergeLanes(d,arm){
       const parts=d.match(/[MC]|-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi);if(!parts||parts[0]!=='M')return d;
       const A={x:+parts[1],y:+parts[2]},C={x:+parts[4],y:+parts[5]},dir=Math.sign(C.y-A.y)||1;
       const t=tangentY(A.y),side={x:arm*t.y,y:-arm*t.x};
       const room=dir>0?A.y-(T-H*.59):(T+H*1.74)-A.y;
       const len=Math.min(roadWidth*4.1,H*.36,Math.max(0,room));
       let pre='M '+xy(A);
       if(len>8){
         const M=atY(A.y-dir*len),m=tangentY(M.y),shift=Math.min(roadWidth*.49,len*.18),S=run(A,side,shift);
         const a=run(M,m,dir*len*.43),b=run(S,t,-dir*len*.43);
         pre='M '+xy(M)+' C '+xy(a)+' '+xy(b)+' '+xy(S);
         const CS=run(C,side,shift);parts[4]=CS.x;parts[5]=CS.y;
       }
       const n=parts.length,B={x:+parts[n-2],y:+parts[n-1]},D={x:+parts[n-4],y:+parts[n-3]},prior={x:+parts[n-6],y:+parts[n-5]};
       const direct=unit(B.x-D.x,B.y-D.y),normal={x:-crossUnit.y,y:crossUnit.x},polarity=Math.sign((prior.x-B.x)*normal.x+(prior.y-B.y)*normal.y)||1;
       const destX=direct.x>0?V.x:U.x,maxX=Math.abs(destX-B.x)/Math.max(.01,Math.abs(direct.x));
       const tailLen=Math.min(branchWidth*4.4,H*.29,Math.max(0,maxX-branchWidth*.6));let post='';
       if(tailLen>8){
         const off=Math.min(branchWidth*.49,tailLen*.18),S=run(B,normal,polarity*off),DS=run(D,normal,polarity*off),E=run(B,direct,tailLen);
         parts[n-4]=DS.x;parts[n-3]=DS.y;parts[n-2]=S.x;parts[n-1]=S.y;
         post=' C '+xy(run(S,direct,tailLen*.43))+' '+xy(run(E,direct,-tailLen*.43))+' '+xy(E);
       }
       return pre+' '+parts.slice(3).join(' ')+post;
     }
     // The outer connectors surround two inner loop ramps.
     // Endpoints share the exact road tangent, avoiding abrupt Y/T intersections.
     for(const [side,arm,order] of [[-1,-1,0],[-1,1,1],[1,-1,1],[1,1,0]]){
       const mainY=center.y+side*H*(arm===-1?(side===1?1.03:.83):order?.73:.54),A=atY(mainY);
       const p0=atY(mainY-4),p1=atY(mainY+4),t=unit(p1.x-p0.x,p1.y-p0.y);
       const available=arm<0?center.x-U.x:V.x-center.x;
       if(available<rampWidth*2.8)continue;
       const B=crossPoint(center.x+arm*available*(arm===-1?(side===1?.88:.76):order?.82:.62));
       const toward={x:-side*t.x,y:-side*t.y},outward={x:arm*crossUnit.x,y:arm*crossUnit.y};
       const dist=Math.hypot(B.x-A.x,B.y-A.y),handle=Math.min(dist*.51,H*.47);
       let C=run(A,toward,handle),D=run(B,outward,-handle),ramp='M '+xy(A)+' C '+xy(C)+' '+xy(D)+' '+xy(B);
       // The longer connectors sweep around the card, not through its center.
       if(side===-1&&arm===-1){
         // Pass outside and above the upper loop instead of crossing its pavement.
         const P={x:A.x-W*.30,y:T-H*.19},v={x:-1,y:0};
         C=run(A,toward,H*.14);D=run(B,outward,-Math.min(W*.15,H*.31));
         ramp='M '+xy(A)+' C '+xy(C)+' '+xy(run(P,v,-W*.12))+' '+xy(P)+' C '+xy(run(P,v,W*.10))+' '+xy(D)+' '+xy(B);
       }else if(side===1&&arm===-1){
         const P={x:L+W*.15,y:T+H*1.11},v=unit(-.7,-1),k=Math.min(W*.16,H*.34);
         const Q={x:A.x-W*.05,y:A.y-H*.28},q=unit(-.57,-.82),j=H*.115;
         C=run(A,toward,H*.135);D=run(B,outward,-Math.min(W*.22,H*.47));
         ramp='M '+xy(A)+' C '+xy(C)+' '+xy(run(Q,q,-j))+' '+xy(Q)+' C '+xy(run(Q,q,H*.26))+' '+xy(run(P,v,-k))+' '+xy(P)+' C '+xy(run(P,v,k))+' '+xy(D)+' '+xy(B);
       }else if(side===-1&&arm===1&&available>H*.42){
         const P={x:center.x+available*.60,y:center.y-H*.30},v=unit(.30,1),k=H*.19;
         C=run(A,toward,H*.32);D=run(B,outward,-Math.min(available*.20,H*.15));
         ramp='M '+xy(A)+' C '+xy(C)+' '+xy(run(P,v,-k))+' '+xy(P)+' C '+xy(run(P,v,k))+' '+xy(D)+' '+xy(B);
       }
       road(withMergeLanes(ramp,arm),rampWidth,true,'ramp');
     }
     // Loop connectors occupy the broad left-hand side, like the supplied plan.
     // Each starts along the main alignment and ends tangentially on the diagonal.
     const leftRun=center.x-U.x,rx=Math.min(leftRun*.19,W*.15),ry=H*.29;
     if(rx>rampWidth*2.2){
       const k=.55228475;
       for(const side of [-1,1]){
         const yA=center.y+side*H*.30,A=atY(yA),a0=atY(yA-4),a1=atY(yA+4),t=unit(a1.x-a0.x,a1.y-a0.y);
         const away={x:side*t.x,y:side*t.y};
         const P={x:A.x-rx,y:A.y+side*ry},Q={x:A.x-2*rx,y:A.y};
         const B=crossPoint(center.x-leftRun*(side<0?.29:.43));
         const towardCross=side<0?crossUnit:{x:-crossUnit.x,y:-crossUnit.y};
         const qdir={x:0,y:-side},lastHandle=Math.min(rx*.75,Math.hypot(B.x-Q.x,B.y-Q.y)*.42);
         const arc='M '+xy(A)+' C '+xy(run(A,away,k*ry))+' '+xy({x:P.x+k*rx,y:P.y})+' '+xy(P)
           +' C '+xy({x:P.x-k*rx,y:P.y})+' '+xy({x:Q.x,y:Q.y+side*k*ry})+' '+xy(Q)
           +' C '+xy(run(Q,qdir,Math.min(ry*.82,Math.hypot(B.x-Q.x,B.y-Q.y)*.52)))+' '+xy(run(B,towardCross,-lastHandle))+' '+xy(B);
         road(withMergeLanes(arc,-1),rampWidth,true,'loop');
       }
     }
     svg.dataset.junctionTop=String(Math.round(atY(T).x-L));svg.dataset.junctionBottom=String(Math.round(atY(T+H).x-L));
    }
   }
   const intoRect=(r,pad=0)=>({x1:r.left-rect.left-pad,x2:r.right-rect.left+pad,y1:r.top-rect.top-pad,y2:r.bottom-rect.top+pad});
   const contains=(b,p)=>p.x>=b.x1&&p.x<=b.x2&&p.y>=b.y1&&p.y<=b.y2;
   const blocks=[...page.querySelectorAll('p')].filter(n=>!n.closest('.zt-card,.zt-case-cut,.zt-evidence-card,.zt-audit,.zt-fleet-stage')).map(n=>n.getBoundingClientRect()).filter(r=>r.height>38&&r.width>130).map(r=>intoRect(r,5));
   const phones=[...page.querySelectorAll('.zt-device-shell')].map(n=>intoRect(n.getBoundingClientRect(),-5));
   ranges=[];let begin=null;
   for(let l=0;l<=total+5;l+=5){
    const p=surface.getPointAtLength(Math.min(l,total)),inside=l<total&&blocks.some(b=>contains(b,p));
    if(inside&&begin===null)begin=l;
    if(!inside&&begin!==null){
     if(l-begin>=18){
      const a=Math.max(0,begin-30*scale),minLen=narrow?135:190;let b=Math.min(total-155,Math.max(l+16*scale,a+minLen));
      // If a handset is close ahead, place the exit beneath it, rather than making a tiny tunnel.
      for(let q=b;q<Math.min(total-155,b+(narrow?240:380));q+=8){const p=surface.getPointAtLength(q);if(phones.some(r=>contains(r,p))){b=Math.min(total-155,q+36*scale);break}}
      if(b>a+20)ranges.push([a,b]);
     }begin=null
    }
   }
   const merged=[];for(const r of ranges){const last=merged.at(-1);if(last&&r[0]-last[1]<65)last[1]=Math.max(last[1],r[1]);else merged.push(r)}ranges=merged;
   portals.replaceChildren();while(mask.children.length>1)mask.lastChild.remove();
   for(const [a,b] of ranges){
     mask.append(el('path',{d,stroke:'black','stroke-width':roadWidth+10,'stroke-dasharray':'0 '+a+' '+(b-a)+' '+(total+1),style:'stroke-linecap:butt;stroke-linejoin:round;fill:none'}));
     for(const [l,entry] of [[a,true],[b,false]]){const p=surface.getPointAtLength(l),p1=surface.getPointAtLength(Math.max(0,l-3)),p2=surface.getPointAtLength(Math.min(total,l+3));const dx=p2.x-p1.x,dy=p2.y-p1.y,angle=Math.atan2(dy,dx)*180/Math.PI-90;
      const mouth=el('g',{class:'zt-journey-mouth',transform:'translate('+p.x+' '+p.y+') rotate('+angle+')'}),depth=narrow?11:17,half=roadWidth*.48;
      mouth.append(el('rect',{x:-half,y:entry?-depth:0,width:half*2,height:depth,rx:1,fill:'url(#zt-journey-shadow-'+(entry?'entry':'exit')+')'}));
      mouth.append(el('line',{class:'zt-journey-portal',x1:-half,y1:0,x2:half,y2:0}));portals.append(mouth);}
   }
   svg.dataset.tunnelCount=String(ranges.length);svg.dataset.tunnelLengths=ranges.map(([a,b])=>Math.round(b-a)).join(',');dirty=false;return true;
 }
 function draw(){
   raf=0;const rect=page.getBoundingClientRect();if(!rect.height){dirty=true;return}
   if(dirty&&!measure(rect))return;if(!total)return;
   const natural=innerHeight*.36-rect.top,remaining=Math.max(0,rect.bottom-innerHeight),stage=end-235,approach=smooth(clamp(1-remaining/650,0,1));
   let y=clamp(natural+(stage-natural)*approach,start,stage),finishState='reading';
   if(remaining<=4){
     if(exitStart===null)exitStart=performance.now();
     const t=reduced.matches?1:clamp((performance.now()-exitStart)/1050,0,1);
     y=stage+(end-stage)*smooth(t);finishState=t>=1?'departed':'driving-out';if(t<1&&!raf)raf=requestAnimationFrame(draw);
   }else exitStart=null;
   let lo=0,hi=total;for(let i=0;i<18;i++){const n=(lo+hi)/2;if(surface.getPointAtLength(n).y<y)lo=n;else hi=n;}
   const len=(lo+hi)/2,a=surface.getPointAtLength(len),b=surface.getPointAtLength(Math.min(total,len+4)),c=surface.getPointAtLength(Math.max(0,len-4));
   const angle=Math.atan2(b.y-c.y,b.x-c.x)*180/Math.PI+90;
   car.setAttribute('transform','translate('+a.x+' '+a.y+') rotate('+angle+') scale('+scale+')');
   const underground=ranges.some(([a,b])=>len>=a+24*scale&&len<=b-24*scale);
   car.style.visibility=(natural<start-20||underground||finishState==='departed')?'hidden':'visible';
   svg.dataset.inTunnel=String(underground);svg.dataset.journeyProgress=String(Math.round(len/total*1000)/1000);svg.dataset.finishState=finishState;
 }
 function schedule(measure=false){if(measure)dirty=true;if(!raf)raf=requestAnimationFrame(draw)}
 if('ResizeObserver' in window)new ResizeObserver(()=>schedule(true)).observe(page);
 window.addEventListener('scroll',()=>schedule(),{passive:true});window.addEventListener('resize',()=>schedule(true),{passive:true});
 window.addEventListener('hashchange',()=>schedule(true));page.addEventListener('toggle',()=>schedule(true),true);document.fonts?.ready.then(()=>schedule(true));
 schedule(true);
})();

/* Keep short Russian prepositions/conjunctions with the following word, including newly shown case copy. */
(()=>{
 const page=document.querySelector('#page-moy-zsd .zt-page');if(!page)return;
 const pre=/(?<![\p{L}\p{N}_-])(в|во|к|ко|с|со|у|о|об|обо|от|ото|до|по|на|за|из|изо|без|для|при|про|над|под|через|перед|и|а|но|или|да|не|ни)[ \t]+(?=[^\s]|$)/giu;
 const post=/([\p{L}\p{N}])[ \t]+(ли|же|бы|б)(?![\p{L}\p{N}_-])/giu;
 function format(n){if(n.nodeType!==Node.TEXT_NODE||!n.parentElement||n.parentElement.closest('script,style,svg,textarea,pre,code'))return;
  const t=n.data.replace(pre,'$1\u00a0').replace(post,'$1\u00a0$2');if(t!==n.data)n.data=t;
 }
 function walk(n){if(n.nodeType===Node.TEXT_NODE){format(n);return}if(n.nodeType!==Node.ELEMENT_NODE||n.closest('script,style,svg,textarea,pre,code'))return;const tree=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);while(tree.nextNode())format(tree.currentNode)}
 walk(page);
 new MutationObserver(records=>{for(const r of records){if(r.type==='characterData')format(r.target);else for(const n of r.addedNodes)walk(n)}}).observe(page,{subtree:true,childList:true,characterData:true});
 // Highlight compression only, preserving the original artwork and its alpha channel.
 if(!page.querySelector('#zt-soft-highlights')){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('width','0');svg.setAttribute('height','0');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.style.cssText='position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  svg.innerHTML='<defs><filter id="zt-soft-highlights" color-interpolation-filters="sRGB" x="-10%" y="-10%" width="120%" height="120%"><feComponentTransfer><feFuncR type="table" tableValues="0 .25 .50 .72 .88"/><feFuncG type="table" tableValues="0 .25 .50 .72 .88"/><feFuncB type="table" tableValues="0 .25 .50 .72 .88"/></feComponentTransfer></filter></defs>';
  page.append(svg);
 }
})();

/* Preserve the original Figma callout lettering while removing its white matte. */
(()=>{
 const stage=document.querySelector('#page-moy-zsd .zt-fleet-stage>svg');
 if(!stage||stage.querySelector('#zt-fleet-label-ink'))return;
 const ns='http://www.w3.org/2000/svg',defs=document.createElementNS(ns,'defs');
 defs.innerHTML='<filter id="zt-fleet-label-ink" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -.2126 -.7152 -.0722 0 1" result="inkMask"/><feComposite in="inkMask" in2="SourceAlpha" operator="in" result="alphaMask"/><feFlood flood-color="var(--ink)" result="ink"/><feComposite in="ink" in2="alphaMask" operator="in"/></filter>';
 stage.prepend(defs);
})();
