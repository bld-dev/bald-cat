/* catplayer.js - riproduzione di bald cat: prepara l'audio a pezzetti di mezzo secondo, senza stacchi.
   CatPlayer.suona({ tracce: [{ leggi(a, z) -> [Float32Array], n, inizio, vol }], da, a, giro, posto(p), fine() })
     posizioni in campioni; giro = ripete da "da" ad "a"; "vol" si puo' cambiare durante l'ascolto con volume(i, v) */
(function (w) {
    'use strict';
    var SR = 48000, PZ = 24000, ctx = null, ora = null;
    function contesto() {
        if (!ctx) { var AC = w.AudioContext || w.webkitAudioContext; ctx = new AC({ sampleRate: SR, latencyHint: 'playback' }); }
        if (ctx.state !== 'running') ctx.resume();
        return ctx;
    }
    function ferma() {
        if (!ora) return; var o = ora; ora = null; clearInterval(o.t); cancelAnimationFrame(o.r);
        o.out.gain.setTargetAtTime(0, ctx.currentTime, .006);
        setTimeout(function () { o.src.forEach(function (s) { try { s.stop(); } catch (e) {} }); o.out.disconnect(); }, 50);
    }
    /* punto del suono dopo "k" campioni dall'avvio */
    function punto(o, k) { var L = o.a - o.da0, p = o.da + k; return o.giro && p >= o.a ? o.da0 + (p - o.da0) % L : p; }
    async function suona(o) {
        ferma(); var c = contesto(); await c.resume();
        o.da0 = o.giro ? (o.giroDa === undefined ? o.da : o.giroDa) : o.da;
        o.src = new Set(); o.k = 0; o.out = c.createGain(); o.out.connect(c.destination);
        o.g = o.tracce.map(function (t) { var g = c.createGain(); g.gain.value = t.vol === undefined ? 1 : t.vol; g.connect(o.out); return g; });
        o.t0 = Math.ceil((c.currentTime + .08) * SR); ora = o;
        function riempi() {
            if (ora !== o) return;
            while ((o.t0 + o.k) / SR < c.currentTime + 2.5) {
                var p = punto(o, o.k), q = Math.min(PZ, o.a - p); if (q <= 0) { o.tutto = true; break; }
                o.tracce.forEach(function (t, i) {
                    var x = p - (t.inizio || 0); if (x + q <= 0 || x >= t.n) return;
                    var ch = t.leggi(x, x + q), b = c.createBuffer(ch.length, q, SR), s = c.createBufferSource();
                    ch.forEach(function (y, n) { b.copyToChannel(y, n); }); s.buffer = b; s.connect(o.g[i]); s.start((o.t0 + o.k) / SR); o.src.add(s); s.onended = function () { o.src.delete(s); };
                });
                o.k += q;
            }
        }
        function guarda() {
            if (ora !== o) return;
            var k = Math.max(0, Math.round((c.currentTime - (c.outputLatency || 0)) * SR) - o.t0);
            if (o.tutto && k >= o.k) { ferma(); if (o.fine) o.fine(); return; }
            if (o.posto) o.posto(punto(o, Math.min(k, o.k)));
            o.r = requestAnimationFrame(guarda);
        }
        riempi(); o.t = setInterval(function () { riempi(); if (document.hidden && o.tutto && Math.round(c.currentTime * SR) - o.t0 >= o.k) { ferma(); if (o.fine) o.fine(); } }, 250); guarda();
    }
    /* ---------- prova di un effetto ----------
       Il brano scorre tutto e l'effetto si calcola mentre suona. Quando cambia un valore parte una TRATTA nuova dal punto in cui si e'
       arrivati, con 30 ms di passaggio dolce dalla vecchia: il brano non si ferma e non riparte. Alla fine ricomincia da capo.
       prova({ leggi(a, z), n, nc, da, errore(e) }) -> { via(), pausa(), suona(), cambia(nome, p), chiudi() } */
    function prova(o) {
        var c = contesto(), tratte = [], u0 = Math.max(0, Math.round(o.da || 0)), attiva = false, viva = true, fx = null, nuovo = false, AV = .3, sveglia = null;
        function dorme(ms) { return new Promise(function (s) { var t = setTimeout(s, ms); sveglia = function () { clearTimeout(t); s(); }; }); }
        /* punto del brano (in campioni) all'istante t; null = non sta suonando */
        function punto(t) { for (var i = tratte.length - 1; i >= 0; i--) { var x = tratte[i]; if (x.t !== null && x.t <= t) return Math.min(o.n, x.u + (t - x.t) * SR / x.r); } return tratte.length && tratte[0].t !== null ? tratte[0].u : null; }
        function spegni(x, t) { var g = x.g.gain; g.cancelScheduledValues(t); g.setValueAtTime(1, t); g.linearRampToValueAtTime(0, t + .03); x.src.forEach(function (s) { try { s.stop(t + .04); } catch (e) {} }); setTimeout(function () { x.g.disconnect(); }, Math.max(0, t - c.currentTime) * 1000 + 200); }
        function suonaPezzo(x, ch) {
            var n = ch[0].length; if (!n) return;
            if (x.butta) { var k = Math.min(x.butta, n); x.butta -= k; if (k === n) return; ch = ch.map(function (y) { return y.subarray(k); }); n -= k; }
            if (x.t === null) x.t = Math.ceil((c.currentTime + .1) * SR) / SR;                     /* primo avvio */
            if (!x.partita) {
                var min = c.currentTime + .03, salta = Math.max(0, Math.ceil((min - x.t) * SR) - x.k);      /* se il calcolo e' in ritardo si entra piu' avanti, sempre a tempo */
                if (salta >= n) { x.k += n; return; }
                if (salta) { ch = ch.map(function (y) { return y.subarray(salta); }); n -= salta; x.k += salta; }
                x.partita = true; var T = x.T = x.t + x.k / SR;
                if (x.cambio) { tratte = tratte.filter(function (y) { if (y === x) return true; spegni(y, T); return false; }); x.g.gain.setValueAtTime(0, T); x.g.gain.linearRampToValueAtTime(1, T + .03); }
            }
            var b = c.createBuffer(ch.length, n, SR), s = c.createBufferSource(); ch.forEach(function (y, i) { b.copyToChannel(y, i); });
            s.buffer = b; s.connect(x.g); s.start(x.t + x.k / SR); x.src.add(s); s.onended = function () { x.src.delete(s); }; x.k += n;
        }
        async function tratta(u, t, cambio) {
            var f = fx, pre = cambio || t === null ? Math.min(u, SR / 2) : 0, r = CatFx.info(f[0], f[1]).durata, g = c.createGain(); g.connect(c.destination);
            var x = { u: u, t: t, r: r, k: 0, g: g, src: new Set(), butta: Math.round(pre * r), q: u - pre, cambio: cambio, partita: false, finita: false };
            await Cat.fxVivo.apri(f[0], f[1], o.nc); tratte.push(x); return x;
        }
        async function lavora() {
            var x = null;
            while (viva && attiva) {
                if (nuovo || !x) {
                    nuovo = false; var t = Math.max(c.currentTime + AV, x && x.T ? x.T + .07 : 0),      /* mai due passaggi uno sull'altro */
                         p = x ? punto(t) : null;
                    if (x && !x.partita && x.cambio) { x.g.disconnect(); tratte = tratte.filter(function (y) { return y !== x; }); p = punto(t); }
                    x = p === null ? await tratta(u0, null, false) : await tratta(Math.min(o.n - 1, Math.round(p)), t, true);
                    continue;
                }
                if (x.finita) { var fineT = x.t + x.k / SR; tratte = tratte.filter(function (y) { return y === x || y.src.size; }); x = await tratta(0, fineT, false); continue; }
                if (x.partita && x.t + x.k / SR - c.currentTime > 1.6) { await dorme(60); continue; }
                var z = Math.min(o.n, x.q + 12000), ch = await Cat.fxVivo.passa(o.leggi(x.q, z)); if (!viva || !attiva) break;
                x.q = z; suonaPezzo(x, ch);
                if (z >= o.n) { var ult = await Cat.fxVivo.chiudi(); if (!viva || !attiva) break; if (ult) suonaPezzo(x, ult); x.finita = true; if (x.t === null || !x.partita) { x.t = x.t === null ? c.currentTime + .1 : Math.max(x.t, c.currentTime + .05); } }
            }
        }
        var corsa = Promise.resolve();
        function ferma() { attiva = false; if (sveglia) sveglia(); var p = punto(c.currentTime - (c.outputLatency || 0)); if (p !== null) u0 = p >= o.n - 100 ? 0 : Math.round(p); tratte.forEach(function (x) { spegni(x, c.currentTime); }); tratte = []; }
        return {
            via: function () { if (attiva) return; ora && CatPlayer.ferma(); contesto(); attiva = true; nuovo = false; corsa = corsa.then(function () { return Cat.inTurno(lavora); }).catch(function (e) { if (viva) { ferma(); if (o.errore) o.errore(e); } }); },
            pausa: ferma, suona: function () { return attiva; },
            cambia: function (nome, p) { fx = [nome, p]; nuovo = true; if (sveglia) sveglia(); },
            chiudi: function () { if (attiva) ferma(); viva = false; return corsa; },
            punto: function () { var p = attiva ? punto(c.currentTime) : u0; return p === null ? u0 : p; }, uscite: function () { return tratte.map(function (x) { return x.g; }); }
        };
    }
    w.CatPlayer = { prova: function (o) { return (w.CatPlayer.ultima = prova(o)); }, suona: suona, ferma: ferma, contesto: contesto, attivo: function () { return !!ora; }, volume: function (i, v) { if (ora && ora.g[i]) ora.g[i].gain.setTargetAtTime(v, ctx.currentTime, .015); } };
})(window);
