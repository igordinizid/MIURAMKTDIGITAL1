/* Somente rotas públicas e rótulos editoriais fixos vão para a medição. */
(() => {
  'use strict';
  const w = window, d = document;
  const routes = {
    '/': 'inicio', '/quem-somos': 'quem-somos', '/diagnostico': 'diagnostico',
    '/servicos': 'servicos', '/resultados': 'resultados', '/metodo': 'metodo',
    '/avaliacoes': 'avaliacoes', '/miura-minis': 'miura-minis', '/contato': 'contato',
    '/cadastro-recebido': 'cadastro-recebido',
    '/miura-minis/mercado-livre': 'miura-minis/mercado-livre',
    '/miura-minis/shopee': 'miura-minis/shopee',
    '/miura-minis/tiktok-shop': 'miura-minis/tiktok-shop'
  };
  const names = new Set(['navegacao', 'cta_whatsapp', 'cta_email', 'clique_loja',
    'avaliacao_google', 'diagnostico_iniciado', 'diagnostico_concluido', 'generate_lead']);
  const destinations = new Set([...Object.values(routes), 'whatsapp', 'email', 'mercado_livre',
    'shopee', 'tiktok_shop', 'ler', 'avaliar']);
  const surfaces = new Set(['menu', 'rodape', 'conteudo']);
  const gaPattern = /^G-[A-Z0-9]{4,24}$/;
  const official = 'https://www.miuramktdigital.com.br';
  const norm = path => path.replace(/\/index\.html$/, '/').replace(/\.html$/, '').replace(/\/$/, '') || '/';
  const slug = d.body?.dataset.page;
  const route = Object.keys(routes).find(p => routes[p] === slug);
  if (!route) return;
  const sanitizedURL = official + route;
  // Extra isolation for GA4. Even with Enhanced Measurement enabled in Google's
  // dashboard, the Google tag runs in a blank document with no customer data,
  // forms, outbound links or audit/WhatsApp URLs to observe.
  if (w !== w.parent && d.body.dataset.miuraAnalyticsFrame === '1') {
    const id = d.body.dataset.gaId;
    if (!gaPattern.test(id) || location.href !== 'about:srcdoc') return;
    const gtag = function () { (w.dataLayer ||= []).push(arguments); };
    const safePage = {page_location: sanitizedURL, page_title: slug, page_referrer: ''};
    gtag('consent', 'default', {analytics_storage:'granted', ad_storage:'denied',
      ad_user_data:'denied', ad_personalization:'denied'});
    gtag('js', new Date());
    gtag('config', id, {...safePage, send_page_view:false, allow_google_signals:false,
      allow_ad_personalization_signals:false});
    gtag('event', 'page_view', {...safePage, send_to:id});
    w.addEventListener('message', e => {
      if (e.source !== w.parent || e.origin !== location.origin && e.origin !== official && e.origin !== 'https://miuramktdigital.com.br') return;
      const m = e.data;
      if (!m || m.type !== 'miura-event' || !names.has(m.event)) return;
      const data = {pagina: slug, ...safePage, send_to:id};
      if (destinations.has(m.destino)) data.destino = m.destino;
      if (surfaces.has(m.area)) data.area = m.area;
      gtag('event', m.event, data);
    });
    const script = d.createElement('script');
    script.async = true; script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    d.head.append(script);
    return;
  }
  const production = location.origin === official || location.origin === 'https://miuramktdigital.com.br';
  if (!production || routes[norm(location.pathname)] !== slug || w !== w.parent || w.__miuraMetricsLoaded) return;
  if (slug === 'cadastro-recebido' && d.body.dataset.confirmedLead !== '1') return;
  w.__miuraMetricsLoaded = true;
  if (navigator.globalPrivacyControl === true || navigator.doNotTrack === '1') return;
  const meta = key => d.querySelector('meta[name="' + key + '"]')?.content || '';
  const id = meta('miura-ga-id');
  const custom = meta('miura-vercel-events') === 'on';
  const consentKey = 'miura.analytics.google.v1';
  let frame, frameReady = false, queue = [];
  // Vercel's SDK includes document.referrer independently of beforeSend.
  // An external referrer exposing more than its origin is never transmitted.
  const safeReferrer = (() => {
    try {
      if (!d.referrer) return true;
      const r = new URL(d.referrer);
      return /^https?:$/.test(r.protocol) && !r.search && !r.hash &&
        (r.pathname === '/' || (r.origin === location.origin && Object.hasOwn(routes, norm(r.pathname))));
    } catch { return false; }
  })();
  if (safeReferrer) {
    w.va ||= function () { (w.vaq ||= []).push(arguments); };
    w.va('beforeSend', event => {
      if (routes[norm(location.pathname)] !== slug) return null;
      if (event.type !== 'pageview' && !(event.type === 'event' && names.has(event.payload?.name))) return null;
      return {...event, url:sanitizedURL};
    });
    const script = d.createElement('script');
    script.defer = true; script.referrerPolicy = 'no-referrer'; script.src = '/_vercel/insights/script.js';
    d.head.append(script);
  }
  function sendFrame(message) {
    if (frameReady) frame?.contentWindow?.postMessage(message, location.origin);
    else if (frame && queue.length < 25) queue.push(message);
  }
  function enableGoogle() {
    if (frame || !gaPattern.test(id)) return;
    frame = d.createElement('iframe');
    frame.hidden = true; frame.tabIndex = -1; frame.title = 'Métricas opcionais'; frame.setAttribute('aria-hidden','true');
    frame.referrerPolicy = 'no-referrer';
    frame.addEventListener('load', () => {
      frameReady = true;
      const pending = queue; queue = []; pending.forEach(sendFrame);
    }, {once:true});
    // The only values inserted here have already matched the closed slug list
    // and the public GA measurement-ID regex.
    frame.srcdoc = '<!doctype html><meta name="referrer" content="no-referrer"><body data-page="' +
      slug + '" data-miura-analytics-frame="1" data-ga-id="' + id +
      '"><script src="/funnel/metrics.js"><\/script>';
    d.body.append(frame);
  }
  if (gaPattern.test(id)) {
    const control = d.querySelector('button[data-miura-analytics]');
    if (control) {
      let allowed = false;
      try { allowed = localStorage.getItem(consentKey) === 'yes'; } catch {}
      const paint = () => {
        control.hidden = false; control.setAttribute('aria-pressed', String(allowed));
        control.textContent = allowed ? 'Desativar métricas opcionais do Google' : 'Permitir métricas opcionais do Google';
      };
      control.addEventListener('click', () => {
        allowed = !allowed;
        try { if (allowed) localStorage.setItem(consentKey, 'yes'); else localStorage.removeItem(consentKey); } catch {}
        if (allowed) enableGoogle();
        else { frame?.remove(); frame = null; frameReady = false; queue = []; }
        paint();
      });
      paint(); if (allowed) enableGoogle();
    }
  }

  function track(event, destino, area) {
    if (!names.has(event)) return;
    const data = {pagina: slug};
    if (destinations.has(destino)) data.destino = destino;
    if (surfaces.has(area)) data.area = area;
    if (safeReferrer && custom) w.va?.('event', {name:event, data});
    sendFrame({type:'miura-event', event, ...data});
  }
  const signals = {
    'miura:audit-start': ['diagnostico', 'diagnostico_iniciado'],
    'miura:audit-complete': ['diagnostico', 'diagnostico_concluido'],
    'miura:lead-accepted': ['contato', 'generate_lead']
  };
  for (const [signal, [origin, name]] of Object.entries(signals)) {
    // Window capture sees nonbubbling DOM events sent on document as well as window.
    w.addEventListener(signal, () => { if (slug === origin) track(name); }, true);
  }
  function classify(link) {
    let u;
    try { u = new URL(link.getAttribute('href'), location.href); } catch { return null; }
    if (u.protocol === 'mailto:' && u.pathname.toLowerCase() === 'atendimento.miuramktdigital@gmail.com') return ['cta_email', 'email'];
    if (u.protocol !== 'https:') return null;
    if (u.origin === location.origin) {
      const destination = routes[norm(u.pathname)];
      if (slug === 'miura-minis' && destination?.startsWith('miura-minis/')) {
        return ['clique_loja', destination.slice('miura-minis/'.length).replace(/-/g, '_')];
      }
      return destination && destination !== slug ? ['navegacao', destination] : null;
    }
    if (u.hostname === 'wa.me' && u.pathname.replace(/\/$/,'') === '/5561999704242') return ['cta_whatsapp', 'whatsapp'];
    if (u.hostname === 'g.page' && u.pathname === '/r/CWR7bTZoPcY_ECE/review') return ['avaliacao_google', 'avaliar'];
    if (u.hostname === 'www.google.com' && u.pathname === '/maps' && u.searchParams.get('cid') === '4595427987577207652') return ['avaliacao_google', 'ler'];
    if (slug === 'miura-minis') {
      const store = {'www.mercadolivre.com.br':'mercado_livre', 'br.shp.ee':'shopee', 'vt.tiktok.com':'tiktok_shop'}[u.hostname];
      if (store) return ['clique_loja',store];
    }
    return null;
  }
  function clicked(e) {
    const link = e.target?.closest?.('a[href]');
    if (!link || (e.type === 'auxclick' ? e.button !== 1 : e.button > 0)) return;
    const pair = classify(link);
    if (pair) track(pair[0],pair[1],link.closest('footer') ? 'rodape' :
      link.closest('nav,header,#mobile-menu') ? 'menu' : 'conteudo');
  }
  d.addEventListener('click', clicked, true);
  d.addEventListener('auxclick', clicked, true);
})();
