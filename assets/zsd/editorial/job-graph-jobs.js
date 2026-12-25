(() => {
  const root=document.querySelector('[data-job-graph]'); if(!root)return;
  const graph={"graph_title":"Jobs","subtitle":"Оплата ЗСД и других платных дорог","segments":["Личные поездки","Рабочие поездки"],"big_job":{"id":"bj_1","label":"Big Job","title":"Ездить по платным дорогам без задержек и лишних трат","target":"zsd-solution"},"core_jobs":[{"id":"cj_1","index":"01","label":"Main Job","title":"Подготовиться к поездке","target":"zsd-cj_1"},{"id":"cj_2","index":"02","label":"Main Job","title":"Контролировать расходы","target":"zsd-cj_2"},{"id":"cj_3","index":"03","label":"Main Job","title":"Управлять устройствами","target":"zsd-cj_3"}],"small_jobs":[{"id":"sj_1","parent_id":"cj_1","title":"Знать цену поездки","solutions":["Выбор въезда и съезда на карте","Параметры, которые меняют цену, видны рядом с результатом"],"target":"zsd-route"},{"id":"sj_2","parent_id":"cj_1","title":"Проехать без проблем с оплатой","solutions":["Общий счёт не меняется вместе с карточкой транспондера","Два входа в пополнение прямо с главной"],"target":"zsd-fleet"},{"id":"sj_7","parent_id":"cj_1","title":"Ездить дешевле","solutions":["Рекомендация по чистой экономии, а не по проценту скидки","До оплаты видны устройство и дата начала действия"],"target":"zsd-tariff"},{"id":"sj_3","parent_id":"cj_2","title":"Не переплачивать из-за ошибок","solutions":["Класс ТС и трасса видны в деталях поездки","Причина выбирается в контексте самой операции"],"target":"zsd-report"},{"id":"sj_4","parent_id":"cj_2","title":"Подтвердить расходы","solutions":["Фильтр по периоду и транспондеру","Сравнение расходов и предпросмотр выписки"],"target":"zsd-report"},{"id":"sj_5","parent_id":"cj_3","title":"Не путать транспондеры","solutions":["Карточки различаются по имени, номеру и автомобилям","Настройки открываются у выбранного устройства"],"target":"zsd-fleet"},{"id":"sj_6","parent_id":"cj_3","title":"Ездить по разным трассам","solutions":["Понятное название переключателя в свойствах устройства","Ответы по совместимости в справке"],"target":"zsd-fleet"}]};
  const mobile=matchMedia('(max-width:830px)'), dense=matchMedia('(max-width:830px)'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const map=root.querySelector('[data-jg-map]'), edgeLayer=root.querySelector('[data-jg-edges]'), readout=root.querySelector('#zsd-job-copy'), dock=root.querySelector('[data-jg-desktop]');
  const choices=new Map([...root.querySelectorAll('[data-jg-node]')].map(e=>[e.dataset.jgNode,e]));
  const details=new Map([...root.querySelectorAll('[data-jg-detail]')].map(e=>[e.dataset.jgDetail,e]));
  const parents=new Map(graph.small_jobs.map(n=>[n.id,[n.parent_id]]));
  const svg='http://www.w3.org/2000/svg'; let active='sj_1', moved=0;
  function showEdges(){
    if(map.offsetWidth===0){edgeLayer.replaceChildren();return;}
    const layer=edgeLayer.ownerSVGElement;
    const pos=layer.getBoundingClientRect(), selected=parents.get(active)||[active];
    if(!pos.width||!pos.height){edgeLayer.replaceChildren();return;}
    // Work in the same CSS-pixel viewport that getBoundingClientRect reports.
    // This keeps the endpoints on card borders under browser/page zoom, responsive layout and font changes.
    layer.setAttribute('viewBox','0 0 '+pos.width+' '+pos.height);
    layer.setAttribute('preserveAspectRatio','none');
    const center=(el,bottom)=>{const a=el.getBoundingClientRect();return [a.left+a.width/2-pos.left,(bottom?a.bottom:a.top)-pos.top];};
    const edges=[], points=new Map();
    function makeEdge(a,b,on){
      const m=(a[1]+b[1])/2, p=document.createElementNS(svg,'path');
      p.setAttribute('d','M'+a[0]+' '+a[1]+' C'+a[0]+' '+m+' '+b[0]+' '+m+' '+b[0]+' '+b[1]);
      p.classList.toggle('is-active',on);edges.push(p);
      for(const pt of [a,b]){const k=pt.map(x=>x.toFixed(2)).join(',');points.set(k,{pt,on:on||points.get(k)?.on});}
    }
    const epic=choices.get(graph.big_job.id);
    for(const c of graph.core_jobs){
      if(!dense.matches)makeEdge(center(epic,true),center(choices.get(c.id),false),active==='bj_1'||selected.includes(c.id));
      for(const n of graph.small_jobs.filter(j=>j.parent_id===c.id))makeEdge(center(choices.get(c.id),true),center(choices.get(n.id),false),active===n.id||active===c.id);
    }
    for(const {pt,on} of points.values()){const circle=document.createElementNS(svg,'circle');circle.setAttribute('cx',pt[0]);circle.setAttribute('cy',pt[1]);circle.setAttribute('r',on?'4':'3.4');circle.classList.toggle('is-active',on);edges.push(circle);}
    edgeLayer.replaceChildren(...edges);
  }
  function showDetail(){
    if(!readout)return;
    const inside=parents.get(active)?.length===1?parents.get(active)[0]:active;
    const slot=mobile.matches&&active!=='bj_1'?root.querySelector('[data-jg-slot="'+inside+'"]'):dock;
    if(slot&&readout.parentElement!==slot)slot.append(readout);
  }
  function select(id,trigger,fromJump=false){
    if(!choices.has(id))return;active=id;
    for(const [k,e] of choices){e.setAttribute('aria-pressed',String(id===k));e.classList.toggle('is-related',(k==="bj_1"&&id!=="bj_1")||!!parents.get(id)?.includes(k));}
    for(const [k,e] of details)e.hidden=k!==id;
    showDetail();showEdges();
    if(fromJump)choices.get(id).focus({preventScroll:true});
    const edge=readout?.getBoundingClientRect();
    if(trigger&&edge&&(edge.top>innerHeight-115||edge.bottom<75))readout.scrollIntoView({block:'nearest',behavior:reduce.matches?'instant':'smooth'});
  }
  root.addEventListener('click',e=>{const btn=e.target.closest('button[data-jg-node],button[data-jg-jump]');if(!btn)return;select(btn.dataset.jgNode||btn.dataset.jgJump,true,!!btn.dataset.jgJump);});
  function relayout(){cancelAnimationFrame(moved);moved=requestAnimationFrame(()=>{showDetail();showEdges();});}
  mobile.addEventListener('change',relayout);
  dense.addEventListener('change',relayout);
  if('ResizeObserver'in window){
    const observer=new ResizeObserver(relayout);
    observer.observe(map);
    for(const node of choices.values())observer.observe(node);
  }
  if(document.fonts?.ready)document.fonts.ready.then(relayout);
  if('IntersectionObserver'in window)new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))relayout();}).observe(map);
  document.addEventListener('visibilitychange',relayout);
  window.addEventListener('resize',relayout,{passive:true});
  window.addEventListener('hashchange',relayout);
  select(active,false);
})();