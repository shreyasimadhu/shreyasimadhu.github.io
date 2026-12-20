(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var root = document.documentElement, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EMAIL = 'shreyasi16@gmail.com';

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
  var R = document.body.dataset.root || '', PAGES = { home: R + 'index.html', about: R + 'pages/about.html', skills: R + 'pages/skills.html', services: R + 'pages/services.html', projects: R + 'pages/projects.html', contact: R + 'pages/contact.html' };
  var L = { github: 'https://github.com/shreyasimadhu', facebook: 'https://www.facebook.com/spshampa.madhu.7', psbm: 'https://psbmlabs.github.io/', prothes: 'https://prothesbarai.github.io/', email: 'mailto:' + EMAIL };
  var PR = { fingerprint: 'fingerprint_scanner', bubble: 'bubble_shooter_game', tictactoe: 'tic_tac_toe', crud: 'curd_operation', watch: 'responsive_watches_website', login: 'responsive_login_form', dragdrop: 'drag_and_drop', header: 'responsive_header_with_annimation' };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var a = function (u, t) { return '<a href="' + u + '" target="_blank" rel="noopener">' + (t || u) + '</a>'; };
  var C = {
    help: function () { return '<span class="h">Commands</span>\n' + [['about', 'who I am'], ['skills', 'tools and technologies'], ['services', 'what I build for you'], ['family', 'the people behind me'], ['projects', 'live demos'], ['psbm', 'my studio, PSBM Labs'], ['contact', 'email and profiles'], ['open &lt;name&gt;', 'open a project or profile'], ['goto &lt;page&gt;', 'jump to a page'], ['theme', 'toggle dark and light'], ['py &lt;code&gt;', 'run Python in your browser'], ['hire', 'start a project'], ['clear / exit', '']].map(function (r) { return '  ' + r[0] + ' '.repeat(Math.max(1, 18 - r[0].replace(/&lt;|&gt;/g, '.').length)) + r[1]; }).join('\n') + '\n<span class="d">Tab completes, arrow keys browse history.</span>'; },
    about: function () { return 'Shreyasi Madhu (also Shreyasi Madhu Shampa, Shampa Madhu).\nFull-stack developer, WordPress expert and co-founder of PSBM Labs.\nClean, responsive websites, Django web apps and SEO.'; },
    whoami: function () { return 'shreyasi: full-stack web developer, founder at PSBM Labs'; },
    skills: function () { return 'HTML5  CSS3  Bootstrap  JavaScript  jQuery\nPython  Django  WordPress  SEO  UI/UX'; },
    services: function () { return 'Web design, web development (Django), WordPress, SEO,\ncreative design, bug fixing.'; },
    family: function () { return 'Husband      Prothes Barai (PSBM Labs co-founder)\nMother       Maya Rani Madhu\nFather       Subodh Madhu\nBrothers     Sajib Madhu, Sabuj Madhu\nIn-laws      Angkan, Shikha Rani Biswas, Dr. Prosanta Barai\nSee the full cards on ' + a(PAGES.about + '#family', 'the About page') + '.'; },
    journey: function () { return '2020         Web design journey begins\n2021-2023    Web development\n2022-now     WordPress developer\n2018-2024    BSc CSE, BSMRSTU\n2025-2026    Co-founded PSBM Labs'; },
    projects: function () { return '<span class="h">Live projects</span> (try "open bubble")\n  ' + Object.keys(PR).join('  '); },
    psbm: function () { return 'PSBM Labs, co-founded with Prothes Barai.\n' + a(L.psbm) + '\n' + a(L.prothes); },
    contact: function () { return 'Email     ' + a(L.email, EMAIL) + '\nGitHub    ' + a(L.github) + '\nFacebook  ' + a(L.facebook); },
    hire: function () { setTimeout(function () { location.href = L.email + '?subject=Project%20enquiry'; }, 400); return 'Opening your mail app ...'; },
    theme: function () { var t = root.dataset.theme === 'dark' ? 'light' : 'dark'; setTheme(t, true); return 'Theme: ' + t; },
    date: function () { return new Date().toString(); },
    sudo: function () { return '<span class="e">Nice try.</span> Use "hire" instead.'; },
    clear: function () { out.innerHTML = ''; },
    exit: function () { close(); },
    open: function (x) {
      var n = (x[0] || '').toLowerCase(); if (!n) return 'Usage: open &lt;name&gt;. Try: ' + Object.keys(PR).concat(Object.keys(L)).join(', ');
      var u = L[n] || (PR[n] && 'https://shreyasimadhu.github.io/' + PR[n] + '/'); if (!u) return '<span class="e">open: ' + esc(n) + ': not found</span>';
      if (n === 'email') location.href = u; else window.open(u, '_blank', 'noopener'); return 'Opening ' + esc(n) + ' ...';
    },
    goto: function (x) { var n = (x[0] || '').toLowerCase(); if (!PAGES[n]) return 'Usage: goto &lt;' + Object.keys(PAGES).join('|') + '&gt;'; location.href = PAGES[n]; return 'Going to ' + n + ' ...'; },
    py: function (x, raw) {
      var code = raw.replace(/^py\s*/i, ''); if (!code) return 'Usage: py print(2 + 2)';
      print('<span class="d">Loading Python (first run downloads ~10 MB) ...</span>');
      loadPy().then(function (py) { var buf = []; py.setStdout({ batched: function (s) { buf.push(s); } }); var r; try { r = py.runPython(code); } catch (err) { return print('<span class="e">' + esc(String(err.message).split('\n').slice(-2).join('\n')) + '</span>'); } if (r !== undefined) buf.push(String(r)); print(esc(buf.join('\n')) || '<span class="d">(no output)</span>'); }, function () { print('<span class="e">Could not load Python. Check your connection.</span>'); });
    }
  };
  C.ls = C.projects; C.cat = C.about; C.cd = C.goto; C.python = C.py; C.mail = C.hire; C.team = C.psbm;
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
