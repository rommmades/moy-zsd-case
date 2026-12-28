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


/* Scroll-driven road and top-view car. Live geometry keeps the route behind the content. */
(()=>{
 const page=document.querySelector('#page-moy-zsd .zt-page');
 if(!page||page.querySelector('.zt-journey-road'))return;
 const ns='http://www.w3.org/2000/svg';
 const el=(name,attrs={})=>{const n=document.createElementNS(ns,name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n;};
 const svg=el('svg',{class:'zt-journey-road','aria-hidden':'true',focusable:'false'});
 const defs=el('defs'),mask=el('mask',{id:'zt-journey-occlusion',maskUnits:'userSpaceOnUse',maskContentUnits:'userSpaceOnUse'});
 const back=el('rect',{fill:'white'});mask.append(back);defs.append(mask);svg.append(defs);
 const layer=el('g',{mask:'url(#zt-journey-occlusion)'});
 const edge=el('path',{class:'zt-journey-edge'}),surface=el('path',{class:'zt-journey-surface'}),dash=el('path',{class:'zt-journey-dash'}),passed=el('path',{class:'zt-journey-passed'});
 layer.append(edge,surface,dash,passed);
 const car=el('g',{class:'zt-journey-car'});
 car.innerHTML='<g><rect x="-12" y="-14" width="4" height="9" rx="2" fill="#23323a"/><rect x="8" y="-14" width="4" height="9" rx="2" fill="#23323a"/><rect x="-12" y="7" width="4" height="9" rx="2" fill="#23323a"/><rect x="8" y="7" width="4" height="9" rx="2" fill="#23323a"/><rect x="-10" y="-21" width="20" height="42" rx="7" fill="var(--journey-car)"/><path d="M-7 -15Q0 -18 7 -15L6 -7H-6Z" style="fill:#e9f8fa;stroke:none"/><rect x="-7" y="-5" width="14" height="15" rx="3" fill="#f1f8fa"/><path d="M-6 12H6L7 17Q0 19 -7 17Z" style="fill:#d5e8ef;stroke:none"/><rect x="-7.5" y="-20" width="5" height="2.5" rx="1.2" fill="#fff"/><rect x="2.5" y="-20" width="5" height="2.5" rx="1.2" fill="#fff"/><rect x="-7.5" y="18" width="5" height="2.4" rx="1.2" fill="#e76863"/><rect x="2.5" y="18" width="5" height="2.4" rx="1.2" fill="#e76863"/></g>';
 layer.append(car);svg.append(layer);page.append(svg);
 const sections=[...page.querySelectorAll(':scope > .zt-section')].flatMap(s=>s.id==='zsd-solution'?[s,...s.querySelectorAll(':scope > .zt-section')]:[s]);
 let raf=0,dirty=true,total=0,start=0,end=1,scale=1;
 function measure(rect){
   const w=page.clientWidth,h=page.clientHeight;if(!w||!h)return false;
   const extend=innerWidth>=1200?44:0;svg.setAttribute('viewBox',(-extend)+' 0 '+(w+extend*2)+' '+h);mask.setAttribute('x',-extend);mask.setAttribute('y','0');mask.setAttribute('width',w+extend*2);mask.setAttribute('height',h);back.setAttribute('x',-extend);back.setAttribute('width',w+extend*2);back.setAttribute('height',h);
   const narrow=w<=720, margin=extend?-20:narrow?11:14;
   scale=narrow?.66:w<950?.85:1;
   const positions=sections.map(s=>s.querySelector('h2,h3')?.getBoundingClientRect().top-rect.top).filter(Number.isFinite);
   if(positions.length<2)return false;
   start=Math.max(0,positions[0]-24);end=Math.min(h-24,positions.at(-1)+Math.min(250,h-positions.at(-1)-32));
   const xLeft=margin,xRight=w-margin;
   const anchors=[{x:xLeft,y:start}];
   let i=0;for(let j=1;j<positions.length;j++){
    const y=positions[j]-20;if(y-anchors.at(-1).y<180)continue;
    anchors.push({x:(++i%2)?xRight:xLeft,y});
   }
   if(end-anchors.at(-1).y>24)anchors.push({x:anchors.at(-1).x,y:end});else end=anchors.at(-1).y;
   let d='M '+anchors[0].x+' '+anchors[0].y;
   for(let k=1;k<anchors.length;k++){
     const a=anchors[k-1],b=anchors[k],gap=b.y-a.y;
     d+=' C '+a.x+' '+(a.y+gap*.41)+' '+b.x+' '+(b.y-gap*.41)+' '+b.x+' '+b.y;
   }
   const roadWidth=narrow?16:extend?30:22;
   edge.setAttribute('stroke-width',roadWidth);surface.setAttribute('stroke-width',roadWidth-2);for(const p of [edge,surface,dash,passed])p.setAttribute('d',d);
   total=edge.getTotalLength();
   while(mask.children.length>1)mask.lastChild.remove();
   const add=(r,pad,rx)=>{if(!r.width||!r.height)return;mask.append(el('rect',{x:r.left-rect.left-pad,y:r.top-rect.top-pad,width:r.width+pad*2,height:r.height+pad*2,rx,fill:'black'}))};
   for(const node of page.querySelectorAll('.zt-hero,.zt-card,.zt-audit,.zt-case-cut,.zt-evidence-card,.zt-device-shell,.zt-fleet-stage,.zt-context-app,.zt-jobs,.zt-job-graph,[class*="job-graph"],figure img,figure video,button,svg:not(.zt-journey-road):not(.zt-journey-road *)')){
    if(node.closest('.zt-journey-road'))continue;
    let r=node.getBoundingClientRect();add(r,0,10);
   }
   for(const node of page.querySelectorAll('h1,h2,h3,h4,p,figcaption,li,summary')){
     if(node.closest('.zt-journey-road'))continue;
     const r=node.getBoundingClientRect();if(!r.width||!r.height)continue;
     add(r,10,10);

   }
   dirty=false;return true;
 }
 function draw(){
   raf=0;const rect=page.getBoundingClientRect();if(!rect.height){dirty=true;return}
   if(dirty&&!measure(rect))return;if(!total)return;
   const y=Math.max(start,Math.min(end,innerHeight*.36-rect.top));
   let lo=0,hi=total;for(let i=0;i<18;i++){const n=(lo+hi)/2;if(edge.getPointAtLength(n).y<y)lo=n;else hi=n;}
   const len=(lo+hi)/2,a=edge.getPointAtLength(len),b=edge.getPointAtLength(Math.min(total,len+4)),c=edge.getPointAtLength(Math.max(0,len-4));
   const angle=Math.atan2(b.y-c.y,b.x-c.x)*180/Math.PI+90;
   car.setAttribute('transform','translate('+a.x+' '+a.y+') rotate('+angle+') scale('+scale+')');
   car.style.visibility=(innerHeight*.36-rect.top<start-10||innerHeight*.36-rect.top>end+20)?'hidden':'visible';
   passed.setAttribute('stroke-dasharray',len+' '+(total+1));
   svg.dataset.journeyProgress=String(Math.round(len/total*1000)/1000);
 }
 function schedule(measure=false){if(measure)dirty=true;if(!raf)raf=requestAnimationFrame(draw)}
 if('ResizeObserver' in window)new ResizeObserver(()=>schedule(true)).observe(page);
 window.addEventListener('scroll',()=>schedule(),{passive:true});window.addEventListener('resize',()=>schedule(true),{passive:true});
 window.addEventListener('hashchange',()=>schedule(true));page.addEventListener('toggle',()=>schedule(true),true);document.fonts?.ready.then(()=>schedule(true));
 schedule(true);
})();
