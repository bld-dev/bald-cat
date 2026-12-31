/* sw.js - service worker di bald cat: fa funzionare l'app anche senza rete.
   Con la rete ogni file arriva aggiornato dal server e la copia salvata sul telefono si rinnova; senza rete si usa la copia.
   La copia e' legata al numero di versione (js/config.js): quando quella nuova e' completa, quella vecchia si elimina.

   FILE NUOVO o tolto: aggiornare l'elenco qui sotto. */
importScripts('js/config.js');

/* file da salvare per l'uso senza rete, a partire dalla cartella dell'app */
var FILE = [
    'baldcat.html',
    'index.html',
    'manualecat.html',
    'splashcat.html',
    'css/baldcat.css',
    'css/base.css',
    'css/manuale.css',
    'css/sky.css',
    'css/splashcat.css',
    'img/favicon.png',
    'img/icon-180.png',
    'img/icon-192.png',
    'img/splashcat.webp',
    'js/avvia.js',
    'js/baldcat.js',
    'js/base.js',
    'js/catcore.js',
    'js/catenc.js',
    'js/catfx.js',
    'js/catmix.js',
    'js/catplayer.js',
    'js/catrec.js',
    'js/catrecworklet.js',
    'js/catworker.js',
    'js/config.js',
    'js/lib/LICENZA-lamejs.txt',
    'js/lib/lame.min.js',
    'js/manuale.js',
    'js/manualecat.js',
    'js/splashcat.js',
    'manifest.webmanifest'
];

var QUI = self.registration.scope, NOME = CONFIG.id + '-v', CACHE = NOME + CONFIG.versione;

/* nella copia i file stanno senza ?v=... */
function chiave(u) { return u.split(/[?#]/)[0]; }

/* scarica un file e lo salva. "controlla": chiede sempre al server se e' cambiato, senza fidarsi della memoria del browser */
function scarica(u, controlla) {
    return fetch(u, { cache: controlla ? 'no-cache' : 'default' }).then(function (r) {
        if (!r.ok) return r;
        var copia = r.clone();
        return caches.open(CACHE).then(function (c) { c.put(chiave(u), copia).catch(function () {}); return r; });
    });
}

/* copie dell'app salvate sul telefono, quella attuale per prima */
function copie() {
    return caches.keys().then(function (k) {
        return k.filter(function (n) { return n.indexOf(NOME) === 0; }).sort(function (a) { return a === CACHE ? -1 : 1; });
    });
}
function salvato(u) {
    return copie().then(function (nomi) {
        return nomi.reduce(function (p, n) {
            return p.then(function (r) { return r || caches.open(n).then(function (c) { return c.match(chiave(u)); }); });
        }, Promise.resolve());
    });
}

/* salva i file che mancano, sei alla volta; quando ci sono tutti elimina le copie delle versioni precedenti */
var lavoro = null;
function riempi() {
    if (lavoro) return lavoro;
    lavoro = caches.open(CACHE).then(function (c) { return c.keys(); }).then(function (k) {
        var ho = k.map(function (r) { return r.url; }), errori = 0;
        var coda = FILE.map(function (f) { return QUI + f; }).filter(function (u) { return ho.indexOf(u) < 0; });
        function uno() {
            var u = coda.shift();
            if (!u) return;
            return scarica(u, true).then(function (r) { if (!r.ok) errori++; }, function () { errori++; }).then(uno);
        }
        return Promise.all([uno(), uno(), uno(), uno(), uno(), uno()]).then(function () {
            if (!errori) return copie().then(function (n) { return Promise.all(n.map(function (x) { return x === CACHE || caches.delete(x); })); });
        });
    }).catch(function () {}).then(function () { lavoro = null; });
    return lavoro;
}

self.addEventListener('install', function (e) { e.waitUntil(self.skipWaiting()); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('message', function (e) { if (e.data === 'riempi') e.waitUntil(riempi()); });       /* da js/base.js */

self.addEventListener('fetch', function (e) {
    var r = e.request;
    if (r.method !== 'GET' || r.url.indexOf(QUI) !== 0) return;
    e.respondWith(scarica(r.url, r.mode === 'navigate' || r.cache !== 'default').catch(function () {
        return salvato(r.url).then(function (hit) {
            if (hit) return hit;
            return r.mode === 'navigate' ? salvato(QUI + 'index.html').then(function (p) { return p || Response.error(); }) : Response.error();
        });
    }));
});
