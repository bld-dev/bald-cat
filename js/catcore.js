/* catcore.js - audio di bald cat: file in lavorazione, annulla/ripeti, memoria del telefono, Worker.
   L'audio sta in BLOCCHI che non cambiano mai (al massimo 10 secondi, 48000 Hz, Float32Array per canale). Un suono e' una lista
   di PEZZI { b: blocco, o: inizio nel blocco, n: lunghezza }: tagliare, incollare e annullare cambiano solo la lista.
     suono = { nome, nc: canali, n: campioni, pezzi }
   Memoria: i blocchi e lo stato (file, passi di annulla, appunti, tracce del Mixer, ultima registrazione) vanno in IndexedDB "baldcat",
   cosi' tutto si ritrova anche dopo aver chiuso l'app. Nella memoria veloce restano solo i blocchi in uso. */
(function (w) {
    'use strict';
    var SR = 48000, BL = 480000, PK = 256;           /* PK: campioni per ogni punto del disegno */
    var PASSI = 40, DISCO = 1.2e9;                   /* annulla: passi al massimo e byte su disco */
    var blocchi = new Map(), prossimo = 1, ascolto = [];
    var S = { doc: null, undo: [], redo: [], appunti: null, mix: [], rec: null };

    /* ---------- blocchi ---------- */
    function picchi(ch) {
        var n = ch[0].length, m = Math.ceil(n / PK), p = new Float32Array(m * 2);
        for (var i = 0; i < m; i++) {
            var a = 1e9, z = -1e9, e = Math.min(n, (i + 1) * PK);
            for (var c = 0; c < ch.length; c++) { var x = ch[c]; for (var j = i * PK; j < e; j++) { var v = x[j]; if (v < a) a = v; if (v > z) z = v; } }
            p[2 * i] = a; p[2 * i + 1] = z;
        }
        return p;
    }
    function blocco(ch) {
        var b = { id: prossimo++, n: ch[0].length, nc: ch.length, ch: ch, pk: picchi(ch), disco: false, fermo: true };      /* fermo: non ancora scritto in uno stato, da non eliminare */
        blocchi.set(b.id, b); return b;
    }
    /* raccoglie campioni e li divide in blocchi: metti(ch), fine() -> pezzi */
    function Raccolta(nc) {
        var ch = null, k = 0, pezzi = [], tot = 0;
        function chiudi() { if (!k) return; var b = blocco(ch.map(function (x) { return k < BL ? x.slice(0, k) : x; })); pezzi.push({ b: b.id, o: 0, n: b.n }); ch = null; k = 0; }
        this.metti = function (p) {
            var n = p[0].length, i = 0; tot += n;
            while (i < n) {
                if (!ch) { ch = []; for (var c = 0; c < nc; c++) ch.push(new Float32Array(BL)); }
                var q = Math.min(BL - k, n - i);
                for (c = 0; c < nc; c++) ch[c].set(p[Math.min(c, p.length - 1)].subarray(i, i + q), k);
                k += q; i += q; if (k === BL) chiudi();
            }
        };
        this.fine = function () { chiudi(); return pezzi; };
        this.pezzi = pezzi;
        Object.defineProperty(this, 'n', { get: function () { return tot; } });
    }

    /* ---------- pezzi ---------- */
    function lung(pz) { return pz.reduce(function (s, p) { return s + p.n; }, 0); }
    function fetta(pz, a, z) {
        var o = [], t = 0;
        for (var i = 0; i < pz.length && t < z; i++) { var p = pz[i], da = Math.max(a, t), al = Math.min(z, t + p.n); if (al > da) o.push({ b: p.b, o: p.o + da - t, n: al - da }); t += p.n; }
        return o;
    }
    function suono(nome, pezzi) {
        var nc = 1; pezzi.forEach(function (p) { nc = Math.max(nc, blocchi.get(p.b) ? blocchi.get(p.b).nc : 1); });
        return { nome: nome, nc: nc, n: lung(pezzi), pezzi: pezzi };
    }
    /* campioni da a (compreso) a z (escluso), un array per canale; fuori dal suono c'e' silenzio */
    function leggi(s, a, z, nc) {
        nc = nc || s.nc; var o = [], t = 0, c; for (c = 0; c < nc; c++) o.push(new Float32Array(z - a));
        for (var i = 0; i < s.pezzi.length && t < z; i++) {
            var p = s.pezzi[i], da = Math.max(a, t), al = Math.min(z, t + p.n);
            if (al > da) { var b = blocchi.get(p.b), k = p.o + da - t; if (b && b.ch) for (c = 0; c < nc; c++) o[c].set(b.ch[Math.min(c, b.nc - 1)].subarray(k, k + al - da), da - a); }
            t += p.n;
        }
        return o;
    }
    /* punti per disegnare da a a z su "col" colonne: Float32Array [min, max, ...] */
    function forma(s, a, z, col) {
        var out = new Float32Array(col * 2), per = (z - a) / col, i = 0, t = 0, x;
        if (per < PK) {
            var A = Math.max(0, Math.floor(a)), Z = Math.min(s.n, Math.ceil(z) + 1), d = Z > A ? leggi(s, A, Z) : null;
            for (x = 0; x < col; x++) {
                var f = Math.floor(a + x * per) - A, g = Math.max(f + 1, Math.floor(a + (x + 1) * per) - A + 1), mi = 1e9, ma = -1e9;
                if (d) for (var c = 0; c < s.nc; c++) for (var j = Math.max(0, f); j < g && j < Z - A; j++) { var v = d[c][j]; if (v < mi) mi = v; if (v > ma) ma = v; }
                if (mi <= ma) { out[2 * x] = mi; out[2 * x + 1] = ma; }
            }
            return out;
        }
        for (x = 0; x < col; x++) {
            var q0 = a + x * per, q1 = q0 + per, m = 1e9, M = -1e9;
            while (i < s.pezzi.length && t + s.pezzi[i].n <= q0) { t += s.pezzi[i].n; i++; }
            for (var k = i, tt = t; k < s.pezzi.length && tt < q1; k++) {
                var p = s.pezzi[k], b = blocchi.get(p.b), da = Math.max(q0, tt) - tt + p.o, al = Math.min(q1, tt + p.n) - tt + p.o;
                if (b) for (var h = Math.floor(da / PK), e = Math.ceil(al / PK); h < e; h++) { if (b.pk[2 * h] < m) m = b.pk[2 * h]; if (b.pk[2 * h + 1] > M) M = b.pk[2 * h + 1]; }
                tt += p.n;
            }
            if (m <= M) { out[2 * x] = m; out[2 * x + 1] = M; }
        }
        return out;
    }
    /* picco piu' alto di un tratto (esatto) */
    function picco(s, a, z) {
        var m = 0; for (var i = a; i < z; i += BL) leggi(s, i, Math.min(z, i + BL)).forEach(function (x) { for (var j = 0; j < x.length; j++) { var v = x[j] < 0 ? -x[j] : x[j]; if (v > m) m = v; } });
        return m;
    }

    /* ---------- memoria del telefono ---------- */
    var base = null, coda = Promise.resolve(), avvisato = false;
    function req(r) { return new Promise(function (s, n) { r.onsuccess = function () { s(r.result); }; r.onerror = function () { n(r.error); }; }); }
    function apriBase() {
        return new Promise(function (s, n) {
            var r = indexedDB.open('baldcat', 1);
            r.onupgradeneeded = function () { r.result.createObjectStore('blocchi'); r.result.createObjectStore('stato'); };
            r.onsuccess = function () { s(r.result); }; r.onerror = function () { n(r.error); }; r.onblocked = function () { n(new Error('occupata')); };
        });
    }
    function scrivi(nome, k, v) { return new Promise(function (s, n) { var t = base.transaction(nome, 'readwrite'); t.objectStore(nome).put(v, k); t.oncomplete = s; t.onabort = t.onerror = function () { n(t.error); }; }); }
    function usati(conUndo) {
        var u = new Set(), l = [S.doc, S.appunti, S.rec].concat(S.mix);
        if (conUndo) l = l.concat(S.undo, S.redo);
        l.forEach(function (s) { if (s) s.pezzi.forEach(function (p) { u.add(p.b); }); });
        return u;
    }
    function peso(u) { var t = 0; u.forEach(function (id) { var b = blocchi.get(id); if (b) t += b.n * b.nc * 4; }); return t; }
    /* salva lo stato: prima i blocchi nuovi, poi la lista, poi elimina quelli che non servono piu' */
    function salva() {
        while (S.undo.length > PASSI) S.undo.shift();
        while (S.undo.length && peso(usati(true)) > DISCO) S.undo.shift();
        var foto = JSON.stringify({ doc: S.doc, undo: S.undo, redo: S.redo, appunti: S.appunti, mix: S.mix, rec: S.rec }), vivi = usati(true);
        vivi.forEach(function (id) { var b = blocchi.get(id); if (b) b.fermo = false; });
        coda = coda.then(async function () {
            if (base) {
                try {
                    for (var id of vivi) { var b = blocchi.get(id); if (b && !b.disco && b.ch) { await scrivi('blocchi', id, { n: b.n, nc: b.nc, ch: b.ch.map(function (x) { return x.slice(); }) }); b.disco = true; } }
                    await scrivi('stato', 'stato', foto);
                } catch (e) {
                    if (!avvisato) { avvisato = true; w.dispatchEvent(new CustomEvent('cat-memoria', { detail: String(e && e.name || e) })); }
                }
            }
            var ora = usati(true), veloci = usati(false), via = [];
            blocchi.forEach(function (b, id) {
                if (b.fermo) return;
                if (!ora.has(id) && !vivi.has(id)) { blocchi.delete(id); if (b.disco) via.push(id); }
                else if (!veloci.has(id) && b.disco) b.ch = null;      /* solo su disco */
            });
            if (base && via.length) await new Promise(function (s) { var t = base.transaction('blocchi', 'readwrite'), o = t.objectStore('blocchi'); via.forEach(function (id) { o.delete(id); }); t.oncomplete = t.onabort = t.onerror = function () { s(); }; });
        }).catch(function () {});
        return coda;
    }
    /* elimina i blocchi di un lavoro lasciato a meta' */
    function libera(pz) { var u = usati(true); pz.forEach(function (p) { if (!u.has(p.b)) blocchi.delete(p.b); }); }
    /* riporta nella memoria veloce i blocchi di un suono */
    async function carica(s) {
        if (!s) return;
        for (var i = 0; i < s.pezzi.length; i++) {
            var b = blocchi.get(s.pezzi[i].b);
            if (b && !b.ch && base) { var r = await req(base.transaction('blocchi').objectStore('blocchi').get(b.id)); if (r) b.ch = r.ch; }
            if (!b || !b.ch) throw new Error('audio non trovato in memoria');
        }
    }
    async function avvia() {
        try { base = await apriBase(); } catch (e) { base = null; return false; }
        try {
            var t = await req(base.transaction('stato').objectStore('stato').get('stato')), ids = await req(base.transaction('blocchi').objectStore('blocchi').getAllKeys());
            ids.forEach(function (id) { prossimo = Math.max(prossimo, id + 1); });
            var v = t ? JSON.parse(t) : null, su = new Set(ids);
            function sano(s) { return s && s.pezzi.every(function (p) { return su.has(p.b); }); }
            if (v) {
                S.doc = sano(v.doc) ? v.doc : null; S.appunti = sano(v.appunti) ? v.appunti : null; S.rec = sano(v.rec) ? v.rec : null;
                S.mix = (v.mix || []).filter(sano); S.undo = (v.undo || []).filter(function (x) { return x === null || sano(x); }); S.redo = (v.redo || []).filter(function (x) { return x === null || sano(x); });
            }
            /* blocchi: quelli in uso subito in memoria veloce, gli altri (annulla) solo il loro disegno */
            var tutti = usati(true), veloci = usati(false);
            for (var id of tutti) {
                var r = await req(base.transaction('blocchi').objectStore('blocchi').get(id));
                blocchi.set(id, { id: id, n: r.n, nc: r.nc, ch: veloci.has(id) ? r.ch : null, pk: picchi(r.ch), disco: true });
            }
            var via = ids.filter(function (id) { return !tutti.has(id); });
            if (via.length) { var tr = base.transaction('blocchi', 'readwrite'); via.forEach(function (id) { tr.objectStore('blocchi').delete(id); }); }
        } catch (e) { S.doc = S.appunti = S.rec = null; S.mix = []; S.undo = []; S.redo = []; return false; }
        if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
        return true;
    }
    function cambia() { ascolto.forEach(function (f) { f(); }); }

    /* ---------- file in lavorazione ---------- */
    function metti(s) { S.undo.push(S.doc); S.redo = []; S.doc = s; cambia(); return salva(); }
    async function passo(da, a) {
        if (!da.length) return false;
        var s = da[da.length - 1]; await carica(s);
        da.pop(); a.push(S.doc); S.doc = s; cambia(); salva(); return true;
    }

    /* ---------- Worker ---------- */
    var wk = null, num = 0, attesa = {}, turno = Promise.resolve();
    function manda(m, via) {
        if (!wk) {
            wk = new Worker('js/catworker.js' + '?v=' + CONFIG.versione);
            wk.onmessage = function (e) { var r = e.data, a = attesa[r.id]; delete attesa[r.id]; if (!a) return; if (r.ok) a[0](r); else a[1](new Error(r.errore)); };
            wk.onerror = function (e) { var t = attesa; attesa = {}; wk = null; Object.keys(t).forEach(function (k) { t[k][1](new Error(e.message || 'errore nel calcolo')); }); };
        }
        return new Promise(function (s, n) { m.id = ++num; attesa[m.id] = [s, n]; wk.postMessage(m, via || []); });
    }
    /* un lavoro alla volta */
    function inTurno(f) { var p = turno.then(f, f); turno = p.catch(function () {}); return p; }
    function pezzo(ch) { return manda({ fai: 'pezzo', ch: ch }, ch.map(function (x) { return x.buffer; })); }

    var PASSO = 96000, BORDO = 240;
    /* applica un effetto al tratto a-z del suono e restituisce il suono nuovo. Agli estremi 5 ms di passaggio dolce tra audio
       originale e lavorato; eco e riverbero continuano a suonare sopra a quello che segue */
    function effetto(s, a, z, nome, p, avanza, ferma) {
        return inTurno(async function () {
            if (nome === 'normalizza') { var m = picco(s, a, z); if (m < 1e-6) return s; nome = 'volume'; p = { db: p.db - 20 * Math.log10(m) }; }
            if (nome === 'fade') p = Object.assign({ n: z - a }, p);
            var inv = nome === 'inverti', info = inv ? { durata: 1, coda: 0 } : CatFx.info(nome, p), L = Math.round((z - a) * info.durata), T = Math.round(info.coda * SR), pari = info.durata === 1, R = new Raccolta(s.nc), q = 0;
            function esce(ch) {
                if (!ch || !ch[0].length) return;
                var n = ch[0].length, i, c, o, g;
                if (q >= L + T) return;
                if (q + n > L + T) { n = L + T - q; ch = ch.map(function (x) { return x.subarray(0, n); }); }
                if (pari && a > 0 && q < BORDO) { o = leggi(s, a + q, a + q + n); for (i = 0; i < n && q + i < BORDO; i++) { g = (q + i) / BORDO; for (c = 0; c < s.nc; c++) ch[c][i] = o[c][i] * (1 - g) + ch[c][i] * g; } }
                if (pari && !T && z < s.n && q + n > L - BORDO) { o = leggi(s, a + q, a + q + n); for (i = Math.max(0, L - BORDO - q); i < n; i++) { g = Math.max(0, (L - q - i) / BORDO); for (c = 0; c < s.nc; c++) ch[c][i] = o[c][i] * (1 - g) + ch[c][i] * g; } }
                if (T && q + n > L) { o = leggi(s, a + q, a + q + n); for (i = Math.max(0, L - q); i < n; i++) { var u = Math.min(1, (L + T - q - i) / 2400); for (c = 0; c < s.nc; c++) ch[c][i] = ch[c][i] * u + o[c][i]; } }
                R.metti(ch); q += n;
            }
            if (!inv) await manda({ fai: 'fx', nome: nome, p: p, nc: s.nc });
            for (var t = a; t < z + T; t += PASSO) {
                if (ferma && ferma()) { if (!inv) await manda({ fai: 'chiudi' }); libera(R.fine()); return null; }
                var e = Math.min(z + T, t + PASSO), ch;
                if (inv) { ch = leggi(s, z - (e - a), z - (t - a)); ch.forEach(function (x) { x.reverse(); }); esce(ch); await new Promise(function (r) { setTimeout(r, 0); }); }
                else {
                    ch = leggi(s, t, e); if (e > z) ch.forEach(function (x) { x.fill(0, Math.max(0, z - t)); });
                    esce((await pezzo(ch)).ch);
                }
                if (avanza) avanza((e - a) / (z + T - a));
            }
            if (!inv) esce((await manda({ fai: 'chiudi' })).ch);
            if (q < L) { var v = []; for (var c = 0; c < s.nc; c++) v.push(new Float32Array(L - q)); esce(v); }
            return suono(s.nome, fetta(s.pezzi, 0, a).concat(R.fine(), fetta(s.pezzi, Math.min(s.n, z + T), s.n)));
        });
    }
    /* effetto a pezzi per l'ascolto di prova (js/catplayer.js, prova): una sessione alla volta */
    var fxVivo = { apri: function (nome, p, nc) { return manda({ fai: 'fx', nome: nome, p: p, nc: nc }); }, passa: function (ch) { return pezzo(ch).then(function (r) { return r.ch; }); }, chiudi: function () { return manda({ fai: 'chiudi' }).then(function (r) { return r.ch; }); } };
    /* scrive il tratto a-z in un file: restituisce il Blob. g = volume */
    function esporta(s, a, z, formato, o, g, avanza, ferma) {
        return inTurno(async function () {
            await manda({ fai: 'enc', formato: formato, o: Object.assign({ nc: s.nc, n: z - a }, o) });
            for (var t = a; t < z; t += PASSO) {
                if (ferma && ferma()) { await manda({ fai: 'chiudi' }); return null; }
                var ch = leggi(s, t, Math.min(z, t + PASSO));
                if (g !== 1) ch.forEach(function (x) { for (var i = 0; i < x.length; i++) x[i] *= g; });
                await pezzo(ch); if (avanza) avanza(Math.min(1, (t + PASSO - a) / (z - a)));
            }
            return (await manda({ fai: 'chiudi' })).blob;
        });
    }

    /* ---------- apertura dei file ---------- */
    function durata(file) {                         /* secondi, letti senza aprire tutto il file; 0 = non si sa */
        return new Promise(function (s) {
            var a = document.createElement('audio'), u = URL.createObjectURL(file), t = setTimeout(function () { ok(0); }, 4000);
            function ok(d) { clearTimeout(t); URL.revokeObjectURL(u); a.removeAttribute('src'); s(isFinite(d) ? d : 0); }
            a.preload = 'metadata'; a.onloadedmetadata = function () { ok(a.duration); }; a.onerror = function () { ok(0); }; a.src = u;
        });
    }
    /* AIFF: i browser non lo leggono */
    function aiff(buf) {
        var d = new DataView(buf), p = 12, nc = 0, n = 0, bit = 0, sr = 0, tipo = 'NONE', da = 0, u = function (i) { return String.fromCharCode(d.getUint8(i), d.getUint8(i + 1), d.getUint8(i + 2), d.getUint8(i + 3)); };
        if (buf.byteLength < 12 || u(0) !== 'FORM' || u(8).slice(0, 3) !== 'AIF') return null;
        var C = u(8) === 'AIFC';
        while (p + 8 <= buf.byteLength) {
            var id = u(p), L = d.getUint32(p + 4);
            if (id === 'COMM') { nc = d.getUint16(p + 8); n = d.getUint32(p + 10); bit = d.getUint16(p + 14); sr = (d.getUint32(p + 18) * 4294967296 + d.getUint32(p + 22)) * Math.pow(2, (d.getUint16(p + 16) & 32767) - 16446); if (C) tipo = u(p + 26); }
            if (id === 'SSND') da = p + 16 + d.getUint32(p + 8);
            p += 8 + L + (L & 1);
        }
        var fl = /^fl32$/i.test(tipo), le = tipo === 'sowt', by = Math.ceil(bit / 8);
        if (!nc || !da || !sr || !(fl || le || tipo === 'NONE' || tipo === 'twos')) throw new Error('AIFF non leggibile');
        n = Math.min(n, Math.floor((buf.byteLength - da) / (by * nc)));
        var ch = []; for (var c = 0; c < nc; c++) ch.push(new Float32Array(n));
        for (var i = 0, q = da; i < n; i++) for (c = 0; c < nc; c++, q += by)
            ch[c][i] = fl ? d.getFloat32(q) : by === 1 ? d.getInt8(q) / 128 : by === 2 ? d.getInt16(q, le) / 32768 : by === 3 ? (d.getInt8(q) * 65536 + d.getUint16(q + 1)) / 8388608 : d.getInt32(q) / 2147483648;
        return { ch: ch, sr: sr };
    }
    async function apri(file) {
        var buf = await file.arrayBuffer(), x = aiff(buf), ab;
        if (x) {
            if (x.sr === SR) ab = null;
            else {
                var o = new OfflineAudioContext(x.ch.length, Math.max(1, Math.ceil(x.ch[0].length * SR / x.sr)), SR), b = o.createBuffer(x.ch.length, x.ch[0].length, x.sr), q = o.createBufferSource();
                x.ch.forEach(function (y, c) { b.copyToChannel(y, c); }); q.buffer = b; q.connect(o.destination); q.start(); ab = await o.startRendering();
            }
        } else ab = await new OfflineAudioContext(1, 1, SR).decodeAudioData(buf);
        buf = null;
        var ch = []; if (ab) for (var c = 0; c < ab.numberOfChannels; c++) ch.push(ab.getChannelData(c)); else ch = x.ch;
        if (!ch.length || !ch[0].length) throw new Error('file vuoto');
        if (ch.length > 2) {                         /* piu' di due canali: ridotti a due */
            var A = new Float32Array(ch[0].length), Z = new Float32Array(ch[0].length), k = ch.length;
            for (var i = 0; i < A.length; i++) { var m = k >= 5 ? ch[2][i] * .7 : 0, sx = k >= 5 ? ch[k - 2][i] : k === 4 ? ch[2][i] : 0, dx = k >= 5 ? ch[k - 1][i] : k === 4 ? ch[3][i] : 0, t = k === 3 ? ch[2][i] * .7 : 0; A[i] = (ch[0][i] + m + sx * .7 + t) * .6; Z[i] = (ch[1][i] + m + dx * .7 + t) * .6; }
            ch = [A, Z];
        }
        var R = new Raccolta(ch.length);
        for (var p = 0; p < ch[0].length; p += BL) R.metti(ch.map(function (y) { return y.subarray(p, p + BL); }));
        return suono(file.name.replace(/\.[^.]{1,5}$/, '') || 'audio', R.fine());
    }
    function silenzio(n, nc) { var pz = [], b = blocco(Array.from({ length: nc }, function () { return new Float32Array(Math.min(n, BL)); })); while (n > 0) { var q = Math.min(n, BL); pz.push({ b: b.id, o: 0, n: q }); n -= q; } return pz; }

    function tempo(n, mill) {                        /* campioni -> m:ss,mmm */
        var ms = Math.round(n / SR * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60, r = ms % 1000;
        return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0') + (mill === false ? '' : (w.Cat.sep || ',') + String(r).padStart(3, '0'));
    }
    w.Cat = { SR: SR, S: S, avvia: avvia, salva: salva, libera: libera, cambia: cambia, quando: function (f) { ascolto.push(f); }, metti: metti, carica: carica,
        annulla: function () { return passo(S.undo, S.redo); }, ripeti: function () { return passo(S.redo, S.undo); },
        Raccolta: Raccolta, suono: suono, fetta: fetta, leggi: leggi, forma: forma, picco: picco, silenzio: silenzio, effetto: effetto, fxVivo: fxVivo, inTurno: inTurno, esporta: esporta, apri: apri, durata: durata, tempo: tempo,
        formati: function () { return manda({ fai: 'puo' }).then(function (r) { return r.puo; }); },
        inMemoria: function () { return peso(usati(true)); }, suDisco: function () { return !!base && !avvisato; }, attesa: function () { return coda; } };
})(window);
