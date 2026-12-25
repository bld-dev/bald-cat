/* catenc.js - formati di salvataggio di bald cat: WAV, AIFF, FLAC, MP3, M4A (AAC), OGG e WebM (Opus). Solo calcolo, usato da js/catworker.js.
   CatEnc.crea(formato, { nc: canali, n: campioni per canale, bit: 16/24/32, kbps }) restituisce (o promette) { passa(ch), fine() }:
     passa  riceve [Float32Array per canale] a 48000 Hz
     fine   restituisce (o promette) il Blob del file
   MP3: js/lib/lame.min.js (lamejs). AAC e Opus: codificatore del telefono (AudioEncoder); qui si scrive solo il contenitore. */
(function (w) {
    'use strict';
    var SR = 48000;
    function testo(s) { var o = []; for (var i = 0; i < s.length; i++) o.push(s.charCodeAt(i) & 255); return o; }
    function B4(n) { return [n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255]; }
    function B2(n) { return [n >>> 8 & 255, n & 255]; }
    function L4(n) { return B4(n).reverse(); }
    function L2(n) { return [n & 255, n >>> 8 & 255]; }
    function L8(n) { return L4(n % 4294967296).concat(L4(Math.floor(n / 4294967296))); }
    function piatto(a) { var o = []; (function f(x) { if (typeof x === 'number') o.push(x); else for (var i = 0; i < x.length; i++) f(x[i]); })(a); return o; }
    function U8(a) { return new Uint8Array(piatto(a)); }
    function lim(x) { return x > 1 ? 1 : x < -1 ? -1 : x; }

    /* numeri interi dai campioni; a 16 bit con un filo di rumore (dither) che evita la grana nei punti deboli */
    function interi(ch, bit, fruscio) {
        var m = Math.pow(2, bit - 1) - 1, n = ch[0].length;
        return ch.map(function (x) {
            var o = new Int32Array(n);
            for (var i = 0; i < n; i++) { var v = lim(x[i]) * m; if (fruscio && v) v += Math.random() - Math.random(); v = Math.round(v); o[i] = v > m ? m : v < -m - 1 ? -m - 1 : v; }
            return o;
        });
    }

    /* ---------- WAV e AIFF ---------- */
    function pcm(o, grande) {
        var nc = o.nc, bit = o.bit, by = bit / 8, parti = [];
        return {
            passa: function (ch) {
                var n = ch[0].length, u = new Uint8Array(n * nc * by), dv = new DataView(u.buffer), p = 0, i, c;
                if (bit === 32) { for (i = 0; i < n; i++) for (c = 0; c < nc; c++, p += 4) dv.setFloat32(p, ch[c][i], !grande); }
                else {
                    var x = interi(ch, bit, bit === 16);
                    for (i = 0; i < n; i++) for (c = 0; c < nc; c++) {
                        var v = x[c][i];
                        if (bit === 16) { dv.setInt16(p, v, !grande); p += 2; }
                        else if (grande) { u[p++] = v >> 16; u[p++] = v >> 8; u[p++] = v; }
                        else { u[p++] = v; u[p++] = v >> 8; u[p++] = v >> 16; }
                    }
                }
                parti.push(new Blob([u]));
            },
            fine: function () {
                var L = o.n * nc * by, pari = L & 1, t;
                if (pari) parti.push(new Uint8Array(1));
                if (grande) {
                    /* 48000 come numero a 80 bit */
                    t = U8([testo('FORM'), B4(46 + L + pari), testo('AIFF'), testo('COMM'), B4(18), B2(nc), B4(o.n), B2(bit), [0x40, 0x0E, 0xBB, 0x80, 0, 0, 0, 0, 0, 0], testo('SSND'), B4(L + 8), B4(0), B4(0)]);
                    return new Blob([t].concat(parti), { type: 'audio/aiff' });
                }
                t = U8([testo('RIFF'), L4(36 + L + pari), testo('WAVE'), testo('fmt '), L4(16), L2(bit === 32 ? 3 : 1), L2(nc), L4(SR), L4(SR * nc * by), L2(nc * by), L2(bit), testo('data'), L4(L)]);
                return new Blob([t].concat(parti), { type: 'audio/wav' });
            }
        };
    }

    /* ---------- FLAC ---------- */
    var C8 = new Uint8Array(256), C16 = new Uint16Array(256);
    (function () { for (var i = 0; i < 256; i++) { var a = i, b = i << 8, k; for (k = 0; k < 8; k++) { a = a & 128 ? a << 1 ^ 7 : a << 1; b = b & 32768 ? b << 1 ^ 0x8005 : b << 1; } C8[i] = a & 255; C16[i] = b & 65535; } })();
    function Bit(n) { this.u = new Uint8Array(n); this.p = 0; this.a = 0; this.k = 0; }
    Bit.prototype.metti = function (v, n) {           /* n fino a 32 */
        while (n > 0) { var l = Math.min(n, 8 - this.k), q = n - l; this.a = this.a << l | (v >>> q) & ((1 << l) - 1); this.k += l; n = q; if (this.k === 8) { this.u[this.p++] = this.a; this.a = 0; this.k = 0; } }
    };
    Bit.prototype.zeri = function (n) { while (n >= 24) { this.metti(0, 24); n -= 24; } if (n) this.metti(0, n); };
    Bit.prototype.chiudi = function () { if (this.k) this.metti(0, 8 - this.k); };
    function flac(o) {
        var nc = o.nc, bit = o.bit, BL = 4096, resto = null, nq = 0, parti = [], minF = 1e9, maxF = 0;
        function residui(x, ord) {
            var n = x.length, r = new Int32Array(n), i;
            for (i = ord; i < n; i++) r[i] = ord === 0 ? x[i] : ord === 1 ? x[i] - x[i - 1] : ord === 2 ? x[i] - 2 * x[i - 1] + x[i - 2] : ord === 3 ? x[i] - 3 * x[i - 1] + 3 * x[i - 2] - x[i - 3] : x[i] - 4 * x[i - 1] + 6 * x[i - 2] - 4 * x[i - 3] + x[i - 4];
            return r;
        }
        function scegli(x) {
            var best = null;
            for (var k = 0; k <= 4 && k < x.length; k++) { var r = residui(x, k), s = 0; for (var i = k; i < r.length; i++) s += Math.abs(r[i]); if (!best || s < best.s) best = { s: s, r: r, o: k }; }
            return best;
        }
        function sotto(b, x, bps, sc) {
            var n = x.length, i, j, fisso = true;
            for (i = 1; i < n; i++) if (x[i] !== x[0]) { fisso = false; break; }
            if (fisso) { b.metti(0, 8); b.metti(x[0], bps); return; }
            /* parti da 256 campioni con il loro parametro */
            var po = n === BL && sc.o <= 256 ? 4 : 0, np = 1 << po, L = n >> po, ks = [], tot = 0;
            for (j = 0; j < np; j++) {
                var a = j ? j * L : sc.o, z = (j + 1) * L, s = 0, m = z - a, k, meglio = 1e15, kk = 0;
                for (i = a; i < z; i++) s += 2 * Math.abs(sc.r[i]);
                k = Math.max(0, Math.floor(Math.log2(s / Math.max(1, m) + 1)) - 1);
                for (var q = k; q <= Math.min(30, k + 2); q++) { var t = m * (q + 1), dv = Math.pow(2, q); for (i = a; i < z; i++) { var v = sc.r[i]; t += Math.floor((v >= 0 ? 2 * v : -2 * v - 1) / dv); } if (t < meglio) { meglio = t; kk = q; } }
                ks.push(kk); tot += meglio + 5;
            }
            if (tot + sc.o * bps + 14 >= n * bps) { b.metti(2, 8); for (i = 0; i < n; i++) b.metti(x[i], bps); return; }
            b.metti((8 | sc.o) << 1, 8);
            for (i = 0; i < sc.o; i++) b.metti(x[i], bps);
            b.metti(1, 2); b.metti(po, 4);
            for (j = 0; j < np; j++) {
                b.metti(ks[j], 5);
                for (i = j ? j * L : sc.o; i < (j + 1) * L; i++) { var e = sc.r[i], u = e >= 0 ? 2 * e : -2 * e - 1, d = Math.pow(2, ks[j]), alto = Math.floor(u / d); b.zeri(alto); b.metti(1, 1); if (ks[j]) b.metti(u - alto * d, ks[j]); }
            }
        }
        function quadro(x) {
            var n = x[0].length, b = new Bit(n * nc * 5 + 64), cod = nc - 1, sub = [[x[0], bit]], i, sc;
            if (nc === 2) {
                var M = new Int32Array(n), S = new Int32Array(n);
                for (i = 0; i < n; i++) { S[i] = x[0][i] - x[1][i]; M[i] = x[0][i] + x[1][i] >> 1; }
                var l = scegli(x[0]), r = scegli(x[1]), m = scegli(M), s = scegli(S);
                var op = [[l.s + r.s, 1, [x[0], bit, l], [x[1], bit, r]], [l.s + s.s, 8, [x[0], bit, l], [S, bit + 1, s]], [s.s + r.s, 9, [S, bit + 1, s], [x[1], bit, r]], [m.s + s.s, 10, [M, bit, m], [S, bit + 1, s]]].sort(function (a, c) { return a[0] - c[0]; })[0];
                cod = op[1]; sub = [op[2], op[3]];
            } else sub[0].push(scegli(x[0]));
            b.metti(0xFFF8, 16); b.metti((n === BL ? 12 : 7) << 4 | 10, 8); b.metti(cod << 4 | (bit === 16 ? 4 : 6) << 1, 8);
            if (nq < 128) b.metti(nq, 8); else if (nq < 2048) { b.metti(192 | nq >> 6, 8); b.metti(128 | nq & 63, 8); } else if (nq < 65536) { b.metti(224 | nq >> 12, 8); b.metti(128 | nq >> 6 & 63, 8); b.metti(128 | nq & 63, 8); } else { b.metti(240 | nq >> 18, 8); b.metti(128 | nq >> 12 & 63, 8); b.metti(128 | nq >> 6 & 63, 8); b.metti(128 | nq & 63, 8); }
            if (n !== BL) b.metti(n - 1, 16);
            var c = 0; for (i = 0; i < b.p; i++) c = C8[c ^ b.u[i]]; b.metti(c, 8);
            sub.forEach(function (z) { sotto(b, z[0], z[1], z[2]); });
            b.chiudi(); c = 0; for (i = 0; i < b.p; i++) c = (c << 8 ^ C16[(c >> 8 ^ b.u[i]) & 255]) & 65535; b.metti(c, 16);
            nq++; minF = Math.min(minF, b.p); maxF = Math.max(maxF, b.p);
            return b.u.slice(0, b.p);
        }
        function lavora(x, ultimo) {
            if (resto) x = x.map(function (y, c) { var z = new Int32Array(resto[c].length + y.length); z.set(resto[c]); z.set(y, resto[c].length); return z; });
            var n = x[0].length, p = 0, out = [];
            while (n - p >= BL || ultimo && p < n) { var q = Math.min(BL, n - p); out.push(quadro(x.map(function (y) { return y.subarray(p, p + q); }))); p += q; }
            resto = x.map(function (y) { return y.slice(p); });
            if (out.length) parti.push(new Blob(out));
        }
        return {
            passa: function (ch) { lavora(interi(ch, bit, bit === 16), false); },
            fine: function () {
                if (resto && resto[0].length) lavora(resto.map(function () { return new Int32Array(0); }), true);
                var h = new Bit(42); h.metti(0x664C6143, 32); h.metti(0x80000022, 32); h.metti(BL, 16); h.metti(BL, 16); h.metti(minF, 24); h.metti(maxF, 24);
                h.metti(SR, 20); h.metti(nc - 1, 3); h.metti(bit - 1, 5); h.metti(Math.floor(o.n / 4294967296), 4); h.metti(o.n >>> 0, 32); h.zeri(128);
                return new Blob([h.u].concat(parti), { type: 'audio/flac' });
            }
        };
    }

    /* ---------- MP3 ---------- */
    function mp3(o) {
        var e = new w.lamejs.Mp3Encoder(o.nc, SR, o.kbps), parti = [], BL = 1152, resto = [];
        function i16(x) { var y = new Int16Array(x.length); for (var i = 0; i < x.length; i++) y[i] = Math.round(lim(x[i]) * 32767); return y; }
        return {
            passa: function (ch) {
                var x = ch.map(i16), n, p, out = [];
                if (resto.length) x = x.map(function (y, c) { var z = new Int16Array(resto[c].length + y.length); z.set(resto[c]); z.set(y, resto[c].length); return z; });
                n = x[0].length;
                for (p = 0; p + BL <= n; p += BL) { var b = e.encodeBuffer(x[0].subarray(p, p + BL), x[o.nc - 1].subarray(p, p + BL)); if (b.length) out.push(b); }
                resto = x.map(function (y) { return y.slice(p); });
                if (out.length) parti.push(new Blob(out));
            },
            fine: function () { if (resto.length && resto[0].length) parti.push(e.encodeBuffer(resto[0], resto[o.nc - 1])); parti.push(e.flush()); return new Blob(parti, { type: 'audio/mpeg' }); }
        };
    }

    /* ---------- codificatore del telefono (AAC, Opus) ---------- */
    function cfg(cod, o) { var c = { codec: cod, sampleRate: SR, numberOfChannels: o.nc, bitrate: o.kbps * 1000 }; if (cod === 'mp4a.40.2') c.aac = { format: 'aac' }; return c; }
    function telefono(cod, o, scrivi) {
        var errore = null, pz = [], desc = null, t = 0;
        var e = new w.AudioEncoder({
            output: function (c, m) { var u = new Uint8Array(c.byteLength); c.copyTo(u); if (m && m.decoderConfig && m.decoderConfig.description && !desc) { var d = m.decoderConfig.description; desc = new Uint8Array(d.buffer ? d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength) : d.slice(0)); } pz.push(u); },
            error: function (x) { errore = x; }
        });
        e.configure(cfg(cod, o));
        return {
            passa: async function (ch) {
                var n = ch[0].length, BL = 4800;
                for (var p = 0; p < n; p += BL) {
                    if (errore) throw errore;
                    var q = Math.min(BL, n - p), d = new Float32Array(q * o.nc);
                    for (var c = 0; c < o.nc; c++) for (var i = 0; i < q; i++) d[c * q + i] = lim(ch[c][p + i]);
                    var a = new w.AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: q, numberOfChannels: o.nc, timestamp: Math.round(t / SR * 1e6), data: d });
                    e.encode(a); a.close(); t += q;
                    while (e.encodeQueueSize > 20 && !errore) await new Promise(function (r) { setTimeout(r, 5); });
                }
            },
            fine: async function () { await e.flush(); if (errore) throw errore; e.close(); return scrivi(pz, desc, o); }
        };
    }
    /* durata in campioni di un pacchetto Opus */
    function durOpus(u) { var c = u[0] >> 3, f = u[0] & 3, d = c < 12 ? [480, 960, 1920, 2880][c & 3] : c < 16 ? [480, 960][c & 1] : [120, 240, 480, 960][c & 3]; return d * (f === 0 ? 1 : f < 3 ? 2 : u[1] & 63); }
    function testaOpus(desc, o) { return desc && desc.length >= 19 && String.fromCharCode.apply(null, desc.subarray(0, 8)) === 'OpusHead' ? desc : U8([testo('OpusHead'), 1, o.nc, L2(312), L4(SR), 0, 0, 0]); }

    var T32 = new Uint32Array(256); (function () { for (var i = 0; i < 256; i++) { var r = i << 24; for (var k = 0; k < 8; k++) r = r & 0x80000000 ? r << 1 ^ 0x04C11DB7 : r << 1; T32[i] = r >>> 0; } })();
    function ogg(pz, desc, o) {
        var id = L4(Math.floor(Math.random() * 4294967296)), num = 0, out = [], testa = testaOpus(desc, o), salto = testa[10] | testa[11] << 8;
        function pagina(pac, gran, flag) {
            var seg = []; pac.forEach(function (p) { var l = p.length; while (l >= 255) { seg.push(255); l -= 255; } seg.push(l); });
            var h = U8([testo('OggS'), 0, flag, gran < 0 ? [255, 255, 255, 255, 255, 255, 255, 255] : L8(gran), id, L4(num++), 0, 0, 0, 0, seg.length, seg]), c = 0;
            [h].concat(pac).forEach(function (u) { for (var i = 0; i < u.length; i++) c = (c << 8 ^ T32[(c >>> 24 ^ u[i]) & 255]) >>> 0; });
            h.set(L4(c), 22); out.push(new Blob([h].concat(pac)));
        }
        pagina([testa], 0, 2);
        pagina([U8([testo('OpusTags'), L4(8), testo('bald cat'), L4(0)])], 0, 0);
        var acc = [], ns = 0, g = 0, fine = o.n + salto;
        pz.forEach(function (p, i) {
            var s = Math.floor(p.length / 255) + 1;
            if (acc.length && (ns + s > 255 || acc.length >= 50)) { pagina(acc, g, 0); acc = []; ns = 0; }
            acc.push(p); ns += s; g += durOpus(p);
            if (i === pz.length - 1) pagina(acc, Math.min(g, fine), 4);
        });
        return new Blob(out, { type: 'audio/ogg' });
    }

    function webm(pz, desc, o) {
        function dim(n) { return n < 127 ? [128 | n] : n < 16383 ? [64 | n >> 8, n & 255] : n < 2097151 ? [32 | n >> 16, n >> 8 & 255, n & 255] : [16 | n >> 24, n >> 16 & 255, n >> 8 & 255, n & 255]; }
        function num(n) { var r = []; do { r.unshift(n % 256); n = Math.floor(n / 256); } while (n); return r; }
        function f64(x) { var b = new Uint8Array(8); new DataView(b.buffer).setFloat64(0, x); return Array.prototype.slice.call(b); }
        function el(id, dati) { var d = piatto(dati); return [].concat(id, dim(d.length), d); }
        var testa = testaOpus(desc, o), salto = testa[10] | testa[11] << 8;
        var h = U8(el([0x1A, 0x45, 0xDF, 0xA3], [el([0x42, 0x86], 1), el([0x42, 0xF7], 1), el([0x42, 0xF2], 4), el([0x42, 0xF3], 8), el([0x42, 0x82], testo('webm')), el([0x42, 0x87], 4), el([0x42, 0x85], 2)]));
        var info = U8([el([0x15, 0x49, 0xA9, 0x66], [el([0x2A, 0xD7, 0xB1], num(1e6)), el([0x44, 0x89], f64(o.n / SR * 1000)), el([0x4D, 0x80], testo('bald cat')), el([0x57, 0x41], testo('bald cat'))]),
            el([0x16, 0x54, 0xAE, 0x6B], el([0xAE], [el([0xD7], 1), el([0x73, 0xC5], 1), el([0x83], 2), el([0x86], testo('A_OPUS')), el([0x56, 0xAA], num(Math.round(salto / SR * 1e9))), el([0x56, 0xBB], num(80000000)), el([0xE1], [el([0xB5], f64(SR)), el([0x9F], o.nc)]), el([0x63, 0xA2], testa)]))]);
        var corpo = [info], lung = info.length, i = 0, t = 0;
        while (i < pz.length) {
            var t0 = Math.round(t / 48), u = [], L = 0;
            while (i < pz.length && t / 48 - t0 < 5000) { var q = Math.round(t / 48) - t0, b = U8([0xA3, dim(pz[i].length + 4), 0x81, B2(q), 0x80]); u.push(b, pz[i]); L += b.length + pz[i].length; t += durOpus(pz[i]); i++; }
            var tt = el([0xE7], num(t0)), c = U8([0x1F, 0x43, 0xB6, 0x75, dim(tt.length + L), tt]);
            corpo.push(new Blob([c].concat(u))); lung += c.length + L;
        }
        return new Blob([h, U8([0x18, 0x53, 0x80, 0x67, 1, 0, 0, B4(0)[0], B4(lung)])].concat(corpo), { type: 'audio/webm' });
    }

    function m4a(pz, desc, o) {
        var asc = desc || U8([0x11, 0x80 | o.nc << 3]);     /* AAC-LC 48000 */
        var D = 1024, RIT = Math.max(0, Math.min(2112, pz.length * D - o.n)), durata = pz.length * D;
        function a(tipo, dati) { var d = piatto(dati); return [].concat(B4(d.length + 8), testo(tipo), d); }
        function ds(tag, dati) { var d = piatto(dati); return [].concat(tag, [0x80, 0x80, 0x80, d.length], d); }
        var MAT = [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 64, 0, 0, 0];
        var tot = pz.reduce(function (s, p) { return s + p.length; }, 0), K = 100, gruppi = [], i;
        for (i = 0; i < pz.length; i += K) gruppi.push(pz.slice(i, i + K).reduce(function (s, p) { return s + p.length; }, 0));
        var ult = pz.length % K || K, stsc = [B4(1), B4(gruppi.length > 1 ? K : ult), B4(1)];
        if (gruppi.length > 1 && ult !== K) stsc.push(B4(gruppi.length), B4(ult), B4(1));
        var ftyp = a('ftyp', [testo('M4A '), B4(0), testo('M4A mp42isom')]);
        function moov(base) {
            var p = base, stco = gruppi.map(function (g) { var x = p; p += g; return B4(x); });
            var esds = a('esds', [0, 0, 0, 0, ds(3, [0, 1, 0, ds(4, [0x40, 0x15, 0, 0, 0, B4(o.kbps * 1000), B4(o.kbps * 1000), ds(5, Array.prototype.slice.call(asc))]), ds(6, [2])])]);
            var mp4a = a('mp4a', [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, B2(o.nc), B2(16), 0, 0, 0, 0, B2(SR), 0, 0, esds]);
            return a('moov', [a('mvhd', [B4(0), B4(0), B4(0), B4(SR), B4(o.n), 0, 1, 0, 0, 1, 0, 0, 0, B4(0), B4(0), MAT, B4(0), B4(0), B4(0), B4(0), B4(0), B4(0), B4(2)]),
                a('trak', [a('tkhd', [B4(7), B4(0), B4(0), B4(1), B4(0), B4(o.n), B4(0), B4(0), B2(0), B2(0), 1, 0, 0, 0, MAT, B4(0), B4(0)]), a('edts', a('elst', [B4(0), B4(1), B4(o.n), B4(RIT), 0, 1, 0, 0])),
                    a('mdia', [a('mdhd', [B4(0), B4(0), B4(0), B4(SR), B4(durata), 0x55, 0xC4, 0, 0]), a('hdlr', [B4(0), B4(0), testo('soun'), B4(0), B4(0), B4(0), testo('bald cat'), 0]),
                        a('minf', [a('smhd', [B4(0), B4(0)]), a('dinf', a('dref', [B4(0), B4(1), a('url ', B4(1))])), a('stbl', [a('stsd', [B4(0), B4(1), mp4a]), a('stts', [B4(0), B4(1), B4(pz.length), B4(D)]), a('stsc', [B4(0), B4(stsc.length / 3), stsc]), a('stsz', [B4(0), B4(0), B4(pz.length), pz.map(function (x) { return B4(x.length); })]), a('stco', [B4(0), B4(gruppi.length), stco])])])])])]);
        }
        var base = ftyp.length + moov(0).length + 8, parti = [U8(ftyp), U8(moov(base)), U8([B4(tot + 8), testo('mdat')])];
        return new Blob(parti.concat(pz), { type: 'audio/mp4' });
    }

    w.CatEnc = {
        crea: function (f, o) {
            if (f === 'wav') return pcm(o, false);
            if (f === 'aiff') return pcm(o, true);
            if (f === 'flac') return flac(o);
            if (f === 'mp3') return mp3(o);
            if (f === 'm4a') return telefono('mp4a.40.2', o, m4a);
            return telefono('opus', o, f === 'ogg' ? ogg : webm);
        },
        /* formati che il telefono sa scrivere */
        puo: async function () {
            var r = { wav: true, aiff: true, flac: true, mp3: true, m4a: false, ogg: false, webm: false };
            async function ok(c) { try { return !!(await w.AudioEncoder.isConfigSupported(cfg(c, { nc: 2, kbps: 128 }))).supported; } catch (e) { return false; } }
            if (w.AudioEncoder) { r.m4a = await ok('mp4a.40.2'); r.ogg = r.webm = await ok('opus'); }
            return r;
        },
        prova: { m4a: m4a, ogg: ogg, webm: webm }
    };
})(typeof self !== 'undefined' ? self : globalThis);
