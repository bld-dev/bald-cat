/* catfx.js - effetti audio di bald cat: solo calcolo, senza pagina (usato da js/catworker.js).
   Ogni effetto si crea con CatFx.crea(nome, parametri, canali) e lavora a pezzi:
     passa(ch)  riceve un pezzo [Float32Array per canale] e restituisce il pezzo lavorato (anche piu' corto o piu' lungo)
     fine()     restituisce cio' che resta
   CatFx.info(nome, parametri) = { durata: rapporto di lunghezza, coda: secondi che suonano ancora dopo la fine }
   Frequenza unica per tutto il tool: 48000 Hz. */
(function (w) {
    'use strict';
    var SR = 48000, PI2 = Math.PI * 2;
    function db(x) { return Math.pow(10, x / 20); }
    function vuoti(nc, n) { var o = []; for (var c = 0; c < nc; c++) o.push(new Float32Array(n)); return o; }

    /* ---------- mattoni ---------- */
    function Biquad(tipo, f, q, g) {
        var A = Math.pow(10, (g || 0) / 40), o = PI2 * Math.min(f, SR * .49) / SR, cs = Math.cos(o), al = Math.sin(o) / (2 * q), s = 2 * Math.sqrt(A) * al, b0, b1, b2, a0, a1, a2;
        if (tipo === 'basso') { b1 = 1 - cs; b0 = b2 = b1 / 2; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
        else if (tipo === 'alto') { b1 = -(1 + cs); b0 = b2 = -b1 / 2; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
        else if (tipo === 'campana') { b0 = 1 + al * A; b1 = a1 = -2 * cs; b2 = 1 - al * A; a0 = 1 + al / A; a2 = 1 - al / A; }
        else if (tipo === 'bassi') { b0 = A * (A + 1 - (A - 1) * cs + s); b1 = 2 * A * (A - 1 - (A + 1) * cs); b2 = A * (A + 1 - (A - 1) * cs - s); a0 = A + 1 + (A - 1) * cs + s; a1 = -2 * (A - 1 + (A + 1) * cs); a2 = A + 1 + (A - 1) * cs - s; }
        else { b0 = A * (A + 1 + (A - 1) * cs + s); b1 = -2 * A * (A - 1 + (A + 1) * cs); b2 = A * (A + 1 + (A - 1) * cs - s); a0 = A + 1 - (A - 1) * cs + s; a1 = 2 * (A - 1 - (A + 1) * cs); a2 = A + 1 - (A - 1) * cs - s; }
        this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0; this.z1 = this.z2 = 0;
    }
    Biquad.prototype.fai = function (x) { var y = this.b0 * x + this.z1; this.z1 = this.b1 * x - this.a1 * y + this.z2; this.z2 = this.b2 * x - this.a2 * y; return y; };

    /* linea di ritardo con lettura tra un campione e l'altro (cubica) */
    function Linea(max) { var n = 1; while (n < max + 8) n *= 2; this.b = new Float32Array(n); this.m = n - 1; this.i = 0; }
    Linea.prototype.metti = function (x) { this.i = (this.i + 1) & this.m; this.b[this.i] = x; };
    Linea.prototype.leggi = function (d) {
        var k = Math.floor(d), f = d - k, b = this.b, m = this.m, i = this.i - k;
        var y0 = b[(i + 1) & m], y1 = b[i & m], y2 = b[(i - 1) & m], y3 = b[(i - 2) & m];
        if (k < 1) return y1 + (y2 - y1) * f;
        return y1 + .5 * f * (y2 - y0 + f * (2 * y0 - 5 * y1 + 4 * y2 - y3 + f * (3 * (y1 - y2) + y3 - y0)));
    };

    /* effetto che lavora un campione alla volta: fa(c, x) per canale, passo() una volta per campione */
    function campioni(nc, fa, passo) {
        return {
            passa: function (ch) {
                var n = ch[0].length;
                for (var i = 0; i < n; i++) { if (passo) passo(ch, i); for (var c = 0; c < nc; c++) ch[c][i] = fa(c, ch[c][i]); }
                return ch;
            }, fine: function () { return null; }
        };
    }
    function ogni(nc, f) { var o = []; for (var c = 0; c < nc; c++) o.push(f(c)); return o; }

    /* distorsione senza fischi: media della curva tra un campione e il successivo (primitiva F) */
    function Curva(f, F) { this.f = f; this.F = F; this.x = 0; this.Fx = F(0); }
    Curva.prototype.fai = function (x) {
        var F = this.F(x), d = x - this.x, y = Math.abs(d) < 1e-4 ? this.f((x + this.x) / 2) : (F - this.Fx) / d;
        this.x = x; this.Fx = F; return y;
    };
    function duro(x) { return x > 1 ? 1 : x < -1 ? -1 : x; }
    function Duro(x) { var a = Math.abs(x); return a <= 1 ? x * x / 2 : a - .5; }
    function Morbido(x) { var a = Math.abs(x); return a + Math.log1p(Math.exp(-2 * a)) - Math.LN2; }

    /* ---------- durata e intonazione ---------- */
    function Coda(nc) { this.nc = nc; this.ch = vuoti(nc, 65536); this.da = 0; this.n = 0; }      /* campioni da "da" a "da + n" */
    Coda.prototype.metti = function (p) {
        var L = p[0].length, c;
        if (this.n + L > this.ch[0].length) { var N = this.ch[0].length; while (N < this.n + L) N *= 2; for (c = 0; c < this.nc; c++) { var x = new Float32Array(N); x.set(this.ch[c].subarray(0, this.n)); this.ch[c] = x; } }
        for (c = 0; c < this.nc; c++) this.ch[c].set(p[c], this.n);
        this.n += L;
    };
    Coda.prototype.togli = function (k) { k = Math.min(k, this.n); if (k <= 0) return; for (var c = 0; c < this.nc; c++) this.ch[c].copyWithin(0, k, this.n); this.n -= k; this.da += k; };

    /* allunga o accorcia senza cambiare nota (WSOLA): r = lunghezza finale / iniziale */
    function Allunga(nc, r) {
        var H = 1200, W = 2 * H, S = 600, q = new Coda(nc), k = 0, prec = 0, tot = 0, usciti = 0, mono = [], fin = new Float32Array(W), piega = vuoti(nc, H), i;
        for (i = 0; i < W; i++) fin[i] = .5 - .5 * Math.cos(PI2 * (i + .5) / W);
        function m(i) { var s = 0; for (var c = 0; c < nc; c++) s += q.ch[c][i]; return s; }
        function simile(a, b, passo) { var s = 0, e = 1e-9; for (var i = 0; i < W; i += passo) { var x = m(a + i), y = m(b + i); s += x * y; e += y * y; } return s / Math.sqrt(e); }
        function cerca(centro, atteso) {
            var a = Math.max(0, centro - S), b = centro + S, meglio = -Infinity, dove = centro, p, v;
            for (p = a; p <= b; p += 8) { v = simile(atteso, p, 8); if (v > meglio) { meglio = v; dove = p; } }
            a = Math.max(0, dove - 7); b = dove + 7; meglio = -Infinity;
            var d0 = dove;
            for (p = a; p <= b; p++) { v = simile(atteso, p, 4); if (v > meglio) { meglio = v; d0 = p; } }
            return d0;
        }
        function lavora(ultimo) {
            var out = [], tutti = Math.round(tot * r);
            while (!ultimo || usciti < tutti) {
                var pa = Math.round(k * H / r);
                var serve = Math.max(pa + S + 8, k ? prec + H : 0) + W;
                if (!ultimo && serve > q.da + q.n) break;
                if (ultimo && serve > q.da + q.n) q.metti(vuoti(nc, serve - q.da - q.n));
                var p = k ? cerca(pa - q.da, prec + H - q.da) + q.da : 0, pz = vuoti(nc, H);
                for (var c = 0; c < nc; c++) {
                    var x = q.ch[c], z = p - q.da, o = pz[c], g = piega[c];
                    for (var i = 0; i < H; i++) { o[i] = g[i] + x[z + i] * (k ? fin[i] : 1); g[i] = x[z + H + i] * fin[H + i]; }
                }
                out.push(pz); usciti += H; prec = p; k++;
                q.togli(Math.min(prec + H, Math.round(k * H / r) - S - 8) - q.da);
            }
            var n = out.length * H; if (ultimo && usciti > tutti) n -= usciti - tutti;
            var u = vuoti(nc, Math.max(0, n));
            out.forEach(function (z, j) { for (var c = 0; c < nc; c++) { var l = Math.min(H, n - j * H); if (l > 0) u[c].set(l < H ? z[c].subarray(0, l) : z[c], j * H); } });
            return u;
        }
        this.passa = function (ch) { tot += ch[0].length; q.metti(ch); return lavora(false); };
        this.fine = function () { return lavora(true); };
    }

    /* cambia velocita' e nota insieme, come un nastro: v = campioni letti per ogni campione scritto */
    function Nastro(nc, v) {
        var M = 24, R = Math.ceil(M * Math.max(1, v)), F = 512, t = new Float32Array(R * F + F + 2), tg = Math.min(1, 1 / v) * .96, q = new Coda(nc), pos = 0, tot = 0, i;
        for (i = 0; i < t.length; i++) { var x = i / F, f = x / R; t[i] = f >= 1 ? 0 : tg * (x ? Math.sin(Math.PI * x * tg) / (Math.PI * x * tg) : 1) * (.42 + .5 * Math.cos(Math.PI * f) + .08 * Math.cos(PI2 * f)); }
        q.metti(vuoti(nc, R)); q.da = -R;
        function lavora(ultimo) {
            var lim = ultimo ? tot : q.da + q.n - R - 2, n = Math.max(0, Math.ceil((lim - pos * v) / v)), u;
            if (ultimo) n = Math.max(0, Math.round(tot / v) - pos);
            u = vuoti(nc, n);
            for (var j = 0; j < n; j++) {
                var p = (pos + j) * v, k = Math.floor(p), fr = p - k, b = k - q.da, c, i, s0;
                for (c = 0; c < nc; c++) {
                    var x = q.ch[c], s = 0;
                    for (i = -R + 1; i <= R; i++) { var d = Math.abs(i - fr) * F; s0 = d | 0; s += x[b + i] * (t[s0] + (t[s0 + 1] - t[s0]) * (d - s0)); }
                    u[c][j] = s;
                }
            }
            pos += n; q.togli(Math.floor(pos * v) - R - 1 - q.da);
            return u;
        }
        this.passa = function (ch) { tot += ch[0].length; q.metti(ch); return lavora(false); };
        this.fine = function () { q.metti(vuoti(nc, 2 * R + 4)); return lavora(true); };
    }
    function inFila(a, b) {
        function unisci(x, y) { if (!y) return x; return x.map(function (p, c) { var o = new Float32Array(p.length + y[c].length); o.set(p); o.set(y[c], p.length); return o; }); }
        return { passa: function (ch) { return b.passa(a.passa(ch)); }, fine: function () { return unisci(b.passa(a.fine()), b.fine()); } };
    }
    function Nota(nc, semitoni) { var p = Math.pow(2, semitoni / 12); return inFila(new Allunga(nc, p), new Nastro(nc, p)); }

    /* ---------- effetti ---------- */
    var FX = {
        volume: function (p, nc) { var g = db(p.db); return campioni(nc, function (c, x) { return x * g; }); },
        /* dissolvenza su tutto il tratto: verso = 1 entra, -1 esce; p.n = lunghezza del tratto */
        fade: function (p, nc) {
            var i = 0, n = Math.max(1, p.n - 1), g = 0;
            return campioni(nc, function (c, x) { return x * g; }, function () { var t = Math.min(1, i++ / n); if (p.verso < 0) t = 1 - t; g = p.curva === 'dolce' ? .5 - .5 * Math.cos(Math.PI * t) : t; });
        },
        eq: function (p, nc) {
            var f = ogni(nc, function () { return [new Biquad('bassi', 160, .707, p.bassi), new Biquad('campana', 1000, .7, p.medi), new Biquad('acuti', 5000, .707, p.acuti)]; });
            return campioni(nc, function (c, x) { var k = f[c]; return k[2].fai(k[1].fai(k[0].fai(x))); });
        },
        eco: function (p, nc) {
            var d = Math.round(p.tempo / 1000 * SR), l = ogni(nc, function () { return new Linea(d + 4); }), f = ogni(nc, function () { return new Biquad('basso', 6000, .707); }), r = p.ripeti / 100, m = p.quanto / 100;
            return campioni(nc, function (c, x) { var y = l[c].leggi(d - 1); l[c].metti(x + f[c].fai(y) * r); return x + y * m; });
        },
        riverbero: function (p, nc) {
            var K = SR / 44100, r = .7 + .28 * p.stanza / 100, sm = .05 + .35 * p.morbido / 100, m = p.quanto / 100;
            var st = ogni(nc, function (c) {
                return { p: [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map(function (n) { return { b: new Float32Array(Math.round((n + c * 23) * K)), i: 0, z: 0 }; }),
                    t: [556, 441, 341, 225].map(function (n) { return { b: new Float32Array(Math.round((n + c * 23) * K)), i: 0 }; }) };
            }), mono = 0;
            return campioni(nc, function (c, x) {
                var s = st[c], y = 0, i, o, e, q = mono * .03;
                for (i = 0; i < 8; i++) { e = s.p[i]; o = e.b[e.i]; e.z = o * (1 - sm) + e.z * sm; e.b[e.i] = q + e.z * r; if (++e.i >= e.b.length) e.i = 0; y += o; }
                for (i = 0; i < 4; i++) { e = s.t[i]; o = e.b[e.i]; e.b[e.i] = y + o * .5; y = o - y; if (++e.i >= e.b.length) e.i = 0; }
                return x * (1 - m * .5) + y * m * 1.6;
            }, function (ch, i) { mono = nc > 1 ? (ch[0][i] + ch[1][i]) * .5 : ch[0][i]; });
        },
        compressore: function (p, nc) {
            var at = Math.exp(-1 / (p.attacco / 1000 * SR)), re = Math.exp(-1 / (p.rilascio / 1000 * SR)), e = 0, g = 1, mk = db(p.guadagno), K = 6, ginocchio = K / 2;
            return campioni(nc, function (c, x) { return x * g; }, function (ch, i) {
                var a = 0, c, v; for (c = 0; c < nc; c++) { v = Math.abs(ch[c][i]); if (v > a) a = v; }
                var l = 20 * Math.log10(a + 1e-9) - p.soglia, rid = l <= -ginocchio ? 0 : l >= ginocchio ? l * (1 - 1 / p.rapporto) : (1 - 1 / p.rapporto) * (l + ginocchio) * (l + ginocchio) / (2 * K);
                e = rid > e ? at * e + (1 - at) * rid : re * e + (1 - re) * rid;
                g = db(-e) * mk;
            });
        },
        distorsore: function (p, nc) {
            var g = db(6 + p.forza * .42), liv = db(p.livello) * .5;
            var f = ogni(nc, function () { return { h: new Biquad('alto', 90, .707), m: new Biquad('campana', 900, .8, 5), k: new Curva(duro, Duro), t: new Biquad('basso', 1200 * Math.pow(10, p.tono / 100), .707), d: new Biquad('alto', 20, .707) }; });
            return campioni(nc, function (c, x) { var k = f[c]; return k.d.fai(k.t.fai(k.k.fai(k.m.fai(k.h.fai(x)) * g))) * liv; });
        },
        overdrive: function (p, nc) {
            var g = db(p.forza * .34), liv = db(p.livello) * .7, B = .25, b0 = Math.tanh(B);
            var f = ogni(nc, function () { var k = new Curva(Math.tanh, Morbido); k.fai(B); return { h: new Biquad('bassi', 250, .707, -4), k: k, t: new Biquad('basso', 1500 * Math.pow(8, p.tono / 100), .707), d: new Biquad('alto', 20, .707) }; });
            return campioni(nc, function (c, x) { var k = f[c]; return k.d.fai(k.t.fai(k.k.fai(k.h.fai(x) * g + B) - b0)) * liv; });
        },
        /* fuzz: due stadi spinti e asimmetrici (onda quasi quadra), medi scavati, e code che si spezzano quando il suono cala */
        fuzz: function (p, nc) {
            var g = db(20 + p.forza * .4), liv = db(p.livello) * .65, B = .35, b0 = Math.tanh(B), e = 0, gate = 1, ril = Math.exp(-1 / (.03 * SR));
            var f = ogni(nc, function () { var k = new Curva(Math.tanh, Morbido); k.fai(B); return { h: new Biquad('alto', 45, .707), k: k, q: new Curva(duro, Duro), m: new Biquad('campana', 750, .6, -8), t: new Biquad('basso', 900 * Math.pow(9, p.tono / 100), .707), d: new Biquad('alto', 25, .707) }; });
            return campioni(nc, function (c, x) { var k = f[c], y = (k.k.fai(k.h.fai(x) * g + B) - b0) * 2.4; return k.d.fai(k.t.fai(k.m.fai(k.q.fai(y - .15)))) * gate * liv; }, function (ch, i) {
                var a = 0; for (var c = 0; c < nc; c++) a = Math.max(a, Math.abs(ch[c][i])); e = a > e ? a : a + (e - a) * ril; var q = e / .006; gate = q >= 1 ? 1 : q * q;
            });
        },
        flanger: function (p, nc) {
            var l = ogni(nc, function () { return new Linea(800); }), u = new Float32Array(2), fa = 0, df = p.velocita / SR, r = p.ritorno / 100 * .9, m = p.quanto / 100, A = p.profondita / 100 * .0035 * SR;
            return campioni(nc, function (c, x) { var d = 40 + A * (.5 - .5 * Math.cos(PI2 * (fa + c * .25))), y = l[c].leggi(d); l[c].metti(x + y * r); return (x + y * m) / (1 + m * .4); }, function () { fa += df; if (fa >= 1) fa--; });
        },
        phaser: function (p, nc) {
            var st = ogni(nc, function () { return { z: new Float32Array(6), y: 0 }; }), fa = 0, df = p.velocita / SR, r = p.ritorno / 100 * .85, m = p.quanto / 100, P = p.profondita / 100, a = [0, 0], k = 0;
            return campioni(nc, function (c, x) {
                var s = st[c], y = x + s.y * r, i, o; for (i = 0; i < 6; i++) { o = a[c] * y + s.z[i]; s.z[i] = y - a[c] * o; y = o; }
                s.y = y; return (x + y * m) / (1 + m * .4);
            }, function () {
                if (!(k++ & 15)) for (var c = 0; c < 2; c++) { var f = 250 * Math.pow(2, 4.2 * P * (.5 - .5 * Math.cos(PI2 * (fa + c * .12)))) , t = Math.tan(Math.PI * f / SR); a[c] = (t - 1) / (t + 1); }
                fa += df; if (fa >= 1) fa--;
            });
        },
        vibrato: function (p, nc) {
            var A = (Math.pow(2, p.profondita / 1200) - 1) / (PI2 * p.velocita) * SR, l = ogni(nc, function () { return new Linea(2 * A + 16); }), fa = 0, df = p.velocita / SR;
            return campioni(nc, function (c, x) { l[c].metti(x); return l[c].leggi(2 + A * (1 - Math.cos(PI2 * fa))); }, function () { fa += df; if (fa >= 1) fa--; });
        },
        tremolo: function (p, nc) {
            var fa = 0, df = p.velocita / SR, P = p.profondita / 100, g = 1;
            return campioni(nc, function (c, x) { return x * g; }, function () { g = 1 - P * (.5 - .5 * Math.cos(PI2 * fa)); fa += df; if (fa >= 1) fa--; });
        },
        pitch: function (p, nc) { return Nota(nc, p.semitoni + (p.centesimi || 0) / 100); },
        octaver: function (p, nc) {
            var giu = Nota(nc, -12), su = Nota(nc, 12), A = new Coda(nc), G = new Coda(nc), S = new Coda(nc), a = p.diretto / 100, g = p.sotto / 100, s = p.sopra / 100;
            function esci() {
                var n = Math.min(A.n, G.n, S.n), o = vuoti(nc, n);
                for (var c = 0; c < nc; c++) for (var i = 0; i < n; i++) o[c][i] = A.ch[c][i] * a + G.ch[c][i] * g + S.ch[c][i] * s;
                A.togli(n); G.togli(n); S.togli(n); return o;
            }
            return { passa: function (ch) { A.metti(ch); G.metti(giu.passa(ch)); S.metti(su.passa(ch)); return esci(); }, fine: function () { G.metti(giu.fine()); S.metti(su.fine()); if (G.n < A.n) G.metti(vuoti(nc, A.n - G.n)); if (S.n < A.n) S.metti(vuoti(nc, A.n - S.n)); return esci(); } };
        },
        velocita: function (p, nc) { var v = p.velocita / 100; return p.nota ? new Allunga(nc, 1 / v) : new Nastro(nc, v); }
    };
    w.CatFx = {
        SR: SR,
        crea: function (nome, p, nc) { return FX[nome](p, nc); },
        info: function (nome, p) {
            var coda = 0;
            if (nome === 'eco') coda = Math.min(12, p.tempo / 1000 * (1 + (p.ripeti > 0 ? Math.log(.003) / Math.log(p.ripeti / 100) : 0)));
            if (nome === 'riverbero') coda = 1 + 5 * Math.pow(p.stanza / 100, 2);
            return { durata: nome === 'velocita' ? 100 / p.velocita : 1, coda: coda };
        }
    };
})(typeof self !== 'undefined' ? self : globalThis);
