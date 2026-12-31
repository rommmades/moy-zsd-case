(()=>{const page=document.querySelector('.zt-page');if(!page)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),visible=()=>location.hash.replace(/\/$/,'')==='#case/moy-zsd'&&!document.hidden;
const hero=page.querySelector('[data-zt-cover]'), movie=hero.querySelector('.zt-cover-native');let coverOnscreen=false;
// Native Figma exports are calibrated to sRGB. Prefer direct RGB VP9 to avoid
// OS/hardware-specific YUV matrix decisions; MP4 remains a compatibility fallback.
function preferredRgb(v,url){return url&&v.canPlayType('video/webm; codecs="vp9"')?url.replace(/-figma-dec25-nav-srgb\.mp4(?:\?v=\d+)?$/,'-figma-dec30-rgb.webm?v=2'):url}
const coverMp4=movie.getAttribute('src');
const coverRgb=preferredRgb(movie,coverMp4);
if(coverRgb!==coverMp4)movie.src=coverRgb;
function fallbackRgb(v,mp4){if(!mp4||v.dataset.ztRgbFallback||!v.getAttribute('src')?.includes('-figma-dec30-rgb.webm'))return false;v.dataset.ztRgbFallback='1';v.src=mp4;return true;}

function syncPlayback(v,b){const running=!v.paused&&!v.ended;b.toggleAttribute('data-playing',running);if(b.textContent)b.textContent='';b.setAttribute('aria-label',running?'Приостановить анимацию':'Воспроизвести анимацию');return running}
function uiCover(){hero.classList.toggle('is-running',!movie.paused&&!movie.ended);}
function coverDraw(){const run=coverOnscreen&&visible()&&!reduced.matches;if(run){movie.muted=true;movie.play().then(uiCover,uiCover)}else movie.pause();uiCover();}
movie.addEventListener('loadeddata',()=>{hero.classList.add('zt-native-ready');uiCover()});
const playbackEvents=['play','playing','pause','ended','emptied','timeupdate','seeking','seeked'];
for(const name of playbackEvents)movie.addEventListener(name,uiCover);
movie.addEventListener('error',()=>{hero.classList.remove('zt-native-ready');if(fallbackRgb(movie,coverMp4)){coverDraw();return}uiCover()});

const videos=[...page.querySelectorAll('[data-zt-video]')].map(v=>({v,button:v.closest('figure').querySelector('.zt-film-control'),inside:false,manual:false,manualStart:false}));
function drawVideo(o){syncPlayback(o.v,o.button);}
function preparePoster(v){if(!v.getAttribute('poster')&&v.dataset.ztPoster)v.poster=v.dataset.ztPoster;}
function playVideo(o,force=false){if(!visible()||(!force&&(!o.inside||o.manual||reduced.matches)))return;preparePoster(o.v);if(!o.v.getAttribute('src'))o.v.src=o.v.dataset.ztRgbFallback?o.v.dataset.ztVideo:preferredRgb(o.v,o.v.dataset.ztVideo);o.v.muted=true;o.v.play().then(()=>drawVideo(o),()=>drawVideo(o));drawVideo(o);}
for(const o of videos){o.button.addEventListener('click',()=>{if(o.v.paused||o.v.ended){o.manual=false;o.manualStart=true;playVideo(o,true)}else{o.manual=true;o.manualStart=false;o.v.pause();drawVideo(o)}});for(const name of playbackEvents)o.v.addEventListener(name,()=>drawVideo(o));o.v.addEventListener('error',()=>{if(fallbackRgb(o.v,o.v.dataset.ztVideo)){if(o.inside&&!o.manual)playVideo(o,o.manualStart);return}drawVideo(o)});drawVideo(o);}
const io=new IntersectionObserver(events=>{for(const e of events){if(e.target===hero){coverOnscreen=e.isIntersecting;coverDraw();continue}const o=videos.find(x=>x.v===e.target);if(!o)continue;if(e.intersectionRatio>=.43){o.inside=true;playVideo(o)}else if(e.intersectionRatio<.2){o.inside=false;o.manual=false;o.manualStart=false;o.v.pause();drawVideo(o)}}},{threshold:[0,.2,.43]});
io.observe(hero);for(const o of videos)io.observe(o.v);
const mediaNear=new IntersectionObserver(events=>{for(const e of events)if(e.isIntersecting){if(e.target.tagName==='VIDEO')preparePoster(e.target);else e.target.setAttribute('data-zt-impact-ready','');mediaNear.unobserve(e.target);}},{rootMargin:'1200px 0px'});for(const o of videos)mediaNear.observe(o.v);const impactArtGrid=page.querySelector('.zt-impact-grid');if(impactArtGrid)mediaNear.observe(impactArtGrid);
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
 const work='assets/zsd/spec/fleet-clean-work-arrow@3x.png?v=11',personal='assets/zsd/spec/fleet-clean-personal-arrow@3x.png?v=10',atlas='assets/zsd/spec/fleet-component-states-arrow@3x.png?v=11';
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
 let preparing=false;function prepareFleet(){if(preparing)return;preparing=true;stage.querySelectorAll('[data-zt-fleet-src]').forEach(n=>{n.setAttribute('href',n.dataset.ztFleetSrc);n.removeAttribute('data-zt-fleet-src')});
 Promise.all([work,personal,atlas,'assets/zsd/spec/fleet-callouts-layer@3x.png?v=9'].map(src=>{const img=new Image();img.src=src;return img.decode()})).then(()=>{ready=true;draw();showCallout();arm()}).catch(()=>{userPlaying=false;play.disabled=true;draw();arm()});
 }
 const fleetNear=new IntersectionObserver(events=>{if(events.some(e=>e.isIntersecting)){prepareFleet();fleetNear.disconnect()}},{rootMargin:'1200px 0px'});fleetNear.observe(stage);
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
 const stories=el('g',{class:'zt-journey-stories','aria-hidden':'true'}),coin=el('g',{class:'zt-journey-coin'}),burst=el('g',{class:'zt-journey-coin-burst'}),park=el('g',{class:'zt-journey-breakdown'});
 const gold=el('linearGradient',{id:'zt-coin-gold',x1:'0%',y1:'0%',x2:'100%',y2:'100%'});for(const [offset,color] of [[0,'#fff1b4'],[.42,'#e9b955'],[1,'#bd8430']])gold.append(el('stop',{offset,'stop-color':color}));
 const haze=el('radialGradient',{id:'zt-smoke-haze'});haze.append(el('stop',{offset:0,'stop-color':'#7c8b96','stop-opacity':.65}),el('stop',{offset:.48,'stop-color':'#a0adb6','stop-opacity':.4}),el('stop',{offset:1,'stop-color':'#a0adb6','stop-opacity':0}));defs.append(gold,haze);
 const edgeGold=el('linearGradient',{id:'zt-coin-edge-gold',x1:'0%',x2:'100%',y1:'0%',y2:'0%'});
 for(const [offset,color] of [[0,'#a46b22'],[.2,'#d9a13d'],[.5,'#f5cd78'],[.78,'#c48c32'],[1,'#9c621d']])edgeGold.append(el('stop',{offset,'stop-color':color}));defs.append(edgeGold);
 // A single, opaque projection of a closed cylinder. The rim is the convex hull
 // of both circular faces, not a detached third plane.
 const rim=el('path',{class:'zt-coin-cylinder',style:'fill:url(#zt-coin-edge-gold)',stroke:'#a9762a','stroke-width':.38});
 const grooves=el('g',{class:'zt-coin-grooves'}),grooveLines=[];
 for(let y=-9.6;y<=9.7;y+=1.6){const line=el('line',{stroke:'#95611f','stroke-opacity':.7,'stroke-width':.5,'stroke-linecap':'round'});grooves.append(line);grooveLines.push([y,line]);}
 const face=el('g',{class:'zt-coin-face'});
 face.append(el('circle',{r:10.4,fill:'url(#zt-coin-gold)',stroke:'#d3a349','stroke-width':.58}),el('circle',{r:8,fill:'none',stroke:'#fff1bf','stroke-width':.85}));
 const ruble=el('text',{x:0,y:4.2,'text-anchor':'middle','font-size':12,'font-family':'Manrope, Arial, sans-serif','font-weight':800,fill:'#91611f'});ruble.textContent='\u20bd';face.append(ruble);coin.append(rim,grooves,face);
 let coinFrame=0,coinTime=0,coinLast=0;
 function projectCoin(theta){
   const R=10.4,half=2.45,s=Math.sin(theta),c=Math.cos(theta),rx=Math.max(.001,R*Math.abs(c)),offset=half*s,h=Math.abs(offset),near=(c>=0?1:-1)*offset,side=near>=0?-1:1;
   rim.setAttribute('d','M '+(-h)+' '+(-R)+' H '+h+' A '+rx+' '+R+' 0 0 1 '+h+' '+R+' H '+(-h)+' A '+rx+' '+R+' 0 0 1 '+(-h)+' '+(-R)+' Z');
   for(const [y,line] of grooveLines){const q=side*Math.sqrt(Math.max(0,1-y*y/(R*R)))*rx;line.setAttribute('x1',(-h+q).toFixed(3));line.setAttribute('x2',(h+q).toFixed(3));line.setAttribute('y1',y);line.setAttribute('y2',y);}
   grooves.setAttribute('opacity',Math.min(1,h/.8));
   face.setAttribute('transform','translate('+near+' 0) scale('+Math.abs(c)+' 1)');
   face.setAttribute('visibility',rx<.15?'hidden':'visible');coin.dataset.edgeWidth=(2*h).toFixed(3);coin.dataset.faceWidth=(2*rx).toFixed(3);
 }
 function spinCoin(now){coinFrame=0;if(!coin.classList.contains('is-visible')||document.hidden||reduced.matches){coinLast=0;return;}if(coinLast)coinTime+=Math.min(now-coinLast,60);coinLast=now;projectCoin(coinTime/2800*Math.PI*2);coinFrame=requestAnimationFrame(spinCoin);}
 projectCoin(0);
 burst.append(el('circle',{r:11,fill:'none',stroke:'#dca640','stroke-width':1.6}),el('circle',{r:16,fill:'none',stroke:'#dca640','stroke-opacity':.4,'stroke-width':.8}));
 park.append(el('image',{class:'zt-breakdown-car',href:'assets/zsd/spec/zsd-journey-car.png?v=1',x:-12,y:-24,width:24,height:48,preserveAspectRatio:'xMidYMid meet'}));
 const lights=el('g',{class:'zt-breakdown-lights'});
 // Hazard lamps follow the bumper geometry. Each beam has a crisp origin
 // along the lamp edge and fades outwards, never through the car body.
 {
   const g=el('radialGradient',{id:'zt-hazard-rear',gradientUnits:'userSpaceOnUse',cx:0,cy:0,r:1,gradientTransform:'translate(0 .15) scale(5.8 11.5)'});
   for(const [offset,opacity] of [[0,.84],[.22,.60],[.58,.15],[1,0]])g.append(el('stop',{offset,'stop-color':'#ffb43b','stop-opacity':opacity}));defs.append(g);
 }
 for(const direction of [-1,1])for(const side of [-1,1]){
   const x=side*8.05,y=direction*19.2;
   const beam=el('g',{transform:'translate('+x+' '+y+') scale(1 '+direction+')'});
   beam.append(el('path',{d:'M -2.2 0 H 2.2 Q 6.7 5 6.3 11.5 H -6.3 Q -6.7 5 -2.2 0 Z',style:'fill:url(#zt-hazard-rear)'}),el('path',{d:'M -2.5 0 Q -2.5 .85 -1.5 1.1 H 1.5 Q 2.5 .85 2.5 0 Z',style:'fill:#ffc24c',stroke:'#ffd98a','stroke-width':.3}));
   lights.append(beam);
 }park.append(lights);
 // Reflective warning triangle: clear centre and red rim.
 const hazard=el('g',{class:'zt-breakdown-warning'});
 hazard.append(el('path',{d:'M 0 -6 L 6.2 4.5 H -6.2 Z',fill:'none',stroke:'#9a613d','stroke-opacity':.17,'stroke-width':2.1,transform:'translate(.45 .9)','stroke-linejoin':'round'}),el('path',{d:'M 0 -6 L 6.2 4.5 H -6.2 Z M 0 -2.2 L -2.9 2.6 H 2.9 Z',style:'fill:#d66f52','fill-rule':'evenodd','stroke-linejoin':'round'}),el('path',{d:'M -4.55 3.65 L 0 -4.5 L 4.55 3.65',fill:'none',stroke:'#f6b194','stroke-width':.55,'stroke-linejoin':'round'}));park.append(hazard);
 const smoke=el('g',{class:'zt-breakdown-smoke',transform:'translate(0 -18)'});for(const [x,y,r,delay] of [[-2,-3,8,0],[3,-11,10,-.9],[-4,-20,12,-1.8]])smoke.append(el('circle',{class:'zt-smoke-puff',cx:x,cy:y,r,fill:'url(#zt-smoke-haze)',style:'animation-delay:'+delay+'s'}));park.append(smoke);
 const gate=el('g',{class:'zt-toll-gate','aria-hidden':'true'});
 // Two lane signs on one overhead frame, symmetric about the road centreline.
 const supports=el('g',{class:'zt-toll-supports',transform:'translate(17.5 0)'});supports.append(el('rect',{x:-54,y:-2,width:73,height:8,rx:2,fill:'#9aabb340',transform:'translate(1.5 3.5)'}),el('rect',{x:-53,y:-4,width:71,height:8,rx:1.5,fill:'#c6d3d9',stroke:'#9daeb7','stroke-width':.5}),el('path',{d:'M -52 -3 L -46 3 L -40 -3 L -34 3 L -28 -3 L -22 3 L -16 -3 L -10 3 L -4 -3 L 2 3 L 8 -3 L 14 3 L 17 -3',stroke:'#8fa3ae','stroke-width':.7}));
 for(const x of [-52,17])supports.append(el('rect',{x:x-2.5,y:-7,width:5,height:14,rx:1.5,fill:'#a9bac2',stroke:'#91a4af','stroke-width':.5}));gate.append(supports);
 const gateSign=el('g',{class:'zt-toll-sign zt-toll-sign--transponder',transform:'translate(17 0)'});gateSign.append(el('rect',{x:-15,y:-15,width:30,height:30,rx:2.2,class:'zt-toll-sign-plate'}));
 const cashSign=el('g',{class:'zt-toll-sign zt-toll-sign--cash',transform:'translate(-17 0)'});
 cashSign.append(el('rect',{x:-15,y:-15,width:30,height:30,rx:2.2,class:'zt-toll-cash-plate'}));
 // Cash: two offset banknotes and a coin. The same solid icon weight as the transponder sign.
 cashSign.append(el('rect',{x:-10.8,y:-8.3,width:20,height:12.4,rx:1.4,fill:'#202020',transform:'rotate(-10)'}),el('rect',{x:-11,y:-5.8,width:20,height:12.4,rx:1.4,fill:'#111111',stroke:'#f1c55b','stroke-width':.7}),el('rect',{x:-8.5,y:-3.5,width:15,height:7.8,rx:.8,fill:'#f1c55b'}),el('circle',{cx:-1,cy:.4,r:2.8,fill:'#111111'}),el('path',{d:'M -7.8 -3.5 v1.7 h-1 M 5.7 4.3 v-1.7 h1',fill:'none',stroke:'#111111','stroke-width':.9,'stroke-linecap':'round'}),el('circle',{cx:7.3,cy:6.2,r:5,fill:'#111111',stroke:'#f1c55b','stroke-width':.8}),el('circle',{cx:7.3,cy:6.2,r:3.3,fill:'none',stroke:'#f1c55b','stroke-width':.7}));
 gate.append(cashSign);
 // Solid front-view car and three contactless-wave arcs, as on the road sign.
 const roadGlyph=el('g',{transform:'translate(-15 -15)'});
 const carGlyph='M 4.8 14.4 L 6.6 10 Q 7.2 8.8 8.6 8.8 H 16.1 Q 17.6 8.8 18.2 10 L 20 14.3 Q 21.5 14.8 21.5 16.2 V 21.1 Q 21.5 21.9 20.5 21.9 H 19.9 V 23.6 Q 19.9 24.3 19.1 24.3 H 17.4 Q 16.6 24.3 16.6 23.6 V 21.9 H 8 V 23.6 Q 8 24.3 7.2 24.3 H 5.5 Q 4.7 24.3 4.7 23.6 V 21.9 H 4 Q 3 21.9 3 21.1 V 16.2 Q 3 14.8 4.8 14.4 Z M 8.2 10.5 H 16.5 L 18 14.2 H 6.7 Z M 5 16.8 Q 5 16.2 5.7 16.2 H 8.6 Q 9.3 16.2 9.3 16.9 V 18 H 5 Z M 15.4 16.9 Q 15.4 16.2 16.1 16.2 H 19 Q 19.7 16.2 19.7 16.8 V 18 H 15.4 Z';
 const carShape=el('path',{d:carGlyph,class:'zt-toll-car-solid','fill-rule':'evenodd',transform:'translate(.75 4.1) scale(.87 .87)'});
 roadGlyph.append(carShape,el('path',{d:'M 18.8 4.5 A 8.8 8.8 0 0 1 27.5 13.3 M 18.8 7.4 A 5.9 5.9 0 0 1 24.7 13.3 M 18.8 10.4 A 2.9 2.9 0 0 1 21.7 13.3',class:'zt-toll-radio','stroke-width':1.6,'stroke-linecap':'round'}));gateSign.append(roadGlyph);
 gate.append(gateSign);
 stories.append(park,coin,burst);svg.append(stories);let coinL=null,parkL=null,coinPoint=null,parkPoint=null,gateL=null;
 const carLayer=el('g',{mask:'url(#zt-journey-underground)'}),car=el('g',{class:'zt-journey-car'});
 car.append(el('image',{href:'assets/zsd/spec/zsd-journey-car.png?v=1',x:-12,y:-24,width:24,height:48,preserveAspectRatio:'xMidYMid meet'}));carLayer.append(car);svg.append(carLayer,gate);page.append(svg);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // Sound feedback defaults on, remembers mute, and respects browser autoplay restrictions.
 const dock=document.getElementById('themeModeDock'),soundBtn=document.createElement('button');
 soundBtn.type='button';soundBtn.className='theme-choice zt-journey-sound';soundBtn.hidden=true;soundBtn.setAttribute('aria-pressed','false');
 soundBtn.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none"><path d="M4 9h4l5-4v14l-5-4H4Z" fill="currentColor"/><path class="zt-sound-waves" d="M16 8.5a5 5 0 0 1 0 7m2.9-10a9 9 0 0 1 0 13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path class="zt-sound-off" d="m16 9 5 6m0-6-5 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
 let audioEnabled=true,audioCtx=null,audioMaster=null,previousJourneyLen=null;try{audioEnabled=localStorage.getItem('romades-zsd-sound')!=='off'}catch(e){}
 const seenSound=new Set();
 function updateSoundButton(){soundBtn.setAttribute('aria-pressed',String(audioEnabled));const title=audioEnabled?'Выключить звуки дороги':'Включить звуки дороги';soundBtn.title=title;soundBtn.setAttribute('aria-label',title);}
 function syncSoundAvailability(){const shown=location.hash.startsWith('#case/moy-zsd')&&!!page.getClientRects().length&&!reduced.matches;const supported=!!(window.AudioContext||window.webkitAudioContext);soundBtn.hidden=!shown||!supported;dock?.setAttribute('aria-label',shown&&supported?'Тема и звуки дороги':'Цветовая тема');if(!shown){previousJourneyLen=null;seenSound.clear();if(audioMaster&&audioCtx)audioMaster.gain.setTargetAtTime(0,audioCtx.currentTime,.008);}else if(audioEnabled&&!audioCtx){unlockRoadAudio()}else if(audioEnabled&&audioCtx?.state==='running'){audioMaster.gain.setTargetAtTime(.3,audioCtx.currentTime,.008);}updateSoundButton();}
 function makeAudio(){if(audioCtx)return true;try{audioCtx=new (window.AudioContext||window.webkitAudioContext)();audioMaster=audioCtx.createGain();audioMaster.gain.value=0;audioMaster.connect(audioCtx.destination);return true}catch(e){return false}}
 function unlockRoadAudio(){if(!audioEnabled||soundBtn.hidden||!makeAudio())return;const activate=()=>{if(audioCtx.state==='running')audioMaster.gain.setTargetAtTime(audioEnabled&&!soundBtn.hidden?.3:0,audioCtx.currentTime,.008)};if(audioCtx.state==='running'){activate();return}audioCtx.resume().then(activate).catch(()=>{});}
 soundBtn.addEventListener('click',()=>{audioEnabled=!audioEnabled;try{localStorage.setItem('romades-zsd-sound',audioEnabled?'on':'off')}catch(e){}updateSoundButton();if(audioEnabled)unlockRoadAudio();else if(audioMaster&&audioCtx)audioMaster.gain.setTargetAtTime(0,audioCtx.currentTime,.008);});
 document.addEventListener('click',unlockRoadAudio);document.addEventListener('keydown',unlockRoadAudio);document.addEventListener('pointerup',unlockRoadAudio,{passive:true});
 function ping(f,t,d,amp,type='sine'){const osc=audioCtx.createOscillator(),g=audioCtx.createGain();osc.type=type;osc.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);osc.connect(g);g.connect(audioMaster);osc.start(t);osc.stop(t+d+.02);}
 function clickHazard(t){const d=.035,n=Math.ceil(audioCtx.sampleRate*d),buf=audioCtx.createBuffer(1,n,audioCtx.sampleRate),x=buf.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*Math.exp(-i/(n*.17));const source=audioCtx.createBufferSource(),filter=audioCtx.createBiquadFilter(),g=audioCtx.createGain();source.buffer=buf;filter.type='bandpass';filter.frequency.value=1300;filter.Q.value=.8;g.gain.value=.32;source.connect(filter);filter.connect(g);g.connect(audioMaster);source.start(t);ping(260,t,.04,.10,'triangle');}
 function playRoadSound(kind){if(!audioEnabled||soundBtn.hidden||!audioCtx||audioCtx.state!=='running'||document.hidden||reduced.matches)return;const t=audioCtx.currentTime+.012;
   if(kind==='toll'){
     // A compact two-part electronic confirmation: soft rising chirp, followed by a brighter locked tone.
     const chirp=(f0,f1,at,d,amp)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='triangle';o.frequency.setValueAtTime(f0,at);o.frequency.exponentialRampToValueAtTime(f1,at+d*.5);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(amp,at+.012);g.gain.exponentialRampToValueAtTime(.0001,at+d);o.connect(g);g.connect(audioMaster);o.start(at);o.stop(at+d+.015);};
     chirp(860,1370,t,.092,.35);ping(1720,t+.094,.17,.32);ping(3440,t+.094,.075,.045);
   }
   else if(kind==='coin'){for(const [f,d,amp] of [[1390,.24,.25],[2294,.18,.15],[3460,.11,.08],[4845,.06,.035]])ping(f,t,d,amp);}
   else if(kind==='hazard'){clickHazard(t);clickHazard(t+.59);}
 }
 function syncRoadSounds(len,rect,recalculated){const prev=previousJourneyLen;previousJourneyLen=len;if(recalculated||prev===null)return;const delta=len-prev;if(delta<0){for(const [kind,at] of [['toll',gateL],['coin',coinL],['hazard',parkL]])if(at!==null&&len<at-90*scale)seenSound.delete(kind);return}if(delta===0||delta>innerHeight*.9)return;
   for(const [kind,at] of [['toll',gateL===null?null:gateL+24*scale],['coin',coinL===null?null:coinL-10*scale],['hazard',parkL===null?null:parkL]]){
     if(at===null)continue;const y=pointAt(at).y+rect.top;if(prev<at&&len>=at&&y>=0&&y<=innerHeight&&!seenSound.has(kind)){seenSound.add(kind);playRoadSound(kind);}
   }
 }
 if(dock)dock.append(soundBtn);updateSoundButton();syncSoundAvailability();window.addEventListener('hashchange',()=>requestAnimationFrame(syncSoundAvailability));reduced.addEventListener('change',syncSoundAvailability);
 let raf=0,dirty=true,total=0,start=0,end=1,scale=1,ranges=[],exitStart=null;
 let routeSamples=[],sampleLength=0;
 function pushPoint(x,y){const last=routeSamples[routeSamples.length-1];if(last)sampleLength+=Math.hypot(x-last.x,y-last.y);routeSamples.push({x,y,l:sampleLength})}
 function pointAt(distance){const n=routeSamples.length;if(!n)return{x:0,y:0};const target=Math.max(0,Math.min(sampleLength,distance*sampleLength/(total||1)));let lo=0,hi=n-1;while(hi-lo>1){const m=(lo+hi)>>1;if(routeSamples[m].l<target)lo=m;else hi=m;}const a=routeSamples[lo],b=routeSamples[hi],f=(target-a.l)/(b.l-a.l||1);return{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};}

 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=t=>t*t*(3-2*t);
 function measure(rect){
   const w=page.clientWidth,h=page.clientHeight;if(!w||!h)return false;
   const extend=innerWidth>=1200?44:0;svg.setAttribute('viewBox',(-extend)+' 0 '+(w+extend*2)+' '+h);
   mask.setAttribute('x',-extend);mask.setAttribute('y',0);mask.setAttribute('width',w+extend*2);mask.setAttribute('height',h+80);back.setAttribute('x',-extend);back.setAttribute('y',0);back.setAttribute('width',w+extend*2);back.setAttribute('height',h+80);
   const narrow=w<=720,margin=extend?-20:narrow?10:13;scale=(narrow?.64:w<950?.82:1)*.9;
   const hero=page.querySelector('.zt-hero').getBoundingClientRect(),context=page.querySelector('#zsd-context').getBoundingClientRect(),discovery=page.querySelector('#zsd-discovery').getBoundingClientRect();
   start=Math.max(0,hero.bottom-rect.top-Math.min(220,hero.height*.45));end=h+48;
   const left=margin,right=w-(extend?-8:narrow?23:33),span=right-left;
   const x0=hero.right-rect.left-Math.min(55,hero.width*.1),preY=Math.max(start+Math.abs(x0-right)*2.5,context.top-rect.top-26),y0=Math.max(preY+50,discovery.bottom-rect.top+22);
   routeSamples=[];sampleLength=0;pushPoint(x0,start);
   let d='M '+x0+' '+start;
   function curve(x,y,x1,y1){const g=y1-y;for(let i=1;i<=256;i++){const t=i/256;pushPoint(x+(x1-x)*smooth(t),y+g*t)}return ' C '+x+' '+(y+g/3)+' '+x1+' '+(y1-g/3)+' '+x1+' '+y1}
   function lineTo(x,y){pushPoint(x,y);return ' L '+x+' '+y;}
   d+=curve(x0,start,right,preY)+lineTo(right,y0);svg.dataset.disclosureRoadX=String(right);svg.dataset.disclosureRoadStart=String(preY);svg.dataset.disclosureRoadEnd=String(y0);
   // Only the vertical straight grows when a disclosure opens.
   const lanes=[.84,.05,.15,.70,.95,1],weights=[.12,.16,.06,.12,.18,.16,.2];
   const xs=lanes.map(t=>left+t*span),distances=xs.map((x,i)=>Math.abs(x-(i?xs[i-1]:right)));
   const available=end-y0,min=distances.map(x=>x*2.35+45),minSum=min.reduce((a,b)=>a+b,0);
   const blank=Math.max(0,available-minSum),straight=blank*.58,extra=blank*.42;
   const factor=available<minSum?available/minSum:1,sumDist=distances.reduce((a,b)=>a+b,0)||1;
   let x=right,y=y0;
   for(let i=0;i<xs.length;i++){const stop=straight*weights[i];if(stop>1){y+=stop;d+=lineTo(x,y)}const len=min[i]*factor+extra*distances[i]/sumDist,nextY=y+len;d+=curve(x,y,xs[i],nextY);x=xs[i];y=nextY}
   if(end-y>1)d+=lineTo(x,end);else end=y;
   const roadWidth=narrow?18:extend?31:24;surface.setAttribute('stroke-width',roadWidth);surface.setAttribute('d',d);dash.setAttribute('d',d);total=surface.getTotalLength();
   junction.replaceChildren();
   const stage=page.querySelector('.zt-fleet-stage');
   if(stage){
    const r=stage.getBoundingClientRect(),L=r.left-rect.left,T=r.top-rect.top,W=r.width,H=r.height;
    if(W>0&&H>0){
     const atY=y=>{let lo=0,hi=total;for(let i=0;i<18;i++){const mid=(lo+hi)/2;if(pointAt(mid).y<y)lo=mid;else hi=mid;}return pointAt((lo+hi)/2)};
     // Road layout traced from the owner's annotated sketch.
     // The central crossing stays behind the transponder, while broad merge curves
     // extend beyond its edges. No ramp doubles back onto the same road.
     const U={x:Math.max(-extend+4,L-W*.08),y:T+(65-116.6)*H/393.2},V={x:Math.min(w+extend-4,L+W*1.10),y:T+(433.3-116.6)*H/393.2};
     branchGrad.setAttribute('x1',U.x);branchGrad.setAttribute('y1',U.y);branchGrad.setAttribute('x2',V.x);branchGrad.setAttribute('y2',V.y);
     branchMask.setAttribute('x',-extend);branchMask.setAttribute('y',0);branchMask.setAttribute('width',w+2*extend);branchMask.setAttribute('height',h);
     branchMaskRect.setAttribute('x',-extend);branchMaskRect.setAttribute('y',0);branchMaskRect.setAttribute('width',w+2*extend);branchMaskRect.setAttribute('height',h);
     const branchWidth=roadWidth*.69,rampWidth=branchWidth*.63;
     const xy=p=>p.x+' '+p.y;
     const surfaces=el('g'),markings=el('g');junction.append(surfaces,markings);
     function road(d,width=branchWidth,fade=false,kind='cross'){
       const attrs=fade?{mask:'url(#zt-junction-fade)'}:{};
       const fillGroup=el('g',attrs),dashGroup=el('g',attrs);
       fillGroup.append(el('path',{class:'zt-junction-road',d,'stroke-width':width,'data-kind':kind}));
       dashGroup.append(el('path',{class:'zt-junction-dash',d,'data-kind':kind}));
       surfaces.append(fillGroup);markings.append(dashGroup);
     }
     const unit=(x,y)=>{const len=Math.hypot(x,y)||1;return {x:x/len,y:y/len}};
     const run=(p,v,l)=>({x:p.x+v.x*l,y:p.y+v.y*l});
     const distance=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);
     // Trace the five branches in Roman's 777×680 annotated sketch. Keep the
     // road-relative proportions as the page changes, rather than inventing curves.
     const referenceMain=[[0,530],[100,526],[200,517],[331,496],[419,466],[521,425],[620,377],[680,362]];
     function refX(y){let a=referenceMain[0],b=referenceMain[1];for(let i=1;i<referenceMain.length;i++){a=referenceMain[i-1];b=referenceMain[i];if(y<=b[0])break}return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0])}
     const refY=y=>T+(y-116.6)*H/393.2;
     function mapPoint([x,y]){const Y=refY(y),M=atY(Y),r=refX(y),fraction=x<r?(x-r)/r:(x-r)/(777-r),space=x<r?M.x-U.x:V.x-M.x;return {x:M.x+fraction*space,y:Y}}
     function mainPoint(y){return atY(refY(y))}
     function tangentY(y){const p=atY(y-4),q=atY(y+4);return unit(q.x-p.x,q.y-p.y)}
     // Cubics through the sketch's deliberate bend points, with continuous
     // tangents at every knot and exactly matched tangents at both road joins.
     function smoothPath(pts,first,last){
       const tangents=pts.map((p,i)=>i===0?first:i===pts.length-1?last:unit(pts[i+1].x-pts[i-1].x,pts[i+1].y-pts[i-1].y));
       let d='M '+xy(pts[0]);for(let i=0;i<pts.length-1;i++){
         const a=pts[i],b=pts[i+1],len=distance(a,b),prev=i?distance(pts[i-1],a):len,next=i+2<pts.length?distance(b,pts[i+2]):len;
         const h1=i===0?len*.50:Math.min(len,prev)*.34,h2=i===pts.length-2?len*.50:Math.min(len,next)*.34;
         d+=' C '+xy(run(a,tangents[i],h1))+' '+xy(run(b,tangents[i+1],-h2))+' '+xy(b);
       }return d;
     }
     const crossMapped=x=>mapPoint([x,65+.474*x]);
     const crossTangent=x=>{const a=crossMapped(Math.max(0,x-2)),b=crossMapped(Math.min(777,x+2));return unit(b.x-a.x,b.y-a.y)};
     road(smoothPath([0,155,310,465,620,777].map(crossMapped),crossTangent(0),crossTangent(777)),branchWidth,true);
     const traces=[
       {kind:'ramp',main:-19,dir:1,ends:[78,87],crossDir:-1,knots:[[486,28],[416,23],[348,24],[286,56],[228,112],[167,124],[119,106]]},
       {kind:'loop',main:262,dir:-1,ends:[366,248],crossDir:1,knots:[[508,194],[501,123],[464,77],[400,47],[343,57],[305,97],[295,151],[320,208]]},
       {kind:'ramp',main:679,dir:-1,ends:[7,69],crossDir:-1,knots:[[360,620],[331,567],[270,528],[218,479],[200,418],[183,327],[158,256],[108,190],[58,126]]},
       {kind:'loop',main:331,dir:1,ends:[120,132],crossDir:-1,knots:[[483,393],[449,441],[387,479],[326,473],[275,442],[248,390],[240,319],[230,256],[196,201],[155,160]]},
       {kind:'ramp',main:20,dir:1,ends:[766,432],crossDir:1,knots:[[550,97],[579,169],[619,246],[670,329],[716,386]]}
     ];
     for(const tr of traces){
       const A=mainPoint(tr.main),t=tangentY(A.y),first={x:t.x*tr.dir,y:t.y*tr.dir},B=crossMapped(tr.ends[0]),ct=crossTangent(tr.ends[0]),last={x:ct.x*tr.crossDir,y:ct.y*tr.crossDir};
       road(smoothPath([A,...tr.knots.map(mapPoint),B],first,last),rampWidth,true,tr.kind);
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
    const p=pointAt(Math.min(l,total)),inside=l<total&&blocks.some(b=>contains(b,p));
    if(inside&&begin===null)begin=l;
    if(!inside&&begin!==null){
     if(l-begin>=18){
      const a=Math.max(0,begin-30*scale),minLen=narrow?135:190;let b=Math.min(total-155,Math.max(l+16*scale,a+minLen));
      // If a handset is close ahead, place the exit beneath it, rather than making a tiny tunnel.
      for(let q=b;q<Math.min(total-155,b+(narrow?240:380));q+=8){const p=pointAt(q);if(phones.some(r=>contains(r,p))){b=Math.min(total-155,q+36*scale);break}}
      if(b>a+20)ranges.push([a,b]);
     }begin=null
    }
   }
   const merged=[];for(const r of ranges){const last=merged.at(-1);if(last&&r[0]-last[1]<65)last[1]=Math.max(last[1],r[1]);else merged.push(r)}ranges=merged;
   portals.replaceChildren();while(mask.children.length>1)mask.lastChild.remove();
   for(const [a,b] of ranges){
     mask.append(el('path',{d,stroke:'black','stroke-width':roadWidth+10,'stroke-dasharray':'0 '+a+' '+(b-a)+' '+(total+1),style:'stroke-linecap:butt;stroke-linejoin:round;fill:none'}));
     for(const [l,entry] of [[a,true],[b,false]]){const p=pointAt(l),p1=pointAt(Math.max(0,l-3)),p2=pointAt(Math.min(total,l+3));const dx=p2.x-p1.x,dy=p2.y-p1.y,angle=Math.atan2(dy,dx)*180/Math.PI-90;
      const mouth=el('g',{class:'zt-journey-mouth',transform:'translate('+p.x+' '+p.y+') rotate('+angle+')'}),depth=narrow?11:17,half=roadWidth*.48;
      mouth.append(el('rect',{x:-half,y:entry?-depth:0,width:half*2,height:depth,rx:1,fill:'url(#zt-journey-shadow-'+(entry?'entry':'exit')+')'}));
      mouth.append(el('line',{class:'zt-journey-portal',x1:-half,y1:0,x2:half,y2:0}));portals.append(mouth);}
   }
   // Place each scene in its own section, away from visible text, phones and tunnels.
   const obstacleRects=[...page.querySelectorAll('h2,h3,h4,p,figcaption,.zt-device-shell,.zt-fleet-stage,.zt-card,.zt-film-control')].filter(n=>n.getBoundingClientRect().width>0).map(n=>intoRect(n.getBoundingClientRect(),3));
   const free=(p,rx,ry=rx)=>!obstacleRects.some(b=>p.x+rx>b.x1&&p.x-rx<b.x2&&p.y+ry>b.y1&&p.y-ry<b.y2);
   const atLenY=y=>{let a=0,b=total;for(let i=0;i<18;i++){const m=(a+b)/2;if(pointAt(m).y<y)a=m;else b=m}return (a+b)/2};
   function placeStory(id,shoulder,wide=false){
     const node=page.querySelector(id);if(!node)return null;const r=node.getBoundingClientRect(),top=r.top-rect.top,bottom=r.bottom-rect.top,preferred=top+(bottom-top)*.44;
     const lo=atLenY(top+(narrow&&!shoulder?-110:20)),hi=atLenY(bottom+(narrow&&!shoulder?15:-20));let best=null;
     for(let l=lo;l<=hi;l+=5){
       if(ranges.some(([a,b])=>l>a-(narrow?14:35)*scale&&l<b+(narrow?14:35)*scale))continue;
       const p=pointAt(l),a=pointAt(Math.max(0,l-4)),b=pointAt(Math.min(total,l+4)),angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI+90,dx=b.x-a.x,dy=b.y-a.y,mag=Math.hypot(dx,dy)||1;
       if(!shoulder){if(!free(p,(wide?25:narrow?12:19)*scale,(wide?13:narrow?12:19)*scale))continue;const score=Math.abs(p.y-preferred);if(!best||score<best.score)best={l,p,angle,score};continue;}
       for(const side of [-1,1]){
         const off=roadWidth*.5+15*scale+(narrow?2:5),q={x:p.x+side*dy/mag*off,y:p.y-side*dx/mag*off};
         if(q.x<(-extend+14*scale)||q.x>(w+extend-14*scale)||!free(q,narrow?15*scale:32*scale,32*scale))continue;
         const hood={x:q.x+dx/mag*34*scale,y:q.y+dy/mag*34*scale};if(!free(hood,(narrow?12:15)*scale))continue;
         const score=Math.abs(p.y-preferred)+(side===1?2:0);if(!best||score<best.score)best={l,p:q,angle:angle+side*13,side,score};
       }
     }return best;
   }
   const saving=placeStory('#zsd-tariff',false),breakdown=placeStory('#zsd-help',true);
   coinL=saving?.l??null;coinPoint=saving?.p??null;parkL=breakdown?.l??null;parkPoint=breakdown?.p??null;
   coin.style.display=saving?'':'none';burst.style.display=saving?'':'none';park.style.display=breakdown?'':'none';
   if(saving)coin.setAttribute('transform','translate('+saving.p.x+' '+saving.p.y+') scale('+scale+')');
   if(breakdown){park.setAttribute('transform','translate('+breakdown.p.x+' '+breakdown.p.y+') rotate('+breakdown.angle+') scale('+scale+')');hazard.setAttribute('transform','translate('+(breakdown.side*15)+' 34) rotate('+(-breakdown.side*19)+')');}
   // Open the journey at the toll point, in the gap between the context card and UX analysis.
   // It lives on the straight vertical road, so opening a disclosure never relocates the gantry.
   const firstCut=page.querySelector('#zsd-discovery .zt-case-cut'),gapStart=context.bottom-rect.top,gapEnd=firstCut?firstCut.getBoundingClientRect().top-rect.top:discovery.top-rect.top;
   const preferredGate=gapStart+(gapEnd-gapStart)*.53;
   let toll=null;
   const loGate=atLenY(Math.max(preY,gapStart-35)),hiGate=atLenY(Math.min(y0,gapEnd+25));
   for(let l=loGate;l<=hiGate;l+=4){
     const p=pointAt(l);if(ranges.some(([a,b])=>l>a-30*scale&&l<b+30*scale))continue;
     const gs=Math.min(scale,(w+extend-p.x-2)/38,(p.x+extend-2)/38);if(gs<.36)continue;
     if(!free(p,40*gs,19*gs))continue;
     const score=Math.abs(p.y-preferredGate);if(!toll||score<toll.score)toll={l,p,gs,score};
   }
   gateL=toll?.l??null;gate.style.display=toll?'':'none';
   if(toll)gate.setAttribute('transform','translate('+toll.p.x+' '+toll.p.y+') scale('+toll.gs+')');
   svg.dataset.gateLength=gateL===null?'':gateL.toFixed(2);
   svg.dataset.coinLength=coinL===null?'':coinL.toFixed(2);svg.dataset.breakdownLength=parkL===null?'':parkL.toFixed(2);
   svg.dataset.tunnelCount=String(ranges.length);svg.dataset.tunnelLengths=ranges.map(([a,b])=>Math.round(b-a)).join(',');dirty=false;return true;
 }
 function draw(){
   raf=0;const rect=page.getBoundingClientRect();if(!rect.height){dirty=true;return}
   const recalculated=dirty;if(dirty){syncSoundAvailability();if(!measure(rect))return;}if(!total)return;
   const natural=innerHeight*.36-rect.top,remaining=Math.max(0,rect.bottom-innerHeight),stage=end-235,approach=smooth(clamp(1-remaining/650,0,1));
   let y=clamp(natural+(stage-natural)*approach,start,stage),finishState='reading';
   if(remaining<=4){
     if(exitStart===null)exitStart=performance.now();
     const t=reduced.matches?1:clamp((performance.now()-exitStart)/1050,0,1);
     y=stage+(end-stage)*smooth(t);finishState=t>=1?'departed':'driving-out';if(t<1&&!raf)raf=requestAnimationFrame(draw);
   }else exitStart=null;
   let lo=0,hi=total;for(let i=0;i<18;i++){const n=(lo+hi)/2;if(pointAt(n).y<y)lo=n;else hi=n;}
   const len=(lo+hi)/2,a=pointAt(len),b=pointAt(Math.min(total,len+4)),c=pointAt(Math.max(0,len-4));
   const angle=Math.atan2(b.y-c.y,b.x-c.x)*180/Math.PI+90;
   car.setAttribute('transform','translate('+a.x+' '+a.y+') rotate('+angle+') scale('+scale+')');
   if(coinL!==null&&coinPoint){
     const t=clamp((len-(coinL-27*scale))/(17*scale),0,1),pickup=smooth(t),glint=clamp((len-(coinL-17*scale))/(32*scale),0,1),coinScale=scale*(1-.92*pickup);
     coin.setAttribute('transform','translate('+coinPoint.x+' '+coinPoint.y+') scale('+coinScale+')');coin.setAttribute('opacity',String(1-pickup));
     burst.setAttribute('transform','translate('+coinPoint.x+' '+coinPoint.y+') scale('+scale*(.75+1.1*glint)+')');burst.setAttribute('opacity',String(glint>0&&glint<1?(1-glint)*.66:0));
     svg.dataset.coinState=t===0?'available':t===1?'collected':'collecting';
   }
   coin.classList.toggle('is-visible',!!coinPoint&&coinPoint.y+rect.top>-80&&coinPoint.y+rect.top<innerHeight+80&&len<coinL);if(coin.classList.contains('is-visible')&&!coinFrame&&!reduced.matches){coinLast=0;coinFrame=requestAnimationFrame(spinCoin);}
   if(gateL!==null){
     // The transponder confirms payment only once the rear of the car is past the gantry.
     const paid=len>=gateL+24*scale;gate.classList.toggle('is-paid',paid);svg.dataset.paymentState=paid?'paid':'waiting';
   }
   if(parkPoint)park.classList.toggle('is-visible',parkPoint.y+rect.top>-80&&parkPoint.y+rect.top<innerHeight+80);
   const underground=ranges.some(([a,b])=>len>=a+24*scale&&len<=b-24*scale);
   car.style.visibility=(natural<start-20||underground||finishState==='departed')?'hidden':'visible';
   syncRoadSounds(len,rect,recalculated);svg.dataset.inTunnel=String(underground);svg.dataset.journeyProgress=String(Math.round(len/total*1000)/1000);svg.dataset.finishState=finishState;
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
