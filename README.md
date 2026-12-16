# Bingo

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](https://www.gnu.org/licenses/gpl-3.0)

Tabellone digitale da 1 a 90 per una serata di bingo in famiglia o con amici. Estrae un numero alla volta, tiene l'ultimo in grande e mostra sempre tutti i numeri già usciti. La modalità Cartelle aggiunge cartelle numerate da stampare, il conteggio dei premi sulle cartelle attive e una cartella digitale da giocare dal browser con il codice partita.

Apri `index.html` in un browser, oppure servi la cartella con un server statico:

```sh
python3 -m http.server 4173
```

Poi visita `http://localhost:4173`. La modalità cartelle è su `cards.html`; il link nella barra superiore passa dall'una all'altra.

## Cosa fa

### Tabellone

- Estrazione casuale uniforme tra i 90 numeri, senza ripetizioni.
- Ultimo numero in grande, conteggio degli estratti, barra di avanzamento e cronologia degli ultimi 12.
- Nomi tradizionali napoletani da 1 a 90, attivabili dalle impostazioni (spenti di default).
- Barra spaziatrice per estrarre un numero.
- Pausa di 1 secondo tra un'estrazione e l'altra, mostrata sul pulsante con una linea di avanzamento: evita i doppi tocchi e lascia il tempo di leggere il numero.
- Azzeramento protetto da una conferma.
- Partita e preferenze salvate in `localStorage`: ricaricare la pagina non perde la serata.

### Cartelle

- Da 1 a 5.000 cartelle numerate, sei per pagina A4, con una striscia informazioni nel colore del tema, logo vettoriale e riferimento a `bingo.poppi.cc`, e con un PDF scaricato direttamente (senza dialogo di stampa).
- Formato scelto prima del download: orizzontale 2 × 3 su A4 orizzontale oppure verticale 3 × 2 su A4 verticale. La striscia informazioni ruota con la cartella, così sito, numero, etichetta e codice partita restano leggibili.
- Ricevute di ritiro: una per cartella, dodici per foglio A4, attaccate e separate da linee di taglio continue, con fondo bianco e QR da 24 mm che apre la cartella digitale sul telefono. Si scaricano sempre come PDF separato, nello stato pronto o dal pannello Cartelle: cartelle e ricevute non si uniscono mai nello stesso file.
- Etichetta facoltativa di sessione (fino a 24 caratteri, senza accenti), stampata nella striscia di ogni cartella; resta nel PDF e nella partita salvata, quindi torna anche riscaricando o reimportando il PDF.
- Generazione a blocchi con avanzamento visibile; quando il PDF è pronto compare il pulsante per scaricarlo e iniziare la partita.
- Ripresa delle stesse cartelle caricando un PDF creato da questa pagina o incollando il codice partita stampato sul PDF: il PDF contiene il seme del mazzo, quindi le stesse cartelle vengono rigenerate e verificate con un checksum anche dopo aver svuotato il browser o su un altro dispositivo.
- URL condivisibile: il codice partita viaggia in `?seed=`, così lo stesso mazzo si riapre o si passa a un altro dispositivo senza PDF. Con `?seed=` il giocatore inserisce solo il numero; con `?card=` la cartella si apre direttamente. `?player=1` forza l'ingresso giocatore anche se sul dispositivo c'è una partita dell'organizzatore; la vista giocatore resta nell'URL, quindi ricaricare la pagina non riporta all'organizzatore.
- I giocatori aprono il link ricevuto oppure usano il pulsante "Gioca" nella pagina principale: prima il codice partita, poi il numero della cartella. La cartella appare nel browser, senza stampa. I numeri si segnano con un tocco; una fila di chip tiene visibili ambo, terna, quaterna, cinquina e bingo raggiunti, e i segni restano sul dispositivo per 3 giorni di inattività, poi vengono eliminati.
- Il codice partita resta visibile sopra la partita, anche tornando dal tabellone, con un pulsante per copiarlo.
- Quattro temi di stampa: Classico, Natale, Crema e Bianco e nero.
- Ultimi 12 numeri estratti sotto il tabellone, come nella modalità principale.
- Ambo, terna, quaterna, cinquina e bingo cercati solo sulle cartelle attive e assegnati una volta sola, alla prima estrazione che li raggiunge; tutte le cartelle che lo raggiungono in quella estrazione vengono annunciate.
- Cartelle non distribuite disattivabili una per una o per intervalli come `8-20, 27`; non generano premi. Il gestore mostra 200 cartelle per pagina.
- Riaprire una cartella non ripete i premi già passati; "Nuove cartelle" azzera la partita e torna ai valori iniziali.
- Partita delle cartelle salvata separatamente dal tabellone; i segni della cartella digitale usano una chiave propria e scadono.

### Comune

- Lingua: italiano (predefinito), sistema, inglese, francese.
- Tempo tra i numeri: da 0,3 a 2 secondi a passi di 0,1, con slider e valore corrente; il default è 0,5 secondi. La stessa pausa animata sul pulsante di estrazione in tabellone e cartelle.
- Colore: Crema (predefinito), sistema, chiaro, scuro, Natale, Rosso. Le tre varianti natalizie aggiungono pino, oro, crema, rosso e piccoli dettagli illustrati, senza cambiare gerarchia né struttura.
- Funziona senza build, senza framework e senza dipendenze esterne. Il font Gabarito è self-hosted con licenza OFL.
- Aggiornamenti: online il sito usa sempre HTML, CSS e JS nuovi; offline riapre le pagine già caricate con il service worker attivo (dalla visita successiva).

I suoni, gli account, il multiplayer e la sincronizzazione tra dispositivi restano fuori dal perimetro, documentato in `PRODUCT.md`.

## Struttura

```
index.html            tabellone
cards.html            modalità cartelle: setup, PDF, partita e premi
assets/styles.css     token dei temi e stili condivisi
assets/cartelle.css   layout della modalità cartelle
assets/copy.js        testi condivisi tra tabellone e cartelle
assets/theme.js       temi, colori del browser, registrazione del service worker e tema prima del primo paint
assets/common.js      costanti, preferenze, lingua, dialoghi e storage
assets/board-ui.js    tabellone, ultimo numero, conteggi e cronologia
assets/game-state.js  stato puro delle cartelle: caricamento, estrazione, premi, intervalli
assets/player-state.js stato temporaneo della cartella digitale: segni, scadenza, avanzamento, traguardi
assets/app.js         solo logica del tabellone
assets/cartelle.js    setup, PDF, drawer e cartella del giocatore
assets/names.js       nomi napoletani condivisi
assets/core.js        generazione deterministica dal seme, checksum, validazione e codici
assets/prizes.js      soglie dei premi e sincronizzazione silenziosa
assets/pdf.js         palette di stampa, scrittore e lettore del seme nel PDF A4
assets/qr.js          encoder QR offline per le ricevute (byte mode, versione 4-L)
assets/fonts/         Gabarito (woff2) e licenza
assets/privacy.js     selezione della lingua nell'informativa privacy
tests/                test Node dei moduli puri
sw.js                 service worker: rete prima, cache come fallback offline
_headers              cache degli asset rivalidata a ogni richiesta
favicon.svg
assets/og-image.png   anteprima social 1200×630
privacy.html          informativa privacy in italiano, inglese e francese
404.html              pagina non trovata
robots.txt            regole per i crawler
sitemap.xml           URL pubblici del sito
LICENSE               GNU GPL v3
_redirects            URL duplicati e vecchio /cartelle reindirizzati
PRODUCT.md            verità di prodotto e assunzioni
DESIGN.md             sistema visivo e regole di interfaccia
```

Lo stato del tabellone è in `tombola.state.v1`; quello delle cartelle in `bingo.cards.v1`. Le preferenze sono in `tombola.prefs.v1`. I segni della cartella digitale sono in `bingo.player.v1` e scadono dopo 3 giorni di inattività. Le chiavi del tabellone conservano il vecchio nome per non perdere le partite già salvate; le partite sono indipendenti.

## Test

I moduli puri (`core.js`, `prizes.js`, `pdf.js`, `game-state.js`, `player-state.js`) si provano senza browser:

```sh
node --test tests/*.test.mjs
```

Le prove nel browser usano una pagina servita da HTTP, non `file://`, per poter leggere e scrivere `localStorage`.

## Progetto e dipendenze

[![GitHub](https://img.shields.io/badge/GitHub-rizzonicola%2Fbingo-181717?logo=github&logoColor=white)](https://github.com/rizzonicola/bingo)

Il codice è su GitHub: <https://github.com/rizzonicola/bingo>.

Non ci sono dipendenze runtime, build o CDN: HTML, CSS e JavaScript classici vengono serviti così come sono. Il font Gabarito è self-hosted in `assets/fonts/` con licenza SIL Open Font License 1.1 (`assets/fonts/OFL.txt`) e resta fuori dal codice GPL. I test usano solo il runner integrato di Node.js. Il sito è pubblicato come sito statico su Cloudflare Pages.

## Privacy e licenza

La pagina `privacy.html` spiega in italiano, inglese e francese quali dati restano nel browser e quale trattamento tecnico può svolgere Cloudflare Pages. Il sito non usa cookie propri, analytics o tracker e non richiede un banner di consenso.

Il codice è distribuito con GNU General Public License v3.0: vedi `LICENSE`. La licenza non copre il font Gabarito, che resta sotto OFL 1.1.

Questa documentazione legale è scritta in modo pratico e non sostituisce il parere di un avvocato: se il progetto diventa commerciale o cambia il trattamento dei dati, va rivista.
