(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const state = { photoshop: false, layer: true, wifi: true, network: 'BAC-PRO-CVPM', panel: null, opener: null, lastApp: 'photoshop' };
  const names = { photoshop:'Photoshop', indesign:'InDesign', illustrator:'Illustrator', premiere:'Premiere Pro', aftereffects:'After Effects', touchdesigner:'TouchDesigner' };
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
      panel.innerHTML = `<h2>Travaux</h2><button class="menu-item" data-action="projects">Tous les projets</button>${Object.keys(names).map(key=>`<button class="menu-item" data-app="${key}"><img alt="" src="assets/${key}.${key==='touchdesigner'?'png':'svg'}"><span>${names[key]}</span></button>`).join('')}`;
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
    const matches = Object.keys(names).filter(k=>names[k].toLocaleLowerCase('fr').includes(query));
    $('.search-results').innerHTML = matches.length ? matches.map(k=>`<button class="menu-item" data-app="${k}"><img src="assets/${k}.${k==='touchdesigner'?'png':'svg'}" alt=""><span>${names[k]}</span></button>`).join('') : '<p>Aucune application trouvée.</p>';
  }
  const projectsWindow = $('#projects-window');
  const projectsFilter = $('#project-filter');
  const projects = Array.isArray(globalThis.PORTFOLIO_PROJECTS) ? globalThis.PORTFOLIO_PROJECTS.filter(p => p && typeof p.title === 'string') : [];
  const categories = [...new Set(projects.map(p => p.category).filter(c => typeof c === 'string' && c))];
  const element = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  function renderProjects() {
    const grid = $('#projects-list');
    const filter = projectsFilter.selectedIndex;
    const visible = filter > 0 ? projects.filter(p => p.category === categories[filter - 1]) : projects;
    grid.replaceChildren();
    if (!visible.length) {
      grid.append(element('p', 'Aucun projet à afficher pour le moment.', 'projects-empty'));
      return;
    }
    for (const p of visible) {
      const card = element('article', '', 'project-card');
      const heading = element('h3', p.title);
      heading.tabIndex = -1;
      const meta = [p.category, p.year].filter(Boolean).join(' · ');
      if (meta) card.append(element('p', meta, 'project-meta'));
      card.append(heading);
      if (p.description) card.append(element('p', p.description, 'project-description'));
      const details = element('dl');
      for (const [label, value] of [['Rôle',p.role],['Outils',p.tools]]) {
        if (!value) continue;
        const row = element('div');
        row.append(element('dt',label),element('dd',value));
        details.append(row);
      }
      if (details.children.length) card.append(details);
      const visuals = element('div', '', 'project-visuals');
      for (const m of Array.isArray(p.media) ? p.media : []) {
        if (!m || typeof m.data !== 'string' || typeof m.type !== 'string' ||
            !/^(?:image\/(?:png|jpeg|webp|gif|avif)|video\/(?:mp4|webm))$/.test(m.type) ||
            !m.data.startsWith('data:' + m.type + ';base64,')) continue;
        const video = m.type.startsWith('video/');
        const visual = element(video ? 'video' : 'img');
        if (video) {
          visual.controls = true; visual.playsInline = true; visual.preload = 'none';
          visual.setAttribute('aria-label', m.alt || m.name || p.title);
        } else {
          visual.alt = m.alt || ''; visual.loading = 'lazy'; visual.decoding = 'async';
        }
        visual.src = m.data;
        visuals.append(visual);
      }
      if (visuals.children.length) card.append(visuals);
      try {
        const link = new URL(p.link);
        if (['http:', 'https:'].includes(link.protocol) && !link.username && !link.password) {
          const a = element('a', 'Voir le projet ou la vidéo', 'project-link');
          a.href = link.href; a.target = '_blank'; a.rel = 'noopener noreferrer'; card.append(a);
        }
      } catch {}
      grid.append(card);
    }
  }
  function openProjects(opener) {
    state.projectsOpener = opener?.closest('.popover') ? $('.nav-left [data-action="works"]') : opener;
    closePanels();
    const psWasOpen = !$('#photoshop-window').hidden;
    $('#photoshop-window').hidden = true;
    if (psWasOpen && state.photoshop) $('#restore-photoshop').hidden = false;
    $('#empty-window').hidden = true;
    projectsFilter.replaceChildren(new Option('Toutes'), ...categories.map(c=>new Option(c)));
    $('#project-filter-label').hidden = categories.length < 2;
    projectsWindow.hidden = false;
    renderProjects();
    $('.projects-content').scrollTop = 0;
    projectsWindow.focus(); announce('Galerie de projets ouverte');
  }
  function hideProjects(restoreFocus = false) {
    if (projectsWindow.hidden) return;
    projectsWindow.hidden = true;
    $$('#projects-window video').forEach(v=>v.pause());
    if (restoreFocus) state.projectsOpener?.focus();
  }
  projectsFilter.addEventListener('change',renderProjects);
  $('#close-projects').addEventListener('click',()=>hideProjects(true));
  function openApp(app, opener) {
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
