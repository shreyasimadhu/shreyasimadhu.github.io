(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var root = document.documentElement, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EMAIL = 'engr.shreyasimadhushampa@gmail.com', PHONE = '+8801870988995';

  /* Theme */
  var tb = $('#theme');
  function setTheme(t, save) {
    root.dataset.theme = t; if (tb) { tb.textContent = t === 'dark' ? '\u263E' : '\u2600'; tb.setAttribute('aria-label', 'Switch to ' + (t === 'dark' ? 'light' : 'dark') + ' mode'); }
    var m = $('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#060f22' : '#f5f8fd';
    if (save) try { localStorage.setItem('theme', t); } catch (e) {}
  }
  setTheme(root.dataset.theme || 'dark');
  if (tb) tb.addEventListener('click', function () { setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true); });
  var mb = $('#menu'), nav = $('#nav');
  if (mb) mb.addEventListener('click', function () { var o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });

  /* Constellation background */
  var cv = $('#bg');
  if (cv && !reduce) {
    var cx = cv.getContext('2d'), W, H, P = [], N = 48, on = true;
    var size = function () { W = cv.width = innerWidth; H = cv.height = innerHeight; };
    size(); addEventListener('resize', size);
    for (var i = 0; i < N; i++) P.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25 });
    document.addEventListener('visibilitychange', function () { on = !document.hidden; if (on) frame(); });
    (function frame() {
      if (!on) return;
      var c = getComputedStyle(root).getPropertyValue('--acc').trim() || '#1fd6b5';
      cx.clearRect(0, 0, W, H); cx.strokeStyle = c; cx.fillStyle = c;
      P.forEach(function (p, i) {
        p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        cx.globalAlpha = .5; cx.fillRect(p.x, p.y, 2, 2);
        for (var j = i + 1; j < N; j++) { var q = P[j], d = Math.hypot(p.x - q.x, p.y - q.y); if (d < 150) { cx.globalAlpha = (1 - d / 150) * .22; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(q.x, q.y); cx.stroke(); } }
      });
      requestAnimationFrame(frame);
    })();
  }

  /* Python (Pyodide), loaded only on first use */
  var PY = [
    'from urllib.parse import quote',
    'def compose(name, email, msg):',
    '    name, email, msg = name.strip(), email.strip(), msg.strip()',
    '    if len(name) < 2: return "ERR:Please enter your name."',
    '    if "@" not in email or "." not in email.split("@")[-1]: return "ERR:Please enter a valid email."',
    '    if len(msg) < 10: return "ERR:Write at least 10 characters."',
    '    body = f"Hi Shreyasi,\\n\\n{msg}\\n\\nFrom: {name} <{email}>"',
    '    return "mailto:' + EMAIL + '?subject=" + quote("Project enquiry from " + name) + "&body=" + quote(body)'
  ].join('\n');
  var pyP;
  function loadPy() {
    return pyP || (pyP = new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
      s.onload = function () { loadPyodide().then(function (py) { py.runPython(PY); ok(py); }, no); }; s.onerror = no; document.head.appendChild(s);
    }));
  }
  var pc = $('#pycode'); if (pc) pc.textContent = PY;
  var f = $('#form');
  if (f) f.addEventListener('submit', function (e) {
    e.preventDefault(); var m = $('#msg'), b = $('#send'), v = [f.name.value, f.email.value, f.message.value];
    m.className = 'msg'; m.textContent = 'Running Python in your browser (first run downloads ~10 MB)...'; b.disabled = true;
    loadPy().then(function (py) { return py.globals.get('compose')(v[0], v[1], v[2]); }).then(function (r) {
      if (r.indexOf('ERR:') === 0) { m.className = 'msg err'; m.textContent = r.slice(4); }
      else { m.className = 'msg ok'; m.textContent = 'Message ready. Opening your mail app...'; location.href = r; }
    }).catch(function () {
      m.className = 'msg err'; m.textContent = 'Python could not load, so I opened your mail app instead.'; location.href = 'mailto:' + EMAIL;
    }).then(function () { b.disabled = false; });
  });

  /* Terminal */
  var term = $('#term'), out = $('#out'), inp = $('#in'), last = null, hist = [], hi = 0;
  var R = document.body.dataset.root || '', PAGES = { home: R + 'index.html', about: R + 'pages/about.html', skills: R + 'pages/skills.html', services: R + 'pages/services.html', projects: R + 'pages/projects.html', blog: R + 'blog/', contact: R + 'pages/contact.html', qr: R + 'pages/contact.html#qr' };
  var L = { github: 'https://github.com/shreyasimadhu', facebook: 'https://www.facebook.com/shreyasi2.0', fbpage: 'https://www.facebook.com/shreyasi2.0', fbprofile: 'https://www.facebook.com/spshampa.madhu.7', psbm: 'https://psbmlabs.github.io/', prothes: 'https://prothesbarai.github.io/', email: 'mailto:' + EMAIL, phone: 'tel:' + PHONE };
  var POSTS = { 'basic-computer-skills': 'How to Learn Basic Computer Skills', 'problem-solving-skills': 'How to Gain Problem-Solving Skills', 'learn-programming': 'How to Learn Programming' };
  var PR = { fingerprint: 'fingerprint_scanner', bubble: 'bubble_shooter_game', tictactoe: 'tic_tac_toe', crud: 'curd_operation', watch: 'responsive_watches_website', login: 'responsive_login_form', dragdrop: 'drag_and_drop', header: 'responsive_header_with_annimation' };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var a = function (u, t) { return '<a href="' + u + '" target="_blank" rel="noopener">' + (t || u) + '</a>'; };
  var C = {
    help: function () { return '<span class="h">Commands</span>\n' + [['about', 'who I am'], ['skills', 'tools and technologies'], ['services', 'what I build for you'], ['family', 'the people behind me'], ['projects', 'live demos'], ['blog', 'articles I wrote'], ['qr', 'scan my contact QR'], ['psbm', 'my studio, PSBM Labs'], ['contact', 'email and profiles'], ['open &lt;name&gt;', 'open a project or profile'], ['goto &lt;page&gt;', 'jump to a page'], ['theme', 'toggle dark and light'], ['py &lt;code&gt;', 'run Python in your browser'], ['hire', 'start a project'], ['clear / exit', '']].map(function (r) { return '  ' + r[0] + ' '.repeat(Math.max(1, 18 - r[0].replace(/&lt;|&gt;/g, '.').length)) + r[1]; }).join('\n') + '\n<span class="d">Tab completes, arrow keys browse history.</span>'; },
    about: function () { return 'Shreyasi Madhu (also Shreyasi Madhu Shampa, Shampa Madhu).\nFull-stack web and mobile developer, WordPress expert and co-founder of PSBM Labs.\nWebsites, Django, PHP and Go back ends, Flutter apps, SEO and security testing.'; },
    whoami: function () { return 'shreyasi: full-stack web developer, founder at PSBM Labs'; },
    skills: function () { return 'HTML5  CSS3  Bootstrap  JavaScript  jQuery\nPython  Django  PHP  Go  Flutter  Dart\nWordPress  SEO  Cyber security  UI/UX'; },
    services: function () { return 'Web design, web development (Django, PHP, Go),\nFlutter mobile apps, WordPress, SEO, security testing,\ncreative design, bug fixing.'; },
    family: function () { return 'Husband      Prothes Barai (PSBM Labs co-founder)\nMother       Maya Rani Madhu\nFather       Subodh Madhu\nBrothers     Sajib Madhu, Sabuj Madhu\nIn-laws      Angkan, Shikha Rani Biswas, Dr. Prosanta Barai\nSee the full cards on ' + a(PAGES.about + '#family', 'the About page') + '.'; },
    journey: function () { return '2020         Web design journey begins\n2021-2023    Web development\n2022-now     WordPress developer\n2018-2024    BSc CSE, BSMRSTU\n2025-2026    Co-founded PSBM Labs'; },
    projects: function () { return '<span class="h">Live projects</span> (try "open bubble")\n  ' + Object.keys(PR).join('  '); },
    psbm: function () { return 'PSBM Labs, co-founded with Prothes Barai.\n' + a(L.psbm) + '\n' + a(L.prothes); },
    contact: function () { return 'Email     ' + a(L.email, EMAIL) + '\nPhone     ' + a(L.phone, '+880 1870-988995') + '\nGitHub    ' + a(L.github) + '\nFB page   ' + a(L.fbpage) + '\nFB profile ' + a(L.fbprofile) + '\nScan my QR codes on ' + a(PAGES.contact + '#qr', 'the Contact page') + '.'; },
    blog: function () { return '<span class="h">Blog</span>\n' + Object.keys(POSTS).map(function (k) { return '  ' + a(R + 'blog/' + k + '.html', POSTS[k]).replace(' target="_blank" rel="noopener"', ''); }).join('\n') + '\nAll articles: ' + a(PAGES.blog, 'blog').replace(' target="_blank" rel="noopener"', ''); },
    qr: function () { setTimeout(function () { location.href = PAGES.qr; }, 400); return 'Opening the QR codes ...'; },
    hire: function () { setTimeout(function () { location.href = L.email + '?subject=Project%20enquiry'; }, 400); return 'Opening your mail app ...'; },
    call: function () { setTimeout(function () { location.href = L.phone; }, 400); return 'Calling ' + PHONE + ' ...'; },
    theme: function () { var t = root.dataset.theme === 'dark' ? 'light' : 'dark'; setTheme(t, true); return 'Theme: ' + t; },
    date: function () { return new Date().toString(); },
    sudo: function () { return '<span class="e">Nice try.</span> Use "hire" instead.'; },
    clear: function () { out.innerHTML = ''; },
    exit: function () { close(); },
    open: function (x) {
      var n = (x[0] || '').toLowerCase(); if (!n) return 'Usage: open &lt;name&gt;. Try: ' + Object.keys(PR).concat(['github', 'fbpage', 'fbprofile', 'psbm', 'prothes', 'email', 'phone']).join(', ');
      var u = L[n] || (PR[n] && 'https://shreyasimadhu.github.io/' + PR[n] + '/'); if (!u) return '<span class="e">open: ' + esc(n) + ': not found</span>';
      if (n === 'email' || n === 'phone') location.href = u; else window.open(u, '_blank', 'noopener'); return 'Opening ' + esc(n) + ' ...';
    },
    goto: function (x) { var n = (x[0] || '').toLowerCase(); if (!PAGES[n]) return 'Usage: goto &lt;' + Object.keys(PAGES).join('|') + '&gt;'; location.href = PAGES[n]; return 'Going to ' + n + ' ...'; },
    py: function (x, raw) {
      var code = raw.replace(/^py\s*/i, ''); if (!code) return 'Usage: py print(2 + 2)';
      print('<span class="d">Loading Python (first run downloads ~10 MB) ...</span>');
      loadPy().then(function (py) { var buf = []; py.setStdout({ batched: function (s) { buf.push(s); } }); var r; try { r = py.runPython(code); } catch (err) { return print('<span class="e">' + esc(String(err.message).split('\n').slice(-2).join('\n')) + '</span>'); } if (r !== undefined) buf.push(String(r)); print(esc(buf.join('\n')) || '<span class="d">(no output)</span>'); }, function () { print('<span class="e">Could not load Python. Check your connection.</span>'); });
    }
  };
  C.articles = C.blog; C.contactqr = C.qr; C.ls = C.projects; C.cat = C.about; C.cd = C.goto; C.python = C.py; C.mail = C.hire; C.team = C.psbm;
  var names = Object.keys(C);
  function print(h) { var d = document.createElement('div'); d.innerHTML = h; out.appendChild(d); out.scrollTop = out.scrollHeight; }
  function run(l) {
    print('<em>$</em>' + esc(l)); l = l.trim(); if (!l) return; hist.push(l); hi = hist.length;
    var p = l.split(/\s+/), fn = C[p[0].toLowerCase()], r = fn ? fn(p.slice(1), l) : '<span class="e">' + esc(p[0]) + ': command not found.</span> Type "help".'; if (r) print(r);
  }
  function open() {
    if (!term) return; last = document.activeElement; term.hidden = false;
    if (!out.children.length) print('<span class="h">Welcome!</span> This is Shreyasi\'s interactive portfolio terminal.\nType <span class="cmd">help</span> or tap a command below. Tab autocompletes, the up arrow shows history.\nTry <span class="cmd">whoami</span>, <span class="cmd">projects</span>, <span class="cmd">family</span> or <span class="cmd">py print(2+2)</span>.\n');
    inp.focus(); var h = $('.fab span'); if (h) h.style.opacity = 0;
  }
  function close() { term.hidden = true; if (last && last.focus) last.focus(); }
  if (term) {
    $$('[data-term]').forEach(function (b) { b.addEventListener('click', function () { term.hidden ? open() : close(); }); });
    $('#close-term').addEventListener('click', close);
    term.addEventListener('click', function (e) { var c = e.target.closest('.cmd,.chipcmd'); if (c) { run(c.textContent); inp.focus(); } else if (!getSelection().toString()) inp.focus(); });
    document.addEventListener('keydown', function (e) {
      var t = e.target, ty = /INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.isContentEditable;
      if (e.key === '`' && !ty && !e.ctrlKey && !e.metaKey) { e.preventDefault(); term.hidden ? open() : close(); } else if (e.key === 'Escape' && !term.hidden) close();
    });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { run(inp.value); inp.value = ''; }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (hi > 0) inp.value = hist[--hi]; }
      else if (e.key === 'ArrowDown') { e.preventDefault(); inp.value = hi < hist.length - 1 ? hist[++hi] : (hi = hist.length, ''); }
      else if (e.key === 'Tab') { e.preventDefault(); var v = inp.value.toLowerCase(), m = v.indexOf(' ') < 0 ? names.filter(function (n) { return n.indexOf(v) === 0; }) : []; if (m.length === 1) inp.value = m[0] + ' '; else if (m.length > 1) print(m.join('  ')); }
    });
  }

  /* Family: seamless infinite horizontal slider (identical copies, wraps with no visible jump) */
  (function () {
    var w = $('#famwrap'); if (!w) return;
    var tr = $('.famtrack', w), set = tr && tr.firstElementChild, tg = $('#famtoggle');
    if (!set || reduce || !('IntersectionObserver' in window)) { if (tg) tg.hidden = true; return; }
    w.classList.add('live');
    var x = 0, sw = 0, last = 0, speed = 38, hover = false, focus = false, user = false, drag = false, vis = true, moved = 0, sx = 0, sp = 0, rid = 0, resume;
    function fill() {
      sw = set.getBoundingClientRect().width; if (!sw) return;
      var need = Math.ceil(w.clientWidth / sw) + 1;
      while (tr.children.length < need) {
        var c = set.cloneNode(true); c.setAttribute('aria-hidden', 'true');
        [].slice.call(c.querySelectorAll('a')).forEach(function (l) { l.tabIndex = -1; });
        tr.appendChild(c);
      }
    }
    function put() { x = ((x % sw) + sw) % sw; tr.style.transform = 'translate3d(' + (-x) + 'px,0,0)'; }
    function paused() { return user || hover || focus || drag || !vis || document.hidden; }
    function frame(t) {
      rid = 0; if (!last) last = t; var dt = Math.min(t - last, 64); last = t;
      if (!paused() && sw) { x += speed * dt / 1000; put(); }
      if (vis && !document.hidden) rid = requestAnimationFrame(frame);
    }
    function kick() { if (!rid) { last = 0; rid = requestAnimationFrame(frame); } }
    fill(); put(); addEventListener('resize', function () { var r = x / (sw || 1); fill(); x = r * sw; put(); });
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis) kick(); }).observe(w);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) kick(); });
    w.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
    w.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { hover = false; kick(); } });
    w.addEventListener('dragstart', function (e) { e.preventDefault(); });
    w.addEventListener('focusin', function () { focus = true; });
    w.addEventListener('focusout', function () { focus = false; kick(); });
    w.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button) return;
      drag = true; moved = 0; sx = e.clientX; sp = x; clearTimeout(resume);
    });
    addEventListener('pointermove', function (e) {
      if (!drag) return; var dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
      if (moved > 6) { w.classList.add('drag'); x = sp - dx; put(); }
    });
    function end(e) {
      if (!drag) return; drag = false; w.classList.remove('drag');
      resume = setTimeout(kick, 400); kick();
    }
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    w.addEventListener('click', function (e) { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
    w.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); x += e.deltaX; put(); } }, { passive: false });
    w.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { x += 296; put(); } else if (e.key === 'ArrowLeft') { x -= 296; put(); } });
    if (tg) tg.addEventListener('click', function () { user = !user; tg.textContent = user ? 'Play motion' : 'Pause motion'; tg.setAttribute('aria-pressed', user); kick(); });
    kick();
  })();


  /* Typed role text (home) */
  (function () {
    var el = $('#typed'); if (!el || reduce) return;
    var W = el.dataset.words.split('|'), wi = 0, ci = W[0].length, del = false;
    el.textContent = W[0];
    function tick() {
      var w = W[wi], d = 70;
      if (!del) { ci++; el.textContent = w.slice(0, ci); if (ci >= w.length) { del = true; d = 1700; } }
      else { ci--; el.textContent = w.slice(0, ci); d = 32; if (ci <= 0) { del = false; wi = (wi + 1) % W.length; d = 320; } }
      setTimeout(tick, d);
    }
    setTimeout(tick, 1800);
  })();
  /* Skill rings: animate and count up when visible */
  (function () {
    var rs = $$('.ring'); if (!rs.length) return;
    function go(r) {
      var p = +r.dataset.p, g = r.querySelector('.rg'), b = r.querySelector('b'); g.style.setProperty('--p', p); r.classList.add('on');
      if (reduce) { b.textContent = p; return; }
      var t0 = performance.now(); (function s(t) { var k = Math.min((t - t0) / 1500, 1); b.textContent = Math.round(p * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(s); })(t0);
    }
    if (!('IntersectionObserver' in window)) { rs.forEach(go); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { go(e.target); io.unobserve(e.target); } }); }, { threshold: .35 });
    rs.forEach(function (r) { io.observe(r); });
  })();
  /* Spotlight cards follow the pointer */
  $$('.sp').forEach(function (c) { c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); }); });

  /* Click burst: a ring plus dots that swirl outward */
  document.addEventListener('pointerdown', function (e) {
    if (reduce || e.target.closest('input,textarea,.term')) return;
    var cs = ['#1fd6b5', '#8b7bff', '#ffb86b', '#ff5d56'], n = 14, x = e.clientX, y = e.clientY;
    var ring = document.createElement('i'); ring.className = 'bring'; ring.style.left = x + 'px'; ring.style.top = y + 'px'; document.body.appendChild(ring);
    ring.animate([{ transform: 'translate(-50%,-50%) scale(.15)', opacity: .9 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = function () { ring.remove(); };
    for (var i = 0; i < n; i++) {
      var p = document.createElement('i'), a = i / n * 6.283 + Math.random() * .4, w = a + 1.1, d = 38 + Math.random() * 46, z = 3 + Math.random() * 4;
      p.className = 'bdot'; p.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + z + 'px;height:' + z + 'px;background:' + cs[i % 4]; document.body.appendChild(p);
      var at = function (g, k) { return 'translate(calc(-50% + ' + Math.cos(g) * d * k + 'px),calc(-50% + ' + Math.sin(g) * d * k + 'px))'; };
      p.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: at(a, .55), opacity: 1, offset: .4 }, { transform: at(w, 1) + ' scale(.3)', opacity: 0 }], { duration: 700 + Math.random() * 300, easing: 'ease-out' }).onfinish = (function (q) { return function () { q.remove(); }; })(p);
    }
  });
  /* Click ripple */
  document.addEventListener('pointerdown', function (e) {
    var t = e.target.closest('.btn,.card,.ib,.fab button,.chipcmd'); if (!t) return;
    var r = t.getBoundingClientRect(), s = document.createElement('span'), d = Math.max(r.width, r.height) * 2;
    s.className = 'rip'; s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
    t.appendChild(s); setTimeout(function () { s.remove(); }, 650);
  });
})();
