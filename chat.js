/* SLP Digital — Assistant de chat (FR / EN)
   Même circuit que le chat de soundlightprod.fr : conversation directe si l'équipe est disponible,
   sinon la demande part par /api/contact. Les conversations et les demandes arrivent dans l'admin SLP
   (prospects, onglet « SLP Digital »). Aucun cookie ; seul le jeton de conversation est gardé dans localStorage. */
(function () {
  if (window.__slpdChat) return; window.__slpdChat = 1;
  var path = location.pathname;
  if (/^\/demo(\/|$)/.test(path)) return;
  var B = 'https://soundlightprod.fr';
  var L = /^\/en(\/|$)/.test(path) ? 'en' : 'fr';

  // Anti-spam (même script que le formulaire du site)
  var T0 = Date.now();
  function asDt() { return window.slpAS ? window.slpAS.dt() : Date.now() - T0; }
  function asTok() { return window.slpAS ? window.slpAS.token() : ''; }
  function asReset() { if (window.slpAS && window.slpAS.reset) window.slpAS.reset(); }
  if (!window.slpAS) { try { var s = document.createElement('script'); s.src = B + '/antispam.js'; s.async = true; s.onload = function () { if (box.classList.contains('on') && window.slpAS && window.slpAS.need) window.slpAS.need(); }; document.head.appendChild(s); } catch (e) {} }

  var T = {
    fr: {
      open: 'Ouvrir le chat', close: 'Fermer', title: 'SLP Digital', sub: 'Réponse sous 24 h', online: 'En ligne', label: 'Une question ?',
      teaser: 'Un projet de site ? Posez-nous vos questions.',
      invite: 'Un membre de l’équipe SLP Digital est en ligne : un vrai humain, ni robot ni IA.', inviteGo: 'Discuter maintenant',
      direct: 'Bonjour et bienvenue chez SLP Digital. Écrivez-nous votre message, un membre de l’équipe vous répond ici même. Pensez à nous laisser votre prénom et un numéro ou un email pour que nous puissions vous rappeler.',
      hello: 'Bonjour et bienvenue chez SLP Digital. Pour vous répondre au mieux, merci de nous indiquer vos coordonnées et votre projet.',
      f: ['Votre nom (et activité)', 'Votre numéro de téléphone', 'Votre adresse email', 'Votre projet (site, réservations, boutique, CRM…)'],
      submit: 'Envoyer ma demande', required: 'Merci de renseigner les quatre champs.', sending: 'Envoi en cours…',
      badTel: 'Merci de vérifier votre numéro de téléphone, qui semble incomplet.', badMail: 'Merci de vérifier votre adresse email, qui semble incomplète.',
      fail: 'Votre demande n’a pas pu être envoyée. Merci de réessayer, ou d’écrire à contact@slpdigital.fr.',
      received: 'Merci, votre demande a bien été reçue. Nous revenons vers vous sous 24 h.',
      later: 'Merci de votre patience. Vous pouvez quitter la conversation : nous vous recontacterons par téléphone ou par email dans les meilleurs délais.',
      back: 'Bonjour, vous pouvez poursuivre notre échange ci-dessous.',
      orElse: 'Vous pouvez aussi nous contacter directement :', call: 'Appeler', mail: 'Mail', wa: 'WhatsApp',
      sujet: 'Demande via le chat', send: 'Envoyer', ph: 'Écrivez votre message…',
      okLive: 'Merci, votre message nous est bien parvenu. Nous vous répondons ici dans quelques instants. Si vous quittez la conversation avant notre réponse, nous vous recontacterons par téléphone ou par email.',
      err: 'Votre message n’a pas pu être envoyé. Merci de réessayer, ou d’écrire à contact@slpdigital.fr.'
    },
    en: {
      open: 'Open chat', close: 'Close', title: 'SLP Digital', sub: 'Reply within 24 h', online: 'Online', label: 'Any question?',
      teaser: 'A website project? Ask us anything.',
      invite: 'A member of the SLP Digital team is online: a real human, no robot or AI.', inviteGo: 'Chat now',
      direct: 'Hello and welcome to SLP Digital. Write us your message, a member of the team will answer you right here. Please leave your first name and a phone number or email so we can get back to you.',
      hello: 'Hello and welcome to SLP Digital. So that we can best assist you, please share your contact details and your project.',
      f: ['Your name (and business)', 'Your phone number', 'Your email address', 'Your project (website, bookings, shop, CRM…)'],
      submit: 'Send my request', required: 'Please fill in all four fields.', sending: 'Sending…',
      badTel: 'Please check your phone number, it looks incomplete.', badMail: 'Please check your email address, it looks incomplete.',
      fail: 'Your request could not be sent. Please try again, or write to contact@slpdigital.fr.',
      received: 'Thank you, your request has been received. We will get back to you within 24 h.',
      later: 'Thank you for your patience. You can leave the conversation: we will contact you by phone or email as soon as possible.',
      back: 'Hello, you can continue our conversation below.',
      orElse: 'You can also reach us directly:', call: 'Call', mail: 'Mail', wa: 'WhatsApp',
      sujet: 'Request via chat', send: 'Send', ph: 'Write your message…',
      okLive: 'Thank you, we received your message. We will answer you here in a few moments. If you leave before we reply, we will contact you by phone or email.',
      err: 'Your message could not be sent. Please try again, or write to contact@slpdigital.fr.'
    }
  };
  var t = T[L], PHONE = '+33631949653';
  var from = path.replace(/^\/en\//, '/').replace(/^\/+|\.html$|\/$/g, '') || 'index';

  var css = '' +
    '#slpd-btn{position:fixed;right:18px;bottom:18px;z-index:99990;height:56px;min-width:56px;padding:0 20px 0 17px;border-radius:999px;border:0;cursor:pointer;background:#A7654D;color:#F4EFE6;display:flex;align-items:center;justify-content:center;gap:9px;font:700 .92rem Manrope,system-ui,sans-serif;box-shadow:0 10px 30px rgba(41,40,36,.32);transition:transform .18s,background .18s}' +
    '#slpd-btn:hover{transform:translateY(-2px);background:#8f543e}#slpd-btn svg{width:24px;height:24px;fill:currentColor;flex-shrink:0}' +
    '#slpd-btn .l{display:none}@media(min-width:761px){#slpd-btn .l{display:inline}}' +
    '#slpd-inv{position:fixed;right:18px;bottom:88px;z-index:99990;width:300px;max-width:calc(100vw - 36px);box-sizing:border-box;background:#F4EFE6;color:#292824;border:1px solid #DCCBB4;border-radius:18px;border-bottom-right-radius:6px;box-shadow:0 14px 40px rgba(41,40,36,.28);padding:14px 16px 16px;font:600 .9rem/1.45 Manrope,system-ui,sans-serif}' +
    '#slpd-inv p{margin:0 28px 12px 0}#slpd-inv p::before{content:"";display:inline-block;width:9px;height:9px;border-radius:50%;background:#2E9E5B;margin-right:7px}' +
    '#slpd-go{display:block;width:100%;border:0;border-radius:100px;padding:11px 14px;cursor:pointer;font:700 .88rem Manrope,system-ui,sans-serif;color:#F4EFE6;background:#A7654D}' +
    '#slpd-no{position:absolute;top:6px;right:8px;background:none;border:0;color:#292824;font-size:1.4rem;line-height:1;cursor:pointer;padding:5px 8px}' +
    '#slpd{position:fixed;right:18px;bottom:88px;z-index:99991;width:370px;max-width:calc(100vw - 24px);height:560px;max-height:calc(100vh - 110px);background:#F4EFE6;color:#292824;border-radius:20px;box-shadow:0 20px 60px rgba(41,40,36,.4);display:none;flex-direction:column;overflow:hidden;font:400 .92rem/1.5 Manrope,system-ui,sans-serif;border:1px solid #DCCBB4}' +
    '#slpd.on{display:flex}' +
    '#slpd-h{padding:14px 16px;background:#292824;color:#F4EFE6;display:flex;align-items:center;gap:10px;border-bottom:2px solid #A68A68}' +
    '#slpd-h b{font:700 1.1rem "Playfair Display",Georgia,serif;letter-spacing:.01em}#slpd-h small{display:block;color:#DCCBB4;font-size:.74rem}' +
    '#slpd-x{margin-left:auto;background:none;border:0;color:#F4EFE6;font-size:1.5rem;line-height:1;cursor:pointer;padding:4px 8px}' +
    '#slpd-m{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:8px;scroll-behavior:smooth}' +
    '.slpd-b{max-width:86%;padding:10px 13px;border-radius:16px;white-space:pre-wrap;word-wrap:break-word;flex-shrink:0}' +
    '.slpd-bot{background:#fff;border:1px solid #DCCBB4;border-bottom-left-radius:4px;align-self:flex-start}' +
    '.slpd-me{background:#292824;color:#F4EFE6;border-bottom-right-radius:4px;align-self:flex-end}' +
    '.slpd-ch{display:flex;flex-wrap:wrap;gap:7px;margin:2px 0 4px;flex-shrink:0}' +
    '.slpd-ch a{font:600 .84rem Manrope,system-ui,sans-serif;color:#292824;border:1.5px solid #A68A68;border-radius:100px;padding:8px 14px;text-decoration:none;display:inline-block}.slpd-ch a:hover{background:#A68A68;color:#fff}' +
    '#slpd-f{display:none;padding:10px;gap:8px;border-top:1px solid #DCCBB4;background:#fff}#slpd-f.on{display:flex}' +
    '#slpd-i{flex:1;min-width:0;background:#F4EFE6;color:#292824;border:1.5px solid #DCCBB4;border-radius:100px;padding:10px 14px;font:400 16px Manrope,system-ui,sans-serif;outline:none}#slpd-i:focus{border-color:#A68A68}' +
    '#slpd-s{border:0;border-radius:100px;padding:0 18px;font:700 .85rem Manrope,system-ui,sans-serif;color:#F4EFE6;background:#A7654D;cursor:pointer}' +
    '#slpd-hp{position:absolute;left:-9999px;opacity:0}' +
    '.slpd-fo{display:flex;flex-direction:column;gap:8px;flex-shrink:0}' +
    '.slpd-fo input,.slpd-fo textarea{box-sizing:border-box;width:100%;background:#fff;color:#292824;border:1.5px solid #DCCBB4;border-radius:12px;padding:10px 13px;font:400 16px/1.35 Manrope,system-ui,sans-serif;outline:none;resize:none}' +
    '.slpd-fo input:focus,.slpd-fo textarea:focus{border-color:#A68A68}.slpd-fo .ko{border-color:#A7654D;background:#fbf1ec}' +
    '.slpd-fo button{border:0;border-radius:100px;padding:12px;font:700 .95rem Manrope,system-ui,sans-serif;color:#F4EFE6;background:#A7654D;cursor:pointer}.slpd-fo button:disabled{opacity:.6}' +
    '.slpd-err{margin:0;color:#A7654D;font-size:.82rem}.slpd-err:empty{display:none}' +
    '@media(max-width:480px){#slpd{right:8px;left:8px;bottom:82px;width:auto;max-width:none;height:calc(100vh - 100px)}}' +
    '@media(max-width:760px){body:has(.ctabar.on) #slpd-btn{bottom:92px}body:has(.ctabar.on) #slpd{bottom:160px;max-height:calc(100vh - 180px)}body:has(.ctabar.on) #slpd-inv{bottom:162px}}' +
    '@media(prefers-reduced-motion:reduce){#slpd-btn{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var btn = document.createElement('button'); btn.id = 'slpd-btn'; btn.type = 'button'; btn.setAttribute('aria-label', t.open); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/></svg><span class="l">' + t.label + '</span>';
  var box = document.createElement('div'); box.id = 'slpd'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'SLP Digital');
  box.innerHTML = '<div id="slpd-h"><div><b>' + t.title + '</b><small>' + t.sub + '</small></div><button id="slpd-x" type="button" aria-label="' + t.close + '">×</button></div><div id="slpd-m" aria-live="polite"></div>' +
    '<form id="slpd-f" autocomplete="off"><input id="slpd-hp" tabindex="-1" aria-hidden="true" autocomplete="off"><input id="slpd-i" type="text" maxlength="400"><button id="slpd-s" type="submit">' + t.send + '</button></form>';
  document.body.append(btn, box);
  var msgs = box.querySelector('#slpd-m'), form = box.querySelector('#slpd-f'), inp = box.querySelector('#slpd-i'), hp = box.querySelector('#slpd-hp');

  function scroll() { msgs.scrollTop = msgs.scrollHeight; }
  function say(txt, me) { var d = document.createElement('div'); d.className = 'slpd-b ' + (me ? 'slpd-me' : 'slpd-bot'); d.textContent = txt; msgs.appendChild(d); scroll(); return d; }
  function api(p, body) {
    return fetch(B + p, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined)
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); });
  }

  var tok = '', lastId = 0, pollT = null, waitT = null, answered = false, WAIT_MS = 120000, opened = false;
  try { tok = localStorage.getItem('slpd_tok') || ''; lastId = parseInt(localStorage.getItem('slpd_last') || '0', 10) || 0; } catch (e) {}
  function saveTok() { try { localStorage.setItem('slpd_tok', tok); localStorage.setItem('slpd_last', String(lastId)); } catch (e) {} }

  // Équipe en ligne : message libre, coordonnées demandées dans l'échange
  function showDirect() {
    form.classList.add('on'); say(t.direct); inp.value = ''; inp.placeholder = t.ph; try { inp.focus(); } catch (e) {} scroll();
    form.onsubmit = function (e) {
      e.preventDefault(); var v = inp.value.trim(); if (!v) return;
      say(v, 1); inp.value = ''; form.classList.remove('on');
      api('/api/chat/send', { token: '', body: v, page: 'chat:' + from, lang: L, site_web: hp.value, dt: asDt(), cf_token: asTok() }).then(function (j) {
        if (!j.ok) { say(j.error || t.err); asReset(); form.classList.add('on'); return; }
        tok = j.token; lastId = 0; answered = false; saveTok(); say(t.okLive); live(); asReset();
        clearTimeout(waitT); waitT = setTimeout(function () { if (!answered) say(t.later); }, WAIT_MS);
      }).catch(function () { say(t.err); form.classList.add('on'); });
    };
  }

  // Équipe absente : une seule demande, versée dans les demandes de contact (mail, alerte, CRM)
  function showForm() {
    say(t.hello);
    var fo = document.createElement('form'); fo.className = 'slpd-fo'; fo.noValidate = true;
    var types = ['text', 'tel', 'email'], names = ['name', 'tel', 'email'], ac = ['name', 'tel', 'email'];
    var els = [];
    for (var i = 0; i < 3; i++) { var x = document.createElement('input'); x.type = types[i]; x.placeholder = t.f[i]; x.autocomplete = ac[i]; x.maxLength = 120; els.push(x); fo.appendChild(x); }
    var ta = document.createElement('textarea'); ta.rows = 3; ta.maxLength = 800; ta.placeholder = t.f[3]; fo.appendChild(ta);
    var er = document.createElement('p'); er.className = 'slpd-err'; fo.appendChild(er);
    var sb = document.createElement('button'); sb.type = 'submit'; sb.textContent = t.submit; fo.appendChild(sb);
    msgs.appendChild(fo); scroll();
    fo.onsubmit = function (e) {
      e.preventDefault(); er.textContent = '';
      var v = { nom: els[0].value.trim(), tel: els[1].value.trim(), email: els[2].value.trim(), besoin: ta.value.trim() };
      [els[0], els[1], els[2], ta].forEach(function (x) { x.classList.remove('ko'); });
      if (!v.nom || !v.tel || !v.email || !v.besoin) { er.textContent = t.required; [els[0], els[1], els[2], ta].forEach(function (x) { if (!x.value.trim()) x.classList.add('ko'); }); return; }
      if (v.tel.replace(/\D/g, '').length < 9) { els[1].classList.add('ko'); er.textContent = t.badTel; return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) { els[2].classList.add('ko'); er.textContent = t.badMail; return; }
      sb.disabled = true; sb.textContent = t.sending;
      function failed(m) { sb.disabled = false; sb.textContent = t.submit; er.textContent = m || t.fail; asReset(); }
      // Équipe en ligne entre-temps ? conversation directe, sinon demande de contact
      api('/api/chat/status').then(function (j) { return !!(j && j.ok && j.online); }, function () { return false; }).then(function (on) {
        if (on) {
          return api('/api/chat/send', { token: '', body: v.besoin, name: v.nom, contact: v.tel + ' · ' + v.email, page: 'chat:' + from, lang: L, site_web: hp.value, dt: asDt(), cf_token: asTok() }).then(function (j) {
            if (!j.ok) return failed(j.error);
            tok = j.token; lastId = 0; answered = false; saveTok(); fo.remove(); msgs.textContent = ''; say(v.besoin, 1); say(t.okLive); live(); asReset();
            clearTimeout(waitT); waitT = setTimeout(function () { if (!answered) say(t.later); }, WAIT_MS);
          });
        }
        return api('/api/contact', { nom: v.nom, telephone: v.tel, email: v.email, sujet: t.sujet, message: '[Chat ' + L.toUpperCase() + ']\nProjet : ' + v.besoin, lang: L, site: 'digital', page: '/contact-digital', site_web: hp.value, dt: asDt(), cf_token: asTok() }).then(function (j) {
          if (!j.ok) return failed(j.error);
          fo.remove(); msgs.textContent = ''; say(v.besoin, 1); say(t.received); asReset();
        });
      }).catch(function () { failed(); });
    };
  }
  function showStart() {
    api('/api/chat/status').then(function (j) { return !!(j && j.ok && j.online); }, function () { return false; }).then(function (on) {
      if (msgs.children.length) return;
      on ? showDirect() : showForm();
    });
  }

  function poll() {
    if (!tok) return;
    api('/api/chat/poll?token=' + encodeURIComponent(tok) + '&after=' + lastId).then(function (j) {
      if (!j || !j.ok) { if (j && j.gone) { tok = ''; lastId = 0; try { localStorage.removeItem('slpd_tok'); localStorage.removeItem('slpd_last'); } catch (e) {} if (opened) { form.classList.remove('on'); msgs.textContent = ''; showStart(); } } return; }
      (j.messages || []).forEach(function (m) { answered = true; clearTimeout(waitT); lastId = Math.max(lastId, m.id); say(m.body); });
      saveTok(); pollNext();
    }).catch(pollNext);
  }
  function pollNext() { clearTimeout(pollT); pollT = setTimeout(poll, box.classList.contains('on') ? 4000 : 60000); }
  function live() {
    form.classList.add('on'); inp.value = ''; inp.placeholder = t.ph;
    form.onsubmit = function (e) {
      e.preventDefault(); var v = inp.value.trim(); if (!v) return;
      say(v, 1); inp.value = '';
      api('/api/chat/send', { token: tok, body: v, page: 'chat:' + from, lang: L, site_web: hp.value, dt: asDt(), cf_token: asTok() }).then(function (j) {
        if (!j.ok) { say(j.error || t.err); asReset(); return; }
        tok = j.token; saveTok(); pollNext();
      }).catch(function () { say(t.err); });
    };
    pollNext();
  }

  function setSub(on) { var sm = box.querySelector('#slpd-h small'); if (sm) sm.textContent = on ? '🟢 ' + t.online : t.sub; }
  function toggle(on) {
    box.classList.toggle('on', on); btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) { markInvited(); hideInvite(); api('/api/chat/status').then(function (j) { if (j && j.ok) setSub(j.online); }).catch(function () {}); if (window.slpAS && window.slpAS.need) window.slpAS.need(); }
    if (on && !opened) { opened = true; if (tok) { say(t.back); live(); } else showStart(); }
    if (on && tok) poll();
  }
  btn.addEventListener('click', function () { toggle(!box.classList.contains('on')); });
  box.querySelector('#slpd-x').addEventListener('click', function () { toggle(false); btn.focus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('on')) { toggle(false); btn.focus(); } });
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-chat]'); if (a) { e.preventDefault(); toggle(true); } });
  if (tok) pollNext();

  // Invitation après 30 s de visite cumulées, une fois par visite, uniquement si l'équipe est en ligne
  var INVITE_MS = 30000, RETRY_MS = 60000, inv = null, invited = false, checking = false, vis = 0, nextTry = INVITE_MS, lastTick = Date.now(), invT = null;
  try { invited = !!sessionStorage.getItem('slpd_inv'); vis = parseInt(sessionStorage.getItem('slpd_vis') || '0', 10) || 0; } catch (e) {}
  nextTry = Math.max(INVITE_MS, vis + 1000);
  function markInvited() { invited = true; clearInterval(invT); try { sessionStorage.setItem('slpd_inv', '1'); } catch (e) {} }
  function hideInvite() { if (inv) { inv.remove(); inv = null; } }
  function showInvite() {
    markInvited();
    inv = document.createElement('div'); inv.id = 'slpd-inv'; inv.setAttribute('role', 'status');
    var p = document.createElement('p'); p.textContent = t.invite;
    var go = document.createElement('button'); go.id = 'slpd-go'; go.type = 'button'; go.textContent = t.inviteGo;
    var no = document.createElement('button'); no.id = 'slpd-no'; no.type = 'button'; no.textContent = '×'; no.setAttribute('aria-label', t.close);
    go.addEventListener('click', function () { toggle(true); });
    no.addEventListener('click', hideInvite);
    inv.append(p, no, go); document.body.appendChild(inv);
  }
  function inviteTick() {
    var now = Date.now(), d = now - lastTick; lastTick = now;
    if (document.visibilityState !== 'visible') return;
    vis += Math.min(d, 2000); try { sessionStorage.setItem('slpd_vis', String(vis)); } catch (e) {}
    if (invited || checking || tok || vis < nextTry || box.classList.contains('on')) return;
    if (document.getElementById('slp-consent')) return; // le bandeau d'audience passe d'abord
    checking = true; nextTry = vis + RETRY_MS;
    api('/api/chat/status').then(function (j) {
      checking = false;
      if (j && j.ok && j.online && !invited && !box.classList.contains('on')) showInvite();
    }, function () { checking = false; });
  }
  if (!invited && !tok) invT = setInterval(inviteTick, 1000);
})();
