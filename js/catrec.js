/* catrec.js - scheda Registra di bald cat. Il microfono e' acceso solo in questa scheda.
   Registra senza compressione e senza i filtri delle chiamate. La qualita' si misura dal suono: se sopra i 4 o gli 8 kHz non arriva
   niente il microfono passa dal canale delle telefonate (Bluetooth classico) e prima di registrare compare l'avviso. */
(function (w, d) {
    'use strict';
    var $ = function (x) { return d.getElementById(x); }, SR = 48000, N = 60;
    var flusso = null, sorg = null, nodo = null, analisi = null, acceso = false, turno = 0, gira = 0, veglia = null;
    var reg = null, livello = 0, grezzo = 0, guad = 0, g0 = 1, cima = 0, rPos = 0, piu = null, quadri = 0, diversi = false, qualita = null, scelto = '';
    try { scelto = localStorage.getItem('baldcat/mic') || ''; guad = Math.max(-50, Math.min(20, +localStorage.getItem('baldcat/guadagno') || 0)); } catch (e) {}

    /* corona di tacche intorno al pulsante: si accende col volume, come la rotella del Metronomo di bald tuna */
    (function () {
        var g = '';
        for (var i = 0; i < N; i++) { var a = (i / N * 300 - 150) * Math.PI / 180, l = i % 10 ? 14 : 22, s = Math.sin(a), c = -Math.cos(a); g += '<line class="' + (i > 53 ? 'ro' : i > 44 ? 'gi' : '') + '" x1="' + (160 + s * 148).toFixed(1) + '" y1="' + (160 + c * 148).toFixed(1) + '" x2="' + (160 + s * (148 - l)).toFixed(1) + '" y2="' + (160 + c * (148 - l)).toFixed(1) + '"/>'; }
        $('tacche').innerHTML = g;
    })();
    var tacche = $('tacche').children;

    /* ---------- qualita' ---------- */
    function misura() {
        if (!analisi) return;
        var f = analisi._f || (analisi._f = new Float32Array(analisi.frequencyBinCount)); analisi.getFloatFrequencyData(f);
        if (grezzo < .004) return;                     /* troppo piano per dirlo */
        if (!piu) piu = new Float32Array(f.length).fill(-200);
        for (var i = 0; i < f.length; i++) if (f[i] > piu[i]) piu[i] = f[i];
        if (++quadri < 40 || quadri % 20) return;
        function banda(a, b) { var s = 0, n = 0, k = SR / analisi.fftSize; for (var i = Math.round(a / k); i < b / k; i++) { s += Math.max(-160, piu[i]); n++; } return s / n; }
        /* un taglio netto subito sopra 4 o 8 kHz non esiste nei suoni veri: e' il canale delle chiamate */
        var q = 'piena';
        if (banda(3000, 3600) - banda(4500, 5500) > 28) q = 'telefono';
        else if (banda(6200, 7300) - banda(8800, 10500) > 28) q = 'telefono';
        else if (banda(12500, 14500) - banda(17000, 19000) > 28 && banda(12500, 14500) > -130) q = 'buona';
        metti(q);
    }
    function metti(q) {
        qualita = q; var e = $('qual');
        e.className = 'qual q-' + (q || 'x');
        e.textContent = !acceso ? 'Microfono spento' : q === 'piena' ? 'Qualità audio piena' : q === 'buona' ? 'Qualità audio buona' : q === 'telefono' ? 'Qualità telefonica' : 'Misuro la qualità…';
    }

    /* ---------- microfono ---------- */
    async function accendi() {
        if (acceso || d.hidden) return; var t = ++turno;
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { errore('Questo browser non permette di usare il microfono.'); return; }
        var v = { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: { ideal: 2 }, sampleRate: { ideal: SR } };
        if (scelto) v.deviceId = { ideal: scelto };
        try {
            var f = await navigator.mediaDevices.getUserMedia({ audio: v });
            if (t !== turno) { f.getTracks().forEach(function (x) { x.stop(); }); return; }
            var c = CatPlayer.contesto(); flusso = f;
            if (!c._cat) c._cat = c.audioWorklet.addModule('js/catrecworklet.js' + '?v=' + CONFIG.versione);
            await c._cat; if (t !== turno) { f.getTracks().forEach(function (x) { x.stop(); }); return; }
            sorg = c.createMediaStreamSource(f); nodo = new AudioWorkletNode(c, 'catrec', { numberOfOutputs: 0 }); analisi = c.createAnalyser(); analisi.fftSize = 2048; analisi.smoothingTimeConstant = 0;
            sorg.connect(nodo); sorg.connect(analisi); nodo.port.onmessage = arriva;
            acceso = true; piu = null; quadri = 0; diversi = false; metti(null); $('mErr').hidden = true;
            var tr = f.getAudioTracks()[0], set = tr.getSettings ? tr.getSettings() : {};
            if (set.sampleRate && set.sampleRate <= 16000) metti('telefono');
            tr.onended = function () { if (reg) { fermaReg(); Cat.avviso('Il microfono si è scollegato: la registrazione è salva.'); } spegni(); };
            elenco(set.deviceId); gira = requestAnimationFrame(disegna); prova();
        } catch (e) {
            if (t !== turno) return; spegni();
            errore(e.name === 'NotAllowedError' ? 'Il microfono è bloccato. Permettilo dalle impostazioni del sito e riprova.' : e.name === 'NotFoundError' ? 'Nessun microfono trovato.' : 'Il microfono non parte: ' + (e.message || e.name));
        }
    }
    function errore(t) { $('mTesto').textContent = t; $('mErr').hidden = false; }
    function spegni() {
        turno++; acceso = false; cancelAnimationFrame(gira);
        if (flusso) flusso.getTracks().forEach(function (x) { x.onended = null; x.stop(); });
        if (sorg) sorg.disconnect(); if (nodo) nodo.port.onmessage = null;
        flusso = sorg = nodo = analisi = null; livello = grezzo = cima = 0; metti(null); accese(0); luci();
    }
    /* i due microfoni del telefono si chiamano Mic 1 (modalita' vivavoce) e Mic 2 (modalita' telefonata): quale sia quello vero lo decide
       il produttore, il browser conosce solo la modalita'. Bluetooth, USB e cuffie tengono il loro nome */
    function nomeMic(x, i) {
        if (x.deviceId === 'default') return 'Predefinito';
        if (/speakerphone|vivavoce/i.test(x.label)) return 'Mic 1';
        if (/earpiece/i.test(x.label)) return 'Mic 2';
        return x.label || 'Microfono ' + (i + 1);
    }
    async function elenco(id) {
        var l = (await navigator.mediaDevices.enumerateDevices()).filter(function (x) { return x.kind === 'audioinput'; }), s = $('micSel');
        s.innerHTML = ''; l.forEach(function (x, i) { s.appendChild(new Option(nomeMic(x, i), x.deviceId, false, x.deviceId === (id || scelto))); });
        $('micNome').textContent = s.selectedOptions[0] ? s.selectedOptions[0].textContent : 'Microfono';
    }
    $('micSel').addEventListener('change', function () { scelto = this.value; try { localStorage.setItem('baldcat/mic', scelto); } catch (e) {} spegni(); accendi(); });
    $('mRiprova').addEventListener('click', function () { spegni(); accendi(); });
    if (navigator.mediaDevices) navigator.mediaDevices.ondevicechange = function () { if (acceso && !reg) elenco(flusso && flusso.getAudioTracks()[0].getSettings().deviceId); };

    /* ---------- campioni ---------- */
    function arriva(e) {
        var a = e.data[0], b = e.data[1], m = 0, i;
        for (i = 0; i < a.length; i++) { var v = Math.abs(a[i]), z = Math.abs(b[i]); if (v > m) m = v; if (z > m) m = z; if (a[i] !== b[i]) diversi = true; }
        grezzo = Math.max(m, grezzo * .86);
        /* guadagno: arriva al valore nuovo lungo il pezzo, cosi' non si sentono scatti */
        var g1 = Math.pow(10, guad / 20), L = a.length, saturo = m >= .999;
        if (g0 !== 1 || g1 !== 1) for (i = 0; i < L; i++) { var g = g0 + (g1 - g0) * (i + 1) / L; a[i] *= g; b[i] *= g; }
        m *= Math.max(g0, g1); g0 = g1;
        livello = Math.max(m, livello * .86); if (m > cima) cima = m;
        if (!reg) return;
        reg.r.metti(reg.nc === 2 ? [a, b] : [a]);
        if (saturo || m >= 1) reg.forte = true;
        /* ogni 10 secondi quello che c'e' gia' finisce nella memoria del telefono */
        if (reg.r.pezzi.length !== reg.salvi) { reg.salvi = reg.r.pezzi.length; Cat.S.rec = Cat.suono(reg.nome, reg.r.pezzi.slice()); Cat.salva(); }
    }
    function accese(x) { for (var i = 0; i < N; i++) tacche[i].classList.toggle('on', i < x); }
    /* luci del livello sopra il cursore del guadagno: da -60 a 0 dB, con il segno del punto piu' alto */
    function scalaVu(x) { return x < .001 ? 0 : Math.max(0, Math.min(1, (20 * Math.log10(x) + 60) / 60)) * 100; }
    function luci() { $('vu').style.clipPath = 'inset(0 ' + (100 - scalaVu(livello)).toFixed(1) + '% 0 0)'; $('vuP').style.left = scalaVu(cima).toFixed(1) + '%'; $('vuP').style.opacity = cima < .001 ? 0 : 1; $('vuP').classList.toggle('ro', cima >= .999); }
    function disegna() {
        if (!acceso) return;
        accese(livello < .001 ? 0 : Math.round(Math.max(0, Math.min(1, (20 * Math.log10(livello) + 60) / 60)) * N));
        luci(); livello *= .97; grezzo *= .97; cima *= .994; misura();
        if (reg) $('rTempo').textContent = Cat.tempo(reg.r.n, false);
        gira = requestAnimationFrame(disegna);
    }

    /* ---------- registrazione ---------- */
    async function avviaReg() {
        if (!acceso) { accendi(); return; }
        if (qualita === 'telefono' && !(await Cat.chiedi('Qualità telefonica', 'Questo microfono registra con la qualità delle telefonate, di solito perché è un Bluetooth classico. Vuoi registrare lo stesso?', 'Registra lo stesso'))) return;
        if (Cat.S.rec && !(await Cat.chiedi('Nuova registrazione', 'La registrazione precedente viene eliminata da questa scheda.', 'Continua'))) return;
        if (!acceso) return;
        zitto(); rPos = 0; Cat.S.rec = null;
        var t = new Date(), p = function (n) { return String(n).padStart(2, '0'); };
        reg = { nc: diversi ? 2 : 1, salvi: 0, forte: false, nome: Cat.t('Registrazione') + ' ' + p(t.getDate()) + '.' + p(t.getMonth() + 1) + '.' + t.getFullYear() + ' ' + p(t.getHours()) + '.' + p(t.getMinutes()) };
        reg.r = new Cat.Raccolta(reg.nc);
        try { if (navigator.wakeLock) veglia = await navigator.wakeLock.request('screen'); } catch (e) {}
        prova();
    }
    function fermaReg() {
        if (!reg) return; var r = reg; reg = null;
        if (veglia) { veglia.release().catch(function () {}); veglia = null; }
        var pz = r.r.fine(); Cat.S.rec = pz.length ? Cat.suono(r.nome, pz.slice()) : null; Cat.salva(); prova();
        if (r.forte) Cat.avviso('In alcuni punti il suono era troppo forte e può risultare distorto.');
    }
    /* stato dei pulsanti */
    function prova() {
        var r = Cat.S.rec; $('rec').classList.toggle('on', !!reg); $('rec').setAttribute('aria-label', reg ? 'Ferma la registrazione' : 'Registra');
        $('rStato').textContent = reg ? 'FERMA' : 'REGISTRA';
        $('rTempo').textContent = reg ? '0:00' : r ? Cat.tempo(rPos || r.n, false) : '0:00';
        $('rFatta').hidden = !!reg || !r; $('micMenu').classList.toggle('fermo', !!reg); $('micSel').disabled = !!reg;
    }
    $('rec').addEventListener('click', function () { if (reg) fermaReg(); else avviaReg(); });
    $('rec').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.dispatchEvent(new Event('click')); } });
    /* ascolto: pausa e ripresa dallo stesso punto (rPos); alla fine torna all'inizio */
    function tastoR(on) { var b = $('rAscolta'); b.classList.toggle('attivo', on); b.querySelector('span').textContent = on ? 'Pausa' : 'Ascolta'; }
    function zitto() { CatPlayer.ferma(); tastoR(false); }
    $('rAscolta').addEventListener('click', function () {
        var r = Cat.S.rec; if (!r) return; if (CatPlayer.attivo()) { zitto(); prova(); return; }
        tastoR(true); CatPlayer.suona({ tracce: [{ leggi: function (a, z) { return Cat.leggi(r, a, z); }, n: r.n }], da: rPos, a: r.n, posto: function (p) { rPos = p; $('rTempo').textContent = Cat.tempo(p, false); }, fine: function () { rPos = 0; tastoR(false); prova(); } });
    });

    /* ---------- guadagno e fumetto ---------- */
    function mostraG() { $('guad').value = guad; $('guadV').textContent = (guad > 0 ? '+' : guad < 0 ? '−' : '') + Math.abs(guad) + ' dB'; $('guad').setAttribute('aria-valuetext', guad + ' decibel'); }
    function metG(v) { guad = v; cima = 0; mostraG(); try { localStorage.setItem('baldcat/guadagno', v); } catch (e) {} }
    $('guad').addEventListener('input', function () { metG(+this.value); }); $('guadV').addEventListener('click', function () { metG(0); }); mostraG(); luci();
    function fum(v) { $('micFumetto').hidden = !v; $('micAiuto').setAttribute('aria-expanded', !!v); }
    $('micAiuto').addEventListener('click', function (e) { e.stopPropagation(); fum($('micFumetto').hidden); });
    d.addEventListener('click', function () { fum(false); });
    $('rModifica').addEventListener('click', function () { var r = Cat.S.rec; Cat.metti(r); Cat.scheda('modifica'); });
    $('rMixer').addEventListener('click', function () { CatMix.aggiungi(Cat.S.rec); Cat.scheda('mixer'); });
    $('rScarta').addEventListener('click', async function () { if (await Cat.chiedi('Scarta la registrazione', 'Vuoi eliminare questa registrazione?', 'Elimina')) { zitto(); rPos = 0; Cat.S.rec = null; Cat.salva(); prova(); } });

    d.addEventListener('visibilitychange', function () { if (d.body.dataset.scheda !== 'registra' || reg) return; if (d.hidden) spegni(); else accendi(); });
    w.CatRecorder = { entra: function () { prova(); accendi(); }, esci: function () { zitto(); spegni(); $('micFumetto').hidden = true; }, registra: function () { return !!reg; } };
})(window, document);
