---
name: Bingo
description: Tabellone digitale e cartelle stampabili per il bingo da 1 a 90
colors:
  table-teal: "#0d766e"
  table-teal-deep: "#095e58"
  dim-room-mint: "#2fd8c2"
  dim-room-mint-bright: "#67ead8"
  green-paper: "#e8ece7"
  green-surface: "#f6f8f4"
  raised-white: "#ffffff"
  slate-ink: "#1a2122"
  mist-grey: "#566360"
  green-night: "#111516"
  night-surface: "#181e1f"
  night-raised: "#1f2627"
  night-cell: "#1e2526"
  night-ink: "#f2f3ec"
  night-muted: "#a4aeaa"
  signal-red: "#b42318"
  signal-red-night: "#e5484d"
  pine-night: "#0c1711"
  pine-surface: "#122118"
  pine-raised: "#1a2c20"
  cream-ink: "#f4eddc"
  pine-mist: "#b7bea9"
  tree-gold: "#e8c375"
  stage-gold: "#f0cc7a"
  santa-red: "#c7352c"
  beige-paper: "#f1e8d8"
  beige-surface: "#faf3e6"
  pine-ink: "#1f3128"
  beige-muted: "#5d6b5e"
  holly-red: "#b3261e"
  burgundy-night: "#1b0c0d"
  burgundy-surface: "#291214"
  burgundy-cell: "#2c1417"
  burgundy-ink: "#f8e9d8"
  burgundy-muted: "#c9ada4"
  pine-accent: "#327252"
  mint-stage: "#8fd8ab"
typography:
  display:
    fontFamily: "Gabarito, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(104px, 9.6vw, 142px)"
    fontWeight: 800
    lineHeight: 0.78
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Gabarito, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(26px, 2.2vw, 34px)"
    fontWeight: 800
    lineHeight: 1.06
    letterSpacing: "-0.032em"
  title:
    fontFamily: "Gabarito, ui-sans-serif, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  number-name:
    fontFamily: "Gabarito, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(18px, 1.55vw, 22px)"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Gabarito, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0em"
  label:
    fontFamily: "Gabarito, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0em"
rounded:
  cell: "8px"
  control: "10px"
  md: "12px"
  panel: "16px"
  sheet: "20px"
spacing:
  2xs: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.table-teal}"
    textColor: "#f5fbf8"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 18px"
    height: "56px"
  button-primary-hover:
    backgroundColor: "{colors.table-teal-deep}"
    textColor: "#f5fbf8"
    rounded: "{rounded.md}"
  button-primary-disabled:
    backgroundColor: "{colors.raised-white}"
    textColor: "{colors.mist-grey}"
    rounded: "{rounded.md}"
    height: "56px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.slate-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "44px"
  choice:
    backgroundColor: "{colors.raised-white}"
    textColor: "{colors.slate-ink}"
    rounded: "{rounded.md}"
    padding: "10px 12px"
    height: "58px"
  choice-selected:
    backgroundColor: "rgba(13, 118, 110, 0.09)"
    textColor: "{colors.slate-ink}"
    rounded: "{rounded.md}"
  board-cell:
    backgroundColor: "{colors.raised-white}"
    textColor: "{colors.mist-grey}"
    typography: "{typography.body}"
    rounded: "{rounded.cell}"
  board-cell-drawn:
    backgroundColor: "{colors.table-teal}"
    textColor: "#f5fbf8"
    typography: "{typography.body}"
    rounded: "{rounded.cell}"
  history-chip:
    backgroundColor: "transparent"
    textColor: "{colors.mist-grey}"
    typography: "{typography.label}"
    rounded: "{rounded.cell}"
    width: "42px"
    height: "42px"
  history-chip-latest:
    backgroundColor: "{colors.table-teal}"
    textColor: "#f5fbf8"
    rounded: "{rounded.cell}"
    width: "42px"
    height: "42px"
  progress:
    backgroundColor: "{colors.table-teal}"
    rounded: "999px"
    height: "3px"
  number-stage:
    backgroundColor: "transparent"
    textColor: "{colors.table-teal}"
    typography: "{typography.display}"
  number-name:
    backgroundColor: "transparent"
    textColor: "{colors.slate-ink}"
    typography: "{typography.number-name}"
  drawer:
    backgroundColor: "{colors.green-surface}"
    textColor: "{colors.slate-ink}"
    rounded: "{rounded.sheet}"
---

# Design System: Bingo

## Overview

**Creative North Star: "Il tavolo di chi chiama"**

La pagina è un tavolo da gioco, non una vetrina. Chi conduce la partita siede davanti, chiama un numero alla volta e deve vedere subito l'ultima estrazione; i giocatori guardano lo stesso schermo da più lontano. Il sistema toglie tutto ciò che non serve a quel gesto: una sola azione primaria, un tabellone sempre intero, un numero grande che prende il centro. Il verde acqua è il segno lasciato sul tavolo; il grigio scuro è il piano su cui si gioca.

L'interfaccia resta piatta: pannelli netti, bordi sottili, nessuna ombra e nessun effetto decorativo. La profondità viene dai tre toni di superficie e dal velo scuro dei dialoghi, non dall'illusione di strati. La tipografia è una sola famiglia, usata per peso e scala: il numero estratto è l'unico elemento che può diventare enorme.

**Key Characteristics:**
- Un accento operativo, usato solo per lo stato del gioco e l'azione principale.
- Il tabellone 10 × 9 è sempre visibile e non si sposta.
- Il numero appena estratto domina la scena; il resto resta quieto.
- Il nome napoletano è una seconda riga, subordinata al numero.
- Il tema Natale è una variante sobria: cambia la palette, non la gerarchia. Le tre varianti festive condividono cappello, neve e stella.
- Superfici piatte separate da hairline, mai da ombre.
- Movimento breve e localizzato: il numero entra, il resto non si muove.
- La modalità cartelle è un secondo tavolo, non una seconda estetica: stesso guscio, stessi token, un PDF da stampa e pannelli premio in più.

## Colors

Palette ristretta: un verde acqua che lavora, un grigio scuro che tiene il tavolo e due neutri di servizio. Chiaro e scuro non sono inversioni meccaniche: il tema scuro alza l'accento a un mint più luminoso per conservare la stessa gerarchia in penombra. I temi Natale cambiano accento e neutri mantenendo gli stessi ruoli: oro su pino, rosso su crema, pino su bordeaux.

### Primary
- **Verde acqua da tavolo** (#0d766e): accento del tema chiaro. Riempie i numeri estratti, l'ultimo numero, il pulsante principale, la barra di avanzamento e il focus. È l'unico colore che indica un cambiamento di stato.
- **Verde acqua profondo** (#095e58): solo l'hover del pulsante principale nel tema chiaro.
- **Menta di sala buia** (#2fd8c2): lo stesso ruolo nel tema scuro, schiarito per restare leggibile sul fondo quasi nero; la variante luminosa (#67ead8) serve a hover, focus e numero in scena.

### Neutral
- **Carta verde** (#e8ece7): fondo del tema chiaro, un grigio caldo con una punta di verde.
- **Superficie verde** (#f6f8f4): pannelli e drawer sopra il fondo.
- **Bianco rialzato** (#ffffff): celle del tabellone e controlli selezionabili nel tema chiaro.
- **Inchiostro ardesia** (#1a2122): testo principale del tema chiaro.
- **Grigio nebbia** (#566360): testo secondario, numeri non estratti, etichette.
- **Notte verde** (#111516): fondo del tema scuro.
- **Superficie notte** (#181e1f) e **notte rialzata** (#1f2627): pannelli e controlli del tema scuro.
- **Cella notte** (#1e2526), **inchiostro notte** (#f2f3ec), **nebbia notte** (#a4aeaa): gli stessi ruoli nel tema scuro.
- **Rosso segnale** (#b42318, #e5484d): riservato alla conferma di azzeramento, mai al gioco.

### Christmas
I temi Natale sono tre palette complete, non decorazioni applicate sopra un tema esistente. Condividono cappello, neve e stella; cambiano fondo e accento.
- **Natale:** **notte di pino** (#0c1711) come fondo; **superficie di pino** (#122118) e **pino rialzato** (#1a2c20) per pannelli, controlli e celle; **inchiostro crema** (#f4eddc) e **nebbia di pino** (#b7bea9) per i testi. **Oro dell'albero** (#e8c375) come accento operativo e **oro di scena** (#f0cc7a) per il numero estratto.
- **Natale crema** (etichetta «Crema»): **carta beige** (#f1e8d8) come fondo; **superficie crema** (#faf3e6) e **crema rialzata** (#fffaf0) per pannelli, controlli e celle; **inchiostro pino** (#1f3128) e **nebbia beige** (#5d6b5e) per i testi. **Rosso agrifoglio** (#b3261e) come accento operativo, **rosso profondo** (#8f1d17) per l'hover e **rosso di scena** (#a51f17) per il numero estratto. I fiocchi diventano oro spento (#a8823c) al 13%.
- **Natale rosso** (etichetta «Rosso»): **notte bordeaux** (#1b0c0d) come fondo; **superficie bordeaux** (#291214) e **cella bordeaux** (#2c1417); **inchiostro crema** (#f8e9d8) e **nebbia rosata** (#c9ada4) per i testi. **Pino** (#327252) come accento operativo e **menta di scena** (#8fd8ab) per il numero estratto.
- **Rosso di Babbo Natale** (#c7352c): solo nel cappello illustrato dell'intestazione, in tutte e tre le varianti.

### Named Rules
**La regola del segno.** L'accento compare solo dove lo stato è cambiato o dove si compie l'azione: celle estratte, ultimo numero, pulsante principale, avanzamento, focus. Non è mai decorazione, sfondo o titolo.

**La regola del rosso.** Nei temi sistema, chiaro e scuro il rosso esiste solo per l'azione irreversibile. Nel tema Natale crema il rosso è l'accento operativo e riempie pulsante, celle e numero in scena, sempre per stato o azione, mai come decorazione. Negli altri due temi festivi resta confinato al cappello illustrato.

**La regola del Natale.** I temi Natale cambiano accento e neutri, non gerarchia, dimensioni o movimenti. Neve, cappello e stella sono dettagli statici e piccoli: niente animazioni festive. L'accento resta operativo in tutte e tre le varianti: oro su pino, rosso su crema, pino su bordeaux.

## Typography

**Display Font:** Gabarito (con ui-sans-serif, system-ui)
**Body Font:** Gabarito

**Character:** Una sola famiglia geometrica e amichevole, con pesi molto distanti tra loro. Il numero in scena usa il peso 800 e i numeri tabulari; le etichette restano a 600, il testo corrente a 400. Non c'è una seconda voce tipografica.

### Hierarchy
- **Display** (800, `clamp(104px, 9.6vw, 142px)`, 0.78): solo il numero dell'ultima estrazione. È il punto focale assoluto.
- **Name** (700, `clamp(18px, 1.55vw, 22px)`, 1.2, -0.02em): nome tradizionale sotto il numero. Massimo 30ch, centrato su desktop e telefono, allineato a sinistra con il numero su tablet.
- **Headline** (800, `clamp(26px, 2.2vw, 34px)`, 1.06, -0.032em): titolo della pagina. Una riga quando lo spazio lo consente.
- **Title** (800, 24px, 1.1, -0.03em): titolo del drawer delle impostazioni.
- **Body** (400, 16px, 1.45): introduzione, stato della partita, testo dei dialoghi. Misura massima 64ch.
- **Label** (600, 13px, 1.3): titoli dei pannelli, legende, chip di cronologia, pulsanti secondari.

### Named Rules
**La regola di una voce.** Un solo carattere. La gerarchia si costruisce con scala, peso e colore, mai con una seconda famiglia.

**La regola del numero tabulare.** Ogni numero che può cambiare usa cifre tabulari; il tabellone non deve ballare quando un valore viene sostituito.

## Layout

Il guscio è largo al massimo 1480px, con padding laterale `clamp(16px, 3.6vw, 48px)`. La barra superiore è alta 64px e chiusa da una hairline; il piè di pagina resta ancorato in fondo alla finestra. Il corpo principale è una colonna flex che occupa lo spazio rimanente.

Sopra i 1000px il gioco è una griglia a due colonne: il tabellone occupa la sinistra e tutta l'altezza; la destra è divisa tra la scena dell'ultima estrazione e la cronologia. Il tabellone è una griglia 10 × 9 di tessere 3:2 larghe quanto la colonna e allineate in alto nel pannello, con gap da 4 a 7px e padding da 10 a 16px: le celle non si deformano per riempire l'altezza. La scena ha il pulsante principale in fondo, sempre alla stessa distanza dal bordo.

Sotto i 1000px tutto diventa una colonna, nell'ordine scena → tabellone → cronologia; il tabellone conserva il rapporto 10/9 e il padding scende a 10px. Sotto i 640px l'intestazione perde la colonna laterale del conteggio, che passa sotto l'introduzione; i dialoghi diventano un foglio dal basso. Il ritmo usa 4, 8, 12, 16, 24, 32, 48px; le distanze tra pannelli sono 16px (12px su telefono).

La modalità cartelle riusa il guscio e la barra superiore: il link di modo e le impostazioni stanno a destra, il link al tabellone occupa il posto del modo opposto. Sopra i 1000px il gioco è una griglia a due colonne, tabellone a sinistra e rail da 320–380px a destra con scena, premi di questa estrazione e premi precedenti. Il tabellone resta intero; il registro dei premi scorre. Sotto i 1000px il rail si apre in `display: contents` e l'ordine diventa scena → premi di questa estrazione → tabellone → premi precedenti. Sotto i 640px la scena si impila e il drawer delle cartelle è un foglio dal basso con testata e piè di pagina fissi.

## Elevation & Depth

Nessuna ombra. La profondità è tonale: fondo, superficie e superficie rialzata si distinguono per pochi punti di luminosità e per una hairline da 1px. I dialoghi sono l'unico piano veramente sollevato, e lo dichiarano con un backdrop scuro, non con un'ombra. Il pulsante principale non si solleva: cambia colore e si abbassa di 1px alla pressione.

## Shapes

Angoli morbidi ma non arrotondati per gioco: 8px per le celle, 10px per i controlli, 12px per i pulsanti e le scelte, 16px per i pannelli, 20px per il drawer su desktop e 18px per il foglio mobile. I bordi sono sempre da 1px; le forme completamente tonde sono riservate a barra di avanzamento, pista e pomello dello slider, indicatori radio, campioni colore e interruttori. Non ci sono angoli tagliati o cornici decorative; l'unico clip-path è la stella a quattro punte dell'ultimo numero nei temi Natale.

## Components

### Buttons
- **Shape:** rettangolo con angoli da 12px (56px di altezza) per l'azione principale; 10px (44px) per i controlli secondari.
- **Primary:** verde acqua pieno, testo quasi bianco, icona a sinistra, larghezza piena nella scena. Hover: verde profondo e -1px; pressione: torna a 0.
- **Disabled:** fondo rialzato, testo nebbia, bordo hairline; nessuna opacità parziale.
- **Secondary / Ghost:** bordo hairline su fondo trasparente (Impostazioni, Annulla, Fatto). Hover: superficie rialzata e bordo più marcato.
- **Text:** solo testo con icona, per "Ricomincia"; hover su superficie rialzata.

### Choices
- **Style:** schede selezionabili con bordo 1px, fondo rialzato e raggio 12px. La lingua è una griglia 2 × 2; il tempo tra i numeri è uno slider orizzontale con il valore corrente grande sopra la pista, tacche a 0,3 / 0,5 / 1 / 1,5 / 2 s e passi da 0,1 s; il colore è una griglia 3 × 2 che resta tale anche su telefono. Le etichette delle varianti sono di una parola, così tutte le schede hanno la stessa altezza.
- **State:** selezionata = bordo dell'accento, fondo accento tenue, indicatore a spunta pieno. Il focus arriva sul corpo della scheda, non sull'input nascosto.
- **Names toggle:** una riga con testo e interruttore da 44 × 26px; accesa = bordo e fondo accento tenue, pomello nell'inchiostro dell'accento. L'intero blocco è cliccabile.

### Board cells
- **Style:** tessere 3:2 sopra i 1000px e quadrate sotto, angoli da 8px, fondo bianco (chiaro), cella notte (scuro), cella pino (Natale), crema rialzata (Natale crema) o cella bordeaux (Natale rosso), testo nebbia. Estratto = fondo accento, testo quasi bianco. L'ultimo estratto porta un punto da 4px nell'angolo; nei temi Natale diventa una stella a quattro punte nell'inchiostro dell'accento.
- **State:** l'estrazione accende la cella con il colore d'accento e il punto d'angolo, senza cambiarne la dimensione: la griglia resta ferma. Dopo ogni numero il pulsante resta in attesa per il tempo scelto nelle impostazioni (0,5 s predefinito, da 0,3 a 2 s a passi di 0,1 s): passa a "Ancora un attimo…", non estrae ma resta focalizzabile, e una linea d'accento da 2px si riempie da sinistra. Con `prefers-reduced-motion` la linea sparisce e resta il solo cambio di testo.

### Stage and history
- **Stage:** pannello superficie con titolo, numero enorme, nome opzionale, stato e pulsante. Il numero vuoto è uno 0 grigio al 42% di opacità.
- **Names:** quando l'interruttore è acceso, il nome tradizionale compare sotto il numero, centrato e in inchiostro pieno. Lo stesso nome alimenta `title` e `aria-label` di celle e chip, e l'annuncio della live region.
- **History:** pannello superficie con chip da 42px; il più recente è accento, gli altri sono hairline. Massimo 12 chip, il resto resta nel tabellone.

### Christmas details
- **Hat:** un SVG da 22 × 19px appoggiato in alto a destra sul marchio nell'intestazione, visibile in tutte le varianti di Natale. Rosso con un profilo avorio che lo stacca dal marchio, fermo, `aria-hidden`.
- **Snow:** due fiocchi SVG statici nel fondo della pagina, uno per angolo: crema al 7% sui fondi scuri, oro spento al 13% sul fondo beige. Non coprono pannelli né testo e non si animano.
- **Star:** la stella a quattro punte nell'angolo della cella più recente usa l'inchiostro dell'accento: scura sull'oro, crema sul rosso e sul pino. Resta un dettaglio, mai un secondo accento.
- **Swatch:** ogni variante ha il suo campione nel selettore: pino/oro, beige/rosso, bordeaux/menta. Il tema si riconosce prima di applicarlo.
- **Progress:** barra da 3px, fondo hairline, riempimento verde acqua; nessun numero sopra.

### Dialogs
- **Drawer:** foglio laterale da 420px su desktop, foglio dal basso su mobile, fondo superficie, bordo hairline, backdrop scuro. Titolo 24px, sezioni con legend 13px, pulsante "Fatto" a tutta larghezza in fondo. Su mobile il foglio entra dal basso, titolo e chiusura restano agganciati in alto e il piè di pagina in basso mentre il contenuto scorre.
- **Confirm:** dialogo centrato da 420px, titolo 22px, corpo 14.5px, azioni a destra (in colonna inversa su mobile). Il focus iniziale cade su "Annulla".

## Cartelle Mode

### Hierarchy
La modalità cartelle tiene lo stesso centro di gravità del tabellone: numero enorme, nome napoletano, stato e pulsante nella scena. Il resto è subordinato in quest'ordine: i premi di questa estrazione, il tabellone, gli ultimi estratti, i premi precedenti. Il conteggio attivo e il pulsante "Cartelle · N attive" stanno nella testata della pagina, non nella barra superiore.

### Setup
Il setup ha una sola azione primaria, "Genera le cartelle". Il formato delle cartelle si sceglie con due miniature 2 × 3 e 3 × 2, in un blocco a tutta larghezza sotto tema e quantità; la scelta resta nella partita e torna reimportando il PDF. Tra i campi e l'azione, una sezione "Personalizza" raccoglie l'etichetta facoltativa di sessione: testo esplicativo a sinistra e campo a destra su desktop, in colonna su telefono; durante generazione e download la sezione sparisce con il resto del form. Sotto, separato da una hairline, il caricamento di un PDF creato dalla pagina oppure il codice partita: pulsante secondario centrato, campo di testo con il codice e una riga che spiega che così tornano le stesse cartelle. Il PDF contiene un seme, non l'intero mazzo; il codice è stampato sotto ogni cartella. File e codice vengono validati prima di sostituire la partita; un errore lascia il setup intatto e mostra il messaggio sotto il form. In fondo al pannello, separata da una hairline, la terza opzione "Hai una cartella?" apre il flusso giocatore: testo a sinistra e pulsante secondario con icona a destra, in colonna su telefono. Nello stato pronto e nel pannello Cartelle un pulsante secondario scarica le ricevute separatamente: cartelle e ricevute sono sempre due PDF distinti, mai un file combinato.

### Game code
Quando esiste una partita, anche prima di scaricare il PDF, una barra sopra la scena mostra il codice partita con un pulsante "Copia codice", un pulsante "Copia link" e un feedback "Copiato". Il codice resta visibile in tutta la partita, anche dopo essere passati dal tabellone e tornati indietro, così si riconosce subito il mazzo caricato e lo si può riaprire altrove. Il link contiene solo `?seed=` e apre l'ingresso giocatore già al passo del numero; il pulsante è nascosto su `file://`, dove non esiste un link condivisibile. Il valore usa cifre tabulari e `user-select: all`; su telefono la barra va a capo senza tagliare il codice.

### Player mode
Il flusso giocatore è una terza vista della pagina cartelle, non una pagina separata. In questa vista la barra del codice e i conteggi dell'organizzatore non compaiono: restano titolo, ingresso e cartella.

- **Ingresso:** pannello da 620px centrato nello spazio disponibile, in due passi. Il primo chiede solo il codice partita; "Continua" valida il codice e passa al secondo, che mostra il codice scelto con "Cambia codice" e chiede solo il numero della cartella, con il massimo ricavato dal codice. Il pulsante primario è alto 56px e largo quanto il pannello: "Continua" nel primo passo, "Apri la cartella" nel secondo. Su desktop il codice usa lo spazio disponibile; sotto i 720px il riepilogo va a capo senza tagliare il codice. Sotto, separati da una hairline, "Chiami tu? Apri il mazzo" e "Torna alle cartelle" come azioni secondarie da 44px.
- **Link:** `?seed=<codice>` apre direttamente il secondo passo, con il codice già scelto e solo il numero da inserire; `?seed=<codice>&card=<n>` apre subito la cartella. `?player=1` forza la vista giocatore anche se il dispositivo ha una partita dell'organizzatore e resta nell'URL mentre si cambia codice o cartella; la vista si registra nell'URL anche entrando dal pulsante "Gioca" o aprendo una cartella da `?seed=`, così un ricaricamento resta dal giocatore. L'URL si aggiorna con entrambi i parametri quando il giocatore apre una cartella, e torna al solo codice con "Cambia cartella".
- **Cartella:** larghezza massima 880px, testata con "Cartella N" e la scritta Bingo, griglia 3 × 9 con celle vuote punteggiate, numeri in `clamp(19px, 2.3vw, 30px)`, celle alte da 46px a 82px. I numeri segnati usano fondo accento e inchiostro accento; un tocco aggiunge un'animazione di timbro da 220ms, ridotta dal sistema. La cartella completa prende bordo e etichetta accento.
- **Feedback:** conteggio "N / 15 segnati" con numero da 22px, barra di avanzamento da 3px e un messaggio che dice su quale riga è stato raggiunto l'ultimo traguardo, o "Bingo!". Sotto la cartella una fila di cinque chip — Ambo, Terna, Quaterna, Cinquina, Bingo — resta sempre visibile e si accende a ogni traguardo raggiunto, così i livelli precedenti non spariscono; il chip nuovo pulsa per 260ms. "Azzera i segni" è disabilitato a zero; a destra una riga da 12px spiega che i segni si cancellano dopo 3 giorni di inattività.
- **Stato:** i segni vivono in `bingo.player.v1`, separati dalla partita dell'organizzatore, e vengono eliminati dopo 3 giorni di inattività o quando la cartella viene azzerata. Il cambio lingua aggiorna etichette, nomi accessibili e messaggi senza perdere i segni.

### Latest numbers
Sotto il tabellone, un pannello "Ultimi estratti" ripete gli ultimi 12 numeri con gli stessi chip della modalità principale: il più recente in evidenza, gli altri in ordine inverso. Non ha il piè di pagina di salvataggio, già presente nei premi precedenti. Su telefono si colloca tra il tabellone e i premi precedenti.

### Prize panels
- **Tier:** 17–20px, peso 700, colore nebbia; il gruppo Bingo usa il colore dell'accento.
- **Card numbers:** `clamp(32px, 3vw, 44px)`, peso 800, cifre tabulari, 30px sotto i 380px. Più cartelle sono separate da un punto mediano.
- **Bingo:** bordo e etichetta nell'accento, fondo accento tenue. Il resto dei gruppi resta su superficie rialzata con hairline. La parola "Bingo" identifica il premio anche senza colore.
- **Entrance:** 240ms di fade e traduzione di 6px; `prefers-reduced-motion` la riduce a un cambio immediato.
- **First only:** ogni livello si assegna una volta sola. I pannelli mostrano la prima estrazione che raggiunge ambo, terna, quaterna, cinquina e bingo; tutte le cartelle che lo raggiungono in quella estrazione sono elencate, le successive restano silenziose.
- **Previous log:** massimo una riga per estrazione con premi, la più recente in alto, escluse le estrazioni già mostrate nel pannello dei premi correnti. Lo stato vuoto dice che le estrazioni con premi compaiono lì.

### Card chips
- **Active:** fondo accento tenue, bordo pieno nell'accento, punto da 4px nell'angolo in alto a destra.
- **Not distributed:** bordo tratteggiato hairline marcato, fondo trasparente, testo nebbia, nessun punto. Il trattino non è l'unico segnale: cambiano anche colore e punto.
- **Grid:** `repeat(auto-fill, minmax(44px, 1fr))`, sei colonne a 320px; ogni chip è alta almeno 44px e porta un nome accessibile "Cartella N, attiva / non distribuita".
- **Summary:** "N attive · M non distribuite", con singolari corretti. Il pulsante della testata ripete il conteggio delle attive.

### Print themes
Quattro palette separate per il PDF, indipendenti dal tema dell'interfaccia:
- **Classico:** numeri #1a2122, griglia #c7d2cf, celle bianche, accento #0d766e.
- **Natale:** numeri #1f3128, griglia #cfc7b4, celle bianche, accento #a8823c.
- **Crema:** numeri #1f3128, griglia #d8cbb8, celle #fffaf0, accento #b3261e.
- **Bianco e nero:** numeri #1a1a1a, griglia #b3b3b3, celle bianche, accento #1a1a1a. Per questa palette il flusso PDF usa solo operatori in scala di grigi e non usa il nero assoluto.

La striscia informazioni usa una velatura dell'accento al 6% sul fondo carta, che nel bianco e nero diventa #f6f6f6. Marchio e etichetta usano l'accento, o l'inchiostro nel bianco e nero; i numeri restano sempre nell'inchiostro del tema.

Le anteprime nel setup sono miniature CSS delle cartelle, non immagini: mostrano la striscia a destra, la griglia 9 × 3 e i numeri pieni nella palette di stampa, mentre il controllo intorno usa i token dell'interfaccia.

Le cartelle stampate hanno angoli squadrati e una striscia informazioni da 46 pt lungo un bordo: a destra sulle cartelle orizzontali, in basso su quelle verticali. La striscia ruota con la cartella e contiene il marchio vettoriale — tre quadrati e un cerchio —, `bingo.poppi.cc`, l'etichetta facoltativa, il numero con il prefisso `C.` e il codice partita; su quella orizzontale il testo è ruotato di 90° e si legge dal basso verso l'alto. Il formato si sceglie nel setup: orizzontale 2 × 3 su A4 landscape, verticale 3 × 2 su A4 portrait, con margini da 24 pt e una griglia di taglio continua condivisa tra le cartelle. La griglia 9 × 3 occupa il resto della cartella, senza spazi tra le celle. L'etichetta, fino a 24 caratteri senza accenti, si rimpicciolisce per stare nella striscia e, se serve, si accorcia con i puntini; è salvata nel seme del PDF, così torna reimportandolo. Le cartelle restano vettoriali e leggere.

Le ricevute di ritiro sono sempre un PDF separato dalle cartelle: 3 × 4 per A4, circa 62 × 68 mm ciascuna, attaccate l'una all'altra e divise da una griglia continua di linee da 1 pt. Si taglia al centro delle linee e ogni ricevuta conserva un margine bianco interno. Il fondo è bianco, senza velature, così la stampa resta efficiente anche in bianco e nero; la palette del tema colora solo marchio, accenti e testi. Ogni ricevuta porta il numero grande, l'etichetta, il codice partita, la firma di ritiro, la data e un QR da 24 mm che apre `cards.html?seed=…&card=…` sul telefono. Il QR è un encoder interno (byte mode, versione 4-L) disegnato come image mask 1-bit: è l'unica parte raster del PDF e pesa poche centinaia di byte per ricevuta.

### Navigation and the main board
Il tabellone principale non cambia gerarchia, layout o comportamento: le uniche aggiunte visibili sono i link "Cartelle" e "Gioca" nella barra superiore, con icone distinte (griglia 2 × 2 e triangolo di riproduzione) e altezza 44px. "Gioca" porta a `cards.html?player=1`, quindi all'ingresso giocatore anche se sul dispositivo esiste una partita. Sotto i 640px i link diventano pulsanti icona; sotto i 380px anche le impostazioni perdono l'etichetta per far stare la barra a 320px. La pagina cartelle ha il link inverso "Tabellone".

## Do's and Don'ts

### Do:
- **Do** tenere il numero dell'ultima estrazione come elemento più grande della pagina, con il verde acqua come unico colore di stato.
- **Do** lasciare il tabellone sempre intero e visibile: è il contesto della partita.
- **Do** usare una hairline da 1px e i toni di superficie per separare i pannelli.
- **Do** mantenere il pulsante principale nell'ultima riga della scena, con altezza 56px e larghezza piena.
- **Do** usare cifre tabulari e due cifre nel tabellone (01–90).
- **Do** mostrare il nome napoletano come seconda riga, più piccola del numero e più grande dello stato.
- **Do** tenere i dettagli natalizi piccoli, statici e fuori dal contenuto informativo.
- **Do** tenere i numeri delle cartelle premio almeno a 30px, così si leggono da lontano.
- **Do** rispettare `prefers-reduced-motion` eliminando animazioni e transizioni.

### Don't:
- **Don't** aggiungere ombre, gradienti, vetro o bordi spessi: il sistema è piatto.
- **Don't** usare il verde acqua per titoli, sfondi di sezione o decorazioni.
- **Don't** introdurre una seconda famiglia tipografica o testo in maiuscolo spaziato come etichetta.
- **Don't** spostare il tabellone sotto la piega o nasconderlo dietro un tab.
- **Don't** usare il rosso per i numeri, i punteggi o lo stato della partita. Nel tema Natale crema il rosso è l'accento operativo e si usa solo come tale; negli altri temi resta confinato al cappello illustrato.
- **Don't** animare la neve, far cadere coriandoli o aggiungere suoni natalizi.
- **Don't** trasformare la cronologia in una lista lunga: dodici chip sono il limite.
- **Don't** spostare o nascondere il tabellone per fare posto ai premi: i premi si aggiungono, non sostituiscono il contesto.
- **Don't** usare il rosso per un premio o per una cartella disattivata: il rosso resta riservato all'azione irreversibile.
