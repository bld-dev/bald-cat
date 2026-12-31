/* catmix.js - scheda Mixer di bald cat: tracce sovrapposte, ognuna col suo volume e il suo punto di inizio.
   Traccia = suono (js/catcore.js) + { vol: 0-1.5, inizio: campioni, muto }. Si sposta trascinando la sua onda. */
(function (w, d) {
    'use strict';
    var $ = function (x) { return d.getElementById(x); }, SR = 48000, pos = 0, COL = ['#4db2ff', '#2ee59d', '#ff9f43', '#c47dff', '#ffd60a', '#ff7a90'];
    function T() { return Cat.S.mix; }
    function fine() { return T().reduce(function (m, t) { return Math.max(m, t.inizio + t.n); }, 0); }
    function scala() { return Math.max(fine() * 1.08, 5 * SR); }
    function vol(t) { return t.muto ? 0 : t.vol; }

    function aggiungi(s) { if (!s) return; Cat.S.mix = T().concat([Object.assign({}, s, { vol: 1, inizio: 0, muto: false })]); Cat.salva(); mostra(); }
    function disegna() {
        var S = scala(); d.querySelectorAll('#tracce .tr').forEach(function (el, i) {
            var t = T()[i], cv = el.querySelector('canvas'), r = cv.getBoundingClientRect(), k = w.devicePixelRatio || 1; if (!t || !r.width) return;
            cv.width = Math.round(r.width * k); cv.height = Math.round(r.height * k); var g = cv.getContext('2d'), W = cv.width, H = cv.height;
            var a = t.inizio / S * W, L = Math.max(2, t.n / S * W), n = Math.max(1, Math.round(L)), f = Cat.forma(t, 0, t.n, n), c = COL[i % COL.length];
            g.globalAlpha = t.muto ? .25 : 1; g.fillStyle = c + '26'; g.beginPath(); g.roundRect(a, 0, L, H, 6 * k); g.fill(); g.fillStyle = c;
            for (var x = 0; x < n; x++) { var y0 = H / 2 - Math.min(1, f[2 * x + 1] * t.vol) * H * .46, y1 = H / 2 - Math.max(-1, f[2 * x] * t.vol) * H * .46; g.fillRect(a + x, y0, 1, Math.max(k, y1 - y0)); }
        });
        cursore();
    }
    function cursore() { var q = Math.min(1, pos / scala()) * 100; d.querySelectorAll('#tracce .cur').forEach(function (e) { e.style.left = q + '%'; }); $('mxTempo').textContent = Cat.tempo(pos, false) + ' / ' + Cat.tempo(fine(), false); }
    function tasti() { var v = !T().length; $('mxVuoto').hidden = !v; $('mxSotto').hidden = v; $('mxPlay').classList.toggle('attivo', CatPlayer.attivo()); $('mxPlay').setAttribute('aria-label', CatPlayer.attivo() ? 'Pausa' : 'Ascolta'); }

    function mostra() {
        var box = $('tracce'); box.innerHTML = ''; pos = Math.min(pos, fine());
        T().forEach(function (t, i) {
            var el = d.createElement('div'); el.className = 'tr'; el.style.setProperty('--c', COL[i % COL.length]);
            el.innerHTML = '<div class="tr-a"><b></b><button type="button" class="btn mini tr-i"></button><button type="button" class="btn mini tr-m">Muto</button><button type="button" class="btn mini tr-x">×</button></div>' +
                '<div class="tr-o" data-swipe-proprio><canvas></canvas><i class="cur"></i></div><label class="tr-v"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500 v5 h3.500 L12 18.500 v-13 L7.500 9.500 Z M15.500 9 a4 4 0 0 1 0 6 M18 6.500 a8 8 0 0 1 0 11"/></svg><input type="range" min="0" max="150" step="1"><span></span></label>';
            el.querySelector('b').textContent = t.nome;
            var m = el.querySelector('.tr-m'), v = el.querySelector('input'), s = el.querySelector('span'), q = el.querySelector('.tr-i'), x = el.querySelector('.tr-x');
            q.textContent = 'da ' + Cat.tempo(t.inizio); q.setAttribute('aria-label', 'Punto di inizio di ' + t.nome); x.setAttribute('aria-label', 'Togli ' + t.nome); v.setAttribute('aria-label', 'Volume di ' + t.nome);
            v.value = Math.round(t.vol * 100); s.textContent = v.value + '%'; m.setAttribute('aria-pressed', t.muto); m.classList.toggle('on', t.muto);
            v.addEventListener('input', function () { t.vol = v.value / 100; s.textContent = v.value + '%'; CatPlayer.volume(i, vol(t)); disegna(); });
            v.addEventListener('change', function () { Cat.salva(); });
            m.addEventListener('click', function () { t.muto = !t.muto; m.setAttribute('aria-pressed', t.muto); m.classList.toggle('on', t.muto); CatPlayer.volume(i, vol(t)); Cat.salva(); disegna(); });
            x.addEventListener('click', async function () { if (!(await Cat.chiedi('Togli la traccia', 'Vuoi togliere "' + t.nome + '" dal Mixer?', 'Togli'))) return; ferma(); Cat.S.mix = T().filter(function (z) { return z !== t; }); Cat.salva(); mostra(); });
            q.addEventListener('click', async function () { var n = await Cat.chiediTempo('Inizio di ' + t.nome, t.inizio, 3600 * SR); if (n === null) return; t.inizio = n; dopo(); });
            function dopo() { q.textContent = 'da ' + Cat.tempo(t.inizio); Cat.salva(); disegna(); if (CatPlayer.attivo()) suona(); }      /* continua dal punto in cui era */
            var o = el.querySelector('.tr-o'), da = null;
            o.addEventListener('pointerdown', function (e) { if (Cat.inCambio()) return; o.setPointerCapture(e.pointerId); da = { x: e.clientX, i: t.inizio, s: scala() / o.clientWidth, m: false }; });
            o.addEventListener('pointermove', function (e) { if (!da) return; var dx = e.clientX - da.x; if (!da.m && Math.abs(dx) < 7) return; da.m = true; t.inizio = Math.max(0, Math.round((da.i + dx * da.s) / 48) * 48); q.textContent = 'da ' + Cat.tempo(t.inizio); disegna(); });
            o.addEventListener('pointerup', function (e) {
                if (!da) return; if (da.m) dopo(); else { pos = Math.max(0, Math.min(fine(), Math.round((e.clientX - o.getBoundingClientRect().left) * da.s))); if (CatPlayer.attivo()) suona(); cursore(); } da = null;
            });
            o.addEventListener('pointercancel', function () { if (da) { t.inizio = da.i; da = null; disegna(); } });
            box.appendChild(el);
        });
        tasti(); disegna();
    }
    function ferma() { CatPlayer.ferma(); tasti(); }
    function suona() {
        var f = fine(); if (pos >= f - 100) pos = 0;
        CatPlayer.suona({ tracce: T().map(function (t) { return { leggi: function (a, z) { return Cat.leggi(t, a, z); }, n: t.n, inizio: t.inizio, vol: vol(t) }; }), da: pos, a: f, posto: function (p) { pos = p; cursore(); }, fine: function () { pos = 0; cursore(); tasti(); } }).then(tasti);
    }

    /* unisce tutte le tracce in un suono solo; se la somma supera il massimo il volume scende quanto basta */
    function unisci() {
        return Cat.lavoro('Creo il mix', async function (avanza, via) {
            var f = fine(), tr = T().filter(function (t) { return vol(t) > 0; }), nc = tr.some(function (t) { return t.nc > 1; }) ? 2 : 1, P = 480000, p, g = 1, m = 0, R;
            if (!tr.length || !f) throw new Error('tutte le tracce sono mute');
            function tratto(p) {
                var n = Math.min(P, f - p), o = []; for (var c = 0; c < nc; c++) o.push(new Float32Array(n));
                tr.forEach(function (t) { if (p + n <= t.inizio || p >= t.inizio + t.n) return; var x = Cat.leggi(t, p - t.inizio, p - t.inizio + n, nc), v = vol(t); for (var c = 0; c < nc; c++) for (var i = 0; i < n; i++) o[c][i] += x[c][i] * v; });
                return o;
            }
            for (p = 0; p < f; p += P) { tratto(p).forEach(function (x) { for (var i = 0; i < x.length; i++) { var a = Math.abs(x[i]); if (a > m) m = a; } }); avanza(p / f / 2); await new Promise(function (r) { setTimeout(r); }); if (via()) return null; }
            if (m > .989) g = .989 / m;
            R = new Cat.Raccolta(nc);
            for (p = 0; p < f; p += P) { var o = tratto(p); if (g !== 1) o.forEach(function (x) { for (var i = 0; i < x.length; i++) x[i] *= g; }); R.metti(o); avanza(.5 + p / f / 2); await new Promise(function (r) { setTimeout(r); }); if (via()) { Cat.libera(R.fine()); return null; } }
            if (g < 1) Cat.avviso('Volume del mix abbassato di ' + (-20 * Math.log10(g)).toFixed(1).replace('.', Cat.sep) + ' dB per non distorcere.');
            return Cat.suono('Mix', R.fine());
        });
    }
    $('mxPlay').addEventListener('click', function () { if (CatPlayer.attivo()) ferma(); else suona(); });
    $('mxInizio').addEventListener('click', function () { pos = 0; if (CatPlayer.attivo()) suona(); cursore(); });
    function nuova() { Cat.scegliFile(true, function (l) { ferma(); l.forEach(aggiungi); }); }
    function daModifica() { if (!Cat.S.doc) { Cat.avviso('In Modifica non c\'è nessun file aperto.'); return; } ferma(); aggiungi(Cat.S.doc); }
    d.querySelectorAll('[data-mx="file"]').forEach(function (b) { b.addEventListener('click', nuova); });
    d.querySelectorAll('[data-mx="doc"]').forEach(function (b) { b.addEventListener('click', daModifica); });
    $('mxModifica').addEventListener('click', async function () { ferma(); var s = await unisci(); if (s) { Cat.metti(s); Cat.scheda('modifica'); } });
    $('mxSalva').addEventListener('click', async function () { ferma(); var s = await unisci(); if (s) { await Cat.salvaFile(s, 0, s.n); Cat.libera(s.pezzi); } });
    w.addEventListener('resize', function () { if (d.body.dataset.scheda === 'mixer') disegna(); });
    w.CatMix = { aggiungi: aggiungi, entra: function () { mostra(); }, esci: ferma };
})(window, document);
