/* SLP Digital : suivi des visites et des clics de contact, versés dans les statistiques de l'admin SLP.
   Aucun suivi pour les navigateurs « notrack » (visites de Nj) ni pour les robots (filtrés côté serveur). */
(function () {
  var API = 'https://soundlightprod.fr/api/';
  var me = document.currentScript || document.querySelector('script[src="/suivi.js"]'), page = (me && me.getAttribute('data-page')) || '';
  var skip = false;
  // Cookie déposé par /mes-visites (400 jours) : rétablit l'exclusion si le navigateur a effacé le localStorage.
  try { if (/[?&]notrack=0/.test(location.search)) document.cookie = 'slp_notrack=; Path=/; Max-Age=0; Secure; SameSite=Lax'; else if (/(?:^|; )slp_notrack=1(?:;|$)/.test(document.cookie)) localStorage.setItem('slp_notrack', '1'); } catch (e) {}
  try { if (/[?&]notrack=1/.test(location.search)) localStorage.setItem('slp_notrack', '1'); if (/[?&]notrack=0/.test(location.search)) localStorage.removeItem('slp_notrack'); skip = !!localStorage.getItem('slp_notrack'); } catch (e) {}
  if (skip) return;
  // Pages de démonstration : seule la visite compte (coordonnées fictives), et rien depuis l'aperçu intégré à l'accueil.
  var demo = !!(me && me.hasAttribute('data-demo'));
  if (demo && window.self !== window.top) return;
  var sid = '';
  try { sid = sessionStorage.getItem('slp_visit_sid') || ''; if (!sid) { sid = Date.now().toString(36) + Math.random().toString(36).slice(2); sessionStorage.setItem('slp_visit_sid', sid); } } catch (e) {}
  function post(path, body) { try { fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true }).catch(function () {}); } catch (e) {} }
  var slug = page || 'accueil';
  // Provenance : une campagne (utm_source / utm_medium=email) prime sur le site d'origine, comme sur le site SLP.
  function provenance() {
    try {
      var q = new URLSearchParams(location.search), s = q.get('utm_source') || (q.get('utm_medium') === 'email' ? 'email' : '');
      var net = function (v) { return v.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); };
      if (s) { var c = net((q.get('utm_campaign') || '') + (s === 'meta' && q.get('utm_content') ? '-' + q.get('utm_content') : '')).slice(0, 50); return 'https://emailing-' + net(s) + (c ? '.' + c : '') + '/'; }
    } catch (e) {}
    return document.referrer;
  }
  post('track-visit', { artist_slug: slug, session_id: sid, site: 'digital', lang: /^\/en(\/|$)/.test(location.pathname) ? 'en' : 'fr', ref: provenance() });
  if (demo) return;
  var last = '';
  function ev(action) { var k = action + Date.now().toString().slice(0, -3); if (k === last) return; last = k; if (window.slpPixel) window.slpPixel(action); post('contact-event', { action: action, page: slug, session_id: sid, site: 'digital' }); }
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest && e.target.closest('a[href], button[data-commande], a[data-commande]');
    if (!el) return;
    var h = el.getAttribute('href') || '';
    if (el.hasAttribute('data-commande')) ev('devis');
    else if (/^tel:/i.test(h)) ev('appel');
    else if (/^mailto:/i.test(h)) ev('mail');
    else if (/wa\.me|api\.whatsapp\.com/i.test(h)) ev('whatsapp');
    else if (/buy\.stripe\.com/i.test(h)) ev('devis');
  });
  var f = document.getElementById('contactForm') || document.querySelector('#contact form');
  if (f) f.addEventListener('focusin', function once() { f.removeEventListener('focusin', once); ev('formulaire'); });
})();
