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
    if (restoreFocus) focusBack(state.opener, $('[data-action="contact"]'));
  }
  function showPanel(name, button) {
    if (state.panel === name) { closePanels(true); return; }
    closePanels(); state.panel = name; state.opener = button;
    button.setAttribute('aria-expanded','true');
    if (name === 'contact') pauseVideos();
    if (name === 'wifi') { $('#wifi-panel').hidden = false; $('#wifi-switch').focus(); return; }
    const panel = $('#info-panel'); panel.hidden = false;
    panel.scrollTop = 0;
    const rect = button.getBoundingClientRect();
    panel.style.left = `${Math.max(8,Math.min(rect.left,innerWidth-288))}px`;
    panel.dataset.panel = name;
    if (name === 'view') {
      panel.innerHTML = '<button class="menu-item" data-layout="grid">Par icônes</button><button class="menu-item" data-layout="list">Par liste</button>';
      for (const b of panel.children) {
        b.setAttribute('aria-pressed',String(b.dataset.layout === layout));
        b.onclick = () => { openProjects(button); setView(b.dataset.layout); };
      }
    } else if (name === 'windows') {
      panel.innerHTML = '<button class="menu-item" data-action="home">Afficher le bureau</button><div class="separator"></div><button class="menu-item" data-action="projects">Projets</button>';
      if (shown(workspace)) {
        const item = element('button',current.entry.project.title,'menu-item');
        item.onclick = () => show(workspace,button);
        panel.append(item);
      }
      for (const key of savedApps.keys()) {
        const item = element('button',names[key],'menu-item');
        item.dataset.app = key;
        panel.append(item);
      }
    } else if (name === 'about') {
      panel.innerHTML = '<h2>Gabriel Coutisson</h2><p>Graphisme, identité visuelle, motion design, 3D et création interactive.</p><button class="menu-item" data-action="projects">Voir les projets →</button>';
    } else if (name === 'contact') {
      panel.innerHTML = '<h2>Gabriel Coutisson</h2><a class="project-link" href="https://github.com/beanskiller" target="_blank" rel="noopener noreferrer">GitHub · @beanskiller ↗</a>';
    } else if (name === 'search') {
      panel.innerHTML = '<label class="sr-only" for="app-search">Rechercher une application</label><input id="app-search" type="search" placeholder="Rechercher une application…" autocomplete="off"><div class="search-results"></div>';
      $('#app-search').addEventListener('input',renderSearch); renderSearch(); $('#app-search').focus();
    } else if (name === 'wifi-settings') {
      panel.innerHTML = '<h2>Wi-Fi du bureau</h2><p>Ce menu reproduit celui du portfolio. Il ne modifie pas la connexion de ton appareil.</p>';
    } else if (name === 'controls') {
      panel.innerHTML = '<h2>Bureau</h2><button class="menu-item" data-action="home">Retour au bureau</button><button class="menu-item" data-action="reset">Réinitialiser les fenêtres</button>';
    }
    if (name !== 'search') (panel.querySelector('a,button')||panel).focus({preventScroll:true});
  }
  function renderSearch() {
    const input = $('#app-search'); if (!input) return;
    const query = input.value.trim().toLocaleLowerCase('fr');
    const matches = appKeys.filter(k=>normalizeApps(names[k]).includes(normalizeApps(query)));
    $('.search-results').innerHTML = matches.length ? matches.map(menuApp).join('') : '<p>Aucune application trouvée.</p>';
  }
  const projectsWindow = $('#projects-window');
  const projects = Array.isArray(globalThis.PORTFOLIO_PROJECTS)
    ? globalThis.PORTFOLIO_PROJECTS.filter(p => p && p.visible !== false && typeof p.title === 'string') : [];
  const entries = projects.map((project,index)=>({project,index,app:projectApp(project),media:projectMedia(project)}));
  const appKeys = Object.keys(names).filter(key=>desktopApps.has(key)||entries.some(e=>e.app===key));
  let folder = 'all';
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
  function artwork(id, className) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns,'svg');
    const use = document.createElementNS(ns,'use');
    use.setAttribute('href','#'+id+'-art');
    svg.setAttribute('class', className);
    svg.setAttribute('aria-hidden','true');
    svg.append(use);
    return svg;
  }
  function icon(key) {
    if (key === 'all') return artwork('folder','folder-icon');
    const src = iconPath(key);
    if (!src) return artwork(key,'explorer-app-icon');
    const img=element('img','','explorer-app-icon');img.src=src;img.alt='';return img;
  }
  function button(text, cls, click) {
    const b=element('button',text,cls);b.type='button';b.addEventListener('click',click);return b;
  }
  const gallery = $('#projects-list');
  const workspace = $('#workspace-window');
  const stage = $('#workspace-stage');
  const wm = window.PortfolioWindows;
  const compact = matchMedia('(max-width: 700px), (pointer: coarse) and (max-height: 520px)');
  const dockButtons = new Map(), savedApps = new Map();
  const backTo = new Map();
  let active = null, current = null, medium = 0, trueSize = false;


  const search = $('#find-project');
  const locations = [];
  let cursor = -1, layout = 'grid';
  function setView(mode) {
    layout = mode;
    gallery.classList.toggle('list-view', mode === 'list');
    for (const b of document.querySelectorAll('[data-view]')) {
      b.setAttribute('aria-pressed', String(mode === b.dataset.view));
    }
  }
  function visit(index) {
    if (!locations[index]) return;
    locations[cursor].top = gallery.scrollTop;
    cursor = index;
    const {key, category, query, top} = locations[index];
    filter(key, category, query, false);
    gallery.scrollTop = top;
  }
  function filters() {
    $('#back').onclick = () => visit(cursor - 1);
    $('#forward').onclick = () => visit(cursor + 1);
    for (const b of document.querySelectorAll('[data-view]')) b.onclick = () => setView(b.dataset.view);
    search.oninput = () => {
      locations[cursor].query = search.value;
      filter(folder, $('#discipline').value, search.value, false);
    };
    search.onkeydown = event => {
      if (event.key === 'Escape' && search.value) {
        event.preventDefault();
        event.stopPropagation();
        search.value = '';
        search.oninput();
      }
    };
    const software = $('#software'), categories = $('#discipline');
    for (const key of ['all', ...appKeys]) {
      const label = key === 'all' ? 'Tous' : names[key];
      const b = button('', 'folder-button', () => filter(key, ''));
      b.dataset.folder = key;
      b.append(icon(key), element('span', key === 'all' ? 'Tous les projets' : label));
      $('#project-folders').append(b);
      software.add(new Option(key === 'all' ? 'Logiciel' : label, key));
    }
    const values = [...new Set(entries.map(e => e.project.category).filter(Boolean))];
    categories.add(new Option('Discipline', ''));
    for (const value of values) categories.add(new Option(value, value));
    categories.hidden = values.length < 2;
    $('#reset-filters').onclick = () => {
      filter('all', '');
      (compact.matches ? software : $('#project-folders button')).focus();
    };
    software.onchange = () => filter(software.value, '');
    categories.onchange = () => filter(folder, categories.value, search.value);
  }

  function filter(key, category, query = '', record = true) {
    const last = locations[cursor];
    if (record && (!last || key !== last.key || category !== last.category || query !== last.query)) {
      if (last) last.top = gallery.scrollTop;
      locations.splice(++cursor, Infinity, {key, category, query, top:0});
    }
    $('#back').disabled = cursor <= 0;
    $('#forward').disabled = cursor >= locations.length - 1;
    if (search.value !== query) search.value = query;
    const term = normalizeApps(query.trim());
    $('#projects-title').textContent = key === 'all' ? 'Projets' : names[key];
    folder = key;
    $('#software').value = key;
    $('#discipline').value = category;
    $('#reset-filters').hidden = key === 'all' && !category && !term;
    for (const b of $('#project-folders').children) {
      b.setAttribute('aria-current', String(b.dataset.folder === key));
    }
    const visible = entries.filter(e => (key === 'all' || e.app === key) &&
      (!category || e.project.category === category) && (!term ||
      [e.project.title,e.project.tools,e.project.category,e.project.year,names[e.app]].some(value => normalizeApps(value).includes(term))));
    observer.disconnect(); pending.clear();
    gallery.replaceChildren();
    for (const entry of visible) {
      const { project: p, app, index, media } = entry;
      const card = button('', 'project-card', () => openEntry(entry, visible, card));
      card.dataset.index = index;
      card.title = p.title;
      const cover = element('span', '', 'card-cover');
      const first = media[0], poster = media.find(m => m.type.startsWith('image/'));
      if (poster) {
        const img = viewer(poster, p.title, true);
        img.alt = '';
        cover.append(img);
      } else {
        cover.append(icon(app));
        if (first) watchPoster(cover, first);
      }
      if (first?.type.startsWith('video/')) cover.append(element('span', '▶ Vidéo', 'film'));
      const format = first && (first.type.startsWith('video/') ? 'Vidéo' : 'Image');
      const label = p.category || (app === 'other' ? format : names[app]);
      card.append(cover, element('strong', p.title), element('span', [label, p.year].filter(Boolean).join(' · '), 'caption'));
      gallery.append(card);
    }
    $('#projects-status').textContent = [visible.length + (visible.length === 1 ? ' projet' : ' projets'),
      key === 'all' ? '' : names[key], category].filter(Boolean).join('  ·  ');
    if (!visible.length) {
      const empty = element('div', '', 'empty-gallery');
      empty.append(icon('all'), element('h3', entries.length ? 'Aucun résultat' : 'Ce dossier est vide'));
      if (entries.length) empty.append(button('Voir tous les projets', 'action', () => {
        filter('all', '');
        gallery.querySelector('button').focus();
      }));
      else empty.append(element('p', 'Les projets de Gabriel Coutisson apparaîtront ici.'),
        button('Contact', 'action', e => { e.stopPropagation(); showPanel('contact', e.currentTarget); }));
      gallery.append(empty);
    }
    gallery.scrollTop = 0;
  }

  function renderDetails(entry) {
    const pane = $('#project-details'), p = entry.project;
    $('#project-kicker').textContent = [p.category, p.year].filter(Boolean).join('  ·  ');
    $('#workspace-project-title').textContent = p.title;
    pane.replaceChildren();
    if (p.role) {
      const role = element('p', '', 'role');
      role.append(element('strong', 'Mon rôle'), document.createTextNode(p.role));
      pane.append(role);
    }
    if (p.description) {
      // Keep the author's exact words, including paragraphs, even in long case studies.
      const split = p.description.search(/\n|(?<=[.!?])\s/);
      const cut = p.description.length > 300 && split > 0 ? split : p.description.length;
      pane.append(element('p', p.description.slice(0, cut), 'project-description'));
      if (cut < p.description.length) pane.append(element('p', p.description.slice(cut).trimStart(), 'project-description more'));
    }
    if (p.tools) {
      const tools = element('p', '', 'tools');
      tools.append(element('strong', 'Outils'), document.createTextNode(p.tools));
      pane.append(tools);
    }
    try {
      const link = new URL(p.link);
      if (['http:', 'https:'].includes(link.protocol) && !link.username && !link.password) {
        const a = element('a', 'Voir le projet ↗', 'project-link');
        a.href = link.href; a.target = '_blank'; a.rel = 'noopener noreferrer'; pane.append(a);
      }
    } catch {}
    $('#workspace-properties').scrollTop = 0;
    $('.workspace-body').scrollTop = 0;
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
      visual.addEventListener('error', () => {
        if (lazy) visual.replaceWith(icon('other'));
        else visual.replaceWith(element('p','Image indisponible.','workspace-media-error'));
      }, {once:true});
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
  function pauseVideos() { stage.querySelector('video')?.pause(); }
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

  // One silent decoder at a time, only for visible cards without a still.
  const posters = new WeakMap(), pending = new Map();
  let decoding = false;
  const observer = new IntersectionObserver(records => {
    for (const {target, isIntersecting} of records) {
      if (isIntersecting) pending.set(target, target.movie);
      else pending.delete(target);
    }
    nextPoster();
  });
  function watchPoster(cover, movie) {
    cover.movie = movie;
    observer.observe(cover);
  }
  async function nextPoster() {
    if (decoding || active !== projectsWindow || document.hidden) return;
    const job = pending.entries().next().value;
    if (!job) return;
    const [cover, movie] = job;
    pending.delete(cover);
    observer.unobserve(cover);
    decoding = true;
    try {
      if (!cover.isConnected) return;
      if (!posters.has(movie)) {
        const host = element('div'), video = viewer(movie, '');
        host.append(video);
        video.muted = true;
        video.preload = 'auto';
        try {
          await new Promise((resolve, reject) => {
            const timeout = setTimeout(reject, 5000);
            video.onloadeddata = () => { clearTimeout(timeout); resolve(); };
            video.onerror = () => { clearTimeout(timeout); reject(); };
          });
          const canvas = element('canvas');
          const scale = 480 / Math.max(video.videoWidth, video.videoHeight);
          canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
          canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
          canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
          posters.set(movie, canvas.toDataURL('image/jpeg', 0.8));
        } finally { clearMedia(host); }
      }
      const img = element('img', '', 'poster');
      img.alt = ''; img.src = posters.get(movie);
      cover.firstChild.replaceWith(img);
    } catch { /* The software icon and video label remain available. */ }
    finally { decoding = false; setTimeout(nextPoster, 0); }
  }

  function showMedia() {
    clearMedia(stage);
    const {media, project, app} = current.entry;
    const m = media[medium], isImage = !!m?.type.startsWith('image/');
    $('#workspace-zoom').hidden = !isImage;
    setZoom(isImage && trueSize);
    stage.scrollTop = stage.scrollLeft = 0;
    if (m) {
      const frame = element('div', '', 'workspace-artwork' + (isImage ? ' artwork-image' : ''));
      const visual = viewer(m, project.title);
      frame.append(visual);
      stage.append(frame);
      if (!isImage) {
        const poster = posters.get(m) || media.find(item => item.type.startsWith('image/'))?.data;
        if (poster) visual.poster = poster;
        else visual.preload = 'auto';
        visual.addEventListener('play', () => {
          if (active !== workspace || document.hidden || !visual.isConnected) visual.pause();
        });
      }
    } else {
      const empty = element('div', '', 'workspace-stage-empty');
      empty.append(icon(app), element('p', 'Aucun média pour cette fiche.'));
      stage.append(empty);
    }
    for (const [i,b] of [...$('#workspace-media').children].entries()) b.setAttribute('aria-pressed', String(i === medium));
  }
  function setZoom(value) {
    trueSize = value;
    stage.classList.toggle('actual-size', value);
    $('#workspace-zoom').textContent = value ? 'Adapter' : 'Taille réelle';
    $('#workspace-zoom').setAttribute('aria-pressed', String(value));
  }

  function renderEntry(direction = 0) {
    const {entry, group} = current;
    const i = group.indexOf(entry);
    $('#workspace-title').replaceChildren(icon(entry.app),element('span',names[entry.app],'software-name'));
    workspace.dataset.mode = ({touchdesigner:'node', aftereffects:'motion', premiere:'motion', blender:'render'})[entry.app] || 'canvas';
    $('#workspace-count').textContent = (i+1) + ' / ' + group.length;
    $('#workspace-prev').disabled = i === 0;
    $('#workspace-next').disabled = i === group.length - 1;
    const files = $('#workspace-media');
    files.replaceChildren();
    files.hidden = entry.media.length < 2;
    if (!files.hidden) entry.media.forEach((m, n) => {
      const kind = m.type.startsWith('video/') ? 'Vidéo' : 'Image';
      files.append(button(kind + ' ' + (n+1), 'workspace-media-button', () => {
        if (medium === n) return;
        medium = n; trueSize = false; showMedia();
      }));
    });
    files.scrollLeft = 0;
    renderDetails(entry);
    showMedia();
    announce(entry.project.title + ', projet ' + (i+1) + ' sur ' + group.length);
    const body = $('.workspace-body');
    if (!body.animate) return;
    body.getAnimations().forEach(a => a.cancel());
    if (direction && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      body.animate([{opacity:.42},{opacity:1}], {duration:165,easing:'ease-out'});
    }
  }
  function step(direction) {
    const {entry, group} = current;
    const next = group[group.indexOf(entry)+direction];
    if (!next) return;
    current.entry = next; medium = 0; trueSize = false;
    renderEntry(direction);
    updateDock();
    const pressed = direction > 0 ? $('#workspace-next') : $('#workspace-prev');
    if (pressed.disabled) $(direction > 0 ? '#workspace-prev' : '#workspace-next').focus({preventScroll:true});
  }
  const shown = win => !win.hidden && !win.classList.contains('window-leaving');
  const other = win => win === workspace ? projectsWindow : workspace;
  const dockFor = win => dockButtons.get(win === workspace ? current?.entry.app : 'works') || dockButtons.get('works');
  function updateDock() {
    for (const [key, b] of dockButtons) {
      const isGallery = key === 'works', win = isGallery ? projectsWindow : workspace;
      const showing = shown(win) && (isGallery || current?.entry.app === key);
      const running = showing || (isGallery ? galleryParked : savedApps.has(key));
      const foreground = showing && active === win;
      b.classList.toggle('dock-running', running);
      b.classList.toggle('dock-active', foreground);
      if (foreground && compact.matches) b.scrollIntoView({block:'nearest',inline:'nearest'});
      b.setAttribute('aria-label', b.title + ' (Dock)' + (foreground ? ', actif' : running ? ', ouvert' : ''));
    }
  }
  function installDock() {
    for (const key of ['works', ...appKeys]) {
      const label = key === 'works' ? 'Projets' : names[key];
      const b = button('', 'dock-item', () => key === 'works' ? openProjects(b) : openApp(key, b));
      b.title = label;
      if (key === 'works') b.append(artwork('finder','finder-icon'));
      else b.append(icon(key));
      b.append(element('span',label,'dock-label'));
      dockButtons.set(key, b);
      $('#desktop-dock').append(b);
    }
    const folderButton = button('', 'dock-item dock-folder', () => {
      openProjects(folderButton);
      filter('all','');
    });
    folderButton.title = 'Tous les projets';
    folderButton.append(icon('all'),element('span','Tous les projets','dock-label'));
    $('#desktop-dock').append(folderButton);
    updateDock();
  }
  function focusBack(node, fallback) {
    const usable = node?.isConnected && !node.closest('[hidden],[inert],.window-leaving') && node.getClientRects().length;
    (usable ? node : fallback)?.focus({preventScroll:true});
  }
  function activate(win) {
    active = win;
    if (win !== workspace) pauseVideos();
    for (const w of [projectsWindow,workspace]) {
      w.classList.toggle('front', w === win);
      w.inert = w.classList.contains('window-leaving') || (compact.matches && win !== w);
    }
    for (const b of document.querySelectorAll('.desktop-app')) b.tabIndex = win ? -1 : 0;
    document.body.classList.toggle('window-open', !!win);
    if (win === projectsWindow) nextPoster();
    updateDock();
  }
  let galleryParked = false, initialized = false;
  function show(win, opener, frame) {
    const origin = opener?.closest('.popover') ? state.opener : opener;
    closePanels();
    if (!shown(win)) {
      backTo.set(win, origin);
      win.inert = false;
      wm.show(win, origin, frame);
    }
    activate(win);
    win.focus({preventScroll:true});
  }
  function openProjects(opener) {
    if (!initialized) { filters(); filter('all',''); initialized = true; }
    const geometry = galleryParked ? wm.geometry(projectsWindow) : null;
    galleryParked = false;
    show(projectsWindow,opener,geometry);
    announce($('#projects-status').textContent);
  }
  function remember() {
    savedApps.set(current.entry.app, {...current, medium, trueSize,
      time:stage.querySelector('video')?.currentTime || 0, frame:wm.geometry(workspace)});
  }
  function openEntry(entry, group, opener, saved = null) {
    if (shown(workspace) && current.entry.app !== entry.app) remember();
    savedApps.delete(entry.app);
    current = {entry, group};
    medium = saved?.medium || 0;
    trueSize = saved?.trueSize || false;
    const already = shown(workspace);
    backTo.set(workspace, opener?.closest('.popover') ? state.opener : opener);
    renderEntry(already ? 1 : 0);
    show(workspace,opener,saved?.frame);
    if (saved?.time) {
      const video = stage.querySelector('video');
      video?.addEventListener('loadedmetadata', () => {
        if (Number.isFinite(video.duration)) video.currentTime = Math.min(saved.time,video.duration);
      },{once:true});
    }
  }
  function openApp(key, opener) {
    if (!hasApp(key)) return;
    if (shown(workspace) && current.entry.app === key) { show(workspace,opener); return; }
    const saved = savedApps.get(key);
    const group = saved?.group || entries.filter(e => e.app === key);
    if (!group.length) {
      openProjects(opener);
      filter(key,'');
      announce('Aucun projet dans ' + names[key]);
      return;
    }
    openEntry(saved?.entry || group[0],group,opener,saved);
  }
  function dismiss(win, minimize = false, restore = true) {
    if (!shown(win)) return;
    const target = dockFor(win), origin = backTo.get(win);
    if (win === workspace) {
      pauseVideos();
      if (minimize) remember();
    } else galleryParked = minimize;
    wm.hide(win,{target,minimize,done:() => {
      if (win === workspace) clearMedia(stage);
    }});
    const remaining = shown(other(win)) ? other(win) : null;
    activate(remaining);
    if (!restore) return;
    if (remaining) {
      focusBack(remaining.contains(origin) ? origin : null, remaining);
    } else focusBack(minimize ? target : origin, target);
  }
  function returnToGallery() {
    const origin = backTo.get(workspace);
    const fromCard = origin?.matches('.project-card');
    const key = current.entry.app;
    dismiss(workspace,false,false);
    openProjects(dockButtons.get('works'));
    if (!fromCard) filter(key,'');
    focusBack(fromCard ? origin : gallery.querySelector('.project-card'), projectsWindow);
  }
  function home(reset = false) {
    closePanels();
    if (shown(workspace) && !reset) remember();
    if (shown(projectsWindow)) galleryParked = !reset;
    wm.hideNow(workspace); wm.hideNow(projectsWindow);
    clearMedia(stage);
    if (reset) {
      galleryParked = false; savedApps.clear();
      if (initialized) { locations.length = 0; cursor = -1; filter('all',''); setView('grid'); }
    }
    activate(null);
    $('.project-shortcut').focus({preventScroll:true});
  }
  for (const win of [projectsWindow,workspace]) {
    wm.wire(win, {close:() => dismiss(win), minimize:() => dismiss(win,true)});
    const foreground = () => { if (shown(win) && active !== win) activate(win); };
    win.addEventListener('pointerdown',foreground);
    win.addEventListener('focusin',foreground);
  }
  compact.addEventListener('change', () => activate(active));
  document.addEventListener('visibilitychange', () => document.hidden ? pauseVideos() : nextPoster());
  installDock();
  $('#workspace-all').onclick = returnToGallery;
  $('#workspace-prev').onclick = () => step(-1);
  $('#workspace-next').onclick = () => step(1);
  $('#workspace-zoom').onclick = () => setZoom(!trueSize);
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
      else if (active) dismiss(active);
    }
  });
})();
