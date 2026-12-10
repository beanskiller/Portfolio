(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const state = { wifi: true, network: 'BAC-PRO-CVPM', panel: null, opener: null };
  // La saisie de l’auteur passe avant le classement des anciennes fiches.
  const appAliases = {
    photoshop: /\b(?:adobe photoshop|photoshop|ps)\b/, indesign: /\b(?:in design|indesign|id)\b/,
    illustrator: /\b(?:illustrator)\b/, premiere: /\b(?:premiere(?: pro)?|pr)\b/,
    aftereffects: /\b(?:after effects?|aftereffects?|ae)\b/, touchdesigner: /\b(?:touch ?designer|toutch ?designer|td)\b/,
    blender: /\bblender\b/, figma: /\bfigma\b/
  };
  const names = { photoshop:'Photoshop', indesign:'InDesign', illustrator:'Illustrator', premiere:'Premiere Pro', aftereffects:'After Effects', touchdesigner:'TouchDesigner', blender:'Blender', figma:'Figma', other:'Autres logiciels' };
  const desktopApps = new Set(['photoshop','indesign','illustrator','premiere','aftereffects','touchdesigner']);
  const hasApp = key => Object.hasOwn(names,key);
  const iconPath = key => desktopApps.has(key) ? `assets/${key}.${key==='touchdesigner'?'png':'svg'}` : '';
  const normalizeApps = text => String(text??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  function projectApp(p) {
    if (typeof p.app==='string' && hasApp(p.app)) return p.app;
    for(const text of [p.tools,p.category,p.title]) {
      const match = Object.keys(appAliases).find(key=>appAliases[key].test(normalizeApps(text)));
      if(match)return match;
    }
    // Datamosh est le projet TouchDesigner déjà enregistré sur ce portfolio.
    return normalizeApps(p.title).trim()==='datamosh'?'touchdesigner':'other';
  }
  const announce = (text) => { $('#announcer').textContent = text; };
  const clock = () => {
    const now = new Date();
    const date = new Intl.DateTimeFormat('fr-FR', { weekday:'short', day:'numeric', month:'short' }).format(now);
    const time = new Intl.DateTimeFormat('fr-FR', { hour:'2-digit', minute:'2-digit' }).format(now);
    $('#clock').innerHTML = `<span class="clock-date">${date} </span><span>${time}</span>`;
    $('#clock').dateTime = now.toISOString();
  };
  clock(); setInterval(clock, 30000);

  function closePanels(restoreFocus = false) {
    $('#wifi-panel').hidden = true; $('#info-panel').hidden = true;
    $$('[data-action][aria-expanded]').forEach(b => b.setAttribute('aria-expanded','false'));
    state.panel = null;
    if (restoreFocus) state.opener?.focus();
  }
  function showPanel(name, button) {
    if (state.panel === name) { closePanels(); return; }
    closePanels(); state.panel = name; state.opener = button;
    button.setAttribute('aria-expanded','true');
    if (name === 'wifi') { $('#wifi-panel').hidden = false; return; }
    const panel = $('#info-panel'); panel.hidden = false;
    const rect = button.getBoundingClientRect();
    panel.style.left = `${Math.max(8,Math.min(rect.left,innerWidth-288))}px`;
    if (name === 'works') {
      panel.innerHTML = `<h2>Travaux</h2><button class="menu-item" data-action="projects">Tous les projets</button>${appKeys.map(menuApp).join('')}`;
    } else if (name === 'about') {
      panel.innerHTML = '<h2>Gabriel Coutisson</h2><p>Bienvenue sur mon bureau créatif.</p><p>Graphisme, image et création numérique.</p>';
    } else if (name === 'contact') {
      panel.innerHTML = '<h2>Contact</h2><p>Les coordonnées seront ajoutées prochainement.</p>';
    } else if (name === 'search') {
      panel.innerHTML = '<label class="sr-only" for="app-search">Rechercher une application</label><input id="app-search" type="search" placeholder="Rechercher une application…" autocomplete="off"><div class="search-results"></div>';
      $('#app-search').addEventListener('input',renderSearch); renderSearch(); $('#app-search').focus();
    } else if (name === 'wifi-settings') {
      panel.innerHTML = '<h2>Wi-Fi du bureau</h2><p>Ce menu reproduit celui du portfolio. Il ne modifie pas la connexion de ton appareil.</p>';
    } else if (name === 'controls') {
      panel.innerHTML = '<h2>Bureau</h2><button class="menu-item" data-action="home">Retour au bureau</button><button class="menu-item" data-action="reset">Réinitialiser les fenêtres</button>';
    }
  }
  function renderSearch() {
    const input = $('#app-search'); if (!input) return;
    const query = input.value.trim().toLocaleLowerCase('fr');
    const matches = appKeys.filter(k=>normalizeApps(names[k]).includes(normalizeApps(query)));
    $('.search-results').innerHTML = matches.length ? matches.map(menuApp).join('') : '<p>Aucune application trouvée.</p>';
  }
  const projectsWindow = $('#projects-window');
  const projects = Array.isArray(globalThis.PORTFOLIO_PROJECTS)
    ? globalThis.PORTFOLIO_PROJECTS.filter(p => p && typeof p.title === 'string') : [];
  const entries = projects.map((project,index)=>({project,index,app:projectApp(project)}));
  const appKeys = Object.keys(names).filter(key=>desktopApps.has(key)||entries.some(e=>e.app===key));
  let folder = 'all';
  let selected = -1;
  const element = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const menuApp = key => {
    const icon = iconPath(key);
    return `<button class="menu-item" data-app="${key}">${icon?`<img alt="" src="${icon}">`:''}<span>${names[key]}</span></button>`;
  };
  function icon(key) {
    const src = iconPath(key);
    if (!src) return element('span','',key==='all'?'folder-icon':'file-icon');
    const img=element('img','','explorer-app-icon');img.src=src;img.alt='';return img;
  }
  function button(text, cls, click) {
    const b=element('button',text,cls);b.type='button';b.addEventListener('click',click);return b;
  }
  function renderFolders() {
    const nav=$('#project-folders');
    nav.replaceChildren();
    for(const key of ['all', ...appKeys]) {
      const b=button('', 'folder-button',()=>{
        navigateFolder(key);
        nav.querySelector('[aria-current="true"]')?.focus();
      });
      b.append(icon(key),element('span',key==='all'?'Tous les projets':names[key]));
      if(folder===key)b.setAttribute('aria-current','true');
      nav.append(b);
    }
  }
  function renderDetails(pane,entry,showApplication=true) {
    const p=entry.project;
    const details=element('dl','','preview-details');
    const fields=[['Application',showApplication?names[entry.app]:''],['Catégorie',p.category],['Année',p.year],['Rôle',p.role],['Outils',p.tools]];
    for(const [label,value] of fields){
      if(!value)continue;
      const row=element('div');row.append(element('dt',label),element('dd',value));details.append(row);
    }
    if(details.children.length)pane.append(details);
    if(p.description)pane.append(element('p',p.description,'project-description'));
    try{
      const link=new URL(p.link);
      if(['http:','https:'].includes(link.protocol)&&!link.username&&!link.password){
        const a=element('a','Voir le lien du projet','project-link');
        a.href=link.href;a.target='_blank';a.rel='noopener noreferrer';pane.append(a);
      }
    }catch{}
  }
  function projectMedia(p) {
    return (Array.isArray(p.media)?p.media:[]).filter(m=>m&&typeof m.data==='string'&&typeof m.type==='string'&&
      /^(?:image\/(?:png|jpeg|webp|gif|avif)|video\/(?:mp4|webm))$/.test(m.type)&&m.data.startsWith('data:'+m.type+';base64,'));
  }
  const videoSources = new WeakMap();
  function viewer(m,title,lazy=false) {
    const video=m.type.startsWith('video/');
    const visual=element(video?'video':'img');
    if(!video){
      visual.alt=m.alt||title;if(lazy)visual.loading='lazy';visual.decoding='async';
      visual.src=m.data;return visual;
    }
    visual.controls=true;visual.playsInline=true;visual.preload='metadata';
    visual.setAttribute('aria-label',m.alt||m.name||title);
    const ctrl=new AbortController(), source={ctrl,url:null,fallback:false};
    videoSources.set(visual,source);
    // Garder les vidéos importées hors de l’attribut src sous forme de chaîne géante.
    // Le navigateur décode les octets et le lecteur reçoit une URL Blob.
    fetch(m.data,{signal:ctrl.signal}).then(response=>response.blob()).then(blob=>{
      if(ctrl.signal.aborted)return;
      source.url=URL.createObjectURL(blob);
      visual.src=source.url;
    }).catch(()=>{
      if(!ctrl.signal.aborted){source.fallback=true;visual.src=m.data;}
    });
    visual.addEventListener('error',()=>{
      if(ctrl.signal.aborted)return;
      if(!source.fallback&&source.url){
        source.fallback=true;visual.src=m.data;
        URL.revokeObjectURL(source.url);source.url=null;return;
      }
      visual.hidden=true;
      const notice=element('p','Ce navigateur ne peut pas lire cette vidéo.','workspace-media-error');
      visual.parentElement?.append(notice);
    });
    return visual;
  }
  function pauseVideos(where){where.querySelectorAll('video').forEach(v=>v.pause());}
  function clearMedia(where){
    where.querySelectorAll('video').forEach(v=>{
      const source=videoSources.get(v);
      v.pause();source?.ctrl.abort();
      v.removeAttribute('src');v.load();
      if(source?.url)URL.revokeObjectURL(source.url);
      videoSources.delete(v);
    });
    where.replaceChildren();
  }
  function renderPreview(entry) {
    const pane=$('#project-preview');
    clearMedia(pane);
    if(!entry) {
      pane.append(element('p','Aucun projet dans ce dossier.','explorer-empty'));
      return;
    }
    const p=entry.project,visuals=element('div','','project-visuals');
    pane.append(element('h3',p.title,'preview-title'));
    for(const m of projectMedia(p))visuals.append(viewer(m,p.title,true));
    if(visuals.children.length)pane.append(visuals);
    renderDetails(pane,entry);
    pane.scrollTop=0;
    if(compact.matches) $('.explorer-body').scrollTop=0;
  }
  function renderFiles() {
    const list=$('#projects-list');
    const visible=folder==='all'?entries:entries.filter(e=>e.app===folder);
    if(!visible.some(e=>e.index===selected))selected=visible[0]?.index??-1;
    list.replaceChildren();
    for(const entry of visible){
      const b=button('', 'explorer-file',()=>{
        selected=entry.index;
        for(const row of list.children)row.setAttribute('aria-pressed',String(row===b));
        renderPreview(entry);
        $('#projects-status').textContent=visible.length+(visible.length===1?' projet':' projets')+' · '+entry.project.title;
      });
      const caption=element('span',entry.project.title,'file-name');
      b.append(icon(entry.app),caption,element('span',entry.project.year||'','file-year'));
      b.setAttribute('aria-pressed',String(entry.index===selected));
      list.append(b);
    }
    const current=visible.find(e=>e.index===selected);
    renderPreview(current);
    $('#projects-status').textContent=visible.length+(visible.length===1?' projet':' projets')+(current?' · '+current.project.title:'');
  }
  function navigateFolder(key,selectedIndex=-1) {
    folder=key;
    selected=selectedIndex;
    $('#projects-title').textContent=key==='all'?'Travaux':names[key]+' — Travaux';
    $('#project-location').textContent=key==='all'?'Bureau / Travaux':'Bureau / Travaux / '+names[key];
    renderFolders();
    renderFiles();
    $('#projects-list').scrollTop=0;
  }
  const macWindows = window.PortfolioWindows;
  const dockButtons = new Map(), workspaceMemory = new Map();
  let galleryMemory=null;
  function locationButton(key){return dockButtons.get(key)||dockButtons.get('works');}
  function updateDock(){
    for(const [key,b] of dockButtons){
      const showing=key==='works'
        ? !projectsWindow.hidden&&!projectsWindow.classList.contains('window-leaving')
        : !workspace.hidden&&!workspace.classList.contains('window-leaving')&&activeApp===key;
      const minimized=key==='works'?!!galleryMemory:workspaceMemory.has(key);
      const label=key==='works'?'Travaux':names[key];
      b.classList.toggle('dock-running',showing||minimized);
      b.classList.toggle('dock-active',showing);
      b.setAttribute('aria-label',label+' (Dock)');
    }
  }
  function installDock(){
    for(const key of ['works',...appKeys]){
      const label=key==='works'?'Travaux':names[key];
      const b=button('','dock-item',()=>key==='works'?openProjects(b):openApp(key,b));
      b.title=label;b.append(icon(key==='works'?'all':key),element('span',label,'dock-label'));
      dockButtons.set(key,b);$('#desktop-dock').append(b);
    }
    $('#desktop-dock').style.setProperty('--dock-count',String(dockButtons.size));
    updateDock();
  }
  function focusBack(element,fallback){
    const anchored=element?.isConnected&&!element.closest('[hidden]')?element:fallback;
    anchored?.focus({preventScroll:true});
  }
  function openProjects(opener,key='all'){
    if(!projectsWindow.hidden&&!projectsWindow.classList.contains('window-leaving')){
      closePanels();projectsWindow.focus({preventScroll:true});return;
    }
    state.projectsOpener=opener?.closest('.popover')?state.opener:opener;
    closePanels();
    if(workspace.classList.contains("window-leaving")){macWindows.hideNow(workspace);clearMedia($("#workspace-stage"));}
    else parkWorkspace(false);
    const saved=galleryMemory;galleryMemory=null;
    navigateFolder(saved?.folder||key,saved?.selected);
    macWindows.show(projectsWindow,opener?.closest('.popover')?locationButton('works'):opener,saved?.frame);
    announce($('#projects-title').textContent);updateDock();
  }
  function hideProjects(restoreFocus=false,park=false,animate=true){
    if(projectsWindow.hidden)return;
    const target=locationButton('works'),origin=state.projectsOpener;
    galleryMemory=park?{folder,selected,frame:macWindows.geometry(projectsWindow)}:null;
    const pane=$('#project-preview');
    pauseVideos(pane);
    const finish=()=>{clearMedia(pane);if(restoreFocus)focusBack(park?target:origin,target);updateDock();};
    if(animate){macWindows.hide(projectsWindow,{target,minimize:park,done:finish});updateDock();}
    else{macWindows.hideNow(projectsWindow);finish();}
  }
  const workspace = $('#workspace-window');
  const compact = matchMedia('(max-width: 700px), (pointer: coarse) and (max-height: 520px)');
  const workspaceProfiles = {
    photoshop: {stage:'Plan de travail',list:'Documents',mode:'canvas'},
    illustrator: {stage:'Plan de travail',list:'Planches',mode:'canvas'},
    indesign: {stage:'Planche',list:'Publications',mode:'layout'},
    aftereffects: {stage:'Composition',list:'Compositions',mode:'motion'},
    premiere: {stage:'Moniteur du programme',list:'Séquences',mode:'motion'},
    touchdesigner: {stage:'Sortie vidéo',list:'Patches',mode:'node'},
    blender: {stage:'Rendu',list:'Scènes',mode:'render'},
    figma: {stage:'Frame',list:'Maquettes',mode:'layout'},
    other: {stage:'Aperçu',list:'Projets',mode:'canvas'}
  };
  let activeApp = 'photoshop';
  let activeProjects = [];
  let activeProject = -1;
  let activeMedium = 0;
  let trueSize = false;
  function showWorkspaceMedia() {
    const stage=$('#workspace-stage'),entry=activeProjects[activeProject],zoom=$('#workspace-zoom');
    clearMedia(stage);
    const m=entry&&projectMedia(entry.project)[activeMedium];
    const image=!!m&&m.type.startsWith('image/');
    zoom.hidden=!image;
    zoom.textContent=trueSize&&image?'Adapter à la fenêtre':'Taille réelle';
    zoom.setAttribute('aria-pressed',String(trueSize&&image));
    stage.classList.toggle('actual-size',trueSize&&image);
    stage.scrollTop=0;stage.scrollLeft=0;
    if(m){
      const frame=element('div','','workspace-artwork'+(image?' artwork-image':''));
      const visual=viewer(m,entry.project.title);
      frame.append(visual);stage.append(frame);
      if(visual.tagName==='VIDEO'){
        const poster=projectMedia(entry.project).find(item=>item.type.startsWith('image/'));
        if(poster)visual.poster=poster.data;
        visual.preload='auto';
        const pending=element('span','Préparation de la vidéo…','workspace-loading');
        pending.setAttribute('role','status');
        frame.append(pending);
        const ready=()=>pending.remove();
        visual.addEventListener('loadedmetadata',ready,{once:true});
        visual.addEventListener('error',()=>{
          if(visual.hidden)ready();
        });
      }
    }else{
      const empty=element('div','','workspace-stage-empty');
      empty.append(icon(activeApp),element('p',entry?'Ce projet n’a pas de média à prévisualiser.':'Aucun projet dans ce logiciel.'));
      stage.append(empty);
    }
    for(const b of $('#workspace-media').children)b.setAttribute('aria-pressed',String(Number(b.dataset.medium)===activeMedium));
  }
  function selectWorkspaceProject(i,fromList=false) {
    if(i<0||i>=activeProjects.length)return;
    activeProject=i;activeMedium=0;trueSize=false;
    renderWorkspaceProject();
    if(compact.matches) $('.workspace-body').scrollTop=0;
    if(fromList)$('#workspace-projects').querySelector('[aria-pressed="true"]')?.focus();
    else $('#workspace-projects').querySelector('[aria-pressed="true"]')?.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function renderWorkspaceProject() {
    const entry=activeProjects[activeProject];
    const count=activeProjects.length,list=$('#workspace-projects'),files=$('#workspace-media'),meta=$('#workspace-properties');
    for(const b of list.children)b.setAttribute('aria-pressed',String(Number(b.dataset.project)===activeProject));
    $('#workspace-project-title').textContent=entry?entry.project.title:'Aucun document ouvert';
    $('#workspace-count').textContent=entry?'Projet '+(activeProject+1)+' sur '+count:'Aucun projet';
    $('#workspace-prev').disabled=activeProject<=0;
    $('#workspace-next').disabled=activeProject<0||activeProject>=count-1;
    files.replaceChildren();meta.replaceChildren();
    if(entry){
      const media=projectMedia(entry.project);
      if(media.length>1)media.forEach((m,i)=>{
        const kind=m.type.startsWith('video/')?'Vidéo':'Image';
        const b=button(kind+' '+(i+1),'workspace-media-button',()=>{
          activeMedium=i;trueSize=false;showWorkspaceMedia();
        });
        b.dataset.medium=String(i);b.setAttribute('aria-pressed',String(i===activeMedium));
        files.append(b);
      });
      renderDetails(meta,entry,false);
    }
    if(!meta.children.length)meta.append(element('p',entry?'Pas de détails supplémentaires.':'Les détails du projet s’afficheront ici.','workspace-info-empty'));
    files.hidden=!files.children.length;
    $('#workspace-main').scrollTop=0;
    showWorkspaceMedia();
  }
  function openApp(app,opener) {
    if(!hasApp(app))return;
    if(!workspace.hidden&&!workspace.classList.contains('window-leaving')&&activeApp===app){
      closePanels();workspace.focus({preventScroll:true});return;
    }
    const restoreOpener=opener?.closest('.popover')?state.opener:opener;
    closePanels();
    if(projectsWindow.classList.contains('window-leaving')){macWindows.hideNow(projectsWindow);clearMedia($('#project-preview'));}
    else if(!projectsWindow.hidden)hideProjects(false,true,false);
    if(!workspace.hidden&&!workspace.classList.contains('window-leaving'))parkWorkspace(false);
    else if(!workspace.hidden)macWindows.hideNow(workspace);
    state.workspaceOpener=restoreOpener;
    const saved=workspaceMemory.get(app);workspaceMemory.delete(app);
    activeApp=app;activeProjects=entries.filter(e=>e.app===app);
    activeProject=activeProjects.length?Math.min(saved?.project??0,activeProjects.length-1):-1;
    activeMedium=saved?.medium||0;trueSize=saved?.zoom||false;
    const profile=workspaceProfiles[app];
    workspace.dataset.mode=profile.mode;
    $('#workspace-title').textContent=names[app];
    $('#workspace-app-icon').replaceChildren(icon(app));
    $('#workspace-stage-label').textContent=profile.stage;
    $('#workspace-list-label').textContent=profile.list;
    const list=$('#workspace-projects');
    list.replaceChildren();
    activeProjects.forEach((entry,i)=>{
      const b=button('','workspace-project-button',()=>selectWorkspaceProject(i,true));
      const m=projectMedia(entry.project)[0];
      if(m&&m.type.startsWith('image/')){
        const thumbnail=viewer(m,entry.project.title,true);thumbnail.alt='';b.append(thumbnail);
      }else b.append(element('span','',m?'workspace-film-icon':'file-icon'));
      b.append(element('span',entry.project.title));b.dataset.project=String(i);
      list.append(b);
    });
    if(!list.children.length)list.append(element('p','Aucun projet pour le moment.','workspace-info-empty'));
    renderWorkspaceProject();
    if(compact.matches) $('.workspace-body').scrollTop=0;
    macWindows.show(workspace,opener?.closest('.popover')?locationButton(app):opener,saved?.frame);
    list.scrollTop=0;list.querySelector('[aria-pressed="true"]')?.scrollIntoView({block:'nearest'});
    const video=$('#workspace-stage video');
    if(video&&Number.isFinite(saved?.time)&&saved.time>0){
      const seek=()=>{if(Number.isFinite(video.duration))video.currentTime=Math.min(saved.time,video.duration);};
      if(video.readyState>0)seek();else video.addEventListener('loadedmetadata',seek,{once:true});
    }
    announce(names[app]+' ouvert');updateDock();
  }
  function closeWorkspace(restoreFocus=false,park=false,animate=true) {
    if(workspace.hidden)return;
    const stage=$('#workspace-stage'),target=locationButton(activeApp),origin=state.workspaceOpener;
    if(park){
      const video=stage.querySelector('video');
      workspaceMemory.set(activeApp,{
        project:activeProject,medium:activeMedium,zoom:trueSize,time:video?.currentTime||0,frame:macWindows.geometry(workspace)
      });
    }else workspaceMemory.delete(activeApp);
    pauseVideos(workspace);
    const finish=()=>{clearMedia(stage);if(restoreFocus)focusBack(park?target:origin,target);updateDock();};
    if(animate){macWindows.hide(workspace,{target,minimize:park,done:finish});updateDock();}
    else{macWindows.hideNow(workspace);finish();}
  }
  function parkWorkspace(animate){closeWorkspace(animate,true,animate);}
  macWindows.wire(workspace,{close:()=>closeWorkspace(true),minimize:()=>parkWorkspace(true)});
  macWindows.wire(projectsWindow,{close:()=>hideProjects(true),minimize:()=>hideProjects(true,true)});
  installDock();
  $('#workspace-all').addEventListener('click',()=>openProjects(locationButton('works')));
  $('#workspace-prev').addEventListener('click',()=>selectWorkspaceProject(activeProject-1));
  $('#workspace-next').addEventListener('click',()=>selectWorkspaceProject(activeProject+1));
  $('#workspace-zoom').addEventListener('click',()=>{
    trueSize=!trueSize;
    // Ce bouton ne concerne que les images. Il ne recharge pas le média.
    $('#workspace-stage').classList.toggle('actual-size',trueSize);
    $('#workspace-zoom').textContent=trueSize?'Adapter à la fenêtre':'Taille réelle';
    $('#workspace-zoom').setAttribute('aria-pressed',String(trueSize));
  });
  function home(reset=false){
    closePanels();
    if(!projectsWindow.hidden)hideProjects(false,!reset,false);
    if(!workspace.hidden)closeWorkspace(false,!reset,false);
    if(reset){galleryMemory=null;workspaceMemory.clear();}
    updateDock();
  }
  document.addEventListener('click', (event) => {
    const appButton = event.target.closest('[data-app]');
    if (appButton) { openApp(appButton.dataset.app,appButton); return; }
    const actionButton = event.target.closest('[data-action]');
    if (actionButton) {
      const action = actionButton.dataset.action;
      if (action === 'home'||action === 'reset') home(action==='reset');
      else if (action === 'projects') openProjects(actionButton);
      else showPanel(action,actionButton);
      return;
    }
    if (!event.target.closest('.popover')) closePanels();
  });
  $('#wifi-switch').addEventListener('click',()=>{
    state.wifi=!state.wifi; $('#wifi-switch').setAttribute('aria-checked',String(state.wifi));
    $('#wifi-networks').hidden=!state.wifi; document.body.classList.toggle('wifi-off',!state.wifi);
    announce(state.wifi?'Wi-Fi du bureau activé':'Wi-Fi du bureau désactivé');
  });
  $$('.network').forEach(button=>button.addEventListener('click',()=>{
    state.network=button.dataset.network; $$('.network').forEach(b=>b.classList.toggle('selected',b===button));announce(`Réseau du bureau : ${state.network}`);
  }));
  $('#wifi-settings').addEventListener('click',()=>showPanel('wifi-settings',$('#wifi-button')));
  document.addEventListener('keydown', event=>{
    if (event.key === 'Escape') {
      if (state.panel) closePanels(true);
      else if (!projectsWindow.hidden) hideProjects(true);
      else if (!workspace.hidden) closeWorkspace(true);
    }
  });
})();
