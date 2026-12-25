/* catworker.js - lavoro pesante di bald cat fuori dalla pagina (Worker): effetti (catfx.js) e salvataggio (catenc.js).
   Messaggi { id, fai, ... } -> risposta { id, ok } oppure { id, errore }:
     puo                         formati che si possono scrivere
     fx      { nome, p, nc }     prepara un effetto;  poi  pezzo { ch } e chiudi: restituiscono { ch }
     enc     { formato, o }      prepara un file;     poi  pezzo { ch } e chiudi: chiudi restituisce { blob } */
'use strict';
importScripts('catfx.js' + self.location.search, 'catenc.js' + self.location.search);
var fx = null, enc = null, coda = Promise.resolve();
async function fai(m) {
    switch (m.fai) {
        case 'puo': return { puo: await CatEnc.puo() };
        case 'fx': fx = CatFx.crea(m.nome, m.p, m.nc); enc = null; return {};
        case 'enc':
            if (m.formato === 'mp3' && typeof self.lamejs.Mp3Encoder === 'undefined') throw new Error('MP3 non disponibile');
            enc = await CatEnc.crea(m.formato, m.o); fx = null; return {};
        case 'pezzo': if (enc) { await enc.passa(m.ch); return {}; } return { ch: fx.passa(m.ch) };
        case 'chiudi': var r = enc ? { blob: await enc.fine() } : { ch: fx.fine() }; enc = fx = null; return r;
    }
}
self.onmessage = function (e) {
    var m = e.data;
    coda = coda.then(async function () {
        try {
            if (m.fai === 'enc' && m.formato === 'mp3' && !self.lamejs) importScripts('lib/lame.min.js' + self.location.search);
            var r = await fai(m);
            self.postMessage(Object.assign({ id: m.id, ok: true }, r), (r.ch || []).map(function (x) { return x.buffer; }));
        } catch (x) { self.postMessage({ id: m.id, errore: String(x && x.message || x) }); }
    });
};
