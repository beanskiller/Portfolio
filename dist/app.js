(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const state = { photoshop: false, layer: true, wifi: true, network: 'BAC-PRO-CVPM', panel: null, opener: null, lastApp: 'photoshop' };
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
  function renderPreview(entry) {
    const pane=$('#project-preview');
    pane.replaceChildren();
    if(!entry) {
      pane.append(element('p','Aucun projet dans ce dossier.','explorer-empty'));
      return;
    }
    const p=entry.project;
    const visuals=element('div','','project-visuals');
    for (const m of Array.isArray(p.media) ? p.media : []) {
      if (!m || typeof m.data !== 'string' || typeof m.type !== 'string' ||
          !/^(?:image\/(?:png|jpeg|webp|gif|avif)|video\/(?:mp4|webm))$/.test(m.type) ||
          !m.data.startsWith('data:' + m.type + ';base64,')) continue;
      const video=m.type.startsWith('video/');
      const visual=element(video?'video':'img');
      if(video){
        visual.controls=true; visual.playsInline=true; visual.preload='metadata';
        visual.setAttribute('aria-label',m.alt||m.name||p.title);
      }else{
        visual.alt=m.alt||p.title; visual.loading='lazy'; visual.decoding='async';
      }
      visual.src=m.data;
      visuals.append(visual);
    }
    pane.append(element('h3',p.title,'preview-title'));
    if(visuals.children.length)pane.append(visuals);
    const details=element('dl','','preview-details');
    for(const [label,value] of [['Application',names[entry.app]],['Catégorie',p.category],['Année',p.year],['Rôle',p.role],['Outils',p.tools]]){
      if(!value)continue;
      const row=element('div');row.append(element('dt',label),element('dd',value));details.append(row);
    }
    pane.append(details);
    if(p.description)pane.append(element('p',p.description,'project-description'));
    try{
      const link=new URL(p.link);
      if(['http:','https:'].includes(link.protocol)&&!link.username&&!link.password){
        const a=element('a','Voir le lien du projet','project-link');
        a.href=link.href;a.target='_blank';a.rel='noopener noreferrer';pane.append(a);
      }
    }catch{}
    pane.scrollTop=0;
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
  function navigateFolder(key) {
    folder=key;
    selected=-1;
    projectsWindow.classList.toggle('projects-xp',key==='touchdesigner');
    $('#projects-title').textContent=key==='all'?'Travaux':names[key]+' — Travaux';
    $('#project-location').textContent=key==='all'?'Bureau / Travaux':'Bureau / Travaux / '+names[key];
    $('#view-photoshop').hidden=key!=='photoshop';
    renderFolders();
    renderFiles();
    $('#projects-list').scrollTop=0;
  }
  function openProjects(opener,key='all') {
    state.projectsOpener=opener?.closest('.popover')?$('.nav-left [data-action="works"]'):opener;
    closePanels();
    const psWasOpen=!$('#photoshop-window').hidden;
    $('#photoshop-window').hidden=true;
    if(psWasOpen&&state.photoshop)$('#restore-photoshop').hidden=false;
    $('#empty-window').hidden=true;
    projectsWindow.hidden=false;
    navigateFolder(key);
    projectsWindow.focus();announce($('#projects-title').textContent);
  }
  function hideProjects(restoreFocus=false) {
    if(projectsWindow.hidden)return;
    projectsWindow.hidden=true;
    $$('#projects-window video').forEach(v=>v.pause());
    if(restoreFocus)state.projectsOpener?.focus();
  }
  $('#close-projects').addEventListener('click',()=>hideProjects(true));
  $('#view-photoshop').addEventListener('click',()=>openApp('photoshop',$('.app-photoshop'),true));
  function openApp(app, opener, originalView=false) {
    if(!hasApp(app))return;
    if(!originalView&&opener?.id!=='restore-photoshop'&&entries.some(e=>e.app===app)){
      openProjects(opener,app);return;
    }
    if(!desktopApps.has(app)){openProjects(opener,app);return;}
    hideProjects();
    closePanels(); state.lastApp = app;
    if (app === 'photoshop') {
      if (!state.photoshop) setLayer(true);
      state.photoshop = true; $('#photoshop-window').hidden = false;
      $('#restore-photoshop').hidden = true; $('#empty-window').hidden = true;
      $('#photoshop-window').focus(); announce('Photoshop ouvert');
    } else {
      const window = $('#empty-window'); window.classList.toggle('xp',app === 'touchdesigner');
      $('#empty-window-title').textContent = app === 'touchdesigner' ? 'Window xp' : names[app];
      $('#empty-app-name').textContent = names[app];
      $('#empty-app-icon').src = `assets/${app}.${app==='touchdesigner'?'png':'svg'}`;
      window.setAttribute('aria-label',names[app]);window.hidden = false;window.focus();
      announce(`${names[app]} : cet espace est encore vide`);
    }
    if (opener) state.appOpener = opener;
  }
  function closePhotoshop() {
    state.photoshop = false; $('#photoshop-window').hidden = true;
    $('#restore-photoshop').hidden = true; $('#photoshop-window').classList.remove('restored');
    $('.app-photoshop').focus(); announce('Photoshop fermé');
  }
  function home() {
    closePanels(); hideProjects(); $('#photoshop-window').hidden = true; $('#empty-window').hidden = true;
    $('#restore-photoshop').hidden = !state.photoshop;
  }
  function setLayer(visible) {
    state.layer = visible; $('#artboard').hidden = !visible;
    $('#layer-visibility').setAttribute('aria-pressed',String(visible));
    $('#layer-visibility').setAttribute('aria-label',visible?'Masquer le calque':'Afficher le calque');
    announce(visible?'Calque affiché':'Calque masqué');
  }
  document.addEventListener('click', (event) => {
    const appButton = event.target.closest('[data-app]');
    if (appButton) { openApp(appButton.dataset.app,appButton); return; }
    const actionButton = event.target.closest('[data-action]');
    if (actionButton) {
      const action = actionButton.dataset.action;
      if (action === 'home') home();
      else if (action === 'projects') openProjects(actionButton);
      else if (action === 'reset') { home();state.photoshop=false;$('#restore-photoshop').hidden=true;setLayer(true);$('#photoshop-window').classList.remove('restored'); }
      else showPanel(action,actionButton);
      return;
    }
    if (!event.target.closest('.popover')) closePanels();
  });
  $$('#photoshop-window [data-window-action]').forEach(button => button.addEventListener('click', () => {
    const action = button.dataset.windowAction;
    if (action === 'close') closePhotoshop();
    if (action === 'minimize') { $('#photoshop-window').hidden = true;$('#restore-photoshop').hidden = false;$('#restore-photoshop').focus();announce('Photoshop réduit'); }
    if (action === 'maximize') { $('#photoshop-window').classList.toggle('restored');announce('Taille de la fenêtre modifiée'); }
  }));
  $('#ps-titlebar').addEventListener('dblclick',e=>{if(!e.target.closest('button'))$('#photoshop-window').classList.toggle('restored');});
  $('#layer-visibility').addEventListener('click',()=>setLayer(!state.layer));
  $('.layer-select').addEventListener('click',()=>{announce('Layers 1 sélectionné');});
  $('#close-empty').addEventListener('click',()=>{$('#empty-window').hidden=true;state.appOpener?.focus();});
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
      else if (!$('#empty-window').hidden) { $('#empty-window').hidden=true;state.appOpener?.focus(); }
      else if (!$('#photoshop-window').hidden) closePhotoshop();
    }
  });
})();
