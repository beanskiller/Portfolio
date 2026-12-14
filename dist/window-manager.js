(() => {
  'use strict';
  const desktop = document.querySelector('#desktop');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const compact = window.matchMedia('(max-width: 700px), (pointer: coarse) and (max-height: 520px)');
  const states = new WeakMap(), animations = new WeakMap();
  const geometry = win => states.get(win) || {x:0,y:0,max:false};
  const real = el => el && el.isConnected && !el.closest('[hidden]');
  function center(rect){return {x:rect.left+rect.width/2,y:rect.top+rect.height/2};}
  function anchorOffset(win,anchor){
    if(!real(anchor))return {x:0,y:10};
    const a=center(anchor.getBoundingClientRect()), b=center(win.getBoundingClientRect());
    return {x:a.x-b.x,y:a.y-b.y};
  }
  function stop(win){
    const current=animations.get(win);
    animations.delete(win);current?.cancel();win.classList.remove('window-leaving','window-moving');
  }
  function run(win,frames,duration,easing,done,leaving=false){
    stop(win);
    if(reduced.matches||typeof win.animate!=='function'){done?.();return;}
    win.classList.add(leaving?'window-leaving':'window-moving');
    const animation=win.animate(frames,{duration,easing,fill:'both'});
    animations.set(win,animation);
    animation.finished.then(()=>{
      if(animations.get(win)!==animation)return;
      animations.delete(win);win.classList.remove('window-leaving','window-moving');done?.();animation.cancel();
    }).catch(()=>{});
  }
  function set(win,next){
    states.set(win,next);
    win.classList.toggle('window-maximized',next.max);
    win.style.setProperty('--window-x',(next.max?0:next.x)+'px');
    win.style.setProperty('--window-y',(next.max?0:next.y)+'px');
    const max=win.querySelector('[data-window-control="maximize"]');
    max.setAttribute('aria-pressed',String(next.max));
    max.setAttribute('aria-label',next.max?'Restaurer la taille de la fenêtre':'Agrandir la fenêtre');
    max.title=next.max?'Restaurer la taille':'Agrandir';
  }
  function clamp(win){
    const state=geometry(win);if(compact.matches||win.hidden||state.max)return;
    const rect=win.getBoundingClientRect(),bounds=desktop.getBoundingClientRect();
    const baseLeft=rect.left-state.x,baseTop=rect.top-state.y;
    const minX=bounds.left+8-baseLeft,maxX=Math.max(minX,bounds.right-8-baseLeft-rect.width);
    const minY=bounds.top+document.querySelector('.menubar').offsetHeight+4-baseTop;
    const maxY=Math.max(minY,document.querySelector('.desktop-dock').getBoundingClientRect().top-6-baseTop-rect.height);
    set(win,{x:Math.min(maxX,Math.max(minX,state.x)),y:Math.min(maxY,Math.max(minY,state.y)),max:false});
  }
  function hideNow(win){
    stop(win);win.hidden=true;
  }
  function show(win,anchor,previous=null){
    stop(win);win.hidden=false;set(win,previous?{...previous}:{x:0,y:0,max:false});clamp(win);
    const p=anchorOffset(win,anchor);
    const from=real(anchor)?0.955:0.98;
    p.x*=.06; p.y*=.06;
    run(win,[{transform:'translate('+p.x+'px,'+p.y+'px) scale('+from+')',opacity:0.05},
      {transform:'translate(0,0) scale(1)',opacity:1}],win.id==='workspace-window'?245:210,'cubic-bezier(.15,.83,.31,1)');
    win.focus({preventScroll:true});
  }
  function hide(win,{target=null,minimize=false,done}={}){
    if(win.hidden){done?.();return;}
    stop(win);
    const finish=()=>{win.hidden=true;done?.();};
    if(minimize){
      const p=anchorOffset(win,target);
      run(win,[{transform:'none',opacity:1},
        {transform:'translate('+(p.x*.08)+'px,'+(p.y*.12)+'px) scale(.91)',opacity:0}],
      155,'cubic-bezier(.43,0,.2,1)',finish,true);
    }else{
      run(win,[{transform:'scale(1)',opacity:1},{transform:'scale(.94)',opacity:0}],160,'ease-in',finish,true);
    }
  }
  function zoom(win){
    if(compact.matches||win.hidden||win.classList.contains('window-leaving'))return;
    stop(win);
    const before=win.getBoundingClientRect(),prev=geometry(win);
    set(win,{...prev,max:!prev.max});clamp(win);
    const after=win.getBoundingClientRect(),a=center(before),b=center(after);
    run(win,[{transform:'translate('+(a.x-b.x)+'px,'+(a.y-b.y)+'px) scale('+(before.width/after.width)+','+(before.height/after.height)+')'},
      {transform:'none'}],230,'cubic-bezier(.24,.76,.35,1)');
  }
  function wire(win,{close,minimize}){
    set(win,{x:0,y:0,max:false});
    win.querySelector('[data-window-control="close"]').addEventListener('click',close);
    win.querySelector('[data-window-control="minimize"]').addEventListener('click',minimize);
    win.querySelector('[data-window-control="maximize"]').addEventListener('click',()=>zoom(win));
    const bar=win.querySelector('.window-titlebar');
    let grab=null;
    bar.addEventListener('dblclick',e=>{if(!e.target.closest('button'))zoom(win);});
    bar.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||e.target.closest('button')||geometry(win).max||compact.matches||win.classList.contains('window-leaving'))return;
      stop(win);const now=geometry(win);
      grab={id:e.pointerId,x:e.clientX,y:e.clientY,bx:now.x,by:now.y};
      bar.setPointerCapture?.(e.pointerId);
    });
    bar.addEventListener('pointermove',e=>{
      if(!grab||e.pointerId!==grab.id)return;
      set(win,{x:grab.bx+e.clientX-grab.x,y:grab.by+e.clientY-grab.y,max:false});clamp(win);
    });
    for(const evt of ['pointerup','pointercancel','lostpointercapture'])bar.addEventListener(evt,e=>{if(grab?.id===e.pointerId)grab=null;});
    window.addEventListener('resize',()=>{if(!win.hidden&&!win.classList.contains('window-leaving')){stop(win);clamp(win);}});
  }
  window.PortfolioWindows={wire,show,hide,hideNow,geometry};
})();
