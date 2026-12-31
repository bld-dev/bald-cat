/* baldcat.js - bald cat: schede, finestre, scheda Modifica (onda, strumenti, effetti, salvataggio) e Setup.
   Audio in js/catcore.js, ascolto in js/catplayer.js, Registra in js/catrec.js, Mixer in js/catmix.js. */
/* ---------- lingua ----------
   Le scritte del programma sono in italiano; in inglese ogni testo che compare nella pagina si cerca in EN (italiano: inglese) o in FORME
   (frasi con dentro nomi e numeri) prima di essere mostrato. I nomi dei file non si toccano mai.
   Cat.t('Ascolta') -> 'Play' oppure 'Ascolta'.   Cat.sep = separatore dei decimali.   Salvataggio: "baldcat/lingua" = 'en' | 'it', predefinito 'it' (letta anche da js/splashcat.js e js/manuale.js) */
(function (w, d) {
    'use strict';
    var EN = {
        /* Registra */
        'Registra': 'Record', 'REGISTRA': 'RECORD', 'FERMA': 'STOP', 'Ferma la registrazione': 'Stop recording', 'Riprova': 'Try again', 'Ascolta': 'Play', 'Pausa': 'Pause', 'Modifica': 'Edit', 'Scarta': 'Discard', 'Guadagno': 'Gain', 'Riporta il guadagno a zero': 'Reset the gain to zero',
        'Spiegazione sui microfoni': 'About the microphones', 'Microfono': 'Microphone', 'Predefinito': 'Default', 'Molti dispositivi dispongono di più microfoni, generalmente microfono vivavoce e microfono chiamate.': 'Many devices have more than one microphone, usually a speakerphone microphone and a call microphone.',
        'Microfono spento': 'Microphone off', 'Qualità audio piena': 'Full audio quality', 'Qualità audio buona': 'Good audio quality', 'Qualità telefonica': 'Phone-call quality', 'Misuro la qualità…': 'Measuring…',
        'Questo browser non permette di usare il microfono.': 'This browser does not allow microphone use.', 'Il microfono si è scollegato: la registrazione è salva.': 'The microphone was disconnected: the recording is safe.',
        'Il microfono è bloccato. Permettilo dalle impostazioni del sito e riprova.': 'The microphone is blocked. Allow it in the site settings and try again.', 'Nessun microfono trovato.': 'No microphone found.',
        'Questo microfono registra con la qualità delle telefonate, di solito perché è un Bluetooth classico. Vuoi registrare lo stesso?': 'This microphone records in phone-call quality, usually because it is classic Bluetooth. Record anyway?', 'Registra lo stesso': 'Record anyway',
        'Nuova registrazione': 'New recording', 'La registrazione precedente viene eliminata da questa scheda.': 'The previous recording will be deleted from this tab.', 'Continua': 'Continue', 'In alcuni punti il suono era troppo forte e può risultare distorto.': 'The sound was too loud in places and may be distorted.',
        'Scarta la registrazione': 'Discard the recording', 'Vuoi eliminare questa registrazione?': 'Delete this recording?', 'Elimina': 'Delete', 'Prima ferma la registrazione.': 'Stop the recording first.', 'Registrazione': 'Recording',
        /* Modifica */
        'Apri': 'Open', 'Salva': 'Save', 'Forma d\'onda': 'Waveform', 'Nessun file aperto': 'No file open', 'Apri un file audio': 'Open an audio file', 'Inizio': 'Start', 'Fine': 'End', 'Selezione': 'Selection', 'Cursore': 'Cursor', 'Durata': 'Length',
        'Vai all\'inizio': 'Go to start', 'Rimpicciolisci': 'Zoom out', 'Ingrandisci': 'Zoom in', 'Ripeti l\'ascolto': 'Loop playback', 'Taglia': 'Cut', 'Tieni': 'Trim', 'Copia': 'Copy', 'Incolla': 'Paste', 'Silenzio': 'Silence', 'Somma': 'Join', 'Effetti': 'Effects', 'Annulla': 'Undo', 'Ripeti': 'Redo', 'Invia al Mixer': 'Send to Mixer',
        'File lungo': 'Long file', 'Apri lo stesso': 'Open anyway', 'Inizio della selezione': 'Selection start', 'Fine della selezione': 'Selection end', 'millesimi': 'ms', 'Usa': 'Use',
        'Dall\'inizio del file': 'From the start of the file', 'Fino alla fine del file': 'To the end of the file', 'Dolce': 'Smooth', 'Lineare': 'Linear', 'Applica': 'Apply', 'Aggiungi': 'Add',
        'Aggiungi uno o più file a quello aperto, uno dopo l\'altro.': 'Add one or more files to the open one, one after the other.', 'In fondo': 'At the end', 'All\'inizio': 'At the start',
        /* effetti */
        'Volume e Normalizza': 'Volume and Normalize', 'Normalizza': 'Normalize', 'Punto più forte': 'Loudest point', 'Volume alza o abbassa tutto. Normalizza porta il punto più forte al livello scelto.': 'Volume raises or lowers everything. Normalize brings the loudest point to the chosen level.',
        'Equalizzatore': 'Equalizer', 'Bassi': 'Bass', 'Medi': 'Mids', 'Acuti': 'Treble', 'Compressore': 'Compressor', 'Soglia': 'Threshold', 'Rapporto': 'Ratio', 'Attacco': 'Attack', 'Rilascio': 'Release', 'Recupero volume': 'Make-up gain', 'Distorsore': 'Distortion', 'Forza': 'Drive', 'Tono': 'Tone', 'Livello': 'Level',
        'Eco': 'Echo', 'Distanza': 'Delay', 'Ripetizioni': 'Repeats', 'Quantità': 'Mix', 'Riverbero': 'Reverb', 'Grandezza': 'Size', 'Morbidezza': 'Softness', 'Velocità': 'Speed', 'Profondità': 'Depth', 'Ritorno': 'Feedback', 'Semitoni': 'Semitones', 'Centesimi': 'Cents',
        'Cambia la nota senza cambiare la durata. Oltre qualche semitono si sentono dei difetti.': 'Changes the pitch without changing the length. Beyond a few semitones you will hear artifacts.', 'Suono originale': 'Original sound', 'Ottava sotto': 'Octave down', 'Ottava sopra': 'Octave up', 'Rende meglio su una nota alla volta.': 'Works best on one note at a time.',
        'Mantieni la nota': 'Keep the pitch', 'Inverti': 'Reverse', 'Fa sentire il suono al contrario.': 'Plays the sound backwards.', 'Su tutto il file. Per lavorare su una parte, prima selezionala.': 'On the whole file. To work on a part, select it first.', 'Ripristina': 'Reset', 'Altri effetti': 'Other effects',
        /* salvataggio e lavori */
        'Nome': 'Name', 'Tutto': 'Everything', 'Salvataggio': 'Saving', 'Apertura del file': 'Opening the file', 'Creo il mix': 'Creating the mix', 'il dispositivo non sa leggere questo formato': 'the device cannot read this format', 'tutte le tracce sono mute': 'all the tracks are muted',
        'audio non trovato in memoria': 'audio not found in memory', 'errore nel calcolo': 'processing error', 'AIFF non leggibile': 'unreadable AIFF', 'file vuoto': 'empty file', 'MP3 non disponibile': 'MP3 not available',
        /* Mixer */
        'Nessuna traccia': 'No tracks', 'Aggiungi file audio': 'Add audio files', 'Aggiungi il file di Modifica': 'Add the file from Edit', '+ File audio': '+ Audio file', '+ Da Modifica': '+ From Edit', 'Mix in Modifica': 'Mix to Edit', 'Salva il mix': 'Save the mix', 'Muto': 'Mute', 'Togli la traccia': 'Remove the track', 'Togli': 'Remove', 'In Modifica non c\'è nessun file aperto.': 'There is no file open in Edit.',
        /* Setup */
        'Lingua': 'Language', 'Memoria': 'Storage', 'Svuota la memoria': 'Clear storage', 'Svuota': 'Clear', 'Installa bald cat': 'Install bald cat', 'Installa': 'Install', 'Formati': 'Formats', 'Versione e crediti': 'Version and credits', 'Coccolato da': 'Cuddled by', 'MP3: lamejs, dal progetto LAME (licenza LGPL).': 'MP3: lamejs, from the LAME project (LGPL license).', 'Licenze': 'Licenses',
        'Vengono eliminati il file aperto, le tracce del Mixer, la registrazione e i passi da annullare. I file già salvati sul dispositivo non si toccano.': 'This deletes the open file, the Mixer tracks, the recording and the undo steps. Files already saved on the device are not touched.',
        'Spazio sul dispositivo esaurito: il lavoro resta aperto ma si perde chiudendo l\'app.': 'The device is out of space: your work stays open but will be lost when you close the app.', 'Non riesco a conservare il lavoro: si perde chiudendo l\'app.': 'Your work cannot be stored: it will be lost when you close the app.',
        /* avviso di chiusura */
        'Vuoi chiudere bald cat?': 'Close bald cat?', 'Chiudi': 'Close', 'Premi ancora Indietro per uscire': 'Press Back again to exit',
        /* installazione (js/base.js) */
        'App bald cat già installata': 'bald cat app already installed', 'Installazione di bald cat avviata': 'Installing bald cat', 'Installazione annullata': 'Installation cancelled', 'Impossibile installare bald cat': 'Cannot install bald cat', 'service worker non registrato': 'service worker not registered',
        'la pagina non è aperta in HTTPS': 'the page is not open over HTTPS', 'il browser non supporta le app web': 'the browser does not support web apps', 'su iPhone usa Condividi → Aggiungi alla schermata Home': 'on iPhone use Share → Add to Home Screen',
        'il browser non ha proposto l\'installazione (app forse già installata, oppure browser non compatibile)': 'the browser did not offer installation (the app may already be installed, or the browser is not compatible)'
    };
    /* [forma italiana, inglese]: $1, $2 restano come sono; con una funzione si traducono anche i pezzi */
    var FORME = [
        [/^(.+) non riuscito: ([\s\S]*)$/, function (m, a, b) { return t(a) + ' failed: ' + t(b); }], [/^Prova non riuscita: ([\s\S]*)$/, function (m, a) { return 'Preview failed: ' + t(a); }],
        [/^Non riesco a tornare a questo passo: ([\s\S]*)$/, function (m, a) { return 'Cannot go back to this step: ' + t(a); }],
        [/^Microfono (\d+)$/, 'Microphone $1'], [/^Il microfono non parte: /, 'The microphone does not start: '],
        [/^"([\s\S]*)" dura (\S+)\. Oltre i 15 minuti il dispositivo può rallentare o esaurire la memoria\.$/, '"$1" is $2 long. Beyond 15 minutes the device may slow down or run out of memory.'],
        [/^Sulla selezione: /, 'On the selection: '], [/^Al punto /, 'At '], [/^Copiati (.*)\.$/, 'Copied $1.'], [/^Aggiunge silenzio al punto (\S+)\. Con una selezione, invece, la rende muta\.$/, 'Adds silence at $1. With a selection, it mutes the selection instead.'],
        [/^(\S+) · circa (\S+) MB( · 32 bit: solo per altri programmi audio)?$/, function (m, a, b, c) { return a + ' · about ' + b + ' MB' + (c ? ' · 32 bit: only for other audio software' : ''); }],
        [/^Salvato: /, 'Saved: '], [/^Volume abbassato di (\S+) dB per non distorcere\.$/, 'Volume lowered by $1 dB to avoid distortion.'], [/^Volume del mix abbassato di (\S+) dB per non distorcere\.$/, 'Mix volume lowered by $1 dB to avoid distortion.'],
        [/^da (\d\S*)$/, 'at $1'], [/^Punto di inizio di /, 'Start point of '], [/^Togli (?=.)/, 'Remove '], [/^Volume di /, 'Volume of '], [/^Vuoi togliere "([\s\S]*)" dal Mixer\?$/, 'Remove "$1" from the Mixer?'], [/^Inizio di /, 'Start of '], [/^(-?\d+) decibel$/, '$1 decibels'],
        [/^La memoria è vuota\./, 'Storage is empty.'], [/^File aperto, tracce del Mixer, registrazione e passi da annullare occupano (\S+) MB\./, 'The open file, Mixer tracks, recording and undo steps take up $1 MB.'],
        [/ Restano anche chiudendo l'app\.$/, ' They are kept even when you close the app.'], [/ Il dispositivo non permette di conservarli: si perdono chiudendo l'app\.$/, ' The device does not allow storing them: they are lost when you close the app.'],
        [/^Su questo dispositivo si può salvare in ([^.]*)\./, 'This device can save as $1.'], [/ Non disponibile: /, ' Not available: ']
    ];
    var L = 'it'; try { if (localStorage.getItem('baldcat/lingua') === 'en') L = 'en'; } catch (e) {}
    function t(s) {
        if (L !== 'en') return s;
        if (Object.prototype.hasOwnProperty.call(EN, s)) return EN[s];
        FORME.forEach(function (f) { s = s.replace(f[0], f[1]); });
        return s;
    }
    App.t = function (s) { return s === 'Annulla' ? (L === 'en' ? 'Cancel' : s) : t(s); };      /* avvisi di js/base.js: li' "Annulla" chiude senza fare niente */
    Cat.t = t; Cat.lingua = L; Cat.sep = L === 'en' ? '.' : ',';
    /* cambio di lingua: si aspetta che il lavoro sia in memoria, poi la pagina si riapre in Setup */
    Cat.cambiaLingua = async function (v) {
        if (v === L) return;
        try { localStorage.setItem('baldcat/lingua', v); if (localStorage.getItem('baldcat/lingua') !== v) return; sessionStorage.setItem('baldcat/setup', '1'); } catch (e) { return; }
        try { await Cat.salva(); await Cat.attesa(); } catch (e) {}
        location.reload();
    };
    d.documentElement.lang = L;
    if (L !== 'en') return;

    var NOMI = '#dNome, .tr-a > b, script, style', ATT = ['aria-label', 'aria-valuetext'];        /* nomi dei file: mai tradotti */
    function scritta(n) {
        var p = n.parentElement; if (!p || p.closest(NOMI)) return;
        var v = n.data, c = v.trim(); if (!c) return;
        /* nelle finestre "Annulla" chiude senza fare niente, nella barra degli strumenti torna indietro di un passo */
        var q = c === 'Annulla' && p.closest('dialog') ? 'Cancel' : t(c);
        if (q !== c) n.data = v.match(/^\s*/)[0] + q + v.match(/\s*$/)[0];
    }
    function attributi(e) { ATT.forEach(function (a) { var v = e.getAttribute(a); if (v) { var q = t(v); if (q !== v) e.setAttribute(a, q); } }); }
    function tutta(e) {
        if (e.nodeType === 3) { scritta(e); return; } if (e.nodeType !== 1) return;
        var g = d.createTreeWalker(e, NodeFilter.SHOW_TEXT), n; while ((n = g.nextNode())) scritta(n);
        attributi(e); e.querySelectorAll('[aria-label], [aria-valuetext]').forEach(attributi);
    }
    tutta(d.body);
    new MutationObserver(function (l) {
        l.forEach(function (m) { if (m.type === 'characterData') scritta(m.target); else if (m.type === 'attributes') attributi(m.target); else m.addedNodes.forEach(tutta); });
    }).observe(d.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATT });
})(window, document);

/* ---------- pagina ---------- */
(function (w, d) {
    'use strict';
    var $ = function (x) { return d.getElementById(x); }, SR = 48000, S = Cat.S, LUNGO = 15 * 60, b = d.body;

    /* ---------- schede ----------
       Si cambiano dalla barra o con lo swipe. Intestazione e contenuto sfumano (.25 s ed .25 s), poi l'evidenziazione della barra scorre sulla scheda scelta.
       "scheda" = scheda scelta; b.dataset.scheda = quella che si vede, 'setup' con il Setup aperto. */
    var NOMI = ['registra', 'modifica', 'mixer'], PRIMA = 1;                   /* ordine della barra; scheda che si apre all'avvio */
    var barra = d.querySelector('.barra'), tasti = barra.querySelectorAll('button'), scheda = NOMI[PRIMA], passoSetup = null;
    var cambio = null, luce = null, sfumaFino = 0, tocco = null;
    function parte(k) { return { registra: w.CatRecorder, mixer: w.CatMix, modifica: { entra: function () { misure(); tutto(); }, esci: pausa } }[k]; }
    function accendi() { barra.style.setProperty('--i', NOMI.indexOf(scheda)); tasti.forEach(function (e) { if (e.dataset.v === scheda) e.setAttribute('aria-current', 'page'); else e.removeAttribute('aria-current'); }); }
    function vedi(k) { d.querySelectorAll('.sch').forEach(function (s) { s.hidden = s !== $('s-' + k); }); b.dataset.scheda = k; w.scrollTo(0, 0); }
    /* mentre si registra non si cambia scheda e non si esce */
    function occupato() { if (!w.CatRecorder.registra()) return false; Cat.avviso('Prima ferma la registrazione.'); return true; }
    Cat.scheda = function (k) {
        if (k === scheda || passoSetup || occupato()) return;
        var attesa = w.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 250;
        parte(scheda).esci(); scheda = k; App.ricordaScheda(NOMI.indexOf(k));
        clearTimeout(cambio); clearTimeout(luce); sfumaFino = Date.now() + 2 * attesa;
        b.classList.add('cambia');
        cambio = setTimeout(function mostra() {
            if (tocco) { cambio = setTimeout(mostra, 30); return; }            /* altro swipe in corso: si aspetta */
            vedi(scheda); b.classList.remove('cambia'); parte(scheda).entra();
            luce = setTimeout(accendi, attesa);
        }, attesa);
    };
    /* true mentre le schede stanno sfumando: onde e tracce, allora, non si trascinano */
    Cat.inCambio = function () { return Date.now() < sfumaFino; };
    tasti.forEach(function (e) { e.addEventListener('click', function () { Cat.scheda(e.dataset.v); }); });

    /* swipe: verso sinistra la scheda dopo, verso destra quella prima, in giro circolare. Non vale su cursori e campi, sulle parti che si trascinano
       (data-swipe-proprio), nel Setup, con una finestra aperta e in orizzontale */
    d.addEventListener('touchstart', function (e) {
        tocco = null;
        if (passoSetup || w.matchMedia('(orientation: landscape)').matches) return;
        if (e.touches.length !== 1 || d.querySelector('dialog[open]') || e.target.closest('.barra, input, textarea, select')) return;
        if (!Cat.inCambio() && e.target.closest('[data-swipe-proprio]')) return;
        tocco = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        var el = e.target;                                                     /* in ascolto sull'elemento toccato: gli eventi arrivano anche se intanto la schermata cambia */
        function fine(ev) {
            el.removeEventListener('touchend', fine); el.removeEventListener('touchcancel', fine);
            var t = tocco; tocco = null; if (!t || ev.type !== 'touchend') return;
            var dx = ev.changedTouches[0].clientX - t.x, dy = ev.changedTouches[0].clientY - t.y;
            if (Math.abs(dx) < 50 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
            Cat.scheda(NOMI[(NOMI.indexOf(scheda) + (dx < 0 ? 1 : -1) + NOMI.length) % NOMI.length]);
        }
        el.addEventListener('touchend', fine, { passive: true }); el.addEventListener('touchcancel', fine, { passive: true });
    }, { passive: true });

    /* ---------- indietro ----------
       Ogni cosa che si apre (qui il Setup) si mette in cima a "strada" con la sua funzione di chiusura; indietro chiude l'ultima.
       Con la strada vuota compare l'avviso di chiusura di js/base.js.
       Su Android ogni passo ha un CloseWatcher (riceve il comando indietro), altrove una voce nella cronologia */
    var AVVIO = Date.now(), strada = [], inRitorno = 0, sospesi = [], android = /Android/i.test(navigator.userAgent) && !!w.CloseWatcher;
    function spia(p) {
        /* senza un tocco recente i browser non lo permettono: allora si aspetta il prossimo tocco */
        if (navigator.userActivation && !navigator.userActivation.isActive) { d.addEventListener('click', function () { if (strada.indexOf(p) >= 0) spia(p); }, { once: true, capture: true }); return; }
        if (!android && inRitorno) { sospesi.push(p); return; }                /* si sta ancora tornando indietro: la voce si aggiunge dopo */
        if (!android) { history.pushState({ chiudi: 1, passo: strada.indexOf(p) + 1, id: AVVIO }, ''); p.voce = true; return; }
        try { p.w = new w.CloseWatcher(); p.w.onclose = function () { p.w = null; togli(p); }; } catch (e) {}
    }
    function apriPasso(chiudi) { var p = { chiudi: chiudi }; strada.push(p); spia(p); return p; }
    function togli(p) { var i = strada.indexOf(p); if (i < 0) return; while (strada.length > i) { var q = strada.pop(); if (q.w) { var x = q.w; q.w = null; x.destroy(); } q.chiudi(); } }
    /* passo aperto senza un tocco (Setup riaperto tornando dal Tutorial): il primo indietro arriva a js/base.js, che lo passa qui */
    App.indietro = function () { if (occupato()) return true; var p = strada[strada.length - 1]; if (!p || p.w || p.voce) return false; togli(p); return true; };
    /* chiusura chiesta da un pulsante dell'app: si tolgono anche le voci dalla cronologia */
    function chiudiPasso(p) {
        var i = strada.indexOf(p); if (i < 0) return;
        var n = strada.slice(i).filter(function (q) { return q.voce; }).length; togli(p);
        if (n) { inRitorno++; history.go(-n); }
    }
    if (!android) w.addEventListener('popstate', function (e) {
        if (inRitorno) { if (!--inRitorno) sospesi.splice(0).forEach(function (p) { if (strada.indexOf(p) >= 0) spia(p); }); return; }
        var s = e.state || {}, n = s.passo || 0; if (n && s.id !== AVVIO) { history.go(-n); return; }      /* voci di prima di un ricaricamento: si saltano */
        if (strada.length > n) togli(strada[n]);
    });

    /* rotella: apre il Setup; toccata di nuovo lo chiude e si torna alla scheda di prima, come "indietro" */
    function apriSetup() {
        if (occupato()) return;
        clearTimeout(cambio); clearTimeout(luce); b.classList.remove('cambia'); accendi();
        parte(scheda).esci(); vedi('setup'); $('vSetup').setAttribute('aria-current', 'page'); setup();
        passoSetup = apriPasso(function () { passoSetup = null; $('vSetup').removeAttribute('aria-current'); vedi(scheda); parte(scheda).entra(); });
    }
    $('vSetup').addEventListener('click', function () { if (passoSetup) chiudiPasso(passoSetup); else apriSetup(); });
    /* presentazione e manuale: si aspetta che il lavoro sia in memoria; al ritorno si riapre il Setup, come dopo il cambio di lingua. Se la pagina viene ripresa com'era, il segno non serve */
    $('tutorial').addEventListener('click', async function () { try { sessionStorage.setItem('baldcat/setup', '1'); await Cat.salva(); await Cat.attesa(); } catch (e) {} App.vai('manualecat.html'); });
    w.addEventListener('pageshow', function (e) { if (e.persisted) try { sessionStorage.removeItem('baldcat/setup'); } catch (er) {} });

    /* ---------- finestre ---------- */
    var tAvv = 0;
    Cat.avviso = function (t) { var a = $('avviso'); a.textContent = t; a.hidden = false; clearTimeout(tAvv); tAvv = setTimeout(function () { a.hidden = true; }, 4500); };
    $('avviso').addEventListener('click', function () { this.hidden = true; });
    var dlg = $('dlg');
    /* apre la finestra con "html" e restituisce il valore del pulsante premuto (data-r), null se chiusa. pronta(dlg, chiudi) collega i comandi */
    function finestra(titolo, html, pronta) {
        return new Promise(function (s) {
            dlg.innerHTML = '<div class="scelta-in"><div class="section-title"></div>' + html + '</div>'; dlg.querySelector('.section-title').textContent = titolo; dlg.returnValue = '';
            function tocco(e) { var t = e.target.closest('[data-r]'); if (t) dlg.close(t.dataset.r); else if (e.target === dlg) { var r = dlg.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) dlg.close(''); } }
            function fine() { dlg.removeEventListener('click', tocco); s(dlg.returnValue || null); }
            dlg.addEventListener('click', tocco); dlg.addEventListener('close', fine, { once: true });
            if (pronta) pronta(dlg, function (v) { dlg.close(v || ''); });
            if (!dlg.open) dlg.showModal();
        });
    }
    function testo(t) { var p = d.createElement('p'); p.textContent = t; return '<p class="testo">' + p.innerHTML + '</p>'; }
    Cat.chiedi = function (titolo, t, si) { return finestra(titolo, testo(t) + '<div class="due"><button type="button" class="btn" data-r="">Annulla</button><button type="button" class="btn pieno" data-r="si"></button></div>', function (x) { x.querySelector('[data-r="si"]').textContent = si; }).then(function (r) { return r === 'si'; }); };
    /* punto del suono scritto a mano: restituisce i campioni oppure null */
    Cat.chiediTempo = function (titolo, n, max) {
        var ms = Math.round(n / 48), v = null;
        return finestra(titolo, '<div class="ora"><label>min<input type="number" inputmode="numeric" min="0" id="oM"></label><label>sec<input type="number" inputmode="numeric" min="0" max="59" id="oS"></label><label>millesimi<input type="number" inputmode="numeric" min="0" max="999" id="oL"></label></div>' +
            '<div class="quattro">' + [-100, -10, 10, 100].map(function (k) { return '<button type="button" class="btn" data-k="' + k + '">' + (k > 0 ? '+' : '−') + Math.abs(k) + '<small>ms</small></button>'; }).join('') + '</div><div class="due"><button type="button" class="btn" data-r="">Annulla</button><button type="button" class="btn pieno" id="oOk">Usa</button></div>', function (x, chiudi) {
            var M = x.querySelector('#oM'), Z = x.querySelector('#oS'), L = x.querySelector('#oL');
            function scrivi(t) { t = Math.max(0, Math.min(Math.round(max / 48), t)); M.value = Math.floor(t / 60000); Z.value = Math.floor(t / 1000) % 60; L.value = t % 1000; }
            function leggi() { return (+M.value || 0) * 60000 + (+Z.value || 0) * 1000 + (+L.value || 0); }
            scrivi(ms); x.querySelectorAll('[data-k]').forEach(function (k) { k.addEventListener('click', function () { scrivi(leggi() + +k.dataset.k); }); });
            x.querySelectorAll('input').forEach(function (i) { i.addEventListener('focus', function () { i.select(); }); });
            x.querySelector('#oOk').addEventListener('click', function () { v = Math.max(0, Math.min(max, leggi() * 48)); chiudi('ok'); });
        }).then(function (r) { return r ? v : null; });
    };
    /* lavoro lungo con barra: f(avanza(0-1), interrotto()) */
    Cat.lavoro = async function (titolo, f) {
        var via = false, a = $('attendi'), v = $('atVia'), t = setTimeout(function () { if (!a.open) a.showModal(); }, 250);
        $('atTit').textContent = titolo; $('atBar').style.width = '0%'; v.disabled = false;
        function ferma() { via = true; v.disabled = true; } function no(e) { e.preventDefault(); ferma(); }
        v.onclick = ferma; a.addEventListener('cancel', no);
        try { return await f(function (x) { $('atBar').style.width = Math.round(x * 100) + '%'; }, function () { return via; }); }
        catch (e) { Cat.avviso(titolo + ' non riuscito: ' + (e && e.message || e)); return null; }
        finally { clearTimeout(t); a.removeEventListener('cancel', no); if (a.open) a.close(); }
    };

    /* ---------- apertura dei file ---------- */
    var dopoFile = null;
    Cat.scegliFile = function (tanti, f) { dopoFile = f; $('file').multiple = !!tanti; $('file').value = ''; $('file').click(); };
    $('file').addEventListener('change', async function () {
        var l = Array.prototype.slice.call(this.files), f = dopoFile, out = []; if (!l.length || !f) return;
        for (var i = 0; i < l.length; i++) {
            var s = await Cat.durata(l[i]);
            if (s > LUNGO && !(await Cat.chiedi('File lungo', '"' + l[i].name + '" dura ' + Cat.tempo(s * SR, false) + '. Oltre i 15 minuti il dispositivo può rallentare o esaurire la memoria.', 'Apri lo stesso'))) continue;
            var x = await Cat.lavoro('Apertura del file', async function (avanza) { avanza(.3); try { return await Cat.apri(l[i]); } catch (e) { throw new Error(e.name === 'EncodingError' || /decode/i.test(e.message) ? 'il dispositivo non sa leggere questo formato' : e.message); } });
            if (x) out.push(x);
        }
        if (out.length) f(out);
    });

    /* ---------- Modifica: vista e selezione ---------- */
    var A = 0, Z = 0, cur = 0, va = 0, vz = 1, test = null, giro = false;      /* selezione A-Z (uguali = nessuna), cursore, tratto visibile, posizione d'ascolto */
    var sosta = null, avvio = 0;                                               /* punto della pausa; cursore da cui era partito l'ascolto */
    var cv = $('cv'), cvm = $('cvm'), chiesto = false, W = 0, H = 0, K = 1;
    function n() { return S.doc ? S.doc.n : 0; }
    function haSel() { return Z > A; }
    function tratto() { return haSel() ? [A, Z] : [0, n()]; }
    function misure() { K = w.devicePixelRatio || 1; [cv, cvm].forEach(function (c) { var r = c.getBoundingClientRect(); c.width = Math.round(r.width * K); c.height = Math.round(r.height * K); }); W = cv.width; H = cv.height; }
    function vista(a, z) { var L = Math.max(480, Math.min(n(), z - a)); a = Math.max(0, Math.min(n() - L, a)); va = a; vz = a + L; dis(); }
    function tutto() { vista(0, n()); scritte(); }
    function dis() { if (!chiesto) { chiesto = true; requestAnimationFrame(function () { chiesto = false; disegna(); }); } }
    function px(t) { return (t - va) / (vz - va) * W; }
    function onda(g, s, a, z, w0, h, forte, spento, sa, sz) {
        var f = Cat.forma(s, a, z, w0), m = h / 2;
        for (var x = 0; x < w0; x++) { var t = a + (x + .5) / w0 * (z - a), y0 = m - Math.min(1, f[2 * x + 1]) * m * .94, y1 = m - Math.max(-1, f[2 * x]) * m * .94; g.fillStyle = sz > sa && t >= sa && t < sz ? forte : spento; g.fillRect(x, y0, 1, Math.max(K, y1 - y0)); }
    }
    function disegna() {
        if (b.dataset.scheda !== 'modifica' || !W) return;
        var g = cv.getContext('2d'), s = S.doc, i; g.clearRect(0, 0, W, H); var m = cvm.getContext('2d'); m.clearRect(0, 0, cvm.width, cvm.height); if (!s) return;
        var R = 20 * K, h = H - R;
        /* righello */
        var per = (vz - va) / SR, pass = [.01, .02, .05, .1, .2, .5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600].find(function (p) { return per / p <= W / K / 62; }) || 1200;
        g.font = 11 * K + 'px ' + getComputedStyle(b).fontFamily; g.textAlign = 'center'; g.textBaseline = 'middle';
        for (i = Math.ceil(va / SR / pass); i * pass * SR <= vz; i++) { var x = px(i * pass * SR), t = Cat.tempo(i * pass * SR); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x, R, K, h); g.fillStyle = '#a9b8c6'; if (x > 18 * K && x < W - 18 * K) g.fillText(pass >= 1 ? t.split(/[.,]/)[0] : t.slice(0, pass >= .1 ? -2 : -1), x, R / 2); }
        g.save(); g.translate(0, R);
        if (haSel()) { g.fillStyle = 'rgba(77,178,255,.17)'; g.fillRect(px(A), 0, px(Z) - px(A), h); }
        onda(g, s, va, vz, W, h, '#ffffff', '#4db2ff', A, Z);
        g.fillStyle = 'rgba(148,161,172,.35)'; g.fillRect(0, h / 2, W, K);
        if (haSel()) [A, Z].forEach(function (q, j) { var X = px(q); if (X < -20 * K || X > W + 20 * K) return; g.fillStyle = '#4db2ff'; g.fillRect(X - K, 0, 2 * K, h); g.beginPath(); g.roundRect(X - 9 * K, j ? h - 34 * K : 0, 18 * K, 34 * K, 6 * K); g.fill(); g.fillStyle = '#00101f'; g.fillRect(X - 3 * K, (j ? h - 24 * K : 10 * K), 1.500 * K, 14 * K); g.fillRect(X + 1.500 * K, (j ? h - 24 * K : 10 * K), 1.500 * K, 14 * K); });
        var c = test !== null ? test : sosta !== null ? sosta : haSel() ? null : cur; if (c !== null) { g.fillStyle = test === null && sosta === null ? '#ffd60a' : '#ffffff'; g.fillRect(px(c) - K, 0, 2 * K, h); }
        g.restore();
        /* tutto il file, con il tratto visibile */
        var mw = cvm.width, mh = cvm.height; onda(m, s, 0, n(), mw, mh, '#ffffff', '#2f78b3', A, Z);
        var a = va / n() * mw, z = Math.max(a + 4 * K, vz / n() * mw); m.fillStyle = 'rgba(77,178,255,.16)'; m.fillRect(a, 0, z - a, mh); m.strokeStyle = '#4db2ff'; m.lineWidth = K * 1.500; m.strokeRect(a + K * .75, K * .75, z - a - K * 1.500, mh - K * 1.500);
        if (c !== null) { m.fillStyle = '#fff'; m.fillRect(c / n() * mw, 0, K, mh); }
    }
    function scritte() {
        var s = S.doc, v = !s; $('vuoto').hidden = !v; cv.style.visibility = v ? 'hidden' : '';
        $('dNome').textContent = s ? s.nome : ''; $('dInfo').textContent = s ? Cat.tempo(s.n, false) + ' · ' + (s.nc > 1 ? 'stereo' : 'mono') : '';
        $('tA').firstChild.textContent = haSel() ? 'Inizio' : 'Cursore'; $('tA').lastChild.textContent = Cat.tempo(haSel() ? A : cur); $('tZ').lastChild.textContent = haSel() ? Cat.tempo(Z) : '–'; $('tD').firstChild.textContent = haSel() ? 'Selezione' : 'Durata'; $('tD').lastChild.textContent = Cat.tempo(haSel() ? Z - A : n());
        ['salva', 'tA', 'tZ', 'tD', 'zInizio', 'zMeno', 'play', 'zPiu', 'giro'].forEach(function (k) { $(k).disabled = v; });
        var si = { taglia: haSel(), tieni: haSel() && Z - A < n(), copia: haSel(), incolla: !!S.appunti, silenzio: true, entra: true, esce: true, somma: true, effetti: true, annulla: S.undo.length > 0, ripeti: S.redo.length > 0, mixer: true };
        d.querySelectorAll('[data-f]').forEach(function (e) { var f = e.dataset.f; e.disabled = !si[f] || v && ['annulla', 'ripeti', 'incolla'].indexOf(f) < 0; });
    }
    function sel(a, z) { sosta = null; A = Math.max(0, Math.min(n(), Math.round(a))); Z = Math.max(A, Math.min(n(), Math.round(z))); scritte(); dis(); }
    /* dopo una modifica: la vista resta dov'era, se possibile */
    function dopo(a, z, intero) { sosta = null; A = Z = 0; cur = Math.max(0, Math.min(n(), a || 0)); if (z > a) { A = a; Z = Math.min(n(), z); } if (intero || vz - va > n()) tutto(); else vista(va, vz); scritte(); }
    Cat.quando(function () { scritte(); dis(); });

    /* un dito: tocco = cursore, trascinando = selezione o bordo; due dita = ingrandisci e sposta */
    var dita = new Map(), gesto = null, orlo = 0;
    function tx(x) { var r = cv.getBoundingClientRect(); return va + (x - r.left) / r.width * (vz - va); }
    cv.addEventListener('pointerdown', function (e) {
        if (!S.doc || Cat.inCambio()) return; cv.setPointerCapture(e.pointerId); dita.set(e.pointerId, e.clientX);
        if (dita.size === 2) { var p = Array.from(dita.values()); gesto = { t: 'zoom', d: Math.max(20, Math.abs(p[0] - p[1])), c: tx((p[0] + p[1]) / 2), L: vz - va }; return; }
        if (dita.size > 2) return;
        var r = cv.getBoundingClientRect(), k = r.width / (vz - va), x = e.clientX - r.left, da = Math.abs((A - va) * k - x), dz = Math.abs((Z - va) * k - x);
        gesto = haSel() && Math.min(da, dz) < 22 ? { t: 'sel', f: da < dz ? Z : A, x: e.clientX, m: true } : { t: 'sel', f: tx(e.clientX), x: e.clientX, m: false };
    });
    cv.addEventListener('pointermove', function (e) {
        if (!dita.has(e.pointerId) || !gesto) return; dita.set(e.pointerId, e.clientX);
        if (gesto.t === 'zoom') { if (dita.size < 2) return; var p = Array.from(dita.values()), r = cv.getBoundingClientRect(), L = Math.max(480, Math.min(n(), gesto.L * gesto.d / Math.max(20, Math.abs(p[0] - p[1])))), f = ((p[0] + p[1]) / 2 - r.left) / r.width; vista(gesto.c - f * L, gesto.c - f * L + L); return; }
        if (gesto.t === 'sel') { if (!gesto.m && Math.abs(e.clientX - gesto.x) < 8) return; if (!gesto.m && CatPlayer.attivo()) pausa(); gesto.m = true; gesto.ora = e.clientX; tira(); if (!orlo) orlo = requestAnimationFrame(bordo); }
    });
    function tira() { var t = tx(gesto.ora); sel(Math.min(t, gesto.f), Math.max(t, gesto.f)); }
    function bordo() {          /* vicino ai margini la vista scorre da sola */
        orlo = 0; if (!gesto || gesto.t !== 'sel' || !gesto.m) return;
        var r = cv.getBoundingClientRect(), x = gesto.ora - r.left, s = x < 18 ? x - 18 : x > r.width - 18 ? x - r.width + 18 : 0;
        if (s && vz - va < n()) { var q = Math.max(-40, Math.min(40, s)) / 1200 * (vz - va); vista(va + q, vz + q); tira(); }
        orlo = requestAnimationFrame(bordo);
    }
    function su(e) {
        if (!dita.delete(e.pointerId)) return; var g = gesto;
        if (g && g.t === 'sel') { if (!g.m && e.type === 'pointerup') { cur = Math.max(0, Math.min(n(), Math.round(tx(e.clientX)))); sosta = null; A = Z = 0; scritte(); dis(); if (CatPlayer.attivo()) suona(); } gesto = null; }
        else if (!dita.size) gesto = null;
    }
    cv.addEventListener('pointerup', su); cv.addEventListener('pointercancel', su);
    cv.addEventListener('wheel', function (e) { if (!S.doc) return; e.preventDefault(); zoom(e.deltaY > 0 ? 1.25 : .8, tx(e.clientX)); }, { passive: false });
    var sp = null;
    function mini(e) { var r = cvm.getBoundingClientRect(), c = (e.clientX - r.left) / r.width * n() - sp, L = vz - va; vista(c - L / 2, c + L / 2); }
    cvm.addEventListener('pointerdown', function (e) { if (!S.doc || Cat.inCambio()) return; cvm.setPointerCapture(e.pointerId); var r = cvm.getBoundingClientRect(), t = (e.clientX - r.left) / r.width * n(); sp = t >= va && t <= vz ? t - (va + vz) / 2 : 0; mini(e); });
    cvm.addEventListener('pointermove', function (e) { if (sp !== null) mini(e); });
    ['pointerup', 'pointercancel'].forEach(function (t) { cvm.addEventListener(t, function () { sp = null; }); });
    function zoom(f, c) { if (c === undefined) c = test !== null ? test : haSel() ? (A + Z) / 2 : cur >= va && cur <= vz ? cur : (va + vz) / 2; var L = Math.max(480, Math.min(n(), (vz - va) * f)), q = Math.max(0, Math.min(1, (c - va) / (vz - va))); vista(c - q * L, c - q * L + L); }
    $('zPiu').addEventListener('click', function () { zoom(.5); }); $('zMeno').addEventListener('click', function () { zoom(2); });
    w.addEventListener('resize', function () { if (b.dataset.scheda === 'modifica') { misure(); disegna(); } });

    /* ---------- ascolto ---------- */
    function tastoPlay() { var s = CatPlayer.attivo(); $('play').classList.toggle('attivo', s); $('play').setAttribute('aria-label', s ? 'Pausa' : 'Ascolta'); }
    /* pausa: si riprende dallo stesso punto; senza selezione anche il cursore si ferma li' */
    function pausa() { var p = CatPlayer.attivo() ? test : null; CatPlayer.ferma(); test = null; if (p !== null) { sosta = p; if (!haSel()) cur = p; } tastoPlay(); scritte(); dis(); }
    function suona() {
        var s = S.doc, a = haSel() ? A : cur, z = haSel() ? Z : n(); if (!haSel() && a > n() - 100) a = cur = 0;
        if (sosta !== null && sosta >= (haSel() ? A : 0) && sosta < z - 100) a = sosta; else avvio = a; sosta = null;
        CatPlayer.suona({ tracce: [{ leggi: function (x, y) { return Cat.leggi(s, x, y); }, n: s.n }], da: a, a: z, giro: giro, giroDa: haSel() ? A : 0,
            posto: function (p) { test = p; if (!gesto && (p < va || p > vz) && vz - va < n()) vista(p, p + vz - va); $('tA').lastChild.textContent = Cat.tempo(p); dis(); }, fine: function () { test = null; if (!haSel()) cur = avvio; tastoPlay(); scritte(); dis(); } }).then(tastoPlay);
    }
    $('play').addEventListener('click', function () { if (CatPlayer.attivo()) pausa(); else suona(); });
    $('giro').addEventListener('click', function () { giro = !giro; this.setAttribute('aria-pressed', giro); if (CatPlayer.attivo()) { pausa(); suona(); } });
    $('zInizio').addEventListener('click', function () { cur = 0; sosta = null; if (!haSel()) vista(0, vz - va); if (CatPlayer.attivo()) suona(); scritte(); dis(); });
    $('tA').addEventListener('click', async function () { pausa(); var t = await Cat.chiediTempo(haSel() ? 'Inizio della selezione' : 'Cursore', haSel() ? A : cur, n()); if (t === null) return; if (haSel()) sel(Math.min(t, Z), Math.max(t, Z)); else { cur = t; sosta = null; scritte(); dis(); } });
    $('tZ').addEventListener('click', async function () { pausa(); var t = await Cat.chiediTempo('Fine della selezione', haSel() ? Z : n(), n()); if (t === null) return; var f = haSel() ? A : cur; sel(Math.min(t, f), Math.max(t, f)); });
    $('tD').addEventListener('click', function () { if (haSel()) { cur = A; sosta = null; A = Z = 0; scritte(); dis(); } else sel(0, n()); });

    /* ---------- strumenti ---------- */
    function usa(s, a, z, intero) { if (vz - va >= n() - 1) intero = true; Cat.metti(s); dopo(a, z, intero); }          /* se si vedeva tutto il file, si continua a vederlo tutto */
    /* unione di due tratti dopo un taglio: 5 ms di passaggio dolce, cosi' non si sente lo scatto */
    function cuci(s, a, z) {
        var N = 240; if (a < N || z - N < a || z >= s.n) return Cat.fetta(s.pezzi, 0, a).concat(Cat.fetta(s.pezzi, z, s.n));
        var x = Cat.leggi(s, a - N, a), y = Cat.leggi(s, z - N, z), R = new Cat.Raccolta(s.nc);
        x.forEach(function (u, c) { for (var i = 0; i < N; i++) { var g = (i + .5) / N; u[i] = u[i] * (1 - g) + y[c][i] * g; } }); R.metti(x);
        return Cat.fetta(s.pezzi, 0, a - N).concat(R.fine(), Cat.fetta(s.pezzi, z, s.n));
    }
    async function applica(titolo, nome, p) {
        var s = S.doc, t = tratto(), c = haSel(), r = await Cat.lavoro(titolo, function (av, via) { return Cat.effetto(s, t[0], t[1], nome, p, av, via); });
        if (r && r !== s) usa(r, c ? t[0] : 0, c ? t[0] + Math.round((t[1] - t[0]) * (nome === 'velocita' ? 100 / p.velocita : 1)) : 0, !c);
    }
    async function dissolvi(verso) {
        var s = S.doc, nome = verso > 0 ? 'Fade in' : 'Fade out', a, z, q = { c: 'dolce', s: Math.min(3, s.n / SR) };
        var r = await finestra(nome, '<p class="testo" id="fDove"></p>' + (haSel() ? '' : cursore('s', 'Durata', .1, Math.min(20, s.n / SR), .1, q.s, 's')) + '<div class="due" id="fCurva"><button type="button" class="btn on" data-c="dolce">Dolce</button><button type="button" class="btn" data-c="lineare">Lineare</button></div><div class="due"><button type="button" class="btn" data-r="">Annulla</button><button type="button" class="btn pieno" data-r="si">Applica</button></div>', function (x) {
            x.querySelector('#fDove').textContent = haSel() ? 'Sulla selezione: ' + Cat.tempo(A) + ' – ' + Cat.tempo(Z) : verso > 0 ? 'Dall\'inizio del file' : 'Fino alla fine del file';
            collega(x, q); x.querySelectorAll('[data-c]').forEach(function (k) { k.addEventListener('click', function () { q.c = k.dataset.c; x.querySelectorAll('[data-c]').forEach(function (j) { j.classList.toggle('on', j === k); }); }); });
        });
        if (!r) return; var N = Math.round(q.s * SR), h = haSel();
        a = h ? A : verso > 0 ? 0 : Math.max(0, s.n - N); z = h ? Z : verso > 0 ? Math.min(s.n, N) : s.n;
        var o = await Cat.lavoro(nome, function (av, via) { return Cat.effetto(s, a, z, 'fade', { verso: verso, curva: q.c }, av, via); });
        if (o) usa(o, h ? a : 0, h ? z : 0);
    }
    async function somma() {
        var s = S.doc, dove = await finestra('Somma', testo('Aggiungi uno o più file a quello aperto, uno dopo l\'altro.') + '<div class="colonna"><button type="button" class="btn" data-r="fine">In fondo</button><button type="button" class="btn" data-r="inizio">All\'inizio</button><button type="button" class="btn" data-r="cursore"></button><button type="button" class="btn" data-r="">Annulla</button></div>', function (x) { x.querySelector('[data-r="cursore"]').textContent = 'Al punto ' + Cat.tempo(haSel() ? A : cur); });
        if (!dove) return; var p = dove === 'fine' ? s.n : dove === 'inizio' ? 0 : haSel() ? A : cur;
        Cat.scegliFile(true, function (l) { var pz = l.reduce(function (o, x) { return o.concat(x.pezzi); }, []), L = pz.reduce(function (t, x) { return t + x.n; }, 0); usa(Cat.suono(s.nome, Cat.fetta(s.pezzi, 0, p).concat(pz, Cat.fetta(s.pezzi, p, s.n))), p, p + L, true); });
    }
    var FERRI = {
        taglia: function () { var a = A; usa(Cat.suono(S.doc.nome, cuci(S.doc, A, Z)), a); },
        tieni: function () { usa(Cat.suono(S.doc.nome, Cat.fetta(S.doc.pezzi, A, Z)), 0, 0, true); },
        copia: function () { S.appunti = Cat.suono(S.doc.nome, Cat.fetta(S.doc.pezzi, A, Z)); Cat.salva(); scritte(); Cat.avviso('Copiati ' + Cat.tempo(Z - A) + '.'); },
        incolla: function () { var s = S.doc, c = S.appunti; if (!s) { usa(c, 0, 0, true); return; } var a = haSel() ? A : cur, z = haSel() ? Z : cur; usa(Cat.suono(s.nome, Cat.fetta(s.pezzi, 0, a).concat(c.pezzi, Cat.fetta(s.pezzi, z, s.n))), a, a + c.n); },
        silenzio: async function () {
            var s = S.doc; if (haSel()) { var a = A, z = Z; usa(Cat.suono(s.nome, Cat.fetta(s.pezzi, 0, a).concat(Cat.silenzio(z - a, s.nc), Cat.fetta(s.pezzi, z, s.n))), a, z); return; }
            var q = { s: 1 }, r = await finestra('Silenzio', testo('Aggiunge silenzio al punto ' + Cat.tempo(cur) + '. Con una selezione, invece, la rende muta.') + cursore('s', 'Durata', .1, 20, .1, 1, 's') + '<div class="due"><button type="button" class="btn" data-r="">Annulla</button><button type="button" class="btn pieno" data-r="si">Aggiungi</button></div>', function (x) { collega(x, q); });
            if (r) { var N = Math.round(q.s * SR), c = cur; usa(Cat.suono(s.nome, Cat.fetta(s.pezzi, 0, c).concat(Cat.silenzio(N, s.nc), Cat.fetta(s.pezzi, c, s.n))), c, c + N); }
        },
        entra: function () { return dissolvi(1); }, esce: function () { return dissolvi(-1); }, somma: somma, effetti: effetti,
        annulla: function () { return vai(Cat.annulla); }, ripeti: function () { return vai(Cat.ripeti); },
        mixer: function () { CatMix.aggiungi(S.doc); Cat.scheda('mixer'); }
    };
    async function vai(f) { var l = n(); try { await f(); } catch (e) { Cat.avviso('Non riesco a tornare a questo passo: ' + e.message); return; } A = Z = 0; sosta = null; cur = Math.min(cur, n()); if (l !== n()) tutto(); else dis(); scritte(); }
    d.querySelectorAll('[data-f]').forEach(function (e) { e.addEventListener('click', function () { pausa(); FERRI[e.dataset.f](); }); });
    function apri() { pausa(); Cat.scegliFile(false, function (l) { usa(l[0], 0, 0, true); }); }
    $('apri').addEventListener('click', apri); $('apri2').addEventListener('click', apri);

    /* ---------- cursori delle finestre ---------- */
    function num(v, st) { return (st < 1 ? v.toFixed(st < .1 ? 2 : 1) : String(Math.round(v))).replace('.', Cat.sep).replace('-', '−'); }
    function cursore(k, nome, min, max, st, v, u) { return '<label class="reg" data-k="' + k + '" data-u="' + (u || '') + '"><span>' + nome + '</span><b>' + num(v, st) + ' ' + (u || '') + '</b><input type="range" min="' + min + '" max="' + max + '" step="' + st + '" value="' + v + '"></label>'; }
    function collega(x, q, f) { x.querySelectorAll('.reg').forEach(function (l) { var i = l.querySelector('input'); i.addEventListener('input', function () { q[l.dataset.k] = +i.value; l.querySelector('b').textContent = num(+i.value, +i.step) + ' ' + l.dataset.u; if (f) f(); }); }); }

    /* ---------- effetti ----------
       [chiave, nome, minimo, massimo, passo, valore iniziale, unita'] ; "nota" = interruttore */
    var EFF = [
        ['volume', 'Volume e Normalizza', [['db', 'Volume', -30, 30, .5, 3, 'dB'], ['picco', 'Punto più forte', -12, 0, .5, -1, 'dB']], 'Volume alza o abbassa tutto. Normalizza porta il punto più forte al livello scelto.'],      /* due modi: q.modo */
        ['eq', 'Equalizzatore', [['bassi', 'Bassi', -15, 15, .5, 0, 'dB'], ['medi', 'Medi', -15, 15, .5, 0, 'dB'], ['acuti', 'Acuti', -15, 15, .5, 0, 'dB']]],
        ['compressore', 'Compressore', [['soglia', 'Soglia', -50, 0, 1, -22, 'dB'], ['rapporto', 'Rapporto', 1.5, 20, .5, 4, ': 1'], ['attacco', 'Attacco', 1, 100, 1, 10, 'ms'], ['rilascio', 'Rilascio', 20, 1000, 10, 150, 'ms'], ['guadagno', 'Recupero volume', 0, 24, .5, 6, 'dB']]],
        ['overdrive', 'Overdrive', [['forza', 'Forza', 0, 100, 1, 50, '%'], ['tono', 'Tono', 0, 100, 1, 55, '%'], ['livello', 'Livello', -24, 12, .5, 0, 'dB']]],
        ['distorsore', 'Distorsore', [['forza', 'Forza', 0, 100, 1, 60, '%'], ['tono', 'Tono', 0, 100, 1, 50, '%'], ['livello', 'Livello', -24, 12, .5, 0, 'dB']]],
        ['fuzz', 'Fuzz', [['forza', 'Forza', 0, 100, 1, 65, '%'], ['tono', 'Tono', 0, 100, 1, 50, '%'], ['livello', 'Livello', -24, 12, .5, 0, 'dB']]],
        ['eco', 'Eco', [['tempo', 'Distanza', 50, 1500, 10, 350, 'ms'], ['ripeti', 'Ripetizioni', 0, 85, 1, 40, '%'], ['quanto', 'Quantità', 0, 100, 1, 45, '%']]],
        ['riverbero', 'Riverbero', [['stanza', 'Grandezza', 0, 100, 1, 50, '%'], ['morbido', 'Morbidezza', 0, 100, 1, 50, '%'], ['quanto', 'Quantità', 0, 100, 1, 35, '%']]],
        ['flanger', 'Flanger', [['velocita', 'Velocità', .05, 5, .05, .3, 'Hz'], ['profondita', 'Profondità', 0, 100, 1, 60, '%'], ['ritorno', 'Ritorno', 0, 95, 1, 50, '%'], ['quanto', 'Quantità', 0, 100, 1, 80, '%']]],
        ['phaser', 'Phaser', [['velocita', 'Velocità', .05, 8, .05, .5, 'Hz'], ['profondita', 'Profondità', 0, 100, 1, 75, '%'], ['ritorno', 'Ritorno', 0, 95, 1, 45, '%'], ['quanto', 'Quantità', 0, 100, 1, 100, '%']]],
        ['vibrato', 'Vibrato', [['velocita', 'Velocità', .5, 12, .1, 5, 'Hz'], ['profondita', 'Profondità', 5, 200, 5, 40, 'cent']]],
        ['tremolo', 'Tremolo', [['velocita', 'Velocità', .5, 20, .1, 5, 'Hz'], ['profondita', 'Profondità', 0, 100, 1, 70, '%']]],
        ['pitch', 'Pitch', [['semitoni', 'Semitoni', -12, 12, 1, 2, ''], ['centesimi', 'Centesimi', -50, 50, 1, 0, 'cent']], 'Cambia la nota senza cambiare la durata. Oltre qualche semitono si sentono dei difetti.'],
        ['octaver', 'Octaver', [['diretto', 'Suono originale', 0, 100, 1, 100, '%'], ['sotto', 'Ottava sotto', 0, 100, 1, 60, '%'], ['sopra', 'Ottava sopra', 0, 100, 1, 0, '%']], 'Rende meglio su una nota alla volta.'],
        ['velocita', 'Velocità', [['velocita', 'Velocità', 50, 200, 1, 100, '%'], ['nota', 'Mantieni la nota']]],
        ['inverti', 'Inverti', [], 'Fa sentire il suono al contrario.']
    ], ultimi = {};
    async function effetti() {
        var k = await finestra('Effetti', '<p class="testo" id="eDove"></p><div class="tre">' + EFF.map(function (e) { return '<button type="button" class="btn" data-r="' + e[0] + '">' + e[1] + '</button>'; }).join('') + '</div>', function (x) { x.querySelector('#eDove').textContent = dove(); });
        if (k) regola(EFF.find(function (e) { return e[0] === k; }));
    }
    function dove() { return haSel() ? 'Sulla selezione: ' + Cat.tempo(A) + ' – ' + Cat.tempo(Z) : 'Su tutto il file. Per lavorare su una parte, prima selezionala.'; }
    async function regola(e) {
        var q = ultimi[e[0]] || (ultimi[e[0]] = {}), s = S.doc, t = tratto(), N = t[1] - t[0], inv = e[0] === 'inverti', vol = e[0] === 'volume', P = null, forte = 0;
        function iniziali() { e[2].forEach(function (p) { q[p[0]] = p.length > 2 ? p[5] : true; }); if (vol) q.modo = 'volume'; }
        if (!Object.keys(q).length) iniziali();
        /* effetto da calcolare: il modo "normalizza" e' un volume deciso dal punto piu' forte di tutto il tratto, "inverti" legge al contrario */
        function ora() { if (inv) return ['volume', { db: 0 }]; if (!vol) return [e[0], Object.assign({}, q)]; if (q.modo === 'volume') return ['volume', { db: q.db }]; if (!forte) forte = Cat.picco(s, t[0], t[1]) || 1; return ['volume', { db: q.picco - 20 * Math.log10(forte) }]; }
        function leggi(a, z) { if (!inv) return Cat.leggi(s, t[0] + a, t[0] + z); var c = Cat.leggi(s, t[1] - z, t[1] - a); c.forEach(function (x) { x.reverse(); }); return c; }
        function tasto(on) { var y = dlg.querySelector('#eSenti'); if (y) { y.textContent = on ? 'Pausa' : 'Ascolta'; y.classList.toggle('attivo', on); } }
        function senti() {
            if (!P) { var da = sosta !== null ? sosta : haSel() ? t[0] : cur, u = inv ? 0 : da - t[0]; P = CatPlayer.prova({ leggi: leggi, n: N, nc: s.nc, da: u > N - 4800 ? 0 : u, errore: function (x) { tasto(false); Cat.avviso('Prova non riuscita: ' + x.message); } }); }
            if (P.suona()) { P.pausa(); tasto(false); } else { P.cambia.apply(P, ora()); P.via(); tasto(true); }
        }
        var r = await finestra(e[1], (e[3] ? testo(e[3]) : '') + (vol ? '<div class="due"><button type="button" class="btn" data-m="volume">Volume</button><button type="button" class="btn" data-m="normalizza">Normalizza</button></div>' : '') + e[2].map(function (p) { return p.length > 2 ? cursore(p[0], p[1], p[2], p[3], p[4], q[p[0]], p[6]) : '<div class="riga"><span class="lungo">' + p[1] + '</span><button type="button" class="leva" role="switch" data-s="' + p[0] + '" aria-checked="' + q[p[0]] + '" aria-label="' + p[1] + '"><i></i></button></div>'; }).join('') +
            '<p class="testo" id="eDove"></p><div class="due"><button type="button" class="btn" id="eSenti">Ascolta</button><button type="button" class="btn" id="eRip">Ripristina</button></div><div class="due"><button type="button" class="btn" data-r="lista">Altri effetti</button><button type="button" class="btn pieno" data-r="si">Applica</button></div>', function (x) {
            x.querySelector('#eDove').textContent = dove();
            function nuovo() { if (P) P.cambia.apply(P, ora()); }          /* il brano continua, cambia solo l'effetto */
            collega(x, q, nuovo); x.querySelectorAll('[data-s]').forEach(function (l) { l.addEventListener('click', function () { q[l.dataset.s] = !q[l.dataset.s]; l.setAttribute('aria-checked', q[l.dataset.s]); nuovo(); }); });
            /* riporta sullo schermo i valori di q */
            function scrivi() {
                x.querySelectorAll('.reg').forEach(function (l) { var i = l.querySelector('input'), k = l.dataset.k; i.value = q[k]; l.querySelector('b').textContent = num(q[k], +i.step) + ' ' + l.dataset.u; if (vol) l.hidden = (k === 'picco') !== (q.modo === 'normalizza'); });
                x.querySelectorAll('[data-s]').forEach(function (l) { l.setAttribute('aria-checked', q[l.dataset.s]); });
                x.querySelectorAll('[data-m]').forEach(function (l) { l.classList.toggle('on', l.dataset.m === q.modo); l.setAttribute('aria-pressed', l.dataset.m === q.modo); });
            }
            x.querySelectorAll('[data-m]').forEach(function (l) { l.addEventListener('click', function () { q.modo = l.dataset.m; scrivi(); nuovo(); }); });
            x.querySelector('#eRip').hidden = !e[2].length; x.querySelector('#eSenti').parentNode.classList.toggle('uno', !e[2].length);
            x.querySelector('#eRip').addEventListener('click', function () { iniziali(); scrivi(); nuovo(); });
            x.querySelector('#eSenti').addEventListener('click', senti); scrivi();
        });
        if (P) await P.chiudi();
        if (r === 'lista') effetti(); else if (r === 'si') { if (vol && q.modo === 'normalizza') applica('Normalizza', 'normalizza', { db: q.picco }); else applica(vol ? 'Volume' : e[1], e[0], Object.assign({}, q)); }
    }

    /* ---------- salvataggio ---------- */
    var FORM = [['mp3', 'MP3'], ['m4a', 'M4A'], ['ogg', 'OGG'], ['webm', 'WebM'], ['wav', 'WAV'], ['flac', 'FLAC'], ['aiff', 'AIFF']], KB = { mp3: [128, 192, 256, 320], m4a: [96, 128, 192, 256], ogg: [64, 96, 128, 192], webm: [64, 96, 128, 192] }, BIT = { wav: [16, 24, 32], flac: [16, 24], aiff: [16, 24] }, puo = null;
    var scelto = { f: 'mp3', q: { mp3: 192, m4a: 192, ogg: 128, webm: 128, wav: 16, flac: 16, aiff: 16 } };
    try { var v0 = JSON.parse(localStorage.getItem('baldcat/salva') || 'null'); if (v0 && v0.q) scelto = v0; } catch (e) {}
    Cat.salvaFile = async function (s, a, z) {
        if (!puo) try { puo = await Cat.formati(); } catch (e) { puo = { wav: true, aiff: true, flac: true, mp3: true }; }
        if (!puo[scelto.f]) scelto.f = 'mp3';
        var parte = z > a && (a > 0 || z < s.n), solo = parte, nome = '';
        var r = await finestra('Salva', '<label class="campo">Nome<input type="text" id="sNome" maxlength="80" autocomplete="off"></label>' + (parte ? '<div class="due"><button type="button" class="btn" data-p="1">Selezione</button><button type="button" class="btn" data-p="0">Tutto</button></div>' : '') +
            '<div class="quattro" id="sForm">' + FORM.filter(function (f) { return puo[f[0]]; }).map(function (f) { return '<button type="button" class="btn" data-x="' + f[0] + '">' + f[1] + '</button>'; }).join('') + '</div><div class="quattro" id="sQual"></div><p class="testo" id="sPeso"></p><div class="due"><button type="button" class="btn" data-r="">Annulla</button><button type="button" class="btn pieno" id="sOk">Salva</button></div>', function (x, chiudi) {
            var N = x.querySelector('#sNome'); N.value = s.nome;
            function mostra() {
                var f = scelto.f, l = KB[f] || BIT[f], u = KB[f] ? 'kbps' : 'bit', sec = (solo ? z - a : s.n) / SR, q = scelto.q[f];
                x.querySelectorAll('[data-x]').forEach(function (k) { k.classList.toggle('on', k.dataset.x === f); k.setAttribute('aria-pressed', k.dataset.x === f); }); x.querySelectorAll('[data-p]').forEach(function (k) { k.classList.toggle('on', (k.dataset.p === '1') === solo); });
                var box = x.querySelector('#sQual'); box.innerHTML = ''; l.forEach(function (v) { var k = d.createElement('button'); k.type = 'button'; k.className = 'btn' + (v === q ? ' on' : ''); k.innerHTML = v + '<small>' + u + '</small>'; k.addEventListener('click', function () { scelto.q[f] = v; mostra(); }); box.appendChild(k); });
                var mb = KB[f] ? sec * q / 8000 : sec * SR * s.nc * q / 8e6 * (f === 'flac' ? .6 : 1); x.querySelector('#sPeso').textContent = Cat.tempo(sec * SR, false) + ' · circa ' + (mb < 10 ? mb.toFixed(1).replace('.', Cat.sep) : Math.round(mb)) + ' MB' + (f === 'wav' && q === 32 ? ' · 32 bit: solo per altri programmi audio' : '');
            }
            x.querySelectorAll('[data-x]').forEach(function (k) { k.addEventListener('click', function () { scelto.f = k.dataset.x; mostra(); }); }); x.querySelectorAll('[data-p]').forEach(function (k) { k.addEventListener('click', function () { solo = k.dataset.p === '1'; mostra(); }); });
            x.querySelector('#sOk').addEventListener('click', function () { nome = N.value.trim().replace(/[\\/:*?"<>|]+/g, '-') || 'bald cat'; chiudi('si'); }); mostra();
        });
        if (!r) return false; if (!solo) { a = 0; z = s.n; }
        try { localStorage.setItem('baldcat/salva', JSON.stringify(scelto)); } catch (e) {}
        var f = scelto.f, q = scelto.q[f], blob = await Cat.lavoro('Salvataggio', async function (av, via) {
            var m = Cat.picco(s, a, z), g = m > 1 && !(f === 'wav' && q === 32) ? .989 / m : 1; if (g < 1) Cat.avviso('Volume abbassato di ' + (-20 * Math.log10(g)).toFixed(1).replace('.', Cat.sep) + ' dB per non distorcere.');
            return Cat.esporta(s, a, z, f, KB[f] ? { kbps: q } : { bit: q }, g, av, via);
        });
        if (!blob) return false;
        var u = URL.createObjectURL(blob), l = d.createElement('a'); l.href = u; l.download = nome + '.' + (f === 'aiff' ? 'aiff' : f); d.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
        if ($('avviso').hidden) Cat.avviso('Salvato: ' + l.download); return true;
    };
    $('salva').addEventListener('click', function () { pausa(); Cat.salvaFile(S.doc, haSel() ? A : 0, haSel() ? Z : 0); });

    /* ---------- Setup ---------- */
    async function setup() {
        var mb = Cat.inMemoria() / 1048576; $('memo').textContent = (mb < .1 ? 'La memoria è vuota.' : 'File aperto, tracce del Mixer, registrazione e passi da annullare occupano ' + Math.round(mb * 10) / 10 + ' MB.') + (mb < .1 && Cat.suDisco() ? '' : Cat.suDisco() ? ' Restano anche chiudendo l\'app.' : ' Il dispositivo non permette di conservarli: si perdono chiudendo l\'app.');
        $('memo').textContent = $('memo').textContent.replace(/(\d)\.(\d)/, '$1' + Cat.sep + '$2'); $('svuota').disabled = mb < .1; $('installa').hidden = App.installata();
        if (!puo) try { puo = await Cat.formati(); } catch (e) {}
        if (puo) { var no = FORM.filter(function (f) { return !puo[f[0]]; }).map(function (f) { return f[1]; }); $('forma').textContent = 'Su questo dispositivo si può salvare in ' + FORM.filter(function (f) { return puo[f[0]]; }).map(function (f) { return f[1]; }).join(', ') + '.' + (no.length ? ' Non disponibile: ' + no.join(', ') + '.' : ''); }
    }
    d.querySelectorAll('#lingua button').forEach(function (k) { k.classList.toggle('on', k.dataset.l === Cat.lingua); k.setAttribute('aria-pressed', k.dataset.l === Cat.lingua); k.addEventListener('click', function () { Cat.cambiaLingua(k.dataset.l); }); });
    $('svuota').addEventListener('click', async function () { if (!(await Cat.chiedi('Svuota la memoria', 'Vengono eliminati il file aperto, le tracce del Mixer, la registrazione e i passi da annullare. I file già salvati sul dispositivo non si toccano.', 'Svuota'))) return; S.doc = S.appunti = S.rec = null; S.mix = []; S.undo = []; S.redo = []; A = Z = cur = 0; sosta = null; Cat.cambia(); await Cat.salva(); setup(); });
    $('bInstalla').addEventListener('click', function () { var k = this; k.disabled = true; $('stInstalla').textContent = ''; App.installa().then(function (m) { $('stInstalla').textContent = m; k.disabled = false; }); });

    w.addEventListener('cat-memoria', function (e) { Cat.avviso(e.detail === 'QuotaExceededError' ? 'Spazio sul dispositivo esaurito: il lavoro resta aperto ma si perde chiudendo l\'app.' : 'Non riesco a conservare il lavoro: si perde chiudendo l\'app.'); });
    Cat.inizia = async function () {
        var ritorno = false; try { ritorno = !!sessionStorage.getItem('baldcat/setup'); sessionStorage.removeItem('baldcat/setup'); } catch (e) {}      /* dopo il cambio di lingua o il Tutorial si riapre il Setup */
        var k = scheda = NOMI[App.schedaIniziale(NOMI.length, PRIMA, ritorno)];
        accendi(); vedi(k); if (k === 'modifica') misure(); scritte(); await Cat.avvia(); cur = 0; tutto();
        if (ritorno) { apriSetup(); return; }
        if (passoSetup || k === 'modifica' || scheda !== k) return;
        parte(k).entra();
        if (k === 'registra') d.addEventListener('click', function () { CatPlayer.contesto().resume(); }, { once: true, capture: true });      /* senza un tocco il browser tiene fermo l'audio */
    };
})(window, document);
