/* Formulaire de /groupes-artistes : même système de contact que le reste du site (api/contact, site « digital »). */
(function(){
  var f = document.getElementById('f'), go = document.getElementById('go'), st = document.getElementById('status');
  if (!f) return;
  function nouvelleCle(){ return 'ga-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
  var cle = nouvelleCle(), sending = false, sid = '';
  try { sid = sessionStorage.getItem('slp_visit_sid') || ''; } catch (e) {}
  document.querySelectorAll('[data-ga]').forEach(function(a){ a.addEventListener('click', function(){ f.elements.formule.value = a.dataset.ga; }); });
  function setErr(c, m){ var e = document.getElementById('e-' + c), el = f.elements[c]; if (e) e.textContent = m || ''; if (el) { if (m) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); } }
  function show(k, t){ st.className = 'status show ' + k; st.textContent = t; }
  function val(c){ return f.elements[c].value.trim(); }
  /* Le service de contact refuse les liens : on transmet le nom du site, sans « https:// » ni « www. ». */
  function siteSansLien(v){
    v = v.trim().replace(/^[a-z]+:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');
    var i = v.indexOf('/');
    return i < 0 ? v : v.slice(0, i) + ' (page : ' + v.slice(i + 1) + ')';
  }
  function valider(){
    var first = null;
    ['groupe','nom','email','telephone','musiciens','formule','accord'].forEach(function(c){ setErr(c, ''); });
    function bad(c, m){ setErr(c, m); first = first || f.elements[c]; }
    if (!val('groupe')) bad('groupe', 'Indiquez le nom du groupe.');
    if (!val('nom')) bad('nom', 'Indiquez le nom du contact.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(val('email'))) bad('email', 'Indiquez une adresse email valide.');
    if (val('telephone') && val('telephone').replace(/\D/g, '').length < 6) bad('telephone', 'Ce numéro semble trop court.');
    if (!/^[1-9]\d?$/.test(val('musiciens'))) bad('musiciens', 'Indiquez le nombre de musiciens (1 à 99).');
    if (!val('formule')) bad('formule', 'Choisissez une formule, ou « Je ne sais pas encore ».');
    if (!f.elements.accord.checked) bad('accord', 'Cochez la case pour envoyer votre demande.');
    if (first) first.focus();
    return !first;
  }
  f.addEventListener('submit', function(ev){
    ev.preventDefault();
    if (sending || !valider()) return;
    sending = true; go.disabled = true; st.className = 'status';
    var message = ['Demande « Groupes & artistes »', 'Groupe : ' + val('groupe'), 'Nombre de musiciens : ' + val('musiciens'), 'Formule souhaitée : ' + val('formule'),
      'Site existant : ' + (siteSansLien(val('siteactuel')) || 'non indiqué'), 'Consentement données personnelles : oui', '', 'Besoins particuliers : ' + (val('besoins') || 'non précisés')].join('\n');
    fetch('https://soundlightprod.fr/api/contact', {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(Object.assign({
        nom: val('nom'), email: val('email'), telephone: val('telephone'), organisme: val('groupe'), sujet: 'Groupes & artistes : ' + val('formule'),
        message: message, site_web: f.elements.site_web.value, cle: cle, session_id: sid, page: '/groupes-artistes', site: 'digital', lang: 'fr',
        dt: window.slpAS ? window.slpAS.dt() : Math.round(performance.now()), cf_token: window.slpAS ? window.slpAS.token() : ''
      }, window.slpAS ? window.slpAS.captcha() : {}))
    }).then(function(r){ return r.json(); })
      .then(function(d){
        if (d && d.ok) { show('ok', 'Merci, votre demande est bien enregistrée' + (d.reference ? ' (référence ' + d.reference + ')' : '') + '. Nous vous répondons sous 24 h ouvrées.'); f.reset(); cle = nouvelleCle(); if (window.slpAS) window.slpAS.captchaReset(); }
        else {
          if (window.slpAS) window.slpAS.captchaReset();
          if (d && d.champ && d.champ !== 'captcha') setErr(d.champ, d.error || '');
          show('ko', (d && d.error) || 'Votre demande n’a pas pu être envoyée. Réessayez, ou écrivez-nous à contact@slpdigital.fr.');
        }
      })
      .catch(function(){ if (window.slpAS) window.slpAS.captchaReset(); show('ko', 'Connexion impossible. Réessayez dans un instant, ou écrivez-nous à contact@slpdigital.fr.'); })
      .then(function(){ sending = false; go.disabled = false; });
  });
})();
