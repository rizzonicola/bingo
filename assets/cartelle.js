(() => {
  'use strict';

  const {
    TOTAL,
    PREFS_KEY,
    LANGUAGE_NAMES,
    randomIndex,
    readStored,
    writeStored,
    removeStored,
    storageAvailable,
    loadPrefs,
    detectSystemLanguage,
    applyTheme: applyThemeToDocument,
    applyLanguage: applyLanguageToPage,
    syncControls,
    bindSettings,
    createDrawCooldown,
    openDialog,
    closeDialog,
    syncModalLock,
    bindShortcut,
  } = globalThis.BingoCommon;

  const NAMES = globalThis.BINGO_NAMES || [];
  const Cards = globalThis.BingoCards;
  const Prizes = globalThis.BingoPrizes;
  const Pdf = globalThis.BingoPdf;
  const State = globalThis.BingoGameState;
  const Player = globalThis.BingoPlayer;

  // The main board keeps its own key; the card game is a separate game.
  const STATE_KEY = 'bingo.cards.v1';
  const DEFAULT_COUNT = 12;
  const DEFAULT_THEME = 'crema';
  const PAGE_SIZE = 200;
  const MAX_IMPORT_BYTES = 50 * 1024 * 1024;
  const NUMBER_LOCALES = { it: 'it-IT', en: 'en-GB', fr: 'fr-FR' };

  function joinList(values, word) {
    const list = values.map(String);
    if (list.length < 2) return list[0] || '';
    if (list.length === 2) return `${list[0]} ${word} ${list[1]}`;
    return `${list.slice(0, -1).join(', ')} ${word} ${list[list.length - 1]}`;
  }

  const COPY = {
    it: {
      ...BINGO_COPY.it,
      docTitle: 'Cartelle del bingo da stampare in PDF, gratis',
      docDescription: 'Genera fino a 5.000 cartelle numerate e scarica il PDF A4 da stampare: sei per pagina, orizzontali o verticali, con ambo, terna, quaterna, cinquina e bingo. Gratis, senza registrazione.',
      ogTitle: 'Cartelle del bingo da stampare in PDF, gratis',
      ogDescription: 'Genera fino a 5.000 cartelle numerate, scarica il PDF A4 e segui ambo, terna, quaterna, cinquina e bingo.',
      skip: 'Vai alle cartelle',
      board: 'Tabellone',
      boardLink: 'Torna al tabellone',
      setupTitle: 'Cartelle del bingo da stampare',
      setupIntro: 'Scegli quante cartelle servono e scarica il PDF. Puoi anche riprendere una partita dal PDF o dal codice partita. Poi chiama i numeri da questa schermata.',
      gameTitle: 'Cartelle del bingo',
      gameIntro: 'Chiama i numeri uno alla volta. I premi valgono solo per le cartelle attive.',
      drawCooldown: 'Ancora un attimo…',
      count: 'Numero di cartelle',
      countMinus: 'Una cartella in meno',
      countPlus: 'Una cartella in più',
      countHint: max => `Da 1 a ${max}.`,
      cardTheme: 'Tema delle cartelle',
      cardFormat: 'Formato delle cartelle',
      formatHorizontal: 'Orizzontale',
      formatVertical: 'Verticale',
      pdfOnly: 'Solo per il PDF.',
      generate: 'Genera le cartelle',
      download: 'Scarica il PDF',
      downloadTitle: 'Tema del PDF',
      downloadLede: 'Scegli il tema delle cartelle. Il mazzo e il codice partita restano gli stessi.',
      receiptsDownload: 'Scarica le ricevute',
      preparing: 'Preparo le cartelle…',
      generating: (done, total) => `Genero ${done} di ${total} cartelle…`,
      generatingPdf: 'Preparo il PDF…',
      readyTitle: n => `${n} cartelle pronte.`,
      readyNote: 'Scarica il PDF delle cartelle e stampalo. Le ricevute sono un download separato. Poi chiama i numeri da qui.',
      changeCount: 'Cambia numero',
      setupNote: 'PDF A4 · 6 cartelle per pagina. La generazione può richiedere qualche secondo.',
      importNote: 'Hai già un PDF o un codice partita? Riprendi le stesse cartelle.',
      importCards: 'Carica il PDF',
      importing: 'Leggo le cartelle dal PDF…',
      importError: 'Questo PDF non contiene cartelle valide. Carica un PDF creato da questa pagina.',
      importedAnnounce: n => `${n} cartelle caricate dal PDF.`,
      codeLabel: 'Codice partita',
      copyCode: 'Copia codice',
      codeCopied: 'Copiato',
      codeCopyFailed: 'Copia non riuscita',
      copyLink: 'Copia link',
      linkCopied: 'Link copiato',
      playerSetupTitle: 'Hai una cartella?',
      playerSetupNote: 'Inserisci il codice partita e il numero della cartella per giocare dal browser, senza stampare.',
      playerOpen: 'Apri la tua cartella',
      playerTitle: 'La tua cartella',
      playerIntroCode: 'Inserisci il codice partita. Poi scegli il numero della cartella.',
      playerIntroCard: 'Scegli il numero della cartella da giocare.',
      playerIntroActive: 'Tocca i numeri estratti per segnarli.',
      playerCodeHint: 'È stampato sul PDF, sotto ogni cartella.',
      playerNumber: 'Numero della cartella',
      playerNumberHint: 'È il numero stampato in alto sulla cartella.',
      playerContinue: 'Continua',
      playerSubmit: 'Apri la cartella',
      playerCodeChange: 'Cambia codice',
      playerOrganizer: 'Chiami tu? Apri il mazzo',
      playerBack: 'Torna alle cartelle',
      playerChange: 'Cambia cartella',
      playerCardTitle: n => `Cartella ${n}`,
      playerGridLabel: n => `Numeri della cartella ${n}`,
      playerCell: (n, marked) => `Numero ${n}, ${marked ? 'segnato' : 'da segnare'}`,
      playerCardFoot: '15 numeri da 1 a 90',
      playerMarkedLabel: 'segnati',
      playerHint: 'Tocca i numeri che escono.',
      playerTierLine: (tier, rows) => rows.length === 1
        ? `${tier} sulla riga ${rows[0]}.`
        : `${tier} sulle righe ${joinList(rows, 'e')}.`,
      playerBingo: 'Bingo!',
      playerClear: 'Azzera i segni',
      playerCleared: 'Segni azzerati.',
      playerRetention: days => `I segni si cancellano dopo ${days} giorni di inattività.`,
      playerRetentionPlain: 'I segni restano solo in questa scheda: il browser non consente di salvarli.',
      playerNumberError: max => `Scegli un numero di cartella tra 1 e ${max}.`,
      playerLoading: 'Apro la cartella…',
      playerLoadError: 'Non è stato possibile aprire la cartella. Controlla il codice e riprova.',
      codeButton: 'Carica',
      codeHint: 'È stampato sul PDF, sotto ogni cartella. Incollalo qui per riprendere il mazzo.',
      codeError: 'Codice non valido. Controlla di averlo copiato tutto.',
      codeLoading: 'Rigenero le cartelle dal codice…',
      codeAnnounce: n => `${n} cartelle riprese dal codice.`,
      generateError: 'Non è stato possibile generare il PDF. Riprova.',
      generatedAnnounce: n => `${n} cartelle generate. PDF scaricato.`,
      themeClassico: 'Classico',
      themeNatale: 'Natale',
      themeCrema: 'Crema',
      themeBiancoNero: 'Bianco e nero',
      customize: 'Personalizza',
      customizeHint: 'Un’etichetta facoltativa compare su ogni cartella.',
      customLabel: 'Etichetta',
      customLabelHint: 'Per esempio il nome della serata o la data. Massimo 24 caratteri, senza accenti.',
      cardsTrigger: n => `Cartelle · ${formatNumber(n)} ${n === 1 ? 'attiva' : 'attive'}`,
      latestPrizes: 'Premi di questa estrazione',
      latestBefore: 'I premi compaiono dopo la prima estrazione.',
      latestNoPrize: 'Nessun premio a questa estrazione.',
      noActive: 'Nessuna cartella attiva: i premi non verranno cercati.',
      previousPrizes: 'Premi precedenti',
      previousEmpty: 'Le estrazioni con premi compaiono qui.',
      resetBody: 'Tutti i numeri tornano disponibili e i premi si azzerano. Le cartelle restano le stesse.',
      resetAnnounce: 'Partita azzerata. I 90 numeri sono di nuovo disponibili.',
      cardsTitle: 'Cartelle',
      cardsLede: 'Disattiva le cartelle che non hai distribuito: i premi vengono cercati solo tra quelle attive. Ogni premio va alle prime cartelle che lo raggiungono.',
      cardsSummary: (active, off) => `${formatNumber(active)} ${active === 1 ? 'attiva' : 'attive'} · ${formatNumber(off)} ${off === 1 ? 'non distribuita' : 'non distribuite'}`,
      ranges: 'Intervalli',
      rangeHint: 'Per esempio 8-20, 27',
      disable: 'Disattiva',
      enable: 'Riattiva',
      rangeError: max => `Scrivi numeri o intervalli tra 1 e ${max}.`,
      cardsGridLabel: 'Scegli le cartelle attive',
      cardsLegend: 'Piena: attiva. Tratteggiata: non distribuita.',
      cardChip: (n, active) => `Cartella ${n}, ${active ? 'attiva' : 'non distribuita'}`,
      pages: 'Pagine delle cartelle',
      pagePrev: 'Pagina precedente',
      pageNext: 'Pagina successiva',
      pageRange: (from, to, total) => `${from}–${to} di ${total}`,
      redownload: 'Scarica di nuovo il PDF',
      redownloadError: 'Non è stato possibile scaricare il PDF. Riprova.',
      receiptsError: 'Non è stato possibile scaricare le ricevute. Riprova.',
      newCards: 'Nuove cartelle',
      newCardsTitle: 'Generare nuove cartelle?',
      newCardsBody: 'La partita in corso e le cartelle attuali vengono eliminate. Le cartelle già stampate non saranno più valide.',
      newCardsConfirm: 'Genera nuove cartelle',
      tierAmbo: 'Ambo',
      tierTerna: 'Terna',
      tierQuaterna: 'Quaterna',
      tierCinquina: 'Cinquina',
      tierBingo: 'Bingo',
      prizeLine: (tier, cards) => cards.length === 1
        ? `${tier} sulla cartella ${cards[0]}.`
        : `${tier} sulle cartelle ${joinList(cards, 'e')}.`,
      logMeta: (n, number) => `${n}ª · ${number}`,
    },
    en: {
      ...BINGO_COPY.en,
      docTitle: 'Cards · Bingo',
      docDescription: 'Generate up to 5,000 numbered bingo cards and download the A4 PDF: six per page, horizontal or vertical, with prizes from ambo to bingo. Free, no sign-up.',
      ogTitle: 'Cards · Bingo',
      ogDescription: 'Generate the cards, download the PDF, and follow the prizes as you call the numbers.',
      skip: 'Skip to the cards',
      board: 'Board',
      boardLink: 'Back to the board',
      setupTitle: 'Prepare the cards',
      setupIntro: 'Choose how many cards you need and download the PDF. You can also restore a game from the PDF or the game code. Then call the numbers from this screen.',
      gameTitle: 'Cards',
      gameIntro: 'Call the numbers one at a time. Prizes count only for active cards.',
      drawCooldown: 'One moment…',
      count: 'Number of cards',
      countMinus: 'One card less',
      countPlus: 'One more card',
      countHint: max => `From 1 to ${max}.`,
      cardTheme: 'Card theme',
      cardFormat: 'Card layout',
      formatHorizontal: 'Horizontal',
      formatVertical: 'Vertical',
      pdfOnly: 'For the PDF only.',
      generate: 'Generate cards',
      download: 'Download PDF',
      downloadTitle: 'PDF theme',
      downloadLede: 'Choose the card theme. The deck and game code stay the same.',
      receiptsDownload: 'Download receipts',
      preparing: 'Preparing the cards…',
      generating: (done, total) => `Generating ${done} of ${total} cards…`,
      generatingPdf: 'Preparing the PDF…',
      readyTitle: n => `${n} cards ready.`,
      readyNote: 'Download and print the cards PDF. Receipts are a separate download. Then call the numbers from here.',
      changeCount: 'Change number',
      setupNote: 'A4 PDF · 6 cards per page. Generation can take a few seconds.',
      importNote: 'Already have a PDF or a game code? Load the same cards.',
      importCards: 'Load the PDF',
      importing: 'Reading the cards from the PDF…',
      importError: 'This PDF does not contain valid cards. Load a PDF created on this page.',
      importedAnnounce: n => `${n} cards loaded from the PDF.`,
      codeLabel: 'Game code',
      copyCode: 'Copy code',
      codeCopied: 'Copied',
      codeCopyFailed: 'Copy failed',
      copyLink: 'Copy link',
      linkCopied: 'Link copied',
      playerSetupTitle: 'Have a card?',
      playerSetupNote: 'Enter the game code and your card number to play in the browser, no printing needed.',
      playerOpen: 'Open your card',
      playerTitle: 'Your card',
      playerIntroCode: 'Enter the game code. Then choose your card number.',
      playerIntroCard: 'Choose the card number to play.',
      playerIntroActive: 'Tap the numbers as they are called to mark them.',
      playerCodeHint: 'It is printed on the PDF, under each card.',
      playerNumber: 'Card number',
      playerNumberHint: 'It is the number printed at the top of the card.',
      playerContinue: 'Continue',
      playerSubmit: 'Open the card',
      playerCodeChange: 'Change code',
      playerOrganizer: 'Calling the numbers? Open the deck',
      playerBack: 'Back to cards',
      playerChange: 'Change card',
      playerCardTitle: n => `Card ${n}`,
      playerGridLabel: n => `Numbers on card ${n}`,
      playerCell: (n, marked) => `Number ${n}, ${marked ? 'marked' : 'not marked'}`,
      playerCardFoot: '15 numbers from 1 to 90',
      playerMarkedLabel: 'marked',
      playerHint: 'Tap the numbers as they are called.',
      playerTierLine: (tier, rows) => `${tier} on ${rows.length === 1 ? 'row' : 'rows'} ${joinList(rows, 'and')}.`,
      playerBingo: 'Bingo!',
      playerClear: 'Clear marks',
      playerCleared: 'Marks cleared.',
      playerRetention: days => `Marks are cleared after ${days} days of inactivity.`,
      playerRetentionPlain: 'Marks stay in this tab only: the browser will not save them.',
      playerNumberError: max => `Choose a card number from 1 to ${max}.`,
      playerLoading: 'Opening the card…',
      playerLoadError: 'Could not open the card. Check the code and try again.',
      codeButton: 'Load',
      codeHint: 'It is printed on the PDF, under each card. Paste it here to restore the deck.',
      codeError: 'Invalid code. Check that you copied all of it.',
      codeLoading: 'Rebuilding the cards from the code…',
      codeAnnounce: n => `${n} cards restored from the code.`,
      generateError: 'Could not generate the PDF. Try again.',
      generatedAnnounce: n => `${n} cards generated. PDF downloaded.`,
      themeClassico: 'Classic',
      themeNatale: 'Christmas',
      themeCrema: 'Cream',
      themeBiancoNero: 'Black and white',
      customize: 'Customize',
      customizeHint: 'An optional label appears on every card.',
      customLabel: 'Label',
      customLabelHint: 'For example the night’s name or the date. Up to 24 characters, without accents.',
      cardsTrigger: n => `Cards · ${formatNumber(n)} active`,
      latestPrizes: 'Prizes on this draw',
      latestBefore: 'Prizes appear after the first draw.',
      latestNoPrize: 'No prizes on this draw.',
      noActive: 'No active cards: prizes will not be checked.',
      previousPrizes: 'Previous prizes',
      previousEmpty: 'Draws with prizes appear here.',
      resetBody: 'Every number becomes available again and the prizes are cleared. The cards stay the same.',
      resetAnnounce: 'Game cleared. All 90 numbers are available again.',
      cardsTitle: 'Cards',
      cardsLede: 'Disable the cards you did not hand out: prizes are checked only on active cards. Each prize goes to the first cards that reach it.',
      cardsSummary: (active, off) => `${formatNumber(active)} active · ${formatNumber(off)} not distributed`,
      ranges: 'Ranges',
      rangeHint: 'For example 8-20, 27',
      disable: 'Disable',
      enable: 'Enable',
      rangeError: max => `Write numbers or ranges from 1 to ${max}.`,
      cardsGridLabel: 'Choose the active cards',
      cardsLegend: 'Solid: active. Dashed: not distributed.',
      cardChip: (n, active) => `Card ${n}, ${active ? 'active' : 'not distributed'}`,
      pages: 'Card pages',
      pagePrev: 'Previous page',
      pageNext: 'Next page',
      pageRange: (from, to, total) => `${from}–${to} of ${total}`,
      redownload: 'Download the PDF again',
      redownloadError: 'Could not download the PDF. Try again.',
      receiptsError: 'Could not download the receipts. Try again.',
      newCards: 'New cards',
      newCardsTitle: 'Generate new cards?',
      newCardsBody: 'The current game and the current cards will be deleted. Cards already printed will no longer be valid.',
      newCardsConfirm: 'Generate new cards',
      tierAmbo: 'Pair',
      tierTerna: 'Trio',
      tierQuaterna: 'Quartet',
      tierCinquina: 'Line',
      tierBingo: 'Bingo',
      prizeLine: (tier, cards) => cards.length === 1
        ? `${tier} on card ${cards[0]}.`
        : `${tier} on cards ${joinList(cards, 'and')}.`,
      logMeta: (n, number) => `Draw ${n} · ${number}`,
    },
    fr: {
      ...BINGO_COPY.fr,
      docTitle: 'Cartes · Bingo',
      docDescription: 'Générez jusqu’à 5 000 cartes de bingo numérotées et téléchargez le PDF A4 : six par page, horizontales ou verticales, avec les prix de l’ambo au bingo. Gratuit, sans inscription.',
      ogTitle: 'Cartes · Bingo',
      ogDescription: 'Générez les cartes, téléchargez le PDF et suivez les prix pendant que vous tirez les numéros.',
      skip: 'Aller aux cartes',
      board: 'Tableau',
      boardLink: 'Retour au tableau',
      setupTitle: 'Préparez les cartes',
      setupIntro: 'Choisissez le nombre de cartes et téléchargez le PDF. Vous pouvez aussi reprendre une partie depuis le PDF ou le code de partie. Ensuite, tirez les numéros depuis cet écran.',
      gameTitle: 'Cartes',
      gameIntro: 'Tirez les numéros un par un. Les prix ne comptent que pour les cartes actives.',
      drawCooldown: 'Un instant…',
      count: 'Nombre de cartes',
      countMinus: 'Une carte de moins',
      countPlus: 'Une carte de plus',
      countHint: max => `De 1 à ${max}.`,
      cardTheme: 'Thème des cartes',
      cardFormat: 'Format des cartes',
      formatHorizontal: 'Horizontal',
      formatVertical: 'Vertical',
      pdfOnly: 'Pour le PDF uniquement.',
      generate: 'Générer les cartes',
      download: 'Télécharger le PDF',
      downloadTitle: 'Thème du PDF',
      downloadLede: 'Choisissez le thème des cartes. Le jeu et le code de partie restent identiques.',
      receiptsDownload: 'Télécharger les reçus',
      preparing: 'Préparation des cartes…',
      generating: (done, total) => `Génération de ${done} cartes sur ${total}…`,
      generatingPdf: 'Préparation du PDF…',
      readyTitle: n => `${n} cartes prêtes.`,
      readyNote: 'Téléchargez et imprimez le PDF des cartes. Les reçus se téléchargent séparément. Ensuite, tirez les numéros ici.',
      changeCount: 'Changer le nombre',
      setupNote: 'PDF A4 · 6 cartes par page. La génération peut prendre quelques secondes.',
      importNote: 'Vous avez déjà un PDF ou un code de partie ? Reprenez les mêmes cartes.',
      importCards: 'Charger le PDF',
      importing: 'Lecture des cartes dans le PDF…',
      importError: 'Ce PDF ne contient pas de cartes valides. Chargez un PDF créé sur cette page.',
      importedAnnounce: n => `${n} cartes chargées depuis le PDF.`,
      codeLabel: 'Code de partie',
      copyCode: 'Copier le code',
      codeCopied: 'Copié',
      codeCopyFailed: 'Copie impossible',
      copyLink: 'Copier le lien',
      linkCopied: 'Lien copié',
      playerSetupTitle: 'Vous avez une carte ?',
      playerSetupNote: 'Saisissez le code de partie et le numéro de votre carte pour jouer dans le navigateur, sans imprimer.',
      playerOpen: 'Ouvrir votre carte',
      playerTitle: 'Votre carte',
      playerIntroCode: 'Saisissez le code de partie. Choisissez ensuite le numéro de votre carte.',
      playerIntroCard: 'Choisissez le numéro de la carte à jouer.',
      playerIntroActive: 'Touchez les numéros tirés pour les marquer.',
      playerCodeHint: 'Il est imprimé sur le PDF, sous chaque carte.',
      playerNumber: 'Numéro de la carte',
      playerNumberHint: 'C’est le numéro imprimé en haut de la carte.',
      playerContinue: 'Continuer',
      playerSubmit: 'Ouvrir la carte',
      playerCodeChange: 'Changer de code',
      playerOrganizer: 'C’est vous qui tirez ? Ouvrir le jeu',
      playerBack: 'Retour aux cartes',
      playerChange: 'Changer de carte',
      playerCardTitle: n => `Carte ${n}`,
      playerGridLabel: n => `Numéros de la carte ${n}`,
      playerCell: (n, marked) => `Numéro ${n}, ${marked ? 'marqué' : 'non marqué'}`,
      playerCardFoot: '15 numéros de 1 à 90',
      playerMarkedLabel: 'marqués',
      playerHint: 'Touchez les numéros au fur et à mesure.',
      playerTierLine: (tier, rows) => `${tier} sur ${rows.length === 1 ? 'la rangée' : 'les rangées'} ${joinList(rows, 'et')}.`,
      playerBingo: 'Bingo !',
      playerClear: 'Effacer les marques',
      playerCleared: 'Marques effacées.',
      playerRetention: days => `Les marques s’effacent après ${days} jours d’inactivité.`,
      playerRetentionPlain: 'Les marques restent uniquement dans cet onglet : le navigateur ne les enregistre pas.',
      playerNumberError: max => `Choisissez un numéro de carte de 1 à ${max}.`,
      playerLoading: 'Ouverture de la carte…',
      playerLoadError: 'Impossible d’ouvrir la carte. Vérifiez le code et réessayez.',
      codeButton: 'Charger',
      codeHint: 'Il est imprimé sur le PDF, sous chaque carte. Collez-le ici pour reprendre le jeu.',
      codeError: 'Code invalide. Vérifiez que vous l’avez copié en entier.',
      codeLoading: 'Je régénère les cartes depuis le code…',
      codeAnnounce: n => `${n} cartes reprises depuis le code.`,
      generateError: 'Impossible de générer le PDF. Réessayez.',
      generatedAnnounce: n => `${n} cartes générées. PDF téléchargé.`,
      themeClassico: 'Classique',
      themeNatale: 'Noël',
      themeCrema: 'Crème',
      themeBiancoNero: 'Noir et blanc',
      customize: 'Personnaliser',
      customizeHint: 'Une étiquette facultative apparaît sur chaque carte.',
      customLabel: 'Étiquette',
      customLabelHint: 'Par exemple le nom de la soirée ou la date. 24 caractères maximum, sans accents.',
      cardsTrigger: n => `Cartes · ${formatNumber(n)} active${n === 1 ? '' : 's'}`,
      latestPrizes: 'Prix de ce tirage',
      latestBefore: 'Les prix apparaissent après le premier tirage.',
      latestNoPrize: 'Aucun prix pour ce tirage.',
      noActive: 'Aucune carte active : les prix ne seront pas recherchés.',
      previousPrizes: 'Prix précédents',
      previousEmpty: 'Les tirages avec des prix apparaissent ici.',
      resetBody: 'Tous les numéros redeviennent disponibles et les prix sont remis à zéro. Les cartes restent les mêmes.',
      resetAnnounce: 'Partie remise à zéro. Les 90 numéros sont de nouveau disponibles.',
      cardsTitle: 'Cartes',
      cardsLede: "Désactivez les cartes que vous n'avez pas distribuées : les prix ne sont recherchés que parmi les cartes actives. Chaque prix revient aux premières cartes qui l'atteignent.",
      cardsSummary: (active, off) => `${formatNumber(active)} active${active === 1 ? '' : 's'} · ${formatNumber(off)} non distribuée${off === 1 ? '' : 's'}`,
      ranges: 'Plages',
      rangeHint: 'Par exemple 8-20, 27',
      disable: 'Désactiver',
      enable: 'Activer',
      rangeError: max => `Écrivez des numéros ou des plages de 1 à ${max}.`,
      cardsGridLabel: 'Choisissez les cartes actives',
      cardsLegend: 'Pleine : active. En pointillés : non distribuée.',
      cardChip: (n, active) => `Carte ${n}, ${active ? 'active' : 'non distribuée'}`,
      pages: 'Pages des cartes',
      pagePrev: 'Page précédente',
      pageNext: 'Page suivante',
      pageRange: (from, to, total) => `${from}–${to} sur ${total}`,
      redownload: 'Télécharger à nouveau le PDF',
      redownloadError: 'Impossible de télécharger le PDF. Réessayez.',
      receiptsError: 'Impossible de télécharger les reçus. Réessayez.',
      newCards: 'Nouvelles cartes',
      newCardsTitle: 'Générer de nouvelles cartes ?',
      newCardsBody: 'La partie en cours et les cartes actuelles seront supprimées. Les cartes déjà imprimées ne seront plus valides.',
      newCardsConfirm: 'Générer de nouvelles cartes',
      tierAmbo: 'Paire',
      tierTerna: 'Trio',
      tierQuaterna: 'Quatuor',
      tierCinquina: 'Ligne',
      tierBingo: 'Bingo',
      prizeLine: (tier, cards) => cards.length === 1
        ? `${tier} sur la carte ${cards[0]}.`
        : `${tier} sur les cartes ${joinList(cards, 'et')}.`,
      logMeta: (n, number) => `Tirage ${n} · ${number}`,
    },
  };

  const darkMedia = matchMedia('(prefers-color-scheme: dark)');
  let canPersist = storageAvailable();
  let systemLang = detectSystemLanguage();
  let prefs = loadPrefs();
  let resolvedLang = prefs.lang === 'system' ? systemLang : prefs.lang;
  let game = State.loadGame(readStored(STATE_KEY, null), DEFAULT_THEME);
  let gameCodeCache = { cards: null, seed: '', value: '' };
  let selectedTheme = DEFAULT_THEME;
  let selectedOrientation = Pdf.DEFAULT_ORIENTATION;
  let pendingPdf = null;
  let cardsPage = 0;
  let busy = false;
  let copyStatusTimer = null;
  // player + playerStep drive the player view (null = organizer view); playerBusy locks transitions.
  let player = null;
  let playerStep = null;
  let playerBusy = false;

  const dom = {
    pageTitle: document.getElementById('page-title'),
    pageIntro: document.getElementById('page-intro'),
    pageTools: document.getElementById('page-tools'),
    gameCode: document.getElementById('game-code'),
    gameCodeValue: document.getElementById('game-code-value'),
    gameCodeCopy: document.getElementById('game-code-copy'),
    gameCodeLink: document.getElementById('game-code-link'),
    gameCodeStatus: document.getElementById('game-code-status'),
    progress: document.getElementById('progress'),
    progressFill: document.getElementById('progress-fill'),
    drawnCount: document.getElementById('drawn-count'),
    setupView: document.getElementById('setup-view'),
    setupForm: document.getElementById('setup-form'),
    setupCustom: document.getElementById('setup-custom'),
    setupFields: document.getElementById('setup-fields'),
    setupSubmit: document.getElementById('setup-submit'),
    setupProgress: document.getElementById('setup-progress'),
    setupProgressText: document.getElementById('setup-progress-text'),
    setupReady: document.getElementById('setup-ready'),
    setupReadyTitle: document.getElementById('setup-ready-title'),
    setupReadyNote: document.getElementById('setup-ready-note'),
    startButton: document.getElementById('start-button'),
    changeCount: document.getElementById('change-count'),
    cardCount: document.getElementById('card-count'),
    countMinus: document.getElementById('count-minus'),
    countPlus: document.getElementById('count-plus'),
    countHint: document.getElementById('count-hint'),
    printLabel: document.getElementById('print-label'),
    themeChoices: document.getElementById('theme-choices'),
    formatChoices: document.getElementById('format-choices'),
    downloadButton: document.getElementById('download-button'),
    setupReceiptsButton: document.getElementById('setup-receipts-button'),
    importButton: document.getElementById('import-button'),
    importInput: document.getElementById('import-input'),
    codeInput: document.getElementById('code-input'),
    codeButton: document.getElementById('code-button'),
    setupError: document.getElementById('setup-error'),
    playerView: document.getElementById('player-view'),
    playerJoin: document.getElementById('player-join'),
    playerGame: document.getElementById('player-game'),
    playerForm: document.getElementById('player-form'),
    playerOption: document.getElementById('player-option'),
    playerStepCode: document.getElementById('player-step-code'),
    playerStepCard: document.getElementById('player-step-card'),
    playerCode: document.getElementById('player-code'),
    playerJoinCode: document.getElementById('player-join-code'),
    playerCodeChange: document.getElementById('player-code-change'),
    playerCardNumber: document.getElementById('player-card-number'),
    playerError: document.getElementById('player-error'),
    playerLoading: document.getElementById('player-loading'),
    playerSubmit: document.getElementById('player-submit'),
    playerOrganizer: document.getElementById('player-organizer'),
    playerBack: document.getElementById('player-back'),
    playerCodeValue: document.getElementById('player-code-value'),
    playerChange: document.getElementById('player-change'),
    playerCard: document.getElementById('player-card'),
    playerCardTitle: document.getElementById('player-card-title'),
    playerGrid: document.getElementById('player-grid'),
    playerTiers: document.getElementById('player-tiers'),
    playerMarked: document.getElementById('player-marked'),
    playerMessage: document.getElementById('player-message'),
    playerProgressFill: document.getElementById('player-progress-fill'),
    playerClear: document.getElementById('player-clear'),
    playerRetention: document.getElementById('player-retention'),
    gameView: document.getElementById('game-view'),
    board: document.getElementById('board'),
    cardsButton: document.getElementById('open-cards'),
    cardsButtonLabel: document.getElementById('cards-button-label'),
    drawButton: document.getElementById('draw-button'),
    drawButtonLabel: document.getElementById('draw-button-label'),
    lastNumber: document.getElementById('last-number'),
    lastName: document.getElementById('last-name'),
    lastNumberSr: document.getElementById('last-number-sr'),
    stageStatus: document.getElementById('stage-status'),
    stageOrdinal: document.getElementById('stage-ordinal'),
    resetButton: document.getElementById('reset-button'),
    latestMeta: document.getElementById('latest-meta'),
    recentEmpty: document.getElementById('recent-empty'),
    recentList: document.getElementById('recent-list'),
    noActiveNotice: document.getElementById('no-active-notice'),
    latestEmpty: document.getElementById('latest-empty'),
    latestGroups: document.getElementById('latest-groups'),
    previousEmpty: document.getElementById('previous-empty'),
    previousList: document.getElementById('previous-list'),
    savedLabel: document.getElementById('saved-label'),
    settingsButton: document.getElementById('open-settings'),
    settingsDialog: document.getElementById('settings-dialog'),
    settingsLede: document.getElementById('settings-lede'),
    detectedLanguage: document.getElementById('detected-language'),
    namesInput: document.getElementById('neapolitan-names'),
    paceInputs: [...document.querySelectorAll('input[name="pace"]')],
    paceOutput: document.getElementById('pace-output'),
    paceScale: document.getElementById('pace-scale'),
    cardsDialog: document.getElementById('cards-dialog'),
    cardsSummary: document.getElementById('cards-summary'),
    rangeInput: document.getElementById('range-input'),
    rangeError: document.getElementById('range-error'),
    disableRange: document.getElementById('disable-range'),
    enableRange: document.getElementById('enable-range'),
    cardsGrid: document.getElementById('cards-grid'),
    cardsPager: document.getElementById('cards-pager'),
    cardsPageStatus: document.getElementById('cards-page'),
    cardsPrev: document.getElementById('cards-prev'),
    cardsNext: document.getElementById('cards-next'),
    cardsError: document.getElementById('cards-error'),
    redownloadButton: document.getElementById('redownload-button'),
    downloadDialog: document.getElementById('download-dialog'),
    downloadThemeChoices: document.getElementById('download-themes'),
    receiptsButton: document.getElementById('receipts-button'),
    newCardsButton: document.getElementById('new-cards-button'),
    resetDialog: document.getElementById('reset-dialog'),
    newCardsDialog: document.getElementById('new-cards-dialog'),
    liveRegion: document.getElementById('live-region'),
    shortcut: document.querySelector('.shortcut'),
    languageInputs: [...document.querySelectorAll('input[name="language"]')],
    themeInputs: [...document.querySelectorAll('input[name="theme"]')],
  };

  const cooldown = createDrawCooldown({
    button: dom.drawButton,
    label: dom.drawButtonLabel,
    duration: prefs.pace,
    text: active => t(active ? 'drawCooldown' : 'draw'),
  });

  const ui = globalThis.BingoBoardUi.create({
    board: dom.board,
    recentList: dom.recentList,
    recentEmpty: dom.recentEmpty,
    lastNumber: dom.lastNumber,
    lastName: dom.lastName,
    lastNumberSr: dom.lastNumberSr,
    stageOrdinal: dom.stageOrdinal,
    stageStatus: dom.stageStatus,
    drawnCount: dom.drawnCount,
    progress: dom.progress,
    progressFill: dom.progressFill,
    drawButton: dom.drawButton,
    resetButton: dom.resetButton,
    shortcut: dom.shortcut,
    total: TOTAL,
    names: neapolitanName,
    t,
  });

  init();

  function init() {
    ui.build();
    buildThemeChoices(dom.themeChoices, 'print-theme', selectedTheme);
    buildThemeChoices(dom.downloadThemeChoices, 'download-theme', DEFAULT_THEME);
    selectedOrientation = game ? game.printOrientation : Pdf.DEFAULT_ORIENTATION;
    syncOrientation();
    applyPrintLabel(game ? game.printLabel : '');
    dom.cardCount.min = String(Cards.MIN_CARDS);
    dom.cardCount.max = String(Cards.MAX_CARDS);
    dom.playerCardNumber.max = String(Cards.MAX_CARDS);
    dom.printLabel.maxLength = Pdf.MAX_LABEL;
    setSetupState('form');
    applyTheme();
    bindEvents();
    applyLanguage();
    validateCount();
    dom.gameCodeLink.hidden = !/^https?:$/.test(location.protocol);
    cleanupPlayerStore();
    loadUrlShare();
  }

  function t(key, ...args) {
    const value = COPY[resolvedLang][key];
    return typeof value === 'function' ? value(...args) : value;
  }

  function neapolitanName(number) {
    return prefs.names ? (NAMES[number - 1] || '') : '';
  }

  function formatNumber(value) {
    return new Intl.NumberFormat(NUMBER_LOCALES[resolvedLang] || 'en-GB', { useGrouping: true }).format(value);
  }

  function readUrlShare() {
    const params = new URLSearchParams(location.search);
    return {
      code: params.get('seed') || '',
      card: params.get('card') || '',
      player: params.get('player') === '1',
    };
  }

  // URL contract: seed/card are owned here; `player` reflects the player view.
  function setUrlCode(code, card = '') {
    const url = new URL(location.href);
    if (code) url.searchParams.set('seed', code);
    else url.searchParams.delete('seed');
    if (code && card) url.searchParams.set('card', String(card));
    else url.searchParams.delete('card');
    if (player || playerStep) url.searchParams.set('player', '1');
    else url.searchParams.delete('player');
    try {
      history.replaceState(null, '', url);
    } catch (error) {
      // file:// keeps working without a shareable URL.
    }
  }

  function setSetupState(state) {
    dom.setupFields.hidden = state !== 'form';
    dom.setupCustom.hidden = state !== 'form';
    dom.setupSubmit.hidden = state !== 'form';
    dom.setupProgress.hidden = state !== 'progress';
    dom.setupReady.hidden = state !== 'ready';
    dom.setupForm.setAttribute('aria-busy', String(state === 'progress'));
  }

  function renderReadyTitle() {
    if (!game) return;
    dom.setupReadyTitle.textContent = t('readyTitle', formatNumber(game.cards.length));
    dom.setupReadyNote.textContent = t('readyNote');
  }

  async function copyText(value, successKey) {
    let copied = false;
    try {
      await navigator.clipboard.writeText(value);
      copied = true;
    } catch (error) {
      copied = copyWithTextarea(value);
    }
    setCopyStatus(t(copied ? successKey : 'codeCopyFailed'));
  }

  async function copyGameCode() {
    if (!game) return;
    await copyText(gameCode(), 'codeCopied');
  }

  function playerLink() {
    if (!game || !/^https?:$/.test(location.protocol)) return '';
    const url = new URL(location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('seed', gameCode());
    return url.toString();
  }

  async function copyPlayerLink() {
    const link = playerLink();
    if (!link) {
      setCopyStatus(t('codeCopyFailed'));
      return;
    }
    await copyText(link, 'linkCopied');
  }

  function copyWithTextarea(value) {
    const active = document.activeElement;
    const field = document.createElement('textarea');
    field.value = value;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (error) {
      copied = false;
    }
    field.remove();
    if (active && typeof active.focus === 'function') active.focus();
    return copied;
  }

  function setCopyStatus(message) {
    dom.gameCodeStatus.textContent = message;
    if (copyStatusTimer !== null) window.clearTimeout(copyStatusTimer);
    copyStatusTimer = window.setTimeout(() => {
      dom.gameCodeStatus.textContent = '';
      copyStatusTimer = null;
    }, 3000);
  }

  function buildThemeChoices(container, name, checkedTheme) {
    const filled = new Set([0, 1, 3, 5, 7, 10, 11, 13, 15, 17, 18, 20, 21, 23, 25]);
    const fragment = document.createDocumentFragment();

    Pdf.THEME_IDS.forEach(id => {
      const theme = Pdf.THEMES[id];
      const label = document.createElement('label');
      label.className = 'choice theme-choice';

      const input = document.createElement('input');
      input.className = 'sr-only';
      input.type = 'radio';
      input.name = name;
      input.value = id;
      input.checked = id === checkedTheme;

      const body = document.createElement('span');
      body.className = 'choice__body theme-choice__body';
      body.style.setProperty('--print-ink', cssColor(theme.numberInk));
      body.style.setProperty('--print-grid', cssColor(theme.grid));
      body.style.setProperty('--print-cell', cssColor(theme.cell));
      const colors = Pdf.themeColors(theme);
      body.style.setProperty('--print-band', cssColor(colors.band));
      body.style.setProperty('--print-border', cssColor(colors.border));

      const preview = document.createElement('span');
      preview.className = 'theme-preview';
      preview.setAttribute('aria-hidden', 'true');
      const band = document.createElement('span');
      band.className = 'theme-preview__band';
      const grid = document.createElement('span');
      grid.className = 'theme-preview__grid';
      for (let cell = 0; cell < 27; cell += 1) {
        const mini = document.createElement('span');
        mini.className = 'theme-preview__cell';
        if (filled.has(cell)) mini.classList.add('is-filled');
        grid.appendChild(mini);
      }
      preview.append(grid, band);

      const text = document.createElement('span');
      text.className = 'choice__label';
      text.dataset.i18n = theme.labelKey;
      text.textContent = t(theme.labelKey);

      const mark = document.createElement('span');
      mark.className = 'choice__mark';
      mark.setAttribute('aria-hidden', 'true');

      body.append(preview, text, mark);
      label.append(input, body);
      fragment.appendChild(label);
    });

    container.replaceChildren(fragment);
  }

  function cssColor(rgb) {
    return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
  }

  function syncOrientation() {
    dom.formatChoices.querySelectorAll('input[name="print-format"]').forEach(input => {
      input.checked = input.value === selectedOrientation;
    });
  }

  function applyPrintLabel(label) {
    dom.printLabel.value = Pdf.cleanLabel(label);
  }

  function gameCode() {
    if (!game) return '';
    // deckCode hashes every card: cache it per deck, not per render.
    if (gameCodeCache.cards !== game.cards || gameCodeCache.seed !== game.seed) {
      gameCodeCache = {
        cards: game.cards,
        seed: game.seed,
        value: Cards.deckCode(game.seed, game.cards),
      };
    }
    return gameCodeCache.value;
  }

  function render({ animateDraw = false, animatePrizes = false } = {}) {
    const mode = (player || playerStep) ? 'player' : (!game || pendingPdf) ? 'setup' : 'game';
    const showSetup = mode === 'setup';
    dom.setupView.hidden = !showSetup;
    dom.playerView.hidden = mode !== 'player';
    dom.gameView.hidden = mode !== 'game';
    dom.pageTools.hidden = mode !== 'game';
    dom.gameCode.hidden = !game || mode === 'player';
    dom.progress.hidden = mode !== 'game';
    dom.pageTitle.textContent = t(mode === 'player' ? 'playerTitle' : showSetup ? 'setupTitle' : 'gameTitle');
    dom.pageIntro.textContent = t(
      mode === 'player'
        ? (player ? 'playerIntroActive' : playerStep === 'card' ? 'playerIntroCard' : 'playerIntroCode')
        : showSetup ? 'setupIntro' : 'gameIntro'
    );
    dom.shortcut.hidden = mode !== 'game';

    if (game) dom.gameCodeValue.textContent = gameCode();

    if (mode === 'player') {
      renderPlayer();
      return;
    }

    if (showSetup) {
      if (pendingPdf) renderReadyTitle();
      return;
    }

    ui.renderDrawn(game.drawn, animateDraw);
    ui.renderTally(game.drawn);
    ui.renderStage(game.drawn, animateDraw);
    cooldown.render();
    dom.cardsButtonLabel.textContent = t('cardsTrigger', game.cards.length - game.disabled.length);
    updateLatestPrizes(animatePrizes);
    updatePreviousPrizes();
    applyPersistenceCopy();
  }

  function renderPlayer() {
    const active = Boolean(player);
    dom.playerJoin.hidden = active;
    dom.playerGame.hidden = !active;
    if (!active) {
      renderPlayerJoinStep();
      updatePlayerRetention();
      return;
    }

    dom.playerCodeValue.textContent = player.code;
    dom.playerCardTitle.textContent = t('playerCardTitle', String(player.card));
    dom.playerGrid.setAttribute('aria-label', t('playerGridLabel', String(player.card)));
    buildPlayerGrid();
    updatePlayerStatus();
    updatePlayerRetention();
  }

  function renderPlayerJoinStep() {
    const cardStep = playerStep === 'card';
    dom.playerStepCode.hidden = cardStep;
    dom.playerStepCard.hidden = !cardStep;
    dom.playerJoinCode.textContent = dom.playerCode.value.trim();
    const label = cardStep ? 'playerSubmit' : 'playerContinue';
    dom.playerSubmit.dataset.i18n = label;
    dom.playerSubmit.textContent = t(label);
  }

  function buildPlayerGrid() {
    const marked = new Set(player.marks);
    const fragment = document.createDocumentFragment();

    for (const row of player.grid) {
      for (const value of row) {
        if (value === null) {
          const empty = document.createElement('span');
          empty.className = 'player-cell player-cell--empty';
          empty.setAttribute('aria-hidden', 'true');
          fragment.appendChild(empty);
          continue;
        }

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'player-cell';
        button.dataset.number = String(value);
        button.setAttribute('aria-pressed', String(marked.has(value)));
        button.setAttribute('aria-label', t('playerCell', String(value), marked.has(value)));
        button.textContent = String(value);
        fragment.appendChild(button);
      }
    }

    dom.playerGrid.replaceChildren(fragment);
  }

  function updatePlayerStatus(analysis = null) {
    if (!player) return;
    const tiers = analysis || Player.tiers(player.grid, player.marks);
    const tier = tiers.highest;
    const possible = Math.max(1, tiers.possible);
    dom.playerMarked.textContent = String(tiers.total);
    dom.playerProgressFill.style.width = `${(tiers.total / possible) * 100}%`;
    dom.playerClear.disabled = tiers.total === 0;

    for (const chip of dom.playerTiers.children) {
      const name = chip.dataset.tier;
      chip.dataset.reached = String(name === 'bingo' ? tiers.bingo : tiers[name].length > 0);
    }

    let message = t('playerHint');
    if (tier === 'bingo') message = t('playerBingo');
    else if (tier) message = t('playerTierLine', tierLabel(tier), tiers[tier]);
    dom.playerMessage.textContent = message;
    dom.playerMessage.classList.toggle('is-tier', Boolean(tier) && tier !== 'bingo');
    dom.playerMessage.classList.toggle('is-bingo', tier === 'bingo');
    dom.playerCard.classList.toggle('is-bingo', tiers.bingo);
  }

  function updatePlayerRetention() {
    if (!dom.playerRetention) return;
    dom.playerRetention.textContent = canPersist
      ? t('playerRetention', Player.RETENTION_DAYS)
      : t('playerRetentionPlain');
  }

  function togglePlayerNumber(number) {
    if (!player) return;
    const button = dom.playerGrid.querySelector(`[data-number="${number}"]`);
    if (!button) return;

    const before = Player.tiers(player.grid, player.marks).highest;
    player.marks = Player.toggle(player.marks, number);
    const marked = player.marks.includes(number);
    const after = Player.tiers(player.grid, player.marks);
    button.setAttribute('aria-pressed', String(marked));
    button.setAttribute('aria-label', t('playerCell', String(number), marked));
    if (marked) {
      button.classList.remove('is-new');
      void button.offsetWidth;
      button.classList.add('is-new');
      window.setTimeout(() => button.classList.remove('is-new'), 260);
    }
    updatePlayerStatus(after);
    savePlayerMarks();
    if (marked && after.highest && after.highest !== before) {
      const chip = dom.playerTiers.querySelector(`[data-tier="${after.highest}"]`);
      chip.classList.remove('is-new');
      void chip.offsetWidth;
      chip.classList.add('is-new');
      window.setTimeout(() => chip.classList.remove('is-new'), 300);
    }
  }

  function clearPlayerMarks() {
    if (!player || !player.marks.length) return;
    player.marks = [];
    savePlayerMarks();
    buildPlayerGrid();
    updatePlayerStatus();
    announce(t('playerCleared'));
    dom.playerCard.focus();
  }

  function loadPlayerMarks(code, card, grid) {
    return Player.load(readStored(Player.STORAGE_KEY, {}), code, card, grid, Date.now());
  }

  function savePlayerMarks() {
    if (!player) return;
    const store = Player.save(
      readStored(Player.STORAGE_KEY, {}),
      player.code,
      player.card,
      player.grid,
      player.marks,
      Date.now()
    );
    try {
      if (Object.keys(store).length) writeStored(Player.STORAGE_KEY, store);
      else removeStored(Player.STORAGE_KEY);
    } catch (error) {
      canPersist = false;
      updatePlayerRetention();
      applyPersistenceCopy();
    }
  }

  function cleanupPlayerStore() {
    const store = readStored(Player.STORAGE_KEY, null);
    if (!store || typeof store !== 'object') return;
    const kept = Player.prune(store, Date.now());
    try {
      if (Object.keys(kept).length) writeStored(Player.STORAGE_KEY, kept);
      else removeStored(Player.STORAGE_KEY);
    } catch (error) {
      // Marks stay in memory for this session if storage is unavailable.
      canPersist = false;
      updatePlayerRetention();
      applyPersistenceCopy();
    }
  }

  function parseCardNumber(value, count) {
    const raw = String(value == null ? '' : value).trim();
    if (raw === '') return null;
    const number = Number(raw);
    return Number.isInteger(number) && number >= 1 && number <= count ? number : null;
  }

  function readPlayerCard(count) {
    return parseCardNumber(dom.playerCardNumber.value, count);
  }

  function setNotice(node, message) {
    node.textContent = message || '';
    node.hidden = !message;
  }

  function clearPlayerError() {
    setNotice(dom.playerError, '');
    dom.playerCode.removeAttribute('aria-invalid');
    dom.playerCardNumber.removeAttribute('aria-invalid');
  }

  function showPlayerError(message, field) {
    const targetStep = field === 'card' ? 'card' : 'code';
    if (playerStep !== targetStep) {
      playerStep = targetStep;
      render();
    }
    setNotice(dom.playerError, message);
    dom.playerCode.removeAttribute('aria-invalid');
    dom.playerCardNumber.removeAttribute('aria-invalid');
    if (field === 'card') {
      dom.playerCardNumber.setAttribute('aria-invalid', 'true');
      dom.playerCardNumber.focus();
    } else {
      dom.playerCode.setAttribute('aria-invalid', 'true');
      dom.playerCode.focus();
    }
  }

  function setPlayerBusy(active, message = '') {
    playerBusy = active;
    dom.playerForm.setAttribute('aria-busy', String(active));
    dom.playerSubmit.disabled = active;
    dom.playerCode.disabled = active;
    dom.playerCardNumber.disabled = active;
    dom.playerCodeChange.disabled = active;
    dom.playerOrganizer.disabled = active;
    dom.playerBack.disabled = active;
    dom.playerLoading.hidden = !active;
    dom.playerLoading.textContent = message;
  }

  function openPlayerJoin() {
    player = null;
    playerStep = 'code';
    clearPlayerError();
    setPlayerBusy(false);
    if (game) dom.playerCode.value = gameCode();
    else if (!dom.playerCode.value) dom.playerCode.value = dom.codeInput.value.trim() || readUrlShare().code;
    const parsed = Cards.parseDeckCode(dom.playerCode.value.trim());
    if (parsed) dom.playerCardNumber.max = String(parsed.count);
    // Keep the player view across reloads even when the organizer game is saved here.
    setUrlCode(game ? gameCode() : '');
    render();
    dom.playerCode.focus();
  }

  function leavePlayer() {
    player = null;
    playerStep = null;
    clearPlayerError();
    setPlayerBusy(false);
    setUrlCode(game ? gameCode() : '');
    render();
    if (game && pendingPdf) dom.startButton.focus();
    else if (game) dom.drawButton.focus();
    else dom.cardCount.focus();
  }

  function changePlayerCard() {
    if (!player) return;
    const code = player.code;
    const parsed = Cards.parseDeckCode(code);
    player = null;
    playerStep = 'card';
    clearPlayerError();
    setPlayerBusy(false);
    dom.playerCode.value = code;
    dom.playerCardNumber.value = '';
    if (parsed) dom.playerCardNumber.max = String(parsed.count);
    setUrlCode(code);
    render();
    dom.playerCardNumber.focus();
  }

  async function submitPlayer(event) {
    event.preventDefault();
    if (playerBusy) return;
    const code = dom.playerCode.value.trim();
    const parsed = Cards.parseDeckCode(code);
    if (!parsed) {
      showPlayerError(t('codeError'), 'code');
      return;
    }
    dom.playerCardNumber.max = String(parsed.count);

    if (playerStep === 'code') {
      clearPlayerError();
      playerStep = 'card';
      setUrlCode(code);
      render();
      dom.playerCardNumber.focus();
      return;
    }

    const card = readPlayerCard(parsed.count);
    if (card === null) {
      showPlayerError(t('playerNumberError', formatNumber(parsed.count)), 'card');
      return;
    }
    await openPlayerCard(parsed, card);
  }

  async function rebuildDeck(parsed, onProgress) {
    const cards = await Cards.generateAsync(parsed.count, {
      random: Cards.seededRandom(parsed.seed),
      onProgress,
    });
    return Cards.deckChecksum(cards) === parsed.checksum ? cards : null;
  }

  async function openPlayerCard(parsed, cardValue, { focus = true } = {}) {
    if (playerBusy) return;
    clearPlayerError();
    dom.playerCardNumber.max = String(parsed.count);
    const card = parseCardNumber(cardValue, parsed.count);
    if (card === null) {
      player = null;
      playerStep = 'card';
      render();
      showPlayerError(t('playerNumberError', formatNumber(parsed.count)), 'card');
      return;
    }

    player = null;
    playerStep = 'card';
    render();
    setPlayerBusy(true, t('playerLoading'));

    try {
      await new Promise(resolve => setTimeout(resolve, 0));
      const cards = await rebuildDeck(parsed);
      if (!cards) {
        playerStep = 'code';
        setPlayerBusy(false);
        render();
        showPlayerError(t('codeError'), 'code');
        return;
      }

      // The canonical code is the storage/URL key: never build it by hand.
      const canonical = Cards.deckCode(parsed.seed, cards);
      player = {
        code: canonical,
        card,
        grid: cards[card - 1],
        marks: loadPlayerMarks(canonical, card, cards[card - 1]),
      };
      dom.playerCode.value = canonical;
      // Keep the setup form in sync so the organizer can take over from here.
      dom.codeInput.value = canonical;
      setUrlCode(canonical, card);
      render();
      if (focus) dom.playerCard.focus();
    } catch (error) {
      playerStep = 'code';
      setPlayerBusy(false);
      player = null;
      render();
      showPlayerError(t('playerLoadError'), 'code');
    } finally {
      setPlayerBusy(false);
    }
  }

  async function openPlayerAsOrganizer() {
    if (playerBusy) return;
    const code = dom.playerCode.value.trim();
    const parsed = Cards.parseDeckCode(code);
    if (!parsed) {
      playerStep = 'code';
      showPlayerError(t('codeError'), 'code');
      return;
    }
    player = null;
    playerStep = null;
    clearPlayerError();
    dom.codeInput.value = code;
    render();
    await loadCode(parsed);
  }

  function loadUrlShare() {
    const { code, card, player: playerParam } = readUrlShare();
    if (!code && !playerParam) return;

    const storedCode = game ? gameCode() : '';
    if (!playerParam && !card && storedCode && storedCode === code.trim().toLowerCase()) return;

    player = null;
    const parsed = code ? Cards.parseDeckCode(code) : null;
    playerStep = parsed ? 'card' : 'code';
    dom.codeInput.value = code;
    dom.playerCode.value = code;
    if (parsed) {
      dom.playerCardNumber.max = String(parsed.count);
      if (card) dom.playerCardNumber.value = card;
    }
    render();
    if (!code) return;
    if (!parsed) {
      showPlayerError(t('codeError'), 'code');
      return;
    }
    if (card) openPlayerCard(parsed, card, { focus: false });
  }

  function updateLatestPrizes(animate) {
    const latest = game.drawn.length ? game.drawn[game.drawn.length - 1] : null;
    const active = game.cards.length - game.disabled.length;

    dom.noActiveNotice.hidden = active > 0;
    dom.latestGroups.replaceChildren();
    dom.latestGroups.hidden = true;
    dom.latestMeta.hidden = latest === null;
    dom.latestMeta.textContent = latest === null ? '' : t('drawOrdinal', game.drawn.length);

    if (latest === null) {
      dom.latestEmpty.hidden = false;
      dom.latestEmpty.textContent = t('latestBefore');
      return;
    }

    const entry = game.log.find(item => item.number === latest);
    if (!entry) {
      dom.latestEmpty.hidden = false;
      dom.latestEmpty.textContent = t('latestNoPrize');
      return;
    }

    dom.latestEmpty.hidden = true;
    dom.latestGroups.hidden = false;
    for (const group of groupAwards(entry.awards)) {
      const box = document.createElement('div');
      box.className = `prize-group${group.tier === 'bingo' ? ' prize-group--bingo' : ''}${animate ? ' is-new' : ''}`;

      const tier = document.createElement('p');
      tier.className = 'prize-tier';
      tier.textContent = tierLabel(group.tier);

      const cards = document.createElement('p');
      cards.className = 'prize-cards';
      cards.textContent = group.cards.join(' · ');

      box.append(tier, cards);
      dom.latestGroups.appendChild(box);
    }
  }

  function updatePreviousPrizes() {
    const latest = game.drawn.length ? game.drawn[game.drawn.length - 1] : null;
    const entries = game.log.filter(entry => entry.number !== latest).slice().reverse();
    dom.previousEmpty.hidden = entries.length > 0;
    dom.previousList.hidden = entries.length === 0;
    dom.previousList.replaceChildren();

    for (const entry of entries) {
      const item = document.createElement('li');
      item.className = 'prize-log__entry';

      const meta = document.createElement('p');
      meta.className = 'prize-log__meta';
      meta.textContent = t('logMeta', game.drawn.indexOf(entry.number) + 1, entry.number);

      const awards = document.createElement('p');
      awards.className = 'prize-log__awards';
      awards.textContent = groupAwards(entry.awards)
        .map(group => `${tierLabel(group.tier)} ${group.cards.join(', ')}`)
        .join(' · ');

      item.append(meta, awards);
      dom.previousList.appendChild(item);
    }
  }

  function groupAwards(awards) {
    return Prizes.TIER_ORDER
      .map(tier => {
        const cards = awards
          .filter(award => award.tier === tier)
          .map(award => award.card)
          .sort((a, b) => a - b);
        return cards.length ? { tier, cards } : null;
      })
      .filter(Boolean);
  }

  function tierLabel(tier) {
    return t(`tier${tier.charAt(0).toUpperCase()}${tier.slice(1)}`);
  }

  function drawNumber() {
    if (!game || game.drawn.length >= TOTAL || cooldown.active()) return;

    const remaining = [];
    for (let n = 1; n <= TOTAL; n += 1) {
      if (!game.drawn.includes(n)) remaining.push(n);
    }

    const number = remaining[randomIndex(remaining.length)];
    const result = State.draw(game, number);
    commitGame(result.game);
    render({ animateDraw: true, animatePrizes: true });
    if (game.drawn.length < TOTAL) cooldown.start();

    let message = t('drawAnnounce', number, TOTAL - game.drawn.length, neapolitanName(number));
    for (const group of groupAwards(result.awards)) {
      message += ` ${t('prizeLine', tierLabel(group.tier), group.cards)}`;
    }
    announce(message);
  }

  function resetGame() {
    if (!game) return;
    cooldown.clear();
    commitGame(State.reset(game));
    render();
    announce(t('resetAnnounce'));
  }

  async function generateCards(event) {
    event.preventDefault();
    if (busy) return;
    const count = readCount();
    if (count === null) {
      validateCount();
      return;
    }

    clearSetupError();
    busy = true;
    dom.setupProgressText.textContent = t('preparing');
    setSetupState('progress');

    try {
      const seed = Cards.createSeed();
      const cards = await Cards.generateAsync(count, {
        random: Cards.seededRandom(seed),
        onProgress: (done, total) => {
          dom.setupProgressText.textContent = t('generating', formatNumber(done), formatNumber(total));
        },
      });

      dom.setupProgressText.textContent = t('generatingPdf');
      await new Promise(resolve => setTimeout(resolve, 0));

      const label = Pdf.cleanLabel(dom.printLabel.value);
      dom.printLabel.value = label;
      const pdf = Pdf.buildPdf({
        cards,
        seed,
        theme: selectedTheme,
        lang: resolvedLang,
        label,
        orientation: selectedOrientation,
      });
      pendingPdf = {
        blob: new Blob([pdf], { type: 'application/pdf' }),
        filename: Pdf.pdfFilename(count, label),
      };
      commitGame(State.createGame(cards, selectedTheme, seed, resolvedLang, label, selectedOrientation));
      setUrlCode(gameCode());
      cardsPage = 0;
      setSetupState('ready');
      render();
      dom.startButton.focus();
    } catch (error) {
      game = null;
      pendingPdf = null;
      setSetupState('form');
      showSetupError(t('generateError'));
    } finally {
      busy = false;
      validateCount();
    }
  }

  async function importCards() {
    if (busy) return;
    const file = dom.importInput.files && dom.importInput.files[0];
    dom.importInput.value = '';
    if (!file) return;

    clearSetupError();
    busy = true;
    dom.setupProgressText.textContent = t('importing');
    setSetupState('progress');

    try {
      if (file.size > MAX_IMPORT_BYTES) throw new Error('File is too large.');
      const deck = Pdf.parseDeck(await file.text());
      setUrlCode(Cards.deckCode(deck.seed, deck.cards));
      enterGame(
        deck.cards,
        deck.theme,
        deck.seed,
        deck.lang,
        t('importedAnnounce', formatNumber(deck.cards.length)),
        deck.label,
        deck.orientation
      );
    } catch (error) {
      game = null;
      setUrlCode('');
      setSetupState('form');
      showSetupError(t('importError'));
      dom.importButton.focus();
    } finally {
      busy = false;
      validateCount();
    }
  }

  function enterGame(cards, theme, seed, lang, message, label = '', orientation = Pdf.DEFAULT_ORIENTATION) {
    cooldown.clear();
    commitGame(State.createGame(cards, theme, seed, lang, label, orientation));
    applyPrintLabel(game.printLabel);
    pendingPdf = null;
    cardsPage = 0;
    selectedTheme = theme;
    selectedOrientation = game.printOrientation;
    syncOrientation();
    render();
    announce(message);
    dom.drawButton.focus();
  }

  async function loadCode(value = dom.codeInput.value) {
    if (busy) return;
    const parsed = typeof value === 'string' ? Cards.parseDeckCode(value) : value;
    if (!parsed) {
      setUrlCode('');
      showSetupError(t('codeError'));
      dom.codeInput.setAttribute('aria-invalid', 'true');
      dom.codeInput.focus();
      return;
    }

    clearSetupError();
    dom.codeInput.removeAttribute('aria-invalid');
    busy = true;
    dom.setupProgressText.textContent = t('codeLoading');
    setSetupState('progress');

    try {
      const cards = await rebuildDeck(parsed, (done, total) => {
        dom.setupProgressText.textContent = t('generating', formatNumber(done), formatNumber(total));
      });
      if (!cards) throw new Error('Invalid code.');

      const code = Cards.deckCode(parsed.seed, cards);
      dom.codeInput.value = code;
      setUrlCode(code);
      enterGame(
        cards,
        selectedTheme,
        parsed.seed,
        resolvedLang,
        t('codeAnnounce', formatNumber(cards.length)),
        dom.printLabel.value,
        selectedOrientation
      );
    } catch (error) {
      game = null;
      setUrlCode('');
      setSetupState('form');
      showSetupError(t('codeError'));
      dom.codeInput.setAttribute('aria-invalid', 'true');
      dom.codeInput.focus();
    } finally {
      busy = false;
      validateCount();
    }
  }

  function startGame() {
    if (!pendingPdf || !game) return;
    try {
      downloadBlob(pendingPdf.blob, pendingPdf.filename);
    } catch (error) {
      showSetupError(t('redownloadError'));
      return;
    }

    pendingPdf = null;
    render();
    announce(t('generatedAnnounce', formatNumber(game.cards.length)));
    dom.drawButton.focus();
  }

  function changeCount() {
    pendingPdf = null;
    game = null;
    clearStoredGame();
    setUrlCode('');
    clearSetupError();
    setSetupState('form');
    render();
    validateCount();
    dom.cardCount.focus();
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function downloadReceipts(errorNode) {
    if (!game) return;
    setNotice(errorNode, '');
    try {
      const pdf = Pdf.buildReceipts({
        cards: game.cards,
        seed: game.seed,
        theme: game.printTheme,
        lang: game.printLang,
        label: game.printLabel,
        orientation: game.printOrientation,
      });
      downloadBlob(
        new Blob([pdf], { type: 'application/pdf' }),
        Pdf.receiptFilename(game.cards.length, game.printLabel)
      );
    } catch (error) {
      setNotice(errorNode, t('receiptsError'));
    }
  }

  function openDownloadDialog() {
    if (!game) return;
    dom.cardsError.hidden = true;
    syncDownloadTheme(game.printTheme);
    dom.downloadDialog.returnValue = '';
    openDialog(dom.downloadDialog);
    const checked = dom.downloadThemeChoices.querySelector('input:checked');
    if (checked) checked.focus();
  }

  function syncDownloadTheme(theme) {
    dom.downloadThemeChoices.querySelectorAll('input').forEach(input => {
      input.checked = input.value === theme;
    });
  }

  function downloadTheme() {
    const input = dom.downloadThemeChoices.querySelector('input:checked');
    return input && Pdf.THEME_IDS.includes(input.value) ? input.value : game.printTheme;
  }

  function downloadPdf() {
    if (!game) return;
    const themeId = downloadTheme();
    setNotice(dom.cardsError, '');
    try {
      const pdf = Pdf.buildPdf({
        cards: game.cards,
        seed: game.seed,
        theme: themeId,
        lang: game.printLang,
        label: game.printLabel,
        orientation: game.printOrientation,
      });
      downloadBlob(new Blob([pdf], { type: 'application/pdf' }), Pdf.pdfFilename(game.cards.length, game.printLabel));
      if (themeId !== game.printTheme) commitGame({ ...game, printTheme: themeId });
    } catch (error) {
      setNotice(dom.cardsError, t('redownloadError'));
    }
  }

  function openCardsDialog() {
    if (!game) return;
    dom.cardsError.hidden = true;
    hideRangeError();
    renderCardsDrawer();
    openDialog(dom.cardsDialog);
  }

  function renderCardsDrawer() {
    if (!game) return;
    const off = new Set(game.disabled);
    const active = game.cards.length - off.size;
    dom.cardsSummary.textContent = t('cardsSummary', active, off.size);

    const pages = Math.max(1, Math.ceil(game.cards.length / PAGE_SIZE));
    if (cardsPage >= pages) cardsPage = pages - 1;
    const start = cardsPage * PAGE_SIZE;
    const end = Math.min(start + PAGE_SIZE, game.cards.length);

    const fragment = document.createDocumentFragment();
    for (let index = start; index < end; index += 1) {
      const number = index + 1;
      const isActive = !off.has(number);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'card-chip';
      button.dataset.card = String(number);
      button.setAttribute('aria-pressed', String(isActive));
      button.setAttribute('aria-label', t('cardChip', number, isActive));
      button.textContent = String(number);
      fragment.appendChild(button);
    }
    dom.cardsGrid.replaceChildren(fragment);

    dom.cardsPager.hidden = pages <= 1;
    dom.cardsPageStatus.textContent = t(
      'pageRange',
      formatNumber(start + 1),
      formatNumber(end),
      formatNumber(game.cards.length)
    );
    dom.cardsPrev.disabled = cardsPage === 0;
    dom.cardsNext.disabled = cardsPage === pages - 1;
  }

  function changePage(delta) {
    if (!game) return;
    const pages = Math.max(1, Math.ceil(game.cards.length / PAGE_SIZE));
    const next = Math.min(pages - 1, Math.max(0, cardsPage + delta));
    if (next === cardsPage) return;
    cardsPage = next;
    renderCardsDrawer();
    const first = dom.cardsGrid.querySelector('.card-chip');
    if (first) first.focus();
  }

  function toggleCard(number) {
    if (!game) return;
    commitGame(State.toggleCard(game, number));
    render();
    renderCardsDrawer();
    const chip = dom.cardsGrid.querySelector(`[data-card="${number}"]`);
    if (chip) chip.focus();
  }

  function applyRange(mode) {
    if (!game) return;
    const { game: next, changed, numbers } = State.applyRange(game, mode, dom.rangeInput.value);
    if (!numbers.length) {
      showRangeError(t('rangeError', formatNumber(game.cards.length)));
      return;
    }

    if (changed) {
      commitGame(next);
      render();
      renderCardsDrawer();
    }

    dom.rangeInput.value = '';
    hideRangeError();
    (mode === 'disable' ? dom.disableRange : dom.enableRange).focus();
  }

  function showRangeError(message) {
    setNotice(dom.rangeError, message);
  }

  function hideRangeError() {
    setNotice(dom.rangeError, '');
  }

  function confirmNewCards() {
    cooldown.clear();
    game = null;
    pendingPdf = null;
    cardsPage = 0;
    selectedTheme = DEFAULT_THEME;
    selectedOrientation = Pdf.DEFAULT_ORIENTATION;
    clearStoredGame();
    setUrlCode('');
    if (dom.cardsDialog.open) closeDialog(dom.cardsDialog);
    dom.cardCount.value = String(DEFAULT_COUNT);
    dom.printLabel.value = '';
    dom.themeChoices.querySelectorAll('input[name="print-theme"]').forEach(input => {
      input.checked = input.value === selectedTheme;
    });
    syncOrientation();
    clearSetupError();
    hideRangeError();
    dom.cardsError.hidden = true;
    setSetupState('form');
    render();
    validateCount();
    dom.cardCount.focus();
  }

  function validateCount() {
    const valid = readCount() !== null;
    dom.downloadButton.disabled = !valid;
    dom.countHint.hidden = valid;
    dom.cardCount.setAttribute('aria-invalid', String(!valid));
    return valid;
  }

  function readCount() {
    const raw = dom.cardCount.value.trim();
    if (raw === '') return null;
    const value = Number(raw);
    return Number.isInteger(value) && value >= Cards.MIN_CARDS && value <= Cards.MAX_CARDS ? value : null;
  }

  function clampCount() {
    if (dom.cardCount.value.trim() === '') return;
    const value = Number(dom.cardCount.value);
    if (!Number.isFinite(value)) return;
    dom.cardCount.value = String(Math.min(Cards.MAX_CARDS, Math.max(Cards.MIN_CARDS, Math.round(value))));
    validateCount();
  }

  function stepCount(delta) {
    const current = readCount() ?? DEFAULT_COUNT;
    dom.cardCount.value = String(Math.min(Cards.MAX_CARDS, Math.max(Cards.MIN_CARDS, current + delta)));
    clearSetupError();
    validateCount();
  }

  function clearSetupError() {
    setNotice(dom.setupError, '');
  }

  function showSetupError(message) {
    setNotice(dom.setupError, message);
  }

  function applyTheme() {
    applyThemeToDocument(prefs, darkMedia);
  }

  function applyLanguage() {
    resolvedLang = applyLanguageToPage({
      prefs,
      systemLang,
      copy: COPY,
      detectedLanguage: dom.detectedLanguage,
    });
    syncControls(prefs, dom);
    dom.countHint.textContent = t('countHint', formatNumber(Cards.MAX_CARDS));
    render();
    applyPersistenceCopy();
  }

  function applyPersistenceCopy() {
    if (!dom.savedLabel || !dom.settingsLede) return;
    dom.savedLabel.textContent = canPersist ? t('saved') : t('notSaved');
    dom.settingsLede.textContent = canPersist ? t('settingsLede') : t('settingsLedePlain');
  }

  function announce(message) {
    dom.liveRegion.textContent = message;
  }

  function bindEvents() {
    dom.setupForm.addEventListener('submit', generateCards);
    dom.importButton.addEventListener('click', () => dom.importInput.click());
    dom.importInput.addEventListener('change', importCards);
    dom.codeButton.addEventListener('click', () => loadCode());
    dom.gameCodeCopy.addEventListener('click', copyGameCode);
    dom.codeInput.addEventListener('keydown', event => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      loadCode();
    });
    dom.codeInput.addEventListener('input', () => {
      dom.codeInput.removeAttribute('aria-invalid');
      clearSetupError();
    });
    dom.startButton.addEventListener('click', startGame);
    dom.changeCount.addEventListener('click', changeCount);
    dom.playerOption.addEventListener('click', openPlayerJoin);
    dom.playerForm.addEventListener('submit', submitPlayer);
    dom.playerOrganizer.addEventListener('click', openPlayerAsOrganizer);
    dom.playerBack.addEventListener('click', leavePlayer);
    dom.playerChange.addEventListener('click', changePlayerCard);
    dom.playerClear.addEventListener('click', clearPlayerMarks);
    dom.playerGrid.addEventListener('click', event => {
      const button = event.target.closest('button[data-number]');
      if (!button) return;
      togglePlayerNumber(Number(button.dataset.number));
    });
    dom.playerCode.addEventListener('input', clearPlayerError);
    dom.playerCardNumber.addEventListener('input', clearPlayerError);
    dom.playerCodeChange.addEventListener('click', () => {
      playerStep = 'code';
      dom.playerCardNumber.value = '';
      setUrlCode(dom.playerCode.value.trim());
      clearPlayerError();
      render();
      dom.playerCode.focus();
      dom.playerCode.select();
    });
    dom.gameCodeLink.addEventListener('click', copyPlayerLink);
    dom.cardCount.addEventListener('input', () => {
      clearSetupError();
      validateCount();
    });
    dom.cardCount.addEventListener('blur', clampCount);
    dom.countMinus.addEventListener('click', () => stepCount(-1));
    dom.countPlus.addEventListener('click', () => stepCount(1));
    dom.themeChoices.addEventListener('change', event => {
      const input = event.target.closest('input[name="print-theme"]');
      if (!input || !input.checked) return;
      selectedTheme = input.value;
      clearSetupError();
    });
    dom.formatChoices.addEventListener('change', event => {
      const input = event.target.closest('input[name="print-format"]');
      if (!input || !input.checked) return;
      selectedOrientation = input.value;
      clearSetupError();
    });

    dom.drawButton.addEventListener('click', drawNumber);
    dom.resetButton.addEventListener('click', openResetDialog);
    dom.cardsButton.addEventListener('click', openCardsDialog);
    dom.settingsButton.addEventListener('click', openSettingsDialog);

    dom.settingsDialog.querySelectorAll('[data-close]').forEach(button => {
      button.addEventListener('click', () => closeDialog(dom.settingsDialog));
    });
    dom.settingsDialog.addEventListener('click', event => {
      if (event.target === dom.settingsDialog) closeDialog(dom.settingsDialog);
    });
    dom.settingsDialog.addEventListener('close', () => {
      syncModalLock();
      dom.settingsButton.focus();
    });

    dom.cardsDialog.querySelectorAll('[data-close]').forEach(button => {
      button.addEventListener('click', () => closeDialog(dom.cardsDialog));
    });
    dom.cardsDialog.addEventListener('click', event => {
      if (event.target === dom.cardsDialog) closeDialog(dom.cardsDialog);
    });
    dom.cardsDialog.addEventListener('close', () => {
      syncModalLock();
      (game ? dom.cardsButton : dom.cardCount).focus();
    });
    dom.downloadDialog.addEventListener('click', event => {
      if (event.target === dom.downloadDialog) closeDialog(dom.downloadDialog, 'cancel');
    });
    dom.downloadDialog.addEventListener('close', () => {
      syncModalLock();
      if (dom.downloadDialog.returnValue === 'confirm') downloadPdf();
      dom.redownloadButton.focus();
    });

    dom.resetDialog.addEventListener('click', event => {
      if (event.target === dom.resetDialog) closeDialog(dom.resetDialog, 'cancel');
    });
    dom.resetDialog.addEventListener('close', () => {
      syncModalLock();
      handleResetClose();
    });

    dom.newCardsDialog.addEventListener('click', event => {
      if (event.target === dom.newCardsDialog) closeDialog(dom.newCardsDialog, 'cancel');
    });
    dom.newCardsDialog.addEventListener('close', () => {
      syncModalLock();
      if (dom.newCardsDialog.returnValue === 'confirm') {
        confirmNewCards();
      } else if (game) {
        dom.newCardsButton.focus();
      }
    });

    bindSettings(prefs, dom, {
      persistPrefs,
      onChange: key => {
        if (key === 'lang') applyLanguage();
        else if (key === 'theme') applyTheme();
        else if (key === 'pace') cooldown.setDuration(prefs.pace);
        else render();
      },
    });

    dom.cardsGrid.addEventListener('click', event => {
      const button = event.target.closest('button[data-card]');
      if (!button) return;
      toggleCard(Number(button.dataset.card));
    });
    dom.cardsPrev.addEventListener('click', () => changePage(-1));
    dom.cardsNext.addEventListener('click', () => changePage(1));
    dom.rangeInput.addEventListener('input', hideRangeError);
    dom.disableRange.addEventListener('click', () => applyRange('disable'));
    dom.enableRange.addEventListener('click', () => applyRange('enable'));
    dom.redownloadButton.addEventListener('click', openDownloadDialog);
    dom.setupReceiptsButton.addEventListener('click', () => downloadReceipts(dom.setupError));
    dom.receiptsButton.addEventListener('click', () => downloadReceipts(dom.cardsError));
    dom.newCardsButton.addEventListener('click', openNewCardsDialog);

    bindShortcut({
      drawButton: dom.drawButton,
      canDraw: () => Boolean(game) && !pendingPdf && !cooldown.active(),
      draw: drawNumber,
    });

    darkMedia.addEventListener('change', () => {
      if (prefs.theme === 'system') applyTheme();
    });
    window.addEventListener('languagechange', () => {
      systemLang = detectSystemLanguage();
      dom.detectedLanguage.textContent = LANGUAGE_NAMES[systemLang];
      if (prefs.lang === 'system') applyLanguage();
    });
  }

  function openSettingsDialog() {
    syncControls(prefs, dom);
    openDialog(dom.settingsDialog);
  }

  function openResetDialog() {
    dom.resetDialog.returnValue = '';
    openDialog(dom.resetDialog);
  }

  function openNewCardsDialog() {
    dom.newCardsDialog.returnValue = '';
    openDialog(dom.newCardsDialog);
  }

  function handleResetClose() {
    if (dom.resetDialog.returnValue === 'confirm') {
      resetGame();
      dom.drawButton.focus();
    } else if (game) {
      dom.resetButton.focus();
    }
  }

  function commitGame(next) {
    game = next;
    persistGame();
  }

  function persistGame() {
    if (!game || !canPersist) return;
    try {
      writeStored(STATE_KEY, game);
    } catch (error) {
      canPersist = false;
      applyPersistenceCopy();
    }
  }

  function clearStoredGame() {
    // Removing can succeed even after a write failed (e.g. quota), so always try.
    try {
      removeStored(STATE_KEY);
    } catch (error) {
      canPersist = false;
      applyPersistenceCopy();
    }
  }

  function persistPrefs() {
    if (!canPersist) return;
    try {
      writeStored(PREFS_KEY, prefs);
    } catch (error) {
      canPersist = false;
      applyPersistenceCopy();
    }
  }
})();
