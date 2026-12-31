/* manualecat.js - TESTI del manuale di bald cat (presentazione e istruzioni). La pagina manualecat.html li mostra e basta:
   per aggiornare il manuale si modifica solo questo file.

   COME SI AGGIORNA
   - Ogni testo e' una coppia: [`italiano`, `inglese`]. La lingua e' quella scelta nel Setup.
   - Quando cambia una funzione: si cerca la sua voce nella sezione e si riscrive la coppia.
   - Funzione nuova: si aggiunge una riga { nome, testo } nella sezione giusta. Funzione tolta: si cancella la sua riga.
   - Sezione nuova: si copia un blocco { titolo, righe } intero. L'indice in cima alla pagina si aggiorna da solo.
   - Alla fine si cambia il numero di versione dell'app, come scritto in js/config.js.

   TIPI DI RIGA
     { testo: [it, en] }                          paragrafo
     { sotto: [it, en] }                          titoletto
     { nome: [it, en], testo: [it, en] }          comando con la sua spiegazione; "icona" (facoltativa) = disegno del pulsante
     { passi: [it, en], lista: [[it, en], ...] }  istruzioni numerate
     { vai: 'pagina.html', testo: [it, en] }      pulsante verso un'altra pagina dell'app
   Nei testi si puo' usare <b>...</b> per i nomi dei pulsanti. */
window.MANUALE = {
    tool: 'bald cat',
    versione: '1.00.015',

    presentazione: {
        titolo: [`Registra, taglia (cut) e mixa<br>From meows to roars!`, `Record, cut and mix<br>From meows to roars!`],
        testo: [
            [`<b>bald cat</b> è uno studio audio in versione mobile. Registri o apri un file, lo tagli, aggiungi effetti, sovrapponi più tracce e salvi nel formato che ti serve.`,
             `<b>bald cat</b> is an audio studio in mobile form. Record or open a file, cut it, add effects, layer several tracks and save in the format you need.`],
            [`I file originali non vengono mai modificati: <b>bald cat</b> lavora su una copia e ne salva una nuova. Tutto il lavoro si svolge sul dispositivo, senza inviare l'audio a nessun server o servizio esterno.`,
             `The original files are never changed: <b>bald cat</b> works on a copy and saves a new one. All the work happens on the device, and the audio is never sent to any server or external service.`]
        ],
        punti: [
            [`<b>Registra</b> Con il microfono del dispositivo o uno esterno, con il controllo della qualità.`, `<b>Record</b> With the device's microphone or an external one, with a quality check.`],
            [`<b>Modifica</b> Taglia, incolla, unisci, fade e 16 effetti da ascoltare prima di applicarli.`, `<b>Edit</b> Cut, paste, join, fade and 16 effects you can hear before applying.`],
            [`<b>Mixer</b> Più tracce insieme, ognuna con il suo volume e la sua posizione.`, `<b>Mixer</b> Several tracks together, each with its own volume and position.`],
            [`<b>Formati</b> MP3, M4A, OGG, WebM, WAV, FLAC e AIFF.`, `<b>Formats</b> MP3, M4A, OGG, WebM, WAV, FLAC and AIFF.`]
        ]
    },

    sezioni: [
        {
            titolo: [`Per iniziare`, `Getting started`],
            righe: [
                { passi: [`Tagliare un brano`, `Trimming a track`], lista: [
                    [`In Modifica tocca <b>Apri</b> e scegli il file.`, `In Edit tap <b>Open</b> and choose the file.`],
                    [`Trascina il dito sull'onda per selezionare la parte da tenere.`, `Drag your finger across the waveform to select the part to keep.`],
                    [`Tocca <b>Tieni</b>.`, `Tap <b>Trim</b>.`],
                    [`Tocca <b>Salva</b>, scegli il formato e salva la copia.`, `Tap <b>Save</b>, choose the format and save the copy.`]
                ] },
                { nome: [`Le schede`, `The tabs`], testo: [`Registra, Modifica e Mixer si aprono dalla barra, in basso in verticale e a sinistra in orizzontale. In verticale puoi anche scorrere il dito a destra o a sinistra, fuori dalle onde e dai cursori. Il Setup si apre dalla rotella delle impostazioni; toccandola di nuovo si chiude.`, `Record, Edit and Mixer open from the bar, at the bottom in portrait and on the left in landscape. In portrait you can also swipe right or left, away from the waveforms and sliders. Setup opens from the settings gear; tap it again to close.`] },
                { nome: [`Il lavoro resta`, `Your work stays`], testo: [`Il file aperto, le tracce del Mixer, l'ultima registrazione e i passi da annullare si ritrovano anche dopo aver chiuso l'app. Per averli come file sul dispositivo, però, bisogna salvarli.`, `The open file, the Mixer tracks, the last recording and the undo steps are still there after closing the app. To have them as files on the device, though, you need to save them.`] },
                { nome: [`Indietro`, `Back`], testo: [`Chiude il Setup, se è aperto. Altrimenti chiede conferma prima di chiudere l'app.`, `Closes Setup, if it is open. Otherwise it asks before closing the app.`] }
            ]
        },
        {
            titolo: [`Registra`, `Record`],
            righe: [
                { testo: [`Il microfono è acceso solo in questa scheda. La prima volta il dispositivo chiede il permesso di usarlo.`, `The microphone is on only in this tab. The first time, the device asks for permission to use it.`] },
                { passi: [`Registrare`, `Recording`], lista: [
                    [`Scegli il microfono e leggi la qualità accanto.`, `Choose the microphone and read the quality next to it.`],
                    [`Fai una prova di volume: le tacche intorno al pulsante devono arrivare al giallo solo nei punti più forti, mai al rosso.`, `Test the volume: the marks around the button should reach yellow only at the loudest points, never red.`],
                    [`Tocca il pulsante grande per iniziare e di nuovo per fermare.`, `Tap the large button to start and again to stop.`]
                ] },
                { nome: [`Microfono`, `Microphone`], testo: [`<b>Predefinito</b> è quello scelto dal dispositivo, <b>Mic 1</b> la modalità vivavoce, <b>Mic 2</b> la modalità telefonata. Cuffie, microfoni USB e Bluetooth compaiono con il loro nome. Non tutti i dispositivi li mostrano tutti.`, `<b>Default</b> is the one the device chooses, <b>Mic 1</b> is speakerphone mode, <b>Mic 2</b> is call mode. Headsets, USB and Bluetooth microphones appear with their own names. Not every device shows all of them.`] },
                { nome: [`Qualità`, `Quality`], testo: [`Si misura dal suono, quindi serve un po' di voce o di musica. Verde è piena, azzurro è buona, giallo è telefonica: succede spesso con il Bluetooth, e prima di registrare compare un avviso.`, `It is measured from the sound, so it needs some voice or music. Green is full, light blue is good, yellow is phone-call quality: common with Bluetooth, and a warning appears before recording.`] },
                { nome: [`Guadagno`, `Gain`], testo: [`Alza o abbassa la registrazione, da −50 a +20 dB. Toccando il numero torna a 0. Se il suono è già distorto nel microfono abbassarlo non basta: allontanati.`, `Raises or lowers the recording, from −50 to +20 dB. Tap the number to go back to 0. If the sound is already distorted in the microphone, lowering it is not enough: move away.`] },
                { nome: [`Mentre registri`, `While recording`], testo: [`Lo schermo resta acceso, se il dispositivo lo permette, e ogni 10 secondi quello che hai registrato viene messo al sicuro. Per cambiare scheda bisogna prima fermare.`, `The screen stays on, if the device allows it, and every 10 seconds what you have recorded is stored safely. To change tab you must stop first.`] },
                { sotto: [`Dopo la registrazione`, `After recording`] },
                { nome: [`Ascolta`, `Play`], testo: [`Fa sentire la registrazione. Con la pausa si riprende dallo stesso punto.`, `Plays the recording. After a pause it resumes from the same point.`] },
                { nome: [`Modifica`, `Edit`], testo: [`La apre in Modifica, al posto del file aperto.`, `Opens it in Edit, in place of the open file.`] },
                { nome: [`Mixer`, `Mixer`], testo: [`La aggiunge come nuova traccia.`, `Adds it as a new track.`] },
                { nome: [`Scarta`, `Discard`], testo: [`La elimina, dopo una conferma. Anche iniziare una nuova registrazione elimina la precedente da questa scheda: prima portala in Modifica o nel Mixer.`, `Deletes it, after confirmation. Starting a new recording also deletes the previous one from this tab: send it to Edit or the Mixer first.`] }
            ]
        },
        {
            titolo: [`Modifica: onda e ascolto`, `Edit: waveform and playback`],
            righe: [
                { nome: [`Apri`, `Open`], testo: [`Apre un file audio, o l'audio di un video MP4 o WebM. I formati leggibili dipendono dal dispositivo. Oltre i 15 minuti compare un avviso, perché il dispositivo può rallentare.`, `Opens an audio file, or the audio of an MP4 or WebM video. Which formats can be read depends on the device. Beyond 15 minutes a warning appears, because the device may slow down.`] },
                { nome: [`Un tocco sull'onda`, `Tap the waveform`], testo: [`Sposta il cursore, la linea gialla, e toglie la selezione.`, `Moves the cursor, the yellow line, and clears the selection.`] },
                { nome: [`Trascina sull'onda`, `Drag on the waveform`], testo: [`Seleziona. Per correggere, trascina una delle due maniglie. Vicino al margine l'onda scorre da sola.`, `Selects. To adjust, drag one of the two handles. Near the edge the waveform scrolls by itself.`] },
                { nome: [`Due dita`, `Two fingers`], testo: [`Ingrandiscono e spostano la vista. La striccia sotto mostra tutto il file: trascina il riquadro per spostarti.`, `Zoom and move the view. The strip below shows the whole file: drag the frame to move around.`] },
                { nome: [`Inizio, Fine, Selezione`, `Start, End, Selection`], testo: [`Tocca <b>Inizio</b> o <b>Fine</b> per scrivere il tempo esatto, fino al millesimo. Tocca <b>Selezione</b> per toglierla. Senza selezione al suo posto c'è <b>Durata</b>, che seleziona tutto.`, `Tap <b>Start</b> or <b>End</b> to enter the exact time, down to the millisecond. Tap <b>Selection</b> to clear it. With no selection you see <b>Length</b> instead, which selects everything.`] },
                { sotto: [`I pulsanti sotto l'onda`, `The buttons below the waveform`] },
                { icona: `<path d="M6 5 v14"/><path class="pieno-i" d="M18 5 L8.500 12 L18 19 Z"/>`, nome: [`Vai all'inizio`, `Go to start`], testo: [`Riporta il cursore all'inizio.`, `Moves the cursor back to the start.`] },
                { icona: `<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500 L21 21 M7.500 10.500 h6 M10.500 7.500 v6"/>`, nome: [`Lenti + e −`, `Magnifiers + and −`], testo: [`Ingrandiscono e rimpiccioliscono la vista.`, `Zoom the view in and out.`] },
                { icona: `<path class="pieno-i" d="M7 4.500 L19 12 L7 19.500 Z"/>`, nome: [`Ascolta`, `Play`], testo: [`Suona la selezione oppure, se non c'è, dal cursore in poi. Con la pausa si riprende dallo stesso punto.`, `Plays the selection or, if there is none, from the cursor onwards. After a pause it resumes from the same point.`] },
                { icona: `<path d="M4 11 V9.500 a3 3 0 0 1 3-3 h12 M16 3.500 l3 3 -3 3 M20 13 v1.500 a3 3 0 0 1-3 3 H5 M8 20.500 l-3-3 3-3"/>`, nome: [`Ripeti l'ascolto`, `Loop playback`], testo: [`Quando è acceso, la selezione o il file ricominciano da capo.`, `When on, the selection or the file starts over.`] }
            ]
        },
        {
            titolo: [`Modifica: strumenti`, `Edit: tools`],
            righe: [
                { testo: [`I pulsanti che hanno bisogno di una selezione restano spenti finché non la fai.`, `Buttons that need a selection stay off until you make one.`] },
                { nome: [`Taglia`, `Cut`], testo: [`Elimina la parte selezionata e unisce quello che resta. Non la copia: per spostare un pezzo usa prima <b>Copia</b>.`, `Removes the selected part and joins what is left. It does not copy it: to move a piece, use <b>Copy</b> first.`] },
                { nome: [`Tieni`, `Trim`], testo: [`Fa il contrario: resta solo la parte selezionata.`, `Does the opposite: only the selected part remains.`] },
                { nome: [`Copia`, `Copy`], testo: [`Mette da parte la selezione. Resta disponibile anche aprendo un altro file.`, `Sets the selection aside. It stays available even after opening another file.`] },
                { nome: [`Incolla`, `Paste`], testo: [`Inserisce il pezzo copiato al cursore. Se c'è una selezione, la sostituisce.`, `Inserts the copied piece at the cursor. If there is a selection, it replaces it.`] },
                { nome: [`Silenzio`, `Silence`], testo: [`Con una selezione la rende muta. Senza, aggiunge silenzio al cursore, fino a 20 secondi.`, `With a selection, it mutes it. Without one, it adds silence at the cursor, up to 20 seconds.`] },
                { nome: [`Fade in e Fade out`, `Fade in and Fade out`], testo: [`Il suono entra o esce gradualmente. Senza selezione valgono per l'inizio o la fine del file, con la durata che scegli, fino a 20 secondi. <b>Dolce</b> è più naturale, <b>Lineare</b> è regolare.`, `The sound comes in or goes out gradually. Without a selection they apply to the start or end of the file, for the length you choose, up to 20 seconds. <b>Smooth</b> is more natural, <b>Linear</b> is steady.`] },
                { nome: [`Somma`, `Join`], testo: [`Aggiunge uno o più file a quello aperto, uno dopo l'altro: in fondo, all'inizio o al punto del cursore. Per farli suonare insieme serve il Mixer.`, `Adds one or more files to the open one, one after the other: at the end, at the start or at the cursor. To play them together, use the Mixer.`] },
                { nome: [`Annulla e Ripeti`, `Undo and Redo`], testo: [`Tornano indietro e avanti tra le modifiche, fino a 40 passi. Con file molto lunghi i passi possono essere meno.`, `Go back and forth through your changes, up to 40 steps. With very long files there may be fewer.`] },
                { nome: [`Invia al Mixer`, `Send to Mixer`], testo: [`Aggiunge il file, com'è in quel momento, come nuova traccia. Le modifiche fatte dopo non cambiano la traccia.`, `Adds the file, as it is at that moment, as a new track. Later changes do not affect the track.`] }
            ]
        },
        {
            titolo: [`Effetti`, `Effects`],
            righe: [
                { passi: [`Usare un effetto`, `Using an effect`], lista: [
                    [`Seleziona una parte, oppure niente per lavorare su tutto il file.`, `Select a part, or nothing to work on the whole file.`],
                    [`Tocca <b>Effetti</b> e scegline uno.`, `Tap <b>Effects</b> and choose one.`],
                    [`Tocca <b>Ascolta</b> e muovi i cursori: il suono cambia mentre il brano continua.`, `Tap <b>Play</b> and move the sliders: the sound changes while the track keeps going.`],
                    [`Tocca <b>Applica</b>. Finché non lo fai il file non cambia.`, `Tap <b>Apply</b>. Until you do, the file does not change.`]
                ] },
                { testo: [`<b>Ripristina</b> riporta i cursori ai valori iniziali, <b>Altri effetti</b> torna all'elenco senza applicare.`, `<b>Reset</b> returns the sliders to their initial values, <b>Other effects</b> goes back to the list without applying.`] },
                { sotto: [`Volume e tono`, `Volume and tone`] },
                { nome: [`Volume e Normalizza`, `Volume and Normalize`], testo: [`<b>Volume</b> alza o abbassa tutto. <b>Normalizza</b> porta il punto più forte al livello scelto, senza distorcere.`, `<b>Volume</b> raises or lowers everything. <b>Normalize</b> brings the loudest point to the chosen level, without distortion.`] },
                { nome: [`Equalizzatore`, `Equalizer`], testo: [`Alza o abbassa bassi, medi e acuti.`, `Raises or lowers bass, mids and treble.`] },
                { nome: [`Compressore`, `Compressor`], testo: [`Riduce la differenza tra parti forti e piano. Sopra la <b>Soglia</b> il suono viene abbassato, tanto più quanto è alto il <b>Rapporto</b>. <b>Attacco</b> e <b>Rilascio</b> sono i tempi con cui inizia e smette, <b>Recupero volume</b> rialza il risultato.`, `Reduces the difference between loud and quiet parts. Above the <b>Threshold</b> the sound is lowered, more so the higher the <b>Ratio</b>. <b>Attack</b> and <b>Release</b> are how quickly it starts and stops, <b>Make-up gain</b> raises the result.`] },
                { sotto: [`Distorsione`, `Distortion`] },
                { nome: [`Overdrive, Distorsore, Fuzz`, `Overdrive, Distortion, Fuzz`], testo: [`Tre caratteri diversi di suono sporco. <b>Forza</b> decide quanto sporcare, <b>Tono</b> quanto è brillante, <b>Livello</b> il volume finale.`, `Three different kinds of dirty sound. <b>Drive</b> sets how dirty, <b>Tone</b> how bright, <b>Level</b> the final volume.`] },
                { sotto: [`Spazio`, `Space`] },
                { nome: [`Eco`, `Echo`], testo: [`Ripete il suono. <b>Distanza</b> è il tempo tra le ripetizioni, <b>Ripetizioni</b> quanto a lungo continuano, <b>Quantità</b> quanto si sentono.`, `Repeats the sound. <b>Delay</b> is the time between repeats, <b>Repeats</b> how long they go on, <b>Mix</b> how much you hear them.`] },
                { nome: [`Riverbero`, `Reverb`], testo: [`Fa sembrare il suono in una stanza, piccola o grande secondo la <b>Grandezza</b>. <b>Morbidezza</b> smorza gli acuti.`, `Makes it sound like you are in a room, small or large depending on <b>Size</b>. <b>Softness</b> dampens the treble.`] },
                { sotto: [`Movimento`, `Movement`] },
                { nome: [`Flanger e Phaser`, `Flanger and Phaser`], testo: [`Un'onda che attraversa il suono: più metallica con il Flanger, più morbida con il Phaser. <b>Velocità</b> e <b>Profondità</b> regolano il movimento, <b>Ritorno</b> lo rende più marcato.`, `A wave sweeping through the sound: more metallic with Flanger, softer with Phaser. <b>Speed</b> and <b>Depth</b> set the movement, <b>Feedback</b> makes it stronger.`] },
                { nome: [`Vibrato e Tremolo`, `Vibrato and Tremolo`], testo: [`Il vibrato fa oscillare la nota, il tremolo il volume.`, `Vibrato makes the pitch waver, tremolo the volume.`] },
                { sotto: [`Nota e tempo`, `Pitch and time`] },
                { nome: [`Pitch`, `Pitch`], testo: [`Alza o abbassa la nota fino a 12 semitoni, senza cambiare la durata. Oltre qualche semitono si sentono dei difetti.`, `Raises or lowers the pitch by up to 12 half steps, without changing the length. Beyond a few half steps you will hear artifacts.`] },
                { nome: [`Octaver`, `Octaver`], testo: [`Aggiunge la stessa nota un'ottava sotto o sopra. Rende meglio su una nota alla volta.`, `Adds the same note an octave below or above. Works best on one note at a time.`] },
                { nome: [`Velocità`, `Speed`], testo: [`Dal 50 al 200%. Con <b>Mantieni la nota</b> acceso cambia solo la durata, spento cambia anche la nota, come un disco.`, `From 50 to 200%. With <b>Keep the pitch</b> on only the length changes, with it off the pitch changes too, like a record.`] },
                { nome: [`Inverti`, `Reverse`], testo: [`Fa sentire il suono al contrario.`, `Plays the sound backwards.`] }
            ]
        },
        {
            titolo: [`Mixer`, `Mixer`],
            righe: [
                { testo: [`Qui le tracce suonano insieme. Aggiungi file dal dispositivo con <b>File audio</b>, anche più di uno, oppure il file aperto con <b>Da Modifica</b>.`, `Here the tracks play together. Add files from the device with <b>Audio file</b>, even several at once, or the open file with <b>From Edit</b>.`] },
                { nome: [`Spostare una traccia`, `Moving a track`], testo: [`Trascina la sua onda a destra o a sinistra. Per un punto esatto tocca il pulsante con il tempo, per esempio "da 0:00,000", e scrivilo.`, `Drag its waveform right or left. For an exact point tap the button with the time, for example "at 0:00.000", and enter it.`] },
                { nome: [`Volume`, `Volume`], testo: [`Il cursore sotto l'onda, da 0 a 150%. Si può muovere anche durante l'ascolto.`, `The slider below the waveform, from 0 to 150%. You can move it during playback too.`] },
                { nome: [`Muto e ×`, `Mute and ×`], testo: [`<b>Muto</b> esclude la traccia senza toglierla. <b>×</b> la toglie, dopo una conferma.`, `<b>Mute</b> leaves the track out without removing it. <b>×</b> removes it, after confirmation.`] },
                { nome: [`Ascoltare da un punto`, `Playing from a point`], testo: [`Tocca l'onda di una traccia qualsiasi per spostare il cursore.`, `Tap the waveform of any track to move the cursor.`] },
                { nome: [`Mix in Modifica`, `Mix to Edit`], testo: [`Unisce le tracce e apre il risultato in Modifica, per rifinirlo.`, `Merges the tracks and opens the result in Edit, to polish it.`] },
                { nome: [`Salva il mix`, `Save the mix`], testo: [`Unisce le tracce e salva subito un file. Le tracce restano nel Mixer.`, `Merges the tracks and saves a file right away. The tracks stay in the Mixer.`] },
                { testo: [`Se la somma delle tracce è troppo forte, il volume del mix scende quanto basta per non distorcere e un avviso dice di quanto.`, `If the tracks together are too loud, the mix volume is lowered just enough to avoid distortion, and a message says by how much.`] }
            ]
        },
        {
            titolo: [`Salvare un file`, `Saving a file`],
            righe: [
                { testo: [`Tocca <b>Salva</b> in Modifica. Se c'è una selezione puoi salvare solo quella o tutto. Prima di confermare leggi la durata e il peso del file.`, `Tap <b>Save</b> in Edit. If there is a selection you can save just that or everything. Before confirming you can read the length and size of the file.`] },
                { nome: [`MP3`, `MP3`], testo: [`Si legge ovunque. Da 128 a 320 kbps: più è alto, migliore è il suono e più pesa il file. Nel dubbio scegli questo, a 192.`, `Plays everywhere. From 128 to 320 kbps: the higher, the better the sound and the larger the file. If in doubt choose this, at 192.`] },
                { nome: [`M4A, OGG, WebM`, `M4A, OGG, WebM`], testo: [`A parità di peso suonano meglio dell'MP3, ma non tutti i lettori li aprono.`, `At the same size they sound better than MP3, but not every player opens them.`] },
                { nome: [`WAV, FLAC, AIFF`, `WAV, FLAC, AIFF`], testo: [`Senza perdita di qualità, adatti a lavorarci ancora. FLAC pesa meno degli altri due. Il WAV a 32 bit serve solo per altri programmi audio.`, `No loss of quality, good for further work. FLAC is smaller than the other two. 32-bit WAV is only for other audio software.`] },
                { testo: [`Compaiono solo i formati che il tuo dispositivo sa creare: l'elenco è in Setup. Se il suono è troppo forte il volume viene abbassato quanto basta, con un avviso.`, `Only the formats your device can create appear: the list is in Setup. If the sound is too loud the volume is lowered just enough, with a message.`] }
            ]
        },
        {
            titolo: [`Setup`, `Setup`],
            righe: [
                { nome: [`Installa`, `Install`], testo: [`Mette <b>bald cat</b> tra le app del dispositivo. Non compare se l'hai già aperto come app. Su iPhone usa Condividi, poi Aggiungi alla schermata Home.`, `Adds <b>bald cat</b> to the device's apps. It does not appear if you already opened it as an app. On iPhone use Share, then Add to Home Screen.`] },
                { nome: [`Tutorial`, `Tutorial`], testo: [`Apre queste pagine.`, `Opens these pages.`] },
                { nome: [`Formati`, `Formats`], testo: [`L'elenco dei formati in cui questo dispositivo può salvare.`, `The list of formats this device can save in.`] },
                { nome: [`Memoria`, `Storage`], testo: [`Dice quanto spazio occupa il lavoro in corso. <b>Svuota la memoria</b> elimina il file aperto, le tracce, la registrazione e i passi da annullare, e non si può tornare indietro. I file già salvati non si toccano.`, `Shows how much space your current work takes up. <b>Clear storage</b> deletes the open file, the tracks, the recording and the undo steps, and cannot be undone. Files already saved are not touched.`] },
                { nome: [`Lingua`, `Language`], testo: [`Italiano o inglese. Il lavoro aperto resta.`, `Italian or English. Your open work stays.`] }
            ]
        }
    ]
};
