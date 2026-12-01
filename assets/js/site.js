/* =====================================================================
   ASMAA LOGISTIQUE : comportement du site (version « Terminal »)
   Lit toutes ses données dans donnees.js (window.ASMAA).
   Sans JavaScript, chaque page reste lisible : textes et liens sont dans le HTML.
   ===================================================================== */
(function () {
  'use strict';
  var D = window.ASMAA;
  if (!D) return;
  var doc = document, html = doc.documentElement;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var avecGsap = !!(window.gsap && window.ScrollTrigger) && !calme;
  if (!avecGsap) { html.classList.remove('mouvement'); html.classList.add('calme'); }
  else window.gsap.registerPlugin(window.ScrollTrigger);

  /* ---------- Outils ---------- */
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/['’]/g, ' ').trim(); };
  var slug = function (s) { return norm(s).replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''); };
  var nombre = function (v) { var t = String(v == null ? '' : v).trim().replace(/\s/g, '').replace(',', '.'); if (t === '') return null; var n = Number(t); return isFinite(n) ? n : NaN; };
  var fmtNb = function (n) { return (Math.round(n * 10) / 10).toLocaleString('fr-FR', { maximumFractionDigits: 1 }); };
  var euro = function (n) { var r = Math.round(n * 100) / 100; return r.toLocaleString('fr-FR', { minimumFractionDigits: r % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €'; };
  var pluriel = function (n, un, plus) { return n + ' ' + (n > 1 ? plus : un); };
  var typo = function (h) { return String(h).split(/(<[^>]+>)/).map(function (t) { return t.charAt(0) === "<" ? t : t.replace(/ ([?!:;»])/g, " $1").replace(/« /g, "« "); }).join(""); };

  /* ---------- Dates et départs ---------- */
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JC = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  var MC = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var jour = function (d) { return d.getDate() === 1 ? '1er' : String(d.getDate()); };
  var longue = function (d) { return JOURS[d.getDay()] + ' ' + jour(d) + ' ' + MOIS[d.getMonth()]; };
  var courte = function (d) { return JC[d.getDay()] + ' ' + jour(d) + ' ' + MC[d.getMonth()]; };
  var maj1 = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  var iso = function (s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var plusJours = function (d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; };
  var jourSeul = function (d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  var R = D.departs.regle;

  function listeDeparts() {
    var auj = jourSeul(new Date()), out = [];
    if (D.departs.departsFixes && D.departs.departsFixes.length) {
      D.departs.departsFixes.forEach(function (f) {
        var dep = iso(f.depart), lim = f.limite ? iso(f.limite) : plusJours(dep, -1);
        lim.setHours(R.heureLimite, 0, 0, 0);
        if (dep >= auj) out.push({ depart: dep, limite: lim });
      });
    } else {
      var d = new Date(auj), k = 0;
      while (d.getDay() !== R.jour && k < 8) { d = plusJours(d, 1); k++; }
      for (var i = 0; i < R.combien + 2; i++) {
        var dep2 = plusJours(d, 7 * i), lim2 = R.veille ? plusJours(dep2, -1) : new Date(dep2);
        lim2.setHours(R.heureLimite, 0, 0, 0);
        out.push({ depart: dep2, limite: lim2 });
      }
    }
    out.sort(function (a, b) { return a.depart - b.depart; });
    out.forEach(function (p) { p.arrMin = plusJours(p.depart, D.delai.min); p.arrMax = plusJours(p.depart, D.delai.max); });
    return out;
  }
  var DEPARTS = listeDeparts();
  var maintenant = new Date();
  var OUVERTS = DEPARTS.filter(function (p) { return p.limite > maintenant; });
  var P = OUVERTS[0] || null;
  var SUIV = OUVERTS[1] || null;
  var limiteTxt = function (p) { return longue(p.limite) + ', ' + R.heureAffiche; };
  var limiteCourte = function (p) { return courte(p.limite) + ' ' + R.heureAffiche; };
  var arrivee = function (p) {
    var a = p.arrMin, b = p.arrMax;
    return a.getMonth() === b.getMonth() ? 'entre le ' + jour(a) + ' et le ' + jour(b) + ' ' + MOIS[b.getMonth()] : 'entre le ' + jour(a) + ' ' + MOIS[a.getMonth()] + ' et le ' + jour(b) + ' ' + MOIS[b.getMonth()];
  };
  function etatDepot(p) {
    if (!p) return { texte: 'Prochaine date en cours de programmation. Demandez-la sur WhatsApp.', ferme: true };
    if (maintenant >= p.limite) return { texte: 'Dépôt fermé pour ce départ. Écrivez-nous sur WhatsApp pour connaître le prochain départ disponible.', ferme: true };
    var j = Math.round((jourSeul(p.limite) - jourSeul(maintenant)) / 864e5);
    if (j <= 0) return { texte: 'Dernier jour pour déposer : aujourd\'hui, jusqu\'à ' + R.heureAffiche, ferme: false };
    return { texte: 'Encore ' + pluriel(j, 'jour', 'jours') + ' pour déposer', ferme: false };
  }

  /* ---------- Réseau ---------- */
  var AG = D.agences;
  var VILLES = [];
  AG.forEach(function (a) { if (VILLES.indexOf(a.ville) < 0) VILLES.push(a.ville); });
  var VILLES_ALPHA = VILLES.slice().sort(function (a, b) { return a.localeCompare(b, 'fr'); });
  var agencesDe = function (v) { return AG.filter(function (a) { return a.ville === v; }); };
  var villeParSlug = function (s) { var n = slug(s); for (var i = 0; i < VILLES.length; i++) if (slug(VILLES[i]) === n) return VILLES[i]; return null; };
  var km = function (a, b) { var t = function (x) { return x * Math.PI / 180; }; var dl = t(b.lat - a.lat), dn = t(b.lon - a.lon); var h = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(dn / 2) * Math.sin(dn / 2); return 2 * 6371 * Math.asin(Math.sqrt(h)); };
  var km10 = function (x) { return (Math.round(x / 10) * 10).toLocaleString('fr-FR'); };
  var telMa = function (n) { return '+212' + String(n).replace(/\s/g, '').replace(/^0/, ''); };
  var telMaAffiche = function (n) { var c = String(n).replace(/\s/g, '').replace(/^0/, ''); return '+212 ' + c.charAt(0) + ' ' + c.slice(1).replace(/(\d{2})(?=\d)/g, '$1 '); };
  var itineraire = function (dest) { return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(dest); };
  var lienVille = function (v) { return D.pagesVilles[v] || ('agences.html#agence-' + slug(v)); };
  var adresseAgence = function (a) { return a.gareRoutiere && /^gare routi/i.test(a.adresse) ? 'à la gare routière' : a.adresse; };

  /* ---------- État partagé : ville choisie ---------- */
  var etat = { ville: null };
  var corpsVille = doc.body.getAttribute('data-ville');
  if (corpsVille) etat.ville = corpsVille;
  var param = new URLSearchParams(location.search).get('ville');
  if (param && villeParSlug(param)) etat.ville = villeParSlug(param);

  /* ---------- WhatsApp ---------- */
  function message(code, vars) {
    vars = vars || {};
    var t = D.messages[code] || D.messages.W1;
    if (code === 'W5' && !vars.poids) t = t.replace(' Poids estimé : {poids} kg.', '');
    t = t.replace(/\{(\w+)\}/g, function (m, k) {
      if (k === 'ville') return vars.ville || etat.ville || 'le Maroc';
      if (k === 'date_depart') return vars.date_depart || (P ? longue(P.depart) : '…');
      if (k === 'limite_depot') return vars.limite_depot || (P ? limiteTxt(P) : '…');
      if (Object.prototype.hasOwnProperty.call(vars, k) && vars[k] != null) return String(vars[k]);
      return '…';
    });
    return t.replace(/à le Maroc/g, 'au Maroc').replace(/de le Maroc/g, 'du Maroc');
  }
  var lienWa = function (texte) { return 'https://wa.me/' + D.contact.whatsapp + '?text=' + encodeURIComponent(texte); };
  function majLiensWa() {
    $$('[data-wa]').forEach(function (a) {
      var vars = {};
      if (a.dataset.ville) vars.ville = a.dataset.ville;
      if (a.dataset.dateDepart) vars.date_depart = a.dataset.dateDepart;
      if (a.dataset.limite) vars.limite_depot = a.dataset.limite;
      var t = message(a.dataset.wa, vars);
      if (a.dataset.q) t += a.dataset.q;
      a.href = lienWa(t);
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }
  var MICRO_WA = 'WhatsApp s\'ouvre avec votre message déjà écrit. Il part quand vous appuyez sur Envoyer.';
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="https://wa.me/"]');
    if (!a) return;
    var zone = a.closest('[data-retour]');
    var r = zone ? $('.micro-retour', zone) : null;
    if (r) r.textContent = MICRO_WA;
  });

  /* ---------- Remplissage des valeurs ---------- */
  var tarif = D.tarif;
  var VAL = {
    'date-depart': P ? longue(P.depart) : 'date à venir',
    'date-depart-maj': P ? maj1(longue(P.depart)) : 'Date à venir',
    'date-depart-courte': P ? courte(P.depart) : 'à venir',
    'limite': P ? limiteTxt(P) : '…',
    'limite-courte': P ? limiteCourte(P) : '…',
    'arrivee': P ? arrivee(P) : '…',
    'date-suivant': SUIV ? longue(SUIV.depart) : 'date à venir',
    'prix-kg': euro(tarif.euroParKg),
    'minimum-kg': tarif.minimumKg + ' kg',
    'minimum-euros': euro(tarif.minimumKg * tarif.euroParKg),
    'delai': D.delai.min + ' à ' + D.delai.max + ' jours',
    'nb-agences': String(AG.length),
    'nb-villes': String(VILLES.length),
    'prix-20': euro(Math.max(20, tarif.minimumKg) * tarif.euroParKg)
  };
  $$('[data-v]').forEach(function (e) { var k = e.getAttribute('data-v'); if (VAL[k] != null) e.textContent = VAL[k]; });
  $$('[data-ex]').forEach(function (e) { var k = e.getAttribute('data-ex'); var src = k === 'departs' ? D.departs : k === 'delai' ? D.delai : D.tarif; if (!D.maquette || !src.exemple) e.remove(); });
  if (!D.maquette) $$('.apercu').forEach(function (e) { e.remove(); });
  $$('[data-etat]').forEach(function (e) { var s = etatDepot(P); e.textContent = typo(s.texte); e.classList.toggle('ferme', s.ferme); });
  $$('[data-prix-poids]').forEach(function (e) { var kg = +e.getAttribute('data-prix-poids'), n = +(e.getAttribute('data-n') || 1); e.textContent = euro(Math.max(kg, tarif.minimumKg) * tarif.euroParKg * n); });
  $$('[data-itineraire]').forEach(function (a) { a.href = itineraire(D.contact.mapsDest); a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-titre-depart]').forEach(function (e) { if (P) e.textContent = 'Prochain départ pour le Maroc : ' + longue(P.depart); });

  /* ---------- Menus de villes ---------- */
  $$('select[data-villes]').forEach(function (s) {
    var ordre = s.getAttribute('data-villes') === 'nord-sud' ? D.ordreNordSud : VILLES_ALPHA;
    s.insertAdjacentHTML('beforeend', ordre.map(function (v) { return '<option value="' + esc(v) + '">' + esc(v) + (agencesDe(v).length > 1 ? ' (' + agencesDe(v).length + ' agences)' : '') + '</option>'; }).join(''));
    if (s.hasAttribute('data-autre')) s.insertAdjacentHTML('beforeend', '<option value="__autre">Ma ville n\'est pas dans la liste</option>');
    if (etat.ville && s.hasAttribute('data-suit-ville')) s.value = etat.ville;
  });

  /* ---------- En-tête, menu mobile, barre fixe ---------- */
  var entete = $('.entete');
  var apercu = $('.apercu');
  var surScroll = function () {
    if (!entete) return;
    var h = apercu ? apercu.offsetHeight : 0;
    entete.style.top = Math.max(12, h + 10 - scrollY) + 'px';
    entete.classList.toggle('colle', scrollY > h);
  };
  addEventListener('resize', surScroll);
  addEventListener('scroll', surScroll, { passive: true }); surScroll();

  var btnMenu = $('.btn-menu'), menu = $('#menu-mobile');
  function fermerMenu(retour) { if (!menu || menu.hidden) return; menu.hidden = true; btnMenu.setAttribute('aria-expanded', 'false'); btnMenu.textContent = 'Menu'; doc.body.classList.remove('menu-ouvert'); if (retour) btnMenu.focus(); }
  if (btnMenu && menu) {
    btnMenu.addEventListener('click', function () {
      if (menu.hidden) { menu.hidden = false; btnMenu.setAttribute('aria-expanded', 'true'); btnMenu.textContent = 'Fermer'; doc.body.classList.add('menu-ouvert'); var p = $('a', menu); if (p) p.focus(); }
      else fermerMenu(true);
    });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermerMenu(true); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { fermerMenu(false); }); });
    addEventListener('resize', function () { if (innerWidth > 1180) fermerMenu(false); });
  }

  var barre = $('.barre-mobile'), repere = $('[data-repere-barre]');
  if (barre && repere && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { en.forEach(function (x) { barre.classList.toggle('visible', !x.isIntersecting && x.boundingClientRect.top < 0); }); }).observe(repere);
  } else if (barre) barre.classList.add('visible');

  /* ---------- Vidéos (chargées seulement si déposées et si le mouvement est permis) ---------- */
  var videosVues = [];
  function brancherVideo(v) {
    var nom = v.getAttribute('data-video');
    if (calme || !D.videos[nom] || v.dataset.branche) return false;
    v.dataset.branche = '1';
    if (D.videos.webm) v.insertAdjacentHTML('beforeend', '<source src="assets/video/' + nom + '.webm" type="video/webm">');
    v.insertAdjacentHTML('beforeend', '<source src="assets/video/' + nom + '.mp4" type="video/mp4">');
    v.load();
    return true;
  }
  function jouer(v) {
    if (!v || !v.dataset.branche) return;
    v.dataset.veut = '1';
    var p = v.play();
    if (p && p.catch) p.catch(function () { if (v.dataset.veut) v.addEventListener('canplay', function () { if (v.dataset.veut) { var q = v.play(); if (q && q.catch) q.catch(function () {}); } }, { once: true }); });
  }
  function pause(v) { if (!v) return; delete v.dataset.veut; if (!v.paused) v.pause(); }
  var vids = $$('video[data-video]');
  if ('IntersectionObserver' in window) {
    var ioV = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        var v = x.target;
        if (v.closest('.couche-scan')) return; // la couche fil de fer de l'ouverture est pilotée par le défilement
        if (x.isIntersecting) { brancherVideo(v); if (!v.closest('.plan') || v.closest('.plan.actif')) jouer(v); }
        else pause(v);
      });
    }, { rootMargin: '200px 0px' });
    vids.forEach(function (v) { ioV.observe(v); });
  }

  /* ---------- Ouverture : choix de la ville ---------- */
  var ouv = $('[data-ouverture]');
  if (ouv) {
    var sel = $('select', ouv), titre = $('[data-titre-ouverture]', ouv), autre = $('.autre-ville', ouv);
    var bPrincipal = $('[data-ouv-principal]', ouv), bSecond = $('[data-ouv-second]', ouv), ligneArr = $('[data-ouv-arrivee]', ouv);
    var titreBase = titre ? titre.textContent : '';
    var autreInput = autre ? $('input', autre) : null, autreBtn = autre ? $('a', autre) : null;
    var majAutre = function () { if (autreBtn) autreBtn.href = lienWa(message('W16', { ville_saisie: autreInput.value.trim() || '…' })); };
    if (autreInput) { autreInput.addEventListener('input', majAutre); majAutre(); autreBtn.target = '_blank'; autreBtn.rel = 'noopener'; }
    var choisir = function (v) {
      if (v === '__autre') { autre.hidden = false; autreInput.focus(); etat.ville = null; if (titre) titre.textContent = titreBase; }
      else {
        if (autre) autre.hidden = true;
        etat.ville = v || null;
        if (titre) titre.textContent = v ? 'Votre colis arrive à ' + v + '.' : titreBase;
      }
      if (bPrincipal) { bPrincipal.dataset.wa = etat.ville ? 'W2' : 'W1'; bPrincipal.textContent = etat.ville ? 'Envoyer un colis vers ' + etat.ville : 'Écrire sur WhatsApp'; }
      if (bSecond) { bSecond.href = etat.ville ? 'tarifs.html?ville=' + slug(etat.ville) : 'tarifs.html'; bSecond.textContent = etat.ville ? 'Calculer le prix pour ' + etat.ville : 'Voir les prix'; }
      if (ligneArr) $('dt', ligneArr).textContent = etat.ville ? 'Arrivée à ' + etat.ville : 'En agence';
      majLiensWa();
    };
    if (sel) sel.addEventListener('change', function () { choisir(sel.value); });
  }

  /* ---------- Calculateur ---------- */
  $$('[data-calc]').forEach(function (calc) {
    var f = function (n) { return $('[name="' + n + '"]', calc); };
    var ville = f('ville'), poids = f('poids'), n = f('n'), L = f('l1'), l = f('l2'), h = f('l3'), curseur = f('curseur');
    var sortie = $('[data-resultat]', calc), btn = $('[data-calc-wa]', calc);
    var err = function (champ, texte) { var b = $('[data-err="' + champ + '"]', calc); if (b) { b.textContent = texte || ''; b.hidden = !texte; } };
    var dernier = null;
    function calcule(montrerErreurs) {
      var v = ville ? ville.value : '';
      var p = nombre(poids.value), nb = n ? Math.max(1, Math.round(nombre(n.value) || 1)) : 1;
      var dims = [L, l, h].filter(Boolean).map(function (x) { return nombre(x.value); });
      var dimsRemplies = dims.filter(function (x) { return x != null && !isNaN(x) && x > 0; }).length;
      var vol = dimsRemplies === 3 ? dims[0] * dims[1] * dims[2] / tarif.diviseurVolume : null;
      if (montrerErreurs) {
        err('poids', p == null ? 'Indiquez le poids en kilos, par exemple 18.' : (isNaN(p) || p <= 0) ? 'Le poids doit être un nombre de kilos, par exemple 18 ou 7,5.' : p > tarif.seuilAlerteKg ? fmtNb(p) + ' kg pour un seul colis, c\'est beaucoup. Vérifiez le poids, ou demandez un devis.' : '');
        err('dims', dimsRemplies > 0 && dimsRemplies < 3 ? 'Indiquez les trois mesures, ou laissez-les vides.' : '');
      } else if (p != null && !isNaN(p) && p > 0) err('poids', p > tarif.seuilAlerteKg ? fmtNb(p) + ' kg pour un seul colis, c\'est beaucoup. Vérifiez le poids, ou demandez un devis.' : '');
      if (curseur && p != null && !isNaN(p)) { curseur.value = Math.min(Math.max(p, +curseur.min), +curseur.max); curseur.style.setProperty('--p', ((curseur.value - curseur.min) / (curseur.max - curseur.min) * 100) + '%'); }
      if (p == null || isNaN(p) || p <= 0) { dernier = null; sortie.innerHTML = '<p class="resultat-titre">Prix estimé</p><p class="resultat-vide">Choisissez la ville et indiquez le poids : le prix s\'affiche ici.</p>'; return; }
      var facture = Math.max(p, vol || 0), parColis = Math.max(facture, tarif.minimumKg) * tarif.euroParKg, total = parColis * nb;
      dernier = { ville: v, poids: p, n: nb, total: total };
      var ags = v ? agencesDe(v) : [];
      var exPast = D.maquette && tarif.exemple ? '<span class="ex">Prix d\'exemple</span>' : '';
      var notes = [];
      if (vol && vol > p) notes.push('Votre carton est grand pour son poids : on compte son poids volumique, ' + fmtNb(vol) + ' kg (' + dims.map(fmtNb).join(' × ') + ' ÷ ' + tarif.diviseurVolume.toLocaleString('fr-FR') + '). <span class="question">À confirmer par Asmaa Logistique.</span>');
      if (facture < tarif.minimumKg) notes.push('Moins de ' + tarif.minimumKg + ' kg : le minimum s\'applique, ' + euro(tarif.minimumKg * tarif.euroParKg) + '.');
      notes.push('Prix confirmé au dépôt, sur le poids pesé.');
      var lignes = [
        ['Poids facturé', fmtNb(Math.max(facture, tarif.minimumKg)) + ' kg' + (nb > 1 ? ' par colis' : '')],
        ['Prix au kilo', euro(tarif.euroParKg)]
      ];
      if (nb > 1) lignes.push(['Colis', nb + ' × ' + euro(parColis) + ' = ' + euro(total)]);
      if (ags.length === 1) lignes.push(['Retrait', 'Agence de ' + v + ', ' + adresseAgence(ags[0])]);
      else if (ags.length > 1) lignes.push(['Retrait', ags.length + ' agences à ' + v]);
      if (P) { lignes.push(['Prochain départ', longue(P.depart)]); lignes.push(['Dépôt jusqu\'au', limiteTxt(P)]); }
      sortie.innerHTML = typo('<p class="resultat-titre">Prix estimé <span class="gris">' + (v ? 'pour ' + esc(v) : 'jusqu\'à l\'agence') + '</span></p>' +
        '<p class="resultat-prix"><span>' + euro(total) + '</span>' + exPast + '</p>' +
        '<ul class="detail">' + lignes.map(function (x) { return '<li><span>' + esc(x[0]) + '</span><span>' + esc(x[1]) + '</span></li>'; }).join('') + '</ul>' +
        '<p class="detail-note">' + notes.join('<br>') + '</p>' +
        (v ? '' : '<p class="detail-note">Choisissez la ville de retrait : on vous confirme l\'agence avec le prix.</p>'));
    }
    var tout = [ville, poids, n, L, l, h].filter(Boolean);
    tout.forEach(function (c) { c.addEventListener('input', function () { calcule(false); }); c.addEventListener('change', function () { calcule(true); }); });
    poids.addEventListener('blur', function () { calcule(true); });
    if (curseur) curseur.addEventListener('input', function () { poids.value = curseur.value; calcule(false); });
    if (ville && etat.ville) ville.value = etat.ville;
    if (btn) btn.addEventListener('click', function (e) {
      calcule(true);
      if (!dernier) { e.preventDefault(); poids.focus(); return; }
      if (ville && !ville.value) { e.preventDefault(); err('ville', 'Choisissez la ville de retrait : on vous confirme l\'agence avec le prix.'); ville.focus(); return; }
      err('ville', '');
      btn.href = lienWa(message('W3', { n: dernier.n, poids: fmtNb(dernier.poids), ville: dernier.ville, prix: euro(dernier.total) }));
      btn.target = '_blank'; btn.rel = 'noopener';
      var r = $('.micro-retour', btn.closest('[data-retour]') || calc); if (r) r.textContent = MICRO_WA;
    });
    if (ville) ville.addEventListener('change', function () { if (ville.value) err('ville', ''); });
    calcule(false);
  });

  /* ---------- Formulaire « Votre carton est prêt ? » ---------- */
  $$('[data-form-wa]').forEach(function (form) {
    var ap = $('.apercu-message', form), zone = ap ? $('textarea', ap) : null, ouvrir = ap ? $('a', ap) : null;
    var construire = function () {
      var g = function (k) { var c = form.elements[k]; return c ? String(c.value || '').trim() : ''; };
      var type = form.getAttribute('data-form-wa'), t;
      if (type === 'suivi') {
        var num = g('numero'), nom = g('nom');
        var ok = true;
        var e1 = $('[data-err="suivi"]', form), e2 = $('[data-err="ville"]', form);
        if (!num && !(nom && g('date'))) { e1.textContent = 'Indiquez le numéro du colis, ou votre nom avec la date du dépôt.'; e1.hidden = false; ok = false; } else { e1.hidden = true; }
        if (!g('ville')) { e2.textContent = 'Choisissez la ville de retrait.'; e2.hidden = false; ok = false; } else { e2.hidden = true; }
        if (!ok) return null;
        var dd = g('date') ? new Date(g('date')).toLocaleDateString('fr-FR') : '';
        t = message('W9', { numero: num ? ' Numéro : ' + num + '.' : '', nom: nom ? ' Expéditeur : ' + nom + '.' : '', ville_ligne: ' Ville de retrait : ' + g('ville') + '.', date_depot: dd ? ' Déposé le ' + dd + '.' : '' });
      } else {
        var v = g('ville'), p = nombre(g('poids')), nb = Math.max(1, Math.round(nombre(g('n')) || 1));
        var e3 = $('[data-err="poids"]', form);
        if (e3) { if (p != null && (isNaN(p) || p <= 0)) { e3.textContent = 'Le poids doit être un nombre de kilos, par exemple 18 ou 7,5.'; e3.hidden = false; return null; } e3.hidden = true; }
        if (p) { var prix = Math.max(p, tarif.minimumKg) * tarif.euroParKg * nb; t = message('W3', { n: nb, poids: fmtNb(p), ville: v || 'le Maroc', prix: euro(prix) }); }
        else t = v ? message('W2', { ville: v }) : message('W1');
        if (g('prenom')) t += ' Je m\'appelle ' + g('prenom') + '.';
      }
      return t;
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var t = construire();
      if (!t) return;
      if (zone) { zone.value = t; ouvrir.href = lienWa(t); ap.hidden = false; zone.focus(); }
    });
    if (zone) zone.addEventListener('input', function () { ouvrir.href = lienWa(zone.value); });
    if (ouvrir) { ouvrir.target = '_blank'; ouvrir.rel = 'noopener'; }
  });

  /* ---------- Devis en trois étapes ---------- */
  var devis = $('[data-devis]');
  if (devis) {
    var etapes = $$('[data-etape]', devis), barres = $$('.etapes-devis span', devis), i = 0;
    var bPrec = $('[data-devis-prec]', devis), bSuiv = $('[data-devis-suiv]', devis), bFin = $('[data-devis-fin]', devis);
    var apd = $('.apercu-message', devis), zd = apd ? $('textarea', apd) : null, od = apd ? $('a', apd) : null;
    var val = function (k) { var c = devis.querySelector('[name="' + k + '"]:checked') || devis.querySelector('[name="' + k + '"]:not([type=radio])'); return c ? String(c.value).trim() : ''; };
    var montre = function (k) { i = k; etapes.forEach(function (e, j) { e.hidden = j !== k; }); barres.forEach(function (b, j) { b.classList.toggle('fait', j <= k); }); bPrec.hidden = k === 0; bSuiv.hidden = k === etapes.length - 1; bFin.hidden = k !== etapes.length - 1; };
    var erreurDevis = function (nom, texte) { var b = $('[data-err="' + nom + '"]', devis); if (b) { b.textContent = texte || ''; b.hidden = !texte; } return !texte; };
    var valide = function (k) {
      var ok = true;
      if (k === 0) { ok = erreurDevis('type', val('type') ? '' : 'Choisissez le type d\'envoi.') && ok; ok = erreurDevis('dville', val('dville') ? '' : 'Choisissez la ville de retrait.') && ok; }
      if (k === 1) { var p = nombre(val('dpoids')); ok = erreurDevis('dpoids', p == null ? 'Indiquez un poids total estimé, même approximatif.' : (isNaN(p) || p <= 0) ? 'Le poids doit être un nombre de kilos, par exemple 18 ou 7,5.' : '') && ok; ok = erreurDevis('contenu', val('contenu') ? '' : 'Dites en quelques mots ce que contient l\'envoi.') && ok; }
      if (k === 2 && val('quand') === 'Avant une date précise') { var d = val('ddate'); ok = erreurDevis('ddate', !d ? 'Choisissez une date à venir.' : (new Date(d) < jourSeul(new Date()) ? 'Choisissez une date à venir.' : '')) && ok; }
      else if (k === 2) erreurDevis('ddate', '');
      return ok;
    };
    bSuiv.addEventListener('click', function () { if (valide(i)) { montre(i + 1); var p = $('input,select,textarea', etapes[i]); if (p) p.focus(); } });
    bPrec.addEventListener('click', function () { montre(i - 1); });
    $$('[name="quand"]', devis).forEach(function (r) { r.addEventListener('change', function () { $('[data-date-precise]', devis).hidden = val('quand') !== 'Avant une date précise'; }); });
    devis.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!valide(2)) return;
      var q = val('quand'); if (q === 'Avant une date précise' && val('ddate')) q = 'avant le ' + new Date(val('ddate')).toLocaleDateString('fr-FR');
      var t = message('W6', { type: val('type'), ville: val('dville'), n: val('dn') || '1', poids: val('dpoids'), contenu: val('contenu'), quand: q.charAt(0).toLowerCase() + q.slice(1) });
      if (val('prenom')) t += ' Je m\'appelle ' + val('prenom') + '.';
      zd.value = t; od.href = lienWa(t); apd.hidden = false; zd.focus();
    });
    zd.addEventListener('input', function () { od.href = lienWa(zd.value); });
    od.target = '_blank'; od.rel = 'noopener';
    var pre = new URLSearchParams(location.search).get('type');
    if (pre) { var r0 = $$('[name="type"]', devis).filter(function (r) { return slug(r.value) === pre; })[0]; if (r0) r0.checked = true; }
    $$('[data-devis-type]').forEach(function (a) { a.addEventListener('click', function () { var t = a.getAttribute('data-devis-type'); var r1 = $$('[name="type"]', devis).filter(function (r) { return r.value === t; })[0]; if (r1) r1.checked = true; }); });
    montre(0);
  }

  /* ---------- Onglets (FAQ) ---------- */
  $$('[data-onglets]').forEach(function (bloc) {
    var tabs = $$('[role="tab"]', bloc), panneaux = tabs.map(function (t) { return doc.getElementById(t.getAttribute('aria-controls')); });
    var active = function (k, focus) {
      tabs.forEach(function (t, j) { var on = j === k; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; if (panneaux[j]) panneaux[j].hidden = !on; });
      if (focus) tabs[k].focus();
    };
    tabs.forEach(function (t, j) {
      t.addEventListener('click', function () { active(j); });
      t.addEventListener('keydown', function (e) {
        var k = e.key === 'ArrowRight' ? (j + 1) % tabs.length : e.key === 'ArrowLeft' ? (j - 1 + tabs.length) % tabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1;
        if (k >= 0) { e.preventDefault(); active(k, true); }
      });
    });
    active(0);
  });

  /* ---------- Carrousel des cas d'usage ---------- */
  $$('[data-carrousel]').forEach(function (bloc) {
    var piste = $('.piste', bloc), cartes = $$('.cas', bloc), groupes = $$('[data-groupe]', bloc);
    var prec = $('[data-prec]', bloc), suiv = $('[data-suiv]', bloc);
    var courant = 0;
    var marque = function (k) {
      courant = k;
      cartes.forEach(function (c, j) { c.classList.toggle('actif', j === k); });
      var g = cartes[k] && cartes[k].getAttribute('data-de');
      groupes.forEach(function (b) { b.setAttribute('aria-current', b.getAttribute('data-groupe') === g ? 'true' : 'false'); });
      if (prec) prec.disabled = k === 0;
      if (suiv) suiv.disabled = k === cartes.length - 1;
    };
    var aller = function (k) { k = Math.max(0, Math.min(cartes.length - 1, k)); var pad = parseFloat(getComputedStyle(piste).paddingLeft) || 0; piste.scrollTo({ left: cartes[k].offsetLeft - pad, behavior: calme ? 'auto' : 'smooth' }); marque(k); };
    var surDefil = function () { var pad = parseFloat(getComputedStyle(piste).paddingLeft) || 0, x = piste.scrollLeft + pad, best = 0, d = 1e9; cartes.forEach(function (c, j) { var dd = Math.abs(c.offsetLeft - x); if (dd < d) { d = dd; best = j; } }); if (best !== courant) marque(best); };
    var minuterie; piste.addEventListener('scroll', function () { clearTimeout(minuterie); minuterie = setTimeout(surDefil, 60); }, { passive: true });
    if (prec) prec.addEventListener('click', function () { aller(courant - 1); });
    if (suiv) suiv.addEventListener('click', function () { aller(courant + 1); });
    groupes.forEach(function (b) { b.addEventListener('click', function () { var g = b.getAttribute('data-groupe'); for (var j = 0; j < cartes.length; j++) if (cartes[j].getAttribute('data-de') === g) { aller(j); break; } }); });
    cartes.forEach(function (c, j) { c.addEventListener('focusin', function () { if (courant !== j) marque(j); }); });
    marque(0);
  });

  /* ---------- Agences : carte schématique, recherche, fiches ---------- */
  function ficheHTML(a, avecLienVille) {
    var nums = (a.tel || []).slice(); if (a.gsm) nums.push(a.gsm);
    var tels = nums.map(function (t) { var mobile = /^0[67]/.test(String(t).replace(/\s/g, '')); return '<span>' + (mobile ? 'Mobile' : 'Fixe') + ' : <a href="tel:' + telMa(t) + '">' + esc(telMaAffiche(t)) + '</a> <small>(depuis le Maroc : ' + esc(t) + ')</small></span>'; });
    var premier = (a.tel && a.tel[0]) || a.gsm;
    var dest = (a.gareRoutiere && /^gare routi/i.test(a.adresse) ? 'Gare routière ' + a.ville : a.adresse + ', ' + a.ville) + ', Maroc';
    var adr = a.gareRoutiere && /^gare routi/i.test(a.adresse) ? 'À la gare routière de ' + a.ville : a.adresse + ', ' + a.ville;
    var partage = 'Agence ' + (a.nom || a.ville) + ' pour retirer le colis : ' + adr + '. Tél. ' + nums.map(telMaAffiche).join(' ou ') + '. Itinéraire : ' + itineraire(dest);
    return '<article class="fiche" id="agence-' + slug(a.nom || a.ville) + '" data-ville="' + esc(a.ville) + '">' +
      '<div class="fiche-tete"><h3>' + esc(a.nom || a.ville) + '</h3><span class="etiquette">Région ' + esc(a.region) + '</span></div>' +
      '<p class="adresse">' + esc(adr) + '</p>' +
      '<p class="tels">' + tels.join('') + '</p>' +
      '<p class="horaires">Horaires : appelez l\'agence avant de venir.</p>' +
      '<div class="actions" data-retour>' +
      (premier ? '<a class="btn btn-gris" href="tel:' + telMa(premier) + '">Appeler l\'agence</a>' : '') +
      '<a class="btn btn-ligne" href="' + itineraire(dest) + '" target="_blank" rel="noopener">Itinéraire</a>' +
      '<a class="btn btn-rouge" data-wa="W2" data-ville="' + esc(a.ville) + '" href="' + lienWa(message('W2', { ville: a.ville })) + '">Envoyer un colis vers ' + esc(a.ville) + '</a>' +
      '<a class="btn btn-ligne" href="https://wa.me/?text=' + encodeURIComponent(partage) + '" target="_blank" rel="noopener">Envoyer l\'adresse à ma famille</a>' +
      (avecLienVille && D.pagesVilles[a.ville] ? '<a class="lien" href="' + D.pagesVilles[a.ville] + '">Colis Bordeaux ' + esc(a.ville) + '</a>' : '') +
      '</div><p class="micro-retour" aria-live="polite"></p></article>';
  }

  function dessinerCarte(boite, surChoix) {
    var latMin = 29.9, latMax = 36.3, lonMin = -10.2, lonMax = -1.9, k = 100, c = Math.cos(33 * Math.PI / 180);
    var W = Math.round((lonMax - lonMin) * k * c), H = Math.round((latMax - latMin) * k);
    var X = function (lon) { return Math.round((lon - lonMin) * k * c * 10) / 10; }, Y = function (lat) { return Math.round((latMax - lat) * k * 10) / 10; };
    var grands = ['Tanger', 'Rabat', 'Casablanca', 'Fès', 'Marrakech', 'Agadir', 'Taourirt', 'Errachidia'];
    var s = '<svg viewBox="-30 -60 ' + (W + 60) + ' ' + (H + 110) + '" role="img" aria-label="Carte du Maroc avec les ' + AG.length + ' agences de retrait d\'Asmaa Logistique, de Tanger au nord à Agadir au sud, et le trajet depuis Talence.">';
    for (var la = 30; la <= 36; la++) s += '<line class="grat" x1="-30" x2="' + (W + 30) + '" y1="' + Y(la) + '" y2="' + Y(la) + '"/><text class="grat-txt" x="' + (W + 4) + '" y="' + (Y(la) - 5) + '">' + la + '°N</text>';
    for (var lo = -10; lo <= -2; lo += 2) s += '<line class="grat" y1="-60" y2="' + (H + 50) + '" x1="' + X(lo) + '" x2="' + X(lo) + '"/><text class="grat-txt" x="' + (X(lo) + 4) + '" y="' + (H + 44) + '">' + Math.abs(lo) + '°O</text>';
    s += '<path class="route-halo" d=""/><path class="route" d=""/>';
    var vus = {};
    AG.forEach(function (a) {
      if (vus[a.ville]) return; vus[a.ville] = 1;
      var x = X(a.lon), y = Y(a.lat), gauche = x > W * .72;
      s += '<g class="pt' + (grands.indexOf(a.ville) >= 0 ? ' grand' : '') + '" data-ville="' + esc(a.ville) + '" tabindex="0" role="button" aria-label="' + esc(a.ville) + '"><circle class="h" cx="' + x + '" cy="' + y + '" r="13"/><circle class="d" cx="' + x + '" cy="' + y + '" r="4"/><text x="' + (gauche ? x - 10 : x + 10) + '" y="' + (y + 3.5) + '"' + (gauche ? ' text-anchor="end"' : '') + '>' + esc(a.ville) + '</text></g>';
    });
    s += '</svg>';
    $('.carte-zone', boite).innerHTML = s;
    var route = $('.route', boite), halo = $('.route-halo', boite), tanger = AG.filter(function (a) { return a.ville === 'Tanger'; })[0];
    var tracer = function (v) {
      var a = agencesDe(v)[0]; if (!a) { route.setAttribute('d', ''); halo.setAttribute('d', ''); return; }
      var x0 = X(tanger.lon) + 14, d = 'M' + x0 + ' -60 L' + X(tanger.lon) + ' ' + Y(tanger.lat) + ' L' + X(a.lon) + ' ' + Y(a.lat);
      route.setAttribute('d', d); halo.setAttribute('d', d);
      if (avecGsap) { var L0 = route.getTotalLength(); window.gsap.fromTo(route, { strokeDashoffset: L0 }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.out' }); }
      $$('.pt', boite).forEach(function (p) { p.classList.toggle('actif', p.getAttribute('data-ville') === v); });
      var dist = $('[data-distance]', boite); if (dist) dist.textContent = v + ' · ' + pluriel(agencesDe(v).length, 'agence', 'agences');
    };
    $$('.pt', boite).forEach(function (p) {
      var go = function () { surChoix(p.getAttribute('data-ville')); };
      p.addEventListener('click', go);
      p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    return tracer;
  }

  $$('[data-agences]').forEach(function (bloc) {
    var mode = bloc.getAttribute('data-agences');
    var input = $('input[type=search]', bloc), compte = $('.cherche-compte', bloc), fiches = $('.fiches', bloc), vide = $('.vide-etat', bloc);
    var carte = $('.carte-reseau', bloc), regions = $$('[data-region]', bloc), puces = $$('[data-puce]', bloc);
    var region = '';
    var tracer = carte ? dessinerCarte(carte, function (v) { choisir(v, true); }) : function () {};
    function filtrer() {
      var q = norm(input.value);
      var base = AG.filter(function (a) { return !region || a.region === region; });
      if (!q) return base;
      // une ville qui commence par la saisie passe d'abord ; sinon on cherche dans les adresses (quartiers)
      var parVille = base.filter(function (a) { return norm(a.ville).indexOf(q) === 0 || norm(a.nom || '').indexOf(q) === 0; });
      if (parVille.length) return parVille;
      return base.filter(function (a) { return [a.ville, a.nom, a.adresse, a.region].some(function (x) { return x && norm(x).indexOf(q) >= 0; }); });
    }
    function rendre() {
      var l = filtrer(), q = input.value.trim();
      if (mode === 'accueil' && !q && !etat.villeCarte) l = [];
      if (mode === 'accueil' && etat.villeCarte && !q) l = agencesDe(etat.villeCarte);
      if (mode === 'accueil') l = l.slice(0, 3);
      fiches.innerHTML = typo(l.map(function (a) { return ficheHTML(a, mode !== 'accueil'); }).join(''));
      var n = mode === 'accueil' ? filtrer().length : l.length;
      if (compte) compte.textContent = (q || region || mode !== 'accueil') ? pluriel(n, 'agence', 'agences') : AG.length + ' agences, ' + VILLES.length + ' villes';
      var estVide = (q || region) && !filtrer().length;
      if (vide) { vide.hidden = !estVide; if (estVide) { $('[data-saisie]', vide).textContent = q || region; var b = $('a', vide); b.href = lienWa(message('W16', { ville_saisie: q || '…' })); } }
      var villes = []; filtrer().forEach(function (a) { if (villes.indexOf(a.ville) < 0) villes.push(a.ville); });
      if (villes.length === 1) tracer(villes[0]); else if (etat.villeCarte && mode === 'accueil') tracer(etat.villeCarte);
      majLiensWa();
    }
    function choisir(v, depuisCarte) {
      etat.villeCarte = v;
      if (mode === 'accueil') { input.value = ''; puces.forEach(function (p) { p.setAttribute('aria-pressed', p.getAttribute('data-puce') === v ? 'true' : 'false'); }); rendre(); tracer(v); }
      else {
        region = ''; regions.forEach(function (r) { r.setAttribute('aria-pressed', r.getAttribute('data-region') === '' ? 'true' : 'false'); });
        input.value = v; rendre(); tracer(v);
        var f = $('.fiche', fiches); if (f && depuisCarte) { f.classList.add('actif'); f.scrollIntoView({ behavior: calme ? 'auto' : 'smooth', block: 'center' }); }
      }
    }
    input.addEventListener('input', function () { if (mode === 'accueil') { etat.villeCarte = null; var q = norm(input.value); puces.forEach(function (p) { p.setAttribute('aria-pressed', q && norm(p.getAttribute('data-puce')) === q ? 'true' : 'false'); }); } rendre(); });
    regions.forEach(function (r) { r.addEventListener('click', function () { region = r.getAttribute('data-region'); regions.forEach(function (x) { x.setAttribute('aria-pressed', x === r ? 'true' : 'false'); }); rendre(); }); });
    puces.forEach(function (p) { p.addEventListener('click', function () { choisir(p.getAttribute('data-puce')); }); });
    var depart = mode === 'accueil' ? (etat.ville || 'Fès') : null;
    var versAncre = function () {
      var h = location.hash.replace('#agence-', '');
      if (!h || h === location.hash) return false;
      input.value = ''; region = ''; regions.forEach(function (r) { r.setAttribute('aria-pressed', r.getAttribute('data-region') === '' ? 'true' : 'false'); });
      rendre();
      var cible = doc.getElementById('agence-' + h);
      if (cible) { cible.classList.add('actif'); tracer(cible.getAttribute('data-ville')); setTimeout(function () { cible.scrollIntoView({ block: 'center' }); }, 80); }
      return true;
    };
    if (mode === 'page') { if (!versAncre()) rendre(); addEventListener('hashchange', versAncre); }
    else if (depart) choisir(depart);
    else rendre();
  });

  /* ---------- Pages de ville ---------- */
  if (corpsVille) {
    var ags = agencesDe(corpsVille);
    var zoneF = $('[data-fiches-ville]');
    if (zoneF) zoneF.innerHTML = typo(ags.map(function (a) { return ficheHTML(a, false); }).join(''));
    var a0 = ags[0];
    var voisins = []; VILLES.forEach(function (v) { if (v === corpsVille) return; var b = agencesDe(v)[0]; voisins.push([v, km(a0, b)]); });
    voisins.sort(function (x, y) { return x[1] - y[1]; });
    $$('[data-voisins]').forEach(function (e) { e.innerHTML = voisins.slice(0, 3).map(function (x) { var b = agencesDe(x[0])[0]; return '<li><a class="lien" href="' + lienVille(x[0]) + '">' + esc(x[0]) + '</a> <span class="gris">· ' + esc(adresseAgence(b)) + '</span></li>'; }).join(''); });
  }

  /* ---------- Page des départs : tableau de gare ---------- */
  $$('[data-gare]').forEach(function (g) {
    var liste = OUVERTS.slice(1, 4);
    if (!OUVERTS.length) { g.innerHTML = '<p>Les prochaines dates ne sont pas encore fixées. Demandez-nous la date du prochain départ sur WhatsApp.</p>'; return; }
    g.innerHTML = liste.map(function (p) {
      var s = etatDepot(p);
      return '<div class="gare-ligne"><div class="quand-cellule"><span class="lib">Départ</span><span class="quand">' + esc(maj1(longue(p.depart))) + '</span><p class="etat' + (s.ferme ? ' ferme' : '') + '">Dépôt ouvert</p></div>' +
        '<div><span class="lib">Dépôt jusqu\'au</span><span class="val">' + esc(limiteTxt(p)) + '</span></div>' +
        '<div><span class="lib">En agence</span><span class="val">' + esc(arrivee(p)) + '</span></div>' +
        '<a class="btn btn-sombre" data-wa="W5" data-date-depart="' + esc(longue(p.depart)) + '" data-limite="' + esc(limiteTxt(p)) + '" href="https://wa.me/' + D.contact.whatsapp + '">Annoncer mon colis pour ce départ</a></div>';
    }).join('');
  });
  var longueAn = function (d) { return longue(d) + ' ' + d.getFullYear(); };
  $$('[data-fetes]').forEach(function (t) {
    var auj = jourSeul(new Date());
    t.innerHTML = D.fetes.filter(function (f) { return iso(f.date) >= auj; }).map(function (f) {
      return '<tr><td>' + esc(f.nom) + '</td><td>' + esc(f.dateAffiche) + '</td><td>' + esc(longueAn(iso(f.dernierDepart))) + (D.maquette ? ' <span class="ex">exemple</span>' : '') + '</td><td>' + esc(longueAn(iso(f.limite)) + ', ' + R.heureAffiche) + '</td></tr>';
    }).join('');
  });
  $$('[data-fete-prochaine]').forEach(function (e) {
    var auj = jourSeul(new Date()), f = D.fetes.filter(function (x) { return iso(x.limite) >= auj; })[0];
    if (f) e.textContent = 'Pour ' + f.pour + ', déposez au plus tard le ' + longueAn(iso(f.limite));
  });

  /* ---------- Étiquette à imprimer ---------- */
  $$('[data-imprimer]').forEach(function (b) { b.addEventListener('click', function () { doc.body.classList.add('impression-etiquette'); window.print(); setTimeout(function () { doc.body.classList.remove('impression-etiquette'); }, 400); }); });

  majLiensWa();

  /* =====================================================================
     MOUVEMENT (GSAP + ScrollTrigger), seulement si l'appareil l'accepte
     ===================================================================== */
  function decouper(el, classeMot) {
    var texte = el.textContent.replace(/\s+/g, ' ').trim();
    el.setAttribute('data-texte', texte);
    var sr = '<span class="sr-only">' + esc(texte) + '</span>';
    var vis = texte.split(' ').map(function (m) { return '<span class="m' + (classeMot ? ' ' + classeMot : '') + '">' + Array.from(m).map(function (ch) { return '<span class="c">' + esc(ch) + '</span>'; }).join('') + '</span>'; }).join(' ');
    el.innerHTML = sr + '<span aria-hidden="true">' + vis + '</span>';
    return $$('.c', el);
  }

  // Récit : bascule des vidéos selon le bloc lu (avec ou sans GSAP)
  $$('[data-recit]').forEach(function (recit) {
    var blocs = $$('.recit-bloc', recit), plans = $$('.plan', recit), compteur = $('.compteur', recit), barreR = $('.cadre-barre span', recit), lieu = $('.cadre-haut [data-lieu]', recit);
    var courant = -1;
    var activer = function (k) {
      if (k === courant) return; courant = k;
      plans.forEach(function (p, j) { p.classList.toggle('actif', j === k); var v = $('video', p); var media = p.closest('.recit-media'); if (j === k && media && media.offsetWidth > 0) { if (v) { brancherVideo(v); jouer(v); } } else pause(v); });
      if (compteur) compteur.textContent = String(k + 1).padStart(2, '0') + ' / ' + String(plans.length).padStart(2, '0');
      if (barreR) barreR.style.width = ((k + 1) / plans.length * 100) + '%';
      if (lieu) lieu.textContent = blocs[k].getAttribute('data-lieu');
    };
    activer(0);
    if (avecGsap) {
      blocs.forEach(function (b, k) {
        window.ScrollTrigger.create({ trigger: b, start: 'top 55%', end: 'bottom 55%', onToggle: function (st) { if (st.isActive) activer(k); } });
        var p = $('.remplit', b);
        if (p) { var cs = decouper(p); window.gsap.to(cs, { color: '#0f1838', ease: 'none', stagger: 0.08, scrollTrigger: { trigger: b, start: 'top 80%', end: 'center 45%', scrub: true } }); }
      });
    } else if ('IntersectionObserver' in window) {
      var ioR = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) activer(blocs.indexOf(x.target)); }); }, { rootMargin: '-45% 0px -45% 0px' });
      blocs.forEach(function (b) { ioR.observe(b); });
    }
  });

  if (avecGsap) {
    var gsap = window.gsap, ST = window.ScrollTrigger;
    // Ouverture : le contenu s'efface, le camion passe en fil de fer, la promesse se tape
    var scene = $('.scene');
    if (scene) {
      var pt = $('.promesse-texte', scene), cs = pt ? decouper(pt) : [];
      var prom = $('.promesse', scene); if (prom) prom.classList.add('pret');
      var etatT = { v: 0 }, dernierN = -1;
      var taper = function () {
        var n = Math.round(etatT.v * cs.length);
        if (n === dernierN) return;
        for (var j = 0; j < cs.length; j++) { cs[j].classList.toggle('vu', j < n); cs[j].classList.toggle('cur', j === n - 1 && n < cs.length); }
        dernierN = n;
      };
      var tl = gsap.timeline({ scrollTrigger: { trigger: scene, start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
      tl.to('.ouverture-contenu', { autoAlpha: 0, y: -70, duration: 0.18, ease: 'power1.in' }, 0.02)
        .to('.scene-nuit', { opacity: 0.3, duration: 0.25 }, 0.05)
        .to('.couche-scan', { opacity: 1, duration: 0.3 }, 0.12)
        .fromTo('.scene-media', { scale: 1 }, { scale: 1.08, duration: 0.9, ease: 'none' }, 0)
        .to(etatT, { v: 1, duration: 0.55, ease: 'none', onUpdate: taper }, 0.3)
        .to({}, { duration: 0.12 });
      var vScan = $('.couche-scan video', scene);
      if (vScan) ST.create({ trigger: scene, start: 'top -20%', end: 'bottom top', onToggle: function (st) { if (st.isActive) { brancherVideo(vScan); jouer(vScan); } else pause(vScan); } });
    }
    // Titres de pages intérieures : remplissage une seule fois au chargement
    $$('.remplit-titre').forEach(function (h) {
      var garde = $('.estompe', h);
      if (garde) { var c2 = decouper(garde); gsap.to(c2, { color: '#0f1838', stagger: 0.025, duration: 0.4, delay: 0.5, ease: 'power1.out' }); }
    });
    addEventListener('load', function () { ST.refresh(); });
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { ST.refresh(); });
  }
})();
