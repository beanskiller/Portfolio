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
      panel.innerHTML = `<h2>Travaux</h2>${Object.keys(names).map(key=>`<button class="menu-item" data-app="${key}"><img alt="" src="assets/${key}.${key==='touchdesigner'?'png':'svg'}"><span>${names[key]}</span></button>`).join('')}`;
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
  function openApp(app, opener) {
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
    closePanels(); $('#photoshop-window').hidden = true; $('#empty-window').hidden = true;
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
      else if (!$('#empty-window').hidden) { $('#empty-window').hidden=true;state.appOpener?.focus(); }
      else if (!$('#photoshop-window').hidden) closePhotoshop();
    }
  });
})();
