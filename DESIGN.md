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
  crema-raised: "#fffaf0"
  crema-accent-ink: "#fff8f0"
  holly-red-deep: "#8f1d17"
  holly-red-stage: "#a51f17"
  beige-grid: "#d8cbb8"
  pine-swatch: "#24402c"
  beige-swatch: "#e6d7bf"
  burgundy-swatch: "#5c1f24"
  print-border-fallback: "#b3b3b3"
  print-grid-fallback: "#c7d2cf"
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
  micro:
    fontSize: "10.5px"
  caption:
    fontSize: "11px"
  caption-lg:
    fontSize: "11.5px"
  small:
    fontSize: "12px"
  small-lg:
    fontSize: "12.5px"
  label-lg:
    fontSize: "13.5px"
  body-sm:
    fontSize: "14px"
  body-sm-lg:
    fontSize: "14.5px"
  body-legal:
    fontSize: "15px"
  tier:
    fontSize: "17px"
  card-number-sm:
    fontSize: "19px"
  stat:
    fontSize: "20px"
  headline-sm:
    fontSize: "21px"
  stat-lg:
    fontSize: "26px"
  card-number:
    fontSize: "30px"
  card-number-lg:
    fontSize: "32px"
  card-number-xl:
    fontSize: "44px"
  stage-empty-sm:
    fontSize: "72px"
  stage-empty:
    fontSize: "80px"
  stage-number-sm:
    fontSize: "96px"
  stage-number:
    fontSize: "100px"
  stage-number-lg:
    fontSize: "128px"
  stage-number-xl:
    fontSize: "160px"
rounded:
  hairline: "1px"
  tight: "3px"
  code: "5px"
  key: "6px"
  cell: "8px"
  control: "10px"
  md: "12px"
  panel: "16px"
  sheet-mobile: "18px"
  sheet: "20px"
  pill: "999px"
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

<!-- impeccable:design-map -->
Name: Bingo
Colors: table-teal #0d766e, table-teal-deep #095e58, dim-room-mint #2fd8c2, dim-room-mint-bright #67ead8, green-paper #e8ece7, green-surface #f6f8f4, raised-white #ffffff, slate-ink #1a2122, mist-grey #566360, green-night #111516 (+37 more in the frontmatter)
Fonts: Gabarito (display, headline, title, number-name, body, label)
Type sizes: display clamp(104px, 9.6vw, 142px), headline clamp(26px, 2.2vw, 34px), title 24px, number-name clamp(18px, 1.55vw, 22px), body 16px, label 13px, micro 10.5px, caption 11px (+21 more in the frontmatter)
Spacing: 2xs 4px, xs 8px, sm 12px, md 16px, lg 24px, xl 32px, 2xl 48px
Radius: hairline 1px, tight 3px, code 5px, key 6px, cell 8px, control 10px, md 12px, panel 16px, sheet-mobile 18px, sheet 20px, pill 999px
North Star: "Il tavolo di chi chiama"
Don't:
- Don't aggiungere ombre, gradienti, vetro o bordi spessi: il sistema è piatto.
- Don't usare il verde acqua per titoli, sfondi di sezione o decorazioni.
- Don't introdurre una seconda famiglia tipografica o testo in maiuscolo spaziato come etichetta.
- Don't spostare il tabellone sotto la piega o nasconderlo dietro un tab.
- Don't usare il rosso per i numeri, i punteggi o lo stato della partita.
- Don't animare la neve, far cadere coriandoli o aggiungere suoni natalizi.
- Don't trasformare la cronologia in una lista lunga: dodici chip sono il limite.
- Don't spostare o nascondere il tabellone per fare posto ai premi: i premi si aggiungono, non sostituiscono il contesto.
- Don't usare il rosso per un premio o per una cartella disattivata: il rosso resta riservato all'azione irreversibile.
Do:
- Do tenere il numero dell'ultima estrazione come elemento più grande della pagina, con il verde acqua come unico colore di stato.
- Do lasciare il tabellone sempre intero e visibile: è il contesto della partita.
- Do usare una hairline da 1px e i toni di superficie per separare i pannelli.
- Do mantenere il pulsante principale nell'ultima riga della scena, con altezza 56px e larghezza piena.
- Do usare cifre tabulari e due cifre nel tabellone (01–90).
- Do mostrare il nome napoletano come seconda riga, più piccola del numero e più grande dello stato.
- Do tenere i dettagli natalizi piccoli, statici e fuori dal contenuto informativo.
- Do tenere i numeri delle cartelle premio almeno a 30px, così si leggono da lontano.
- Do rispettare `prefers-reduced-motion` eliminando animazioni e transizioni.
Components (6): Buttons, Choices, Board cells, Stage and history, Christmas details, Dialogs
Full: .impeccable/design-full.md (read a section when you need its detail)
