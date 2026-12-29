(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');
  if (!reduce && 'IntersectionObserver' in window) document.documentElement.classList.add('fx');
  // Frühere Sprungadressen der einen langen Seite (…/#kurse) führen auf die eigene Seite der Rubrik
  var OLD = { '#angebot': 'leistungen.html', '#kurse': 'beispielkurse.html', '#unterstuetzung': 'leistungen.html#unterstuetzung', '#videos': 'beispielkurse.html#videos', '#ueber-mich': 'ueber-mich.html', '#ablauf': 'index.html#ablauf', '#kontakt': 'kontakt.html' };
  if (OLD[location.hash] && !document.getElementById(location.hash.slice(1))) { location.replace(OLD[location.hash]); return; }

  // Menü auf kleinen Bildschirmen
  var top = $('[data-top]');
  var mb = $('[data-menu]'), ml = $('[data-menu-label]');
  function menu(open) { top.classList.toggle('open', open); mb.setAttribute('aria-expanded', open ? 'true' : 'false'); ml.textContent = open ? 'Schließen' : 'Menü'; }
  mb.addEventListener('click', function () { menu(!top.classList.contains('open')); });
  $$('#hauptnav a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && top.classList.contains('open')) { menu(false); mb.focus(); } });
  window.matchMedia('(min-width: 901px)').addEventListener('change', function (m) { if (m.matches) menu(false); });
  // Einblenden und kurze Clips nur im sichtbaren Bereich
  var clips = $$('video[data-auto]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .12 });
    $$('tbody tr, .klein').forEach(function (el) { io.observe(el); });
    if (!reduce) {
      var vo = new IntersectionObserver(function (es) { es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }); }, { threshold: .35 });
      clips.forEach(function (v) { vo.observe(v); });
    } else clips.forEach(function (v) { v.controls = true; });
  } else { $$('tbody tr, .klein').forEach(function (el) { el.classList.add('in'); }); }

  // Video öffnet sich groß über der Seite; ohne Skript führt der Link zur Datei
  var film = $('[data-film]'), dlg = $('[data-film-dlg]');
  if (film && dlg && dlg.showModal) {
    var fv = $('video', dlg);
    film.addEventListener('click', function (e) { e.preventDefault(); dlg.showModal(); var p = fv.play(); if (p && p.catch) p.catch(function () {}); });
    $('[data-film-x]', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { fv.pause(); });
  }

  // Beispielkurse
  (function () {
  var stage = $('[data-stage]'), frame = $('[data-frame]'), poster = $('[data-poster]'), view = $('[data-view]');
  if (!stage) return;
  var cur = $('.case[aria-pressed="true"]');
  var posterT;
  function wait(k, titel) {
    poster.style.backgroundImage = 'url(kurse/' + k + '.jpg?v=3)';
    $('b', poster).textContent = titel; $('p', poster).textContent = 'Der Kurs wird geladen.';
    poster.hidden = false; poster.classList.remove('away', 'load'); void poster.offsetWidth; poster.classList.add('load');
    clearTimeout(posterT); posterT = setTimeout(ready, 8000);
  }
  function ready() {
    if (!frame.getAttribute('src')) return;
    clearTimeout(posterT); poster.classList.add('away');
    posterT = setTimeout(function () { poster.hidden = true; }, reduce ? 0 : 450);
  }
  frame.addEventListener('load', ready);
  function pick(card, scroll) {
    cur = card;
    $$('.case').forEach(function (c) { c.setAttribute('aria-pressed', c === card); });
    var k = card.dataset.kurs;
    $('[data-stage-title]').textContent = card.dataset.titel;
    $('[data-stage-new]').href = 'kurse/' + k + '/index.html';
    wait(k, card.dataset.titel); frame.src = 'kurse/' + k + '/index.html'; frame.title = 'Kursvorschau: ' + card.dataset.titel; frame.removeAttribute('tabindex');
    if (scroll) stage.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  $$('.case').forEach(function (c) { c.addEventListener('click', function () { pick(c, true); }); });
  $('[data-start]').addEventListener('click', function () { pick(cur, true); });
  var want = (location.search.match(/[?&]kurs=([\w-]+)/) || [])[1], wc = want && $('.case[data-kurs="' + want + '"]');
  if (wc) pick(wc, true);
  $$('[data-live]').forEach(function (a) { a.addEventListener('click', function (e) { var c = $('.case[data-kurs="' + a.dataset.live + '"]'); if (c) { e.preventDefault(); pick(c, true); } }); });
  // Vollbild: Leiste und Kurs füllen den ganzen Bildschirm
  var fullB = $('[data-full]'), fsReq = stage.requestFullscreen || stage.webkitRequestFullscreen;
  if (fullB && fsReq) {
    var fsEl = function () { return document.fullscreenElement || document.webkitFullscreenElement; };
    fullB.hidden = false;
    fullB.addEventListener('click', function () {
      if (fsEl()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
      if (!frame.getAttribute('src')) pick(cur, false);
      var p = fsReq.call(stage); if (p && p.catch) p.catch(function () {});
    });
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) {
      document.addEventListener(ev, function () { var on = fsEl() === stage; fullB.textContent = on ? 'Vollbild beenden' : 'Vollbild'; fullB.setAttribute('aria-pressed', on); });
    });
  }
  $$('[data-dev]').forEach(function (b) { b.addEventListener('click', function () {
    $$('[data-dev]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    view.classList.toggle('phone', b.dataset.dev === 'phone');
  }); });
  })();

  // Startseite: Die Folie wird zur Übung, danach läuft die Übung aus „Feedback, das ankommt“
  (function () {
    var box = $('[data-wandel]'); if (!box) return;
    var opts = $$('[data-try-opts] button', box), res = $('[data-try-res]', box), why = $('[data-try-why]', box), kurs = $('.kurs', box), timer, von;
    function zeige(folie) {
      clearTimeout(von); box.classList.toggle('zeigt-folie', folie); kurs.inert = folie;
      $$('[data-zeige]', box).forEach(function (b) { b.setAttribute('aria-pressed', (b.dataset.zeige === 'folie') === folie); });
    }
    $$('[data-zeige]', box).forEach(function (b) { b.addEventListener('click', function () { zeige(b.dataset.zeige === 'folie'); }); });
    if (!reduce && 'IntersectionObserver' in window) {
      zeige(true);
      var sicht = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { sicht.disconnect(); if ($('[data-zeige=folie]', box).getAttribute('aria-pressed') === 'true') von = setTimeout(function () { zeige(false); }, 2200); } }, { threshold: .4 });
      sicht.observe($('.wandel-bild', box));
    }
    var OUT = [
      ['Dominant? Ich habe nur meine Punkte vorgetragen. Sie hätte ja etwas sagen können.', '„Dominant“ ist ein Urteil, und Jonas verteidigt sich sofort. Beschreiben Sie ihm besser, was Sie gesehen haben.'],
      ['Oh. Das war mir gar nicht klar. Ich wollte nur schnell meinen Punkt loswerden.', 'Sie haben beschrieben, was passiert ist, und Jonas denkt darüber nach. Jetzt können Sie mit ihm besprechen, wie er auf Lisa zugeht.'],
      ['Gut, dann bin ich beruhigt.', 'Damit ist das Thema vom Tisch, und in der nächsten Besprechung passiert es wieder.']
    ];
    opts.forEach(function (b, i) { b.addEventListener('click', function () {
      opts.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      clearTimeout(timer); res.innerHTML = '<b>Jonas</b><div class="punkte" aria-hidden="true"><i></i><i></i><i></i></div>'; why.textContent = '';
      timer = setTimeout(function () {
        res.innerHTML = '<b>Jonas</b><p>' + OUT[i][0] + '</p>'; why.textContent = OUT[i][1];
        var r = res.getBoundingClientRect(); if (r.top < 80) res.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      }, reduce ? 0 : 900);
    }); });
  })();

  // Startseite: Der Kurs entsteht Ebene für Ebene, sobald der Abschnitt zu sehen ist
  (function () {
    var box = $('[data-ablauf]'); if (!box) return;
    var li = $$('li', box), neu = $('[data-nochmal]', box), uhr;
    function stand(n) { box.dataset.stand = n; li.forEach(function (l, i) { l.classList.toggle('war', i < n - 1); l.classList.toggle('ist', i === n - 1); }); }
    function lauf() { clearTimeout(uhr); var n = 0; stand(0); (function weiter() { uhr = setTimeout(function () { stand(++n); if (n < 5) weiter(); }, n ? 1500 : 350); })(); }
    li.forEach(function (l, i) { $('button', l).addEventListener('click', function () { clearTimeout(uhr); stand(i + 1); }); });
    stand(5);
    if (reduce || !('IntersectionObserver' in window)) return;
    stand(0); neu.hidden = false; neu.addEventListener('click', lauf);
    var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { o.disconnect(); lauf(); } }, { threshold: .55 }); o.observe($('[data-bau]', box));
  })();

  // Startseite: Ausgangslage wählen
  (function () {
    var box = $('[data-lagen]'); if (!box) return;
    var tabs = $$('[role=tab]', box), pans = $$('[role=tabpanel]', box);
    function wahl(i, fokus) { tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; pans[k].classList.toggle('an', k === i); }); if (fokus) tabs[i].focus(); }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { wahl(i); });
      t.addEventListener('keydown', function (e) { var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); wahl((i + d + tabs.length) % tabs.length, true); } });
    });
    wahl(0);
  })();

  // Assistent: Kurz gefragt
  var kf = $('[data-kf]'), kfo = $('[data-kf-open]');
  if (kf) (function () {
  var REPLY = [
    'Das kenne ich. In Ihrem Kurs treffen Ihre Mitarbeitenden deshalb selbst Entscheidungen und sehen, was daraus folgt. <a href="beispielkurse.html">Probieren Sie einen Beispielkurs aus</a>.',
    'Dann übernehme ich so viel, wie Sie möchten, auf Wunsch auch das ganze Projekt. <a href="leistungen.html#unterstuetzung">So unterstütze ich Sie</a>.',
    'Dafür gibt es das fertige Programm „Führen mit KI“ für Ihre Führungskräfte. <a href="media/fuehren-mit-ki-programmuebersicht.pdf" target="_blank" rel="noopener">Programmübersicht als PDF öffnen</a>.',
    'Das ist ein guter Anfang. Aus Ihren Folien und Unterlagen entwickle ich einen Kurs mit Fällen und Übungen. <a href="leistungen.html#unterstuetzung">So unterstütze ich Sie</a>.'
  ];
  function openKf() { kf.hidden = false; kfo.hidden = true; }
  function closeKf() { kf.hidden = true; kfo.hidden = false; kfo.focus(); }
  kfo.addEventListener('click', function () { openKf(); var b = $('[data-kf-opts] button', kf); if (b && !$('[data-kf-opts]', kf).hidden) b.focus(); });
  $('[data-kf-close]', kf).addEventListener('click', closeKf);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !kf.hidden) closeKf(); });
  $('[data-kf-opts]', kf).addEventListener('click', function (e) {
    var b = e.target.closest('[data-kf]'); if (!b) return;
    var rp = $('[data-kf-reply]', kf); rp.innerHTML = REPLY[+b.dataset.kf]; rp.hidden = false; $('[data-kf-opts]', kf).hidden = true; rp.focus();
  });
  $('[data-kf-reply]', kf).addEventListener('click', function (e) { if (e.target.closest('a')) { kf.hidden = true; kfo.hidden = false; } });
  if ('IntersectionObserver' in window && $('.ruf')) new IntersectionObserver(function (es) { document.body.classList.toggle('kf-away', es[0].isIntersecting); }, { threshold: .15 }).observe($('.ruf'));
  // Neben dem großen Foto im Einstieg braucht es das kleine nicht
  if ('IntersectionObserver' in window && $('.start > img')) new IntersectionObserver(function (es) { document.body.classList.toggle('kf-hero', es[0].isIntersecting); }, { threshold: .2 }).observe($('.start > img'));
  var seen = false; try { seen = sessionStorage.getItem('kr-kf') === '1'; } catch (e) {}
  if (!seen) setTimeout(function () { if (kf.hidden) openKf(); try { sessionStorage.setItem('kr-kf', '1'); } catch (e) {} }, 9000);

  })();

  // Anfrage als Mail
  var form = $('[data-ask]');
  if (!form) return;
  var alt = $('[data-ask-alt]', form), mailText = '';
  $('[data-ask-copy]', form).addEventListener('click', function () {
    var st = $('[data-ask-status]', form), fail = function () { st.textContent = 'Kopieren hat nicht geklappt, bitte schreiben Sie mir direkt.'; };
    if (!navigator.clipboard) { fail(); return; }
    navigator.clipboard.writeText(mailText).then(function () { st.textContent = 'Kopiert'; }, fail);
  });
  $$('.choice button', form).forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); }); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var was = $$('.choice [aria-pressed=true]', form).map(function (b) { return b.textContent; }).join(', ') || 'noch offen';
    var body = 'Guten Tag Frau Rafai,\n\nich interessiere mich für: ' + was + '\nThema: ' + (form.thema.value || 'noch offen') + '\nZielgruppe und Umfang: ' + (form.gruppe.value || 'noch offen') + '\n\nBitte melden Sie sich für ein Erstgespräch.\n';
    mailText = body;
    location.href = window.__lastMail = 'mailto:kerstin.rafai@outlook.com?subject=' + encodeURIComponent('Anfrage: ' + (form.thema.value || was)) + '&body=' + encodeURIComponent(body);
    alt.hidden = false;
  });
})();
