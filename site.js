(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) document.documentElement.classList.add('fx');
  // Frühere Sprungadressen der einen langen Seite (…/#kurse) führen auf die eigene Seite der Rubrik
  var OLD = { '#angebot': 'angebot.html', '#kurse': 'beispielkurse.html', '#unterstuetzung': 'unterstuetzung.html', '#videos': 'beispielkurse.html#videos', '#ueber-mich': 'ueber-mich.html', '#ablauf': 'unterstuetzung.html#ablauf', '#kontakt': 'ueber-mich.html#kontakt' };
  if (OLD[location.hash] && !document.getElementById(location.hash.slice(1))) { location.replace(OLD[location.hash]); return; }

  // Kopfleiste bekommt beim Scrollen einen Grund, Foto bewegt sich leicht
  var top = $('[data-top]'), pic = $('[data-parallax]');
  var mb = $('[data-menu]'), ml = $('[data-menu-label]');
  function menu(open) { top.classList.toggle('open', open); mb.setAttribute('aria-expanded', open ? 'true' : 'false'); ml.textContent = open ? 'Schließen' : 'Menü'; }
  mb.addEventListener('click', function () { menu(!top.classList.contains('open')); });
  $$('#hauptnav a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && top.classList.contains('open')) { menu(false); mb.focus(); } });
  window.matchMedia('(min-width: 901px)').addEventListener('change', function (m) { if (m.matches) menu(false); });
  function onScroll() {
    var y = window.scrollY;
    top.classList.toggle('solid', y > 40 || document.body.classList.contains('sub'));
    if (pic && !reduce && y < 1200) pic.style.setProperty('--py', (-y * 0.06) + 'px');
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Überschriften in Wörter teilen, damit sie nacheinander aufsteigen; nur reiner Text
  $$('.split h1, .split h2, .try-intro h2, .band h2, #h-about, #h-kontakt').forEach(function (h) {
    if (h.children.length) return;
    var words = h.textContent.trim().split(/[ \n]+/); h.textContent = '';
    words.forEach(function (t, i) {
      var o = document.createElement('span'), n = document.createElement('span');
      o.className = 'w'; n.textContent = t; n.style.setProperty('--n', i); o.appendChild(n);
      if (i) h.appendChild(document.createTextNode(' ')); h.appendChild(o);
    });
    if (!h.closest('.rv') || h.classList.contains('rv')) h.classList.add('rv', 'w-h');
  });
  $$('.row-list, .try-opts').forEach(function (l) { $$('li, button', l).forEach(function (x, i) { x.style.setProperty('--n', i); }); });

  // Einblenden und kurze Clips nur im sichtbaren Bereich
  var clips = $$('video[data-auto]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .12 });
    $$('.rv').forEach(function (el) { io.observe(el); });
    if (!reduce) {
      var vo = new IntersectionObserver(function (es) { es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }); }, { threshold: .35 });
      clips.forEach(function (v) { vo.observe(v); });
    } else clips.forEach(function (v) { v.controls = true; });
  } else { $$('.rv').forEach(function (el) { el.classList.add('in'); }); }

  // Showreel
  var reel = $('[data-reel]'), rp = $('[data-reel-play]');
  if (reel && rp) rp.addEventListener('click', function () { rp.hidden = true; reel.controls = true; var p = reel.play(); if (p && p.catch) p.catch(function () {}); reel.focus(); });
  $$('[data-reel-t]').forEach(function (b) { b.addEventListener('click', function () {
    if (!reel) return;
    rp.hidden = true; reel.controls = true;
    var t = +b.dataset.reelT, go = function () { reel.currentTime = t; var p = reel.play(); if (p && p.catch) p.catch(function () {}); };
    if (reel.readyState > 0) go(); else { reel.addEventListener('loadedmetadata', go, { once: true }); reel.load(); }
  }); });

  // Startseite: Kurse im Wechsel, die Vorschau folgt dem Zeiger
  (function () {
    var box = $('[data-show]'); if (!box) return;
    var items = $$('.show-list li', box), stage = $('[data-show-stage]', box), sets = [$$('.show-pics img', box), $$('.show-phone img', box)];
    var cur = 0, timer = null, stopped = false;
    function go(i) {
      if (i === cur) return;
      sets.forEach(function (a) { a.forEach(function (x) { x.classList.remove('on', 'prev'); }); a[cur].classList.add('prev'); a[i].classList.add('on'); });
      items[cur].classList.remove('on'); items[i].classList.add('on'); cur = i;
    }
    function stop() { stopped = true; clearInterval(timer); timer = null; box.classList.remove('auto'); }
    items.forEach(function (li, i) {
      var a = $('a', li);
      a.addEventListener('mouseenter', function () { stop(); go(i); });
      a.addEventListener('focus', function () { stop(); go(i); });
    });
    stage.addEventListener('click', function () { location.href = $('a', items[cur]).href; });
    if (reduce) return;
    stage.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      stage.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 7).toFixed(2) + 'deg');
      stage.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 5).toFixed(2) + 'deg');
    });
    stage.addEventListener('pointerleave', function () { stage.style.removeProperty('--ry'); stage.style.removeProperty('--rx'); });
    if (!('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (es) {
      if (stopped) return;
      if (es[0].isIntersecting && !timer) { box.classList.add('auto'); timer = setInterval(function () { go((cur + 1) % items.length); }, 5000); }
      else if (!es[0].isIntersecting && timer) { clearInterval(timer); timer = null; box.classList.remove('auto'); }
    }, { threshold: .45 }).observe(box);
  })();

  // Zahlen zählen einmal hoch
  if (!reduce && 'IntersectionObserver' in window) $$('[data-count]').forEach(function (el) {
    var n = +el.dataset.count; el.textContent = '0';
    new IntersectionObserver(function (es, o) {
      if (!es[0].isIntersecting) return; o.disconnect();
      var t0 = null;
      requestAnimationFrame(function f(t) { if (t0 === null) t0 = t; var p = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); });
    }, { threshold: .6 }).observe(el);
  });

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
  $('[data-start]').addEventListener('click', function () { pick(cur, false); });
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

  // Kleine Übung auf der Startseite, Szene aus dem Kurs „Feedback, das ankommt“
  (function () {
    var box = $('[data-try]'); if (!box) return;
    var opts = $('[data-try-opts]', box), res = $('[data-try-res]', box), btns = $$('button', opts);
    var svg = $('svg', opts), base = $('.base', svg), on = $('.on', svg), cur = -1, timer;
    var OUT = [
      ['Dominant? Ich hab nur meine Punkte gemacht. Sie hätte ja was sagen können.', '„Dominant“ ist ein Urteil, und Jonas verteidigt sich sofort. Besser ist es, ihm zu beschreiben, was Sie gesehen haben.'],
      ['Oh. Das war mir gar nicht klar. Ich wollte nur schnell meinen Punkt loswerden.', 'Sie haben beschrieben, was passiert ist, und Jonas denkt darüber nach. Jetzt können Sie mit ihm besprechen, wie er auf Lisa zugeht.'],
      ['Okay, dann bin ich beruhigt.', 'Damit ist das Thema vom Tisch, und in der nächsten Besprechung passiert es wieder.']
    ];
    function y(i) { return btns[i].offsetTop + btns[i].offsetHeight / 2; }
    function lines() {
      base.setAttribute('d', 'M9 0V' + y(btns.length - 1) + btns.map(function (b, i) { return 'M9 ' + y(i) + 'H36'; }).join(''));
      if (cur > -1) on.setAttribute('d', 'M9 0V' + y(cur) + 'H36');
    }
    lines(); window.addEventListener('resize', lines);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(lines);
    btns.forEach(function (b, i) { b.addEventListener('click', function () {
      cur = i; btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      lines(); on.classList.remove('go'); void on.getBoundingClientRect(); on.classList.add('go');
      clearTimeout(timer); res.innerHTML = '<div class="try-msg"><b>Jonas</b><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span></div>';
      timer = setTimeout(function () { res.innerHTML = '<div class="try-msg"><b>Jonas</b><p>' + OUT[i][0] + '</p></div><p class="why">' + OUT[i][1] + '</p>'; }, reduce ? 0 : 1100);
    }); });
  })();

  // Assistent: Kurz gefragt
  var kf = $('[data-kf]'), kfo = $('[data-kf-open]');
  var REPLY = [
    'Das kenne ich. In Ihrem Kurs treffen Ihre Mitarbeitenden deshalb selbst Entscheidungen und sehen, was daraus folgt. <a href="beispielkurse.html">Probieren Sie einen Beispielkurs aus</a>.',
    'Dann übernehme ich so viel, wie Sie möchten, auf Wunsch auch das ganze Projekt. <a href="unterstuetzung.html">So unterstütze ich Sie</a>.',
    'Dafür gibt es das fertige Programm „Führen mit KI“ für Ihre Führungskräfte. <a href="media/fuehren-mit-ki-programmuebersicht.pdf" target="_blank" rel="noopener">Programmübersicht als PDF öffnen</a>.',
    'Das ist ein guter Anfang. Aus Ihren Folien und Unterlagen entwickle ich einen Kurs mit Fällen und Übungen. <a href="unterstuetzung.html">So unterstütze ich Sie</a>.'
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
  var prog = $('[data-progress]');
  if (prog) {
    if (reduce || !('IntersectionObserver' in window)) prog.classList.add('go');
    else { var po = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { prog.classList.add('go'); po.disconnect(); } }, { threshold: .4 }); po.observe(prog); }
  }
  if ('IntersectionObserver' in window && $('#kontakt')) new IntersectionObserver(function (es) { document.body.classList.toggle('kf-away', es[0].isIntersecting); }, { threshold: .15 }).observe($('#kontakt'));
  var seen = false; try { seen = sessionStorage.getItem('kr-kf') === '1'; } catch (e) {}
  if (!seen) setTimeout(function () { if (kf.hidden) openKf(); try { sessionStorage.setItem('kr-kf', '1'); } catch (e) {} }, 9000);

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
