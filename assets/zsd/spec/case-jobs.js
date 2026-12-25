(()=>{
 const page=document.querySelector('#page-moy-zsd');
 if(!page)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 page.addEventListener('click',event=>{
  const btn=event.target.closest('button[data-zsp-go]');
  if(!btn)return;
  const to=document.getElementById(btn.dataset.zspGo);
  if(!to||!page.contains(to))return;
  const focus=to.querySelector('.zsp-job-focus')||to;
  focus.setAttribute('tabindex','-1');
  const far=Math.abs(to.getBoundingClientRect().top)>innerHeight*1.35;
  focus.focus({preventScroll:true});
  const offset=to.id==='zsd-job-graph'?30:68;
  window.scrollTo({top:window.scrollY+to.getBoundingClientRect().top-offset,behavior:reduced.matches||far?'instant':'smooth'});
 });
})();
