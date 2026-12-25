/* config.js - dati di bald cat, letti dalle pagine (js/base.js) e dal service worker (sw.js).

   NUOVA VERSIONE: cambiare il numero qui e in tutti i "?v=" delle pagine (cerca e sostituisci 1.00.010 in tutta la cartella).
   Il numero in fondo allo splash e nel Setup si aggiorna da solo. */
self.CONFIG = {
    id: 'baldcat',                 /* nome della copia salvata per l'uso senza rete */
    nome: 'Bald Cat',               /* nome negli avvisi e nell'installazione */
    versione: '1.00.010',
    /* pagine in cui l'ultimo "indietro" chiede "Vuoi chiudere Bald Cat?" */
    pagine: [
        'splashcat.html',
        'baldcat.html'
    ]
};
