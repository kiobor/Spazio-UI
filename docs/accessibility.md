# Accessibilità: matrice WCAG 2.2 AA per componente

Questo documento **non è una dichiarazione di conformità**. Riporta ciò che il codice implementa, quali test lo controllano e cosa resta scoperto.


## Come leggere le evidenze

- Aggiornamento del 2026-12-04: i test unitari dei componenti qui elencati, di `src/lib` e di `scripts` sono stati eseguiti con Vitest (progetto jsdom) e sono passati. I test end-to-end in `e2e/` sono stati **letti nel sorgente, non eseguiti**, come il progetto Vitest `storybook` e il controllo sui token reali: il loro esito va controllato nella CI o con `scripts/verify.sh`.
- "Test unitario" indica Vitest in jsdom, in `src/components/<Nome>/<Nome>.test.tsx`. jsdom non fa layout: axe in jsdom non misura contrasto né dimensioni, e le asserzioni su classi CSS provano solo che la classe è presente.
- **E-ALL**: `e2e/all-stories.spec.ts`, test `all stories: axe and reflow, light theme` e `... dark theme`. Per ogni storia, nello stato iniziale: axe in Chromium (tag `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) a 1024 px, poi assenza di scroll orizzontale a 320 px. Non apre pannelli né genera notifiche. Vale per tutti i componenti e non è ripetuto sotto.
- **E-KB**: `e2e/keyboard-and-axe.spec.ts`. **E-OV**: `e2e/overlays.spec.ts`. **E-RB**: `e2e/real-browser.spec.ts`. Tutti in Chromium.
- **Token**: coppie nell'elenco `contrast` di `src/tokens/tokens.json`, calcolate in entrambi i temi da `buildTokens` in `scripts/tokens-lib.ts`. Il controllo sui token reali gira con `npm run build:tokens` (incluso in `scripts/verify.sh` e in `.github/workflows/ci.yml`). `scripts/tokens-lib.test.ts` (`rejects insufficient contrast in either theme`) prova il meccanismo su dati di prova. Il controllo verifica coppie di colori, non l'uso che ne fa ogni componente; opacità e stati disabilitati non sono calcolati.
- "Criteri" elenca i criteri **pertinenti**, non quelli soddisfatti.
- "Tastiera: nativa" significa comportamento fornito dal browser per l'elemento usato, non codice della libreria; dove non c'è un test, non è verificato qui.

## Componenti

### Accordion

- **Pattern**: WAI-ARIA Accordion. `<button>` dentro `<h3>`, con `aria-expanded` e `aria-controls`; pannello `role="region"` con `aria-labelledby`, `aria-hidden` e `visibility: hidden` da chiuso.
- **Tastiera**: nativa del bottone (Invio, Spazio, Tab). Nessuna navigazione con frecce, Home o End.
- **Criteri**: 1.3.1, 2.1.1, 2.4.3, 2.4.7, 4.1.2.
- **Evidenza**: unitari `renders triggers as buttons`, `expands on click`, `collapses other items in single mode`, `has aria-expanded attribute`, `keeps expanding when the trigger has its own onClick`, `has no accessibility violations` (da chiuso). E-KB `accordion: collapsed content is not reachable with Tab`.
- **Limiti**: livello di intestazione fisso a `h3`. Attivazione da tastiera senza test dedicato.

### Alert

- **Pattern**: contenitore statico; `role="alert"` solo con `live`. Icona decorativa (`aria-hidden`) di forma diversa per variante.
- **Tastiera**: nessuna interazione.
- **Criteri**: 1.1.1, 1.3.1, 1.4.1, 1.4.3, 4.1.3.
- **Evidenza**: unitari `applies %s variant with a decorative icon and no live role`, `is announced only when live is set` (controlla il ruolo, non l'annuncio), `has no accessibility violations`. Token: `foreground` e il colore dell'icona (`primary`, `destructive`, `success`, `warning`) sul rispettivo fondo `*-subtle`.
- **Limiti**: la gravità (errore, avviso...) non ha equivalente testuale: deve stare nel titolo o nel testo. Nessun test controlla che le forme delle icone siano diverse.

### AlertDialog

- **Pattern**: WAI-ARIA Alert and Message Dialogs. `role="alertdialog"`, `aria-modal`, nome e descrizione; portale su `body`.
- **Tastiera**: Tab e Shift+Tab restano nel dialogo; Escape chiama `onCancel`; focus iniziale su Annulla; alla chiusura torna all'elemento che aveva il focus. Il click sul fondo non chiude.
- **Criteri**: 2.1.1, 2.1.2, 2.4.3, 2.4.11, 4.1.2.
- **Evidenza**: unitari `is a modal alertdialog with name and description`, `focuses cancel first and traps Tab`, `keeps Shift+Tab inside when the panel itself has focus`, `does not close or lose focus on backdrop click`, `cancels on Escape and on the cancel button`, `closes only the topmost dialog on Escape`, `returns focus to the trigger when closed`, `has no accessibility violations` (su `body`, regola `region` disattivata). E-OV `alertdialog--destructive open` (chiaro e scuro, 320 px, axe, Escape e ritorno del focus). Token: `destructive-foreground` su `destructive`, `muted-foreground` su `surface`.
- **Limiti**: il contenuto di sfondo non è reso `inert`. Il focus trap è quello descritto in Modal. Etichette predefinite in inglese, sostituibili (`cancelLabel`, `confirmLabel`).

### Avatar

- **Pattern**: `<img alt>`; senza immagine o se il caricamento fallisce, `span role="img"` con `aria-label`; in quel caso con `alt=""` è decorativo (`aria-hidden`, nessun ruolo).
- **Tastiera**: nessuna interazione.
- **Criteri**: 1.1.1.
- **Evidenza**: unitari `renders an image when src is provided`, `renders initials fallback when no src`, `treats an empty alt without image as decorative` (con axe), `has no accessibility violations` (solo fallback). Token: `muted-foreground` su `muted`.
- **Limiti**: la scelta di un `alt` adeguato spetta a chi usa il componente. Passaggio al fallback dopo errore di caricamento senza test.

### Badge

- **Pattern**: `span` di testo, senza ruolo.
- **Tastiera**: nessuna interazione.
- **Criteri**: 1.4.1, 1.4.3.
- **Evidenza**: unitario `has no accessibility violations`. Token: `primary`, `success`, `warning`, `destructive`, `foreground` su `background`/`surface`/`muted`; `*-foreground` su `primary` e `destructive`.
- **Limiti**: il colore non è annunciato: lo stato deve essere nel testo. La coppia `background` su `foreground`/`success`/`warning` (varianti piene) è l'inverso di coppie controllate (stesso rapporto).

### BarChart

- **Pattern**: `figure` con `aria-labelledby`, riepilogo testuale, barre `aria-hidden`, tabella nativa con `caption` e `th scope` dentro `details`/`summary`.
- **Tastiera**: nativa di `summary`.
- **Criteri**: 1.1.1, 1.3.1, 1.4.1, 1.4.11, 2.1.1.
- **Evidenza**: unitari `offers a summary and the data as a table`, `has no accessibility violations`, `keeps the bars visible in forced colors` (solo classe). E-KB `bar chart: data table reachable from the keyboard`. E-RB `forced colors: bars and selected tab stay visible` (la prima barra ha un fondo diverso da quello della pagina). Token: `primary` su `background`/`surface`.
- **Limiti**: la qualità di `summary` dipende da chi usa il componente. Resa in forced colors provata solo nell'emulazione di Chromium. Testo predefinito del toggle in inglese, sostituibile (`tableToggleLabel`).

### Breadcrumb

- **Pattern**: WAI-ARIA Breadcrumb. `nav` con nome, `ol`, `aria-current="page"` sull'ultima voce, separatori `aria-hidden`.
- **Tastiera**: nativa dei link.
- **Criteri**: 1.3.1, 1.4.10, 2.4.4, 2.4.7, 2.4.8 (AAA, informativo), 2.5.8.
- **Evidenza**: unitari `is a labelled nav with an ordered list`, `accepts a custom label`, `marks only the last item as the current page`, `renders an item without href as text`, `hides separators from assistive technology`, `gives links a target of at least 24px and lets the list wrap` (solo classi), `has no accessibility violations`.
- **Limiti**: nome predefinito "Breadcrumb", sostituibile (`aria-label`).

### Button

- **Pattern**: `<button>` nativo; con `asChild` l'elemento figlio.
- **Tastiera**: nativa dell'elemento reso.
- **Criteri**: 1.4.3, 2.1.1, 2.4.7, 2.5.8, 4.1.2.
- **Evidenza**: unitari `supports disabled state`, `renders as child element when asChild is true`, `has no accessibility violations`. Token: `primary-foreground` su `primary` e `primary-hover`, `destructive-foreground` su `destructive` e `destructive-hover`, `border-strong` e `ring` su `background`/`surface`.
- **Limiti**: `disabled` su un figlio `asChild` non disabilitabile (per esempio un link) non lo disattiva. Il nome dei bottoni solo-icona spetta a chi usa il componente.

### Card

- **Pattern**: `div`; con `asChild` l'elemento figlio (per esempio un link) riceve classi e ref. Titolo `h3`. Nessun ruolo proprio.
- **Tastiera**: nessuna propria; con `asChild` quella dell'elemento figlio.
- **Criteri**: 1.3.1, 2.1.1, 4.1.2.
- **Evidenza**: unitari `has no accessibility violations` (variante predefinita), `renders the child element with asChild, keeping classes and ref`.
- **Limiti**: **la variante `interactive` senza `asChild` ha solo l'aspetto cliccabile**: niente ruolo, `tabIndex` o gestione tasti. Va usata con `asChild` su un link o un bottone vero, oppure racchiusa in uno di questi. Livello di intestazione fisso.

### Checkbox

- **Pattern**: `input type="checkbox"` nativo, in `label` se è passata `label`; stato `indeterminate` via DOM.
- **Tastiera**: nativa (Spazio).
- **Criteri**: 1.3.1, 2.1.1, 2.4.7, 2.5.8, 3.3.2, 4.1.2.
- **Evidenza**: unitari `renders a native checkbox named by its visible label`, `sets and clears the indeterminate state`, `keeps indeterminate after a click while the prop stays true`, `does not toggle when disabled`, `has no accessibility violations`.
- **Limiti**: senza `label` il nome non è imposto dai tipi. Aspetto e contrasto del controllo dipendono dal browser (`accent-color`); non verificati. Dimensione 24 px provata solo come classe `size-6`.

### Combobox

- **Pattern**: WAI-ARIA Combobox con listbox, focus sull'input e `aria-activedescendant`; conteggio risultati in `role="status"`.
- **Tastiera**: Freccia giù/su aprono e spostano l'opzione attiva, ciclicamente e saltando le disabilitate; Alt+freccia apre senza spostare; Invio seleziona l'opzione attiva; Escape chiude, a lista chiusa svuota il campo, a lista chiusa e campo vuoto non viene intercettato; Tab esce e ripristina la selezione (o la svuota se il testo è vuoto). Home e End restano al cursore di testo.
- **Criteri**: 1.3.1, 2.1.1, 2.4.7, 3.2.2, 3.3.2, 4.1.2, 4.1.3.
- **Evidenza**: unitari `filters and announces the number of results`, `selects with arrows and Enter, skipping disabled options`, `closes on Escape, then clears on a second Escape`, `restores the selection when focus leaves`, `lets Escape through when closed and empty, so a surrounding dialog can close`, `has no accessibility violations when open`. E-KB `combobox: keyboard selection and axe with the list open`. Token: `foreground` su `surface`/`muted`, `ring` e `border-strong` su `surface`.
- **Limiti**: messaggi predefiniti in inglese, sostituibili (`emptyMessage`, `resultsMessage`). Lista aperta a 320 px non verificata. Nessun supporto integrato per errore o suggerimento.

### DataTable

- **Pattern**: tabella nativa con `caption` e `th scope="col"`; ordinamento con bottoni e `aria-sort`; caselle native; `role="status"` per ordinamento e selezione; contenitore `role="region"` focalizzabile.
- **Tastiera**: nativa di bottoni e caselle; la regione riceve il focus per lo scroll del browser.
- **Criteri**: 1.3.1, 1.4.10 (eccezione per tabelle), 2.1.1, 2.4.7, 2.5.8, 4.1.2, 4.1.3.
- **Evidenza**: unitari `sorts numbers and exposes the direction`, `selects one row and then all rows`, `lets checkbox labels and announcements be replaced`, `has no accessibility violations`. E-KB `data table: sorting from the keyboard`. Token: `foreground` su `muted` (riga selezionata).
- **Limiti**: nessuna intestazione di riga (`th scope="row"`). Annunci ed etichette delle caselle predefiniti in inglese, sostituibili (`selectAllLabel`, `selectRowLabel`, `sortMessage`, `selectionMessage`). La regione è un punto di Tab anche senza overflow. Scroll da tastiera della regione senza test.

### Drawer

- **Pattern**: WAI-ARIA Dialog (Modal); è un `Modal` posizionato su un lato.
- **Tastiera**: come Modal.
- **Criteri**: 1.4.10, 2.1.1, 2.1.2, 2.3.3 (AAA, informativo), 2.4.3, 4.1.2.
- **Evidenza**: unitari `is a modal dialog with name and description`, `closes with Escape, backdrop and close button`, `traps focus and locks scrolling`, `stays open when content prevents the default of Escape`, `inherits the replaceable close label from Modal`, `has no accessibility violations` (su `body`, regola `region` disattivata). E-OV `drawer--default`, `drawer--left`, `drawer--bottom` (chiaro e scuro, 320 px, axe, Escape e ritorno del focus). E-RB `drawer in the demo page: Tab stays inside and focus returns`.
- **Limiti**: quelli di Modal.

### Field

- **Pattern**: `label` nativa collegata al figlio; suggerimento ed errore in `aria-describedby`; `aria-invalid`, `required`; regione `aria-live="polite"` sempre presente.
- **Tastiera**: quella del controllo figlio.
- **Criteri**: 1.3.1, 3.3.1, 3.3.2, 4.1.3.
- **Evidenza**: unitari `labels its child control`, `describes the control with hint and error, keeping existing descriptions`, `announces errors through a live region that exists before the error` (controlla il DOM, non l'annuncio), `marks the control as required`, `preserves the child's own required and invalid state`, `has no accessibility violations`. Token: `destructive` e `muted-foreground` su `background`/`surface`.
- **Limiti**: il figlio deve inoltrare `id`, `required` e gli attributi ARIA a un controllo etichettabile. L'errore non cambia da solo il bordo del controllo. Nessun riepilogo errori né spostamento del focus.

### Input

- **Pattern**: `input` nativo; `variant="error"` imposta `aria-invalid`.
- **Tastiera**: nativa.
- **Criteri**: 1.3.5, 1.4.3, 1.4.11, 2.4.7, 3.3.1, 3.3.2.
- **Evidenza**: unitari `exposes the error variant to assistive technology`, `has no accessibility violations`. Token: `foreground` e `muted-foreground` su `surface`, `border-strong` e `ring` su `surface`/`background`.
- **Limiti**: etichetta, testo d'errore e `autocomplete` spettano a chi usa il componente (o a Field). La variante errore da sola si distingue solo per colore.

### Label

- **Pattern**: `label` nativa; asterisco `aria-hidden` con `required`.
- **Tastiera**: nessuna propria.
- **Criteri**: 1.3.1, 3.3.2.
- **Evidenza**: unitari `associates with input via htmlFor`, `shows required indicator`, `has no accessibility violations`.
- **Limiti**: l'obbligatorietà va impostata anche sul controllo (`required`); il significato dell'asterisco va spiegato nel modulo.

### Menu

- **Pattern**: WAI-ARIA Menu Button con roving `tabindex`; `aria-haspopup`, `aria-expanded`, `role="menu"`/`menuitem`, `aria-disabled`.
- **Tastiera**: sul bottone Invio e Spazio (nativi) e Freccia giù aprono sulla prima voce, Freccia su sull'ultima; nel menu frecce cicliche, Home, End; Invio/Spazio attivano (nativi); Escape chiude e riporta il focus; Tab chiude e prosegue. Nessuna ricerca per iniziale.
- **Criteri**: 2.1.1, 2.1.2, 2.4.3, 2.4.7, 4.1.2.
- **Evidenza**: unitari `exposes the popup state on the button`, `opens with %j and focuses %s`, `moves with arrows, Home and End, including disabled items`, `does not activate a disabled item`, `selects with Enter, closes and returns focus`, `closes with Escape and returns focus, even with every item disabled`, `closes with Tab and moves to the next control`, `closes on outside click without taking focus back`, `has no accessibility violations, closed and open`. E-KB `menu: open from the keyboard, select, Escape and Tab`. E-OV `menu--default open`.
- **Limiti**: voci su una riga (`whitespace-nowrap`) senza posizionamento anticollisione: etichette lunghe non verificate. La chiusura dipende da tasti e puntatore, non dalla perdita del focus.

### Modal

- **Pattern**: WAI-ARIA Dialog (Modal): `role="dialog"`, `aria-modal`, `aria-labelledby`, `aria-describedby`; portale, blocco dello scroll, pila per dialoghi sovrapposti.
- **Tastiera**: focus iniziale sul primo elemento raggiungibile con Tab (il bottone Chiudi), o su quello con `autoFocus`; Tab/Shift+Tab ciclano; Escape chiude, salvo `preventDefault`; ritorno del focus alla chiusura.
- **Criteri**: 2.1.1, 2.1.2, 2.4.3, 2.4.7, 2.4.11, 2.5.8, 4.1.2.
- **Evidenza**: unitari `has aria-modal attribute`, `has accessible title`, `exposes the description`, `returns focus to the trigger when closed`, `closes on Escape key`, `closes on backdrop click`, `restores the previous body overflow`, `lets the close label be replaced`, `has no accessibility violations` (sul dialogo). Focus trap in `src/lib/useFocusTrap.test.tsx`: `wraps in both directions with %s` (gruppi radio, `tabindex="-1"`, contenuto invisibile, nascosto o `inert`, `details`/`summary`), `wraps when focus sits on a trailing tabindex -1 element`, `keeps autoFocus and returns focus to the trigger`, `keeps autoFocus in StrictMode`, `pulls focus back from body (shift: %s)`, `stays inside after the focused element is disabled`, `only the topmost dialog pulls focus`. E-KB `modal: focus stays inside and returns to the trigger` (una sola storia). E-OV `modal--default open`. E-RB `reduced motion: the dialog opens without a visible animation`.
- **Limiti**: il focus trap (`src/lib/useFocusTrap.ts`) decide con un proprio selettore cosa è raggiungibile con Tab: contenuti non coperti dai test (per esempio `iframe`, shadow DOM, `tabindex` positivi) non sono verificati. Sfondo non `inert`. Bottone Chiudi con icona da 16 px senza padding (2.5.8 affidato all'eccezione di spaziatura). Nome predefinito "Close", sostituibile (`closeLabel`, anche in Drawer).

### Pagination

- **Pattern**: `nav` "Pagination", elenco di bottoni con `aria-label`, `aria-current="page"`; estremi con `aria-disabled`; ellissi con testo `sr-only`.
- **Tastiera**: nativa dei bottoni.
- **Criteri**: 1.3.1, 1.4.10, 2.4.3, 2.4.7, 2.5.8, 4.1.2.
- **Evidenza**: unitari `is a labelled nav marking the current page`, `disables the control at the end (page %i)`, `keeps focus on Next when it reaches the last page`, `keeps focus on a page button after the range shifts`, `wraps and uses targets of at least 24px` (solo classi), `lets every built-in text be replaced`, `has no accessibility violations`.
- **Limiti**: il cambio pagina non viene annunciato né sposta il focus: spetta all'applicazione. Etichette predefinite in inglese, sostituibili (`aria-label` per il `nav`, `previousLabel`, `nextLabel`, `pageLabel`, `morePagesLabel`).

### Popover

- **Pattern**: bottone di disclosure con `role="dialog"` non modale, nominato dal bottone.
- **Tastiera**: Invio/Spazio (nativi) aprono e chiudono; il focus resta sul bottone; Tab entra nel pannello; Escape chiude e riporta il focus; uscire con il focus chiude.
- **Criteri**: 1.4.10, 2.1.1, 2.1.2, 2.4.3, 2.4.11, 4.1.2.
- **Evidenza**: unitari `toggles a non-modal dialog and exposes its state`, `closes with Escape from inside and returns focus`, `closes on outside click without stealing focus`, `closes when focus leaves, forwards or backwards`, `closes only itself with Escape inside a Modal`, `shifts the panel to stay inside a narrow viewport` (misure simulate), `has no accessibility violations, closed and open`. E-OV `popover--default`, `popover--near-right-edge`.
- **Limiti**: posizione calcolata solo all'apertura e solo in orizzontale (commento `shortcut:` nel sorgente).

### Progress

- **Pattern**: `role="progressbar"` con `aria-valuemin/max/now`; nome obbligatorio nei tipi; senza valore è indeterminata.
- **Tastiera**: nessuna interazione.
- **Criteri**: 1.1.1, 1.4.11, 2.2.2, 4.1.2.
- **Evidenza**: unitari `exposes name and value`, `clamps %s`, `is indeterminate when value is %s`, `has no accessibility violations`. Token: `primary` su `muted`; `border-strong` su `background`/`surface`.
- **Limiti**: nessun annuncio automatico di avanzamento o completamento. `border-strong` su `muted` non è tra le coppie controllate. Stato indeterminato (righe pulsanti) senza comando di pausa. Resa in forced colors non testata.

### RadioGroup

- **Pattern**: `fieldset`/`legend` con `input type="radio"` nativi.
- **Tastiera**: nativa del gruppo radio (frecce, Spazio, Tab); non testata.
- **Criteri**: 1.3.1, 2.1.1, 2.4.7, 2.5.8, 3.3.2, 4.1.2.
- **Evidenza**: unitari `renders a fieldset named by its legend with one radio per option`, `passes required to the radios and shows the indicator`, `disables every radio when the group is disabled`, `has no accessibility violations`.
- **Limiti**: nessuna prop per suggerimento o errore (solo attributi nativi sul `fieldset`).

### Select

- **Pattern**: `select` nativo; `variant="error"` imposta `aria-invalid`.
- **Tastiera**: nativa.
- **Criteri**: 1.3.1, 1.4.11, 2.1.1, 2.4.7, 3.3.1, 3.3.2.
- **Evidenza**: unitario `has no accessibility violations`. Token: `foreground`, `border-strong`, `ring` su `surface`.
- **Limiti**: nessun test su `aria-invalid`. La freccia è un'immagine con colore fisso `#737b6e`, fuori dal controllo dei token e non verificata in forced colors. Errore distinto solo per colore senza testo associato.

### Skeleton

- **Pattern**: `div aria-hidden="true"` decorativo.
- **Tastiera**: nessuna interazione.
- **Criteri**: 1.1.1, 2.2.2, 4.1.3.
- **Evidenza**: unitari `is hidden from assistive technology`, `stays hidden even if aria-hidden is passed`, `has no accessibility violations`.
- **Limiti**: lo stato di caricamento va annunciato dall'applicazione. Pulsazione senza comando di pausa (ridotta solo con reduced motion).

### Spinner

- **Pattern**: `role="status"` con testo `sr-only` (predefinito "Loading", sostituibile con `label`); icona `aria-hidden`.
- **Tastiera**: nessuna interazione.
- **Criteri**: 1.1.1, 2.2.2, 4.1.3.
- **Evidenza**: unitari `renders with status role`, `announces a default label that can be replaced` (controlla il testo, non l'annuncio), `has no accessibility violations`.
- **Limiti**: la regione viene inserita insieme al testo: l'annuncio non è garantito. Resta animato con reduced motion per scelta.

### Switch

- **Pattern**: WAI-ARIA Switch su `<button role="switch">` con `aria-checked`.
- **Tastiera**: Spazio e Invio, nativi del bottone.
- **Criteri**: 1.4.1, 1.4.11, 2.1.1, 2.4.7, 2.5.8, 4.1.2.
- **Evidenza**: unitari `renders with switch role`, `toggles on click`, `supports keyboard toggle with Space`, `does not toggle when onClick calls preventDefault`, `extends the small size pointer target to 24px` (solo classi), `has no accessibility violations`. E-RB `switch sm: pointer target is at least 24px tall`. Token: `border-strong` e `primary` su `background`/`surface`.
- **Limiti**: nessuna etichetta integrata e nome non imposto dai tipi. `size="sm"` si vede alto 20 px: l'area di puntamento è estesa in verticale con uno pseudo-elemento, che un `className` o un contenitore con ritaglio può annullare. Invio senza test. La regola forced colors del cursore non ha test.

### Tabs

- **Pattern**: WAI-ARIA Tabs, orizzontale, attivazione manuale (predefinita) o automatica; roving `tabindex`; pannello focalizzabile.
- **Tastiera**: Freccia destra/sinistra cicliche, Home, End; Invio/Spazio (nativi) attivano in modalità manuale; i tab disabilitati sono saltati.
- **Criteri**: 1.3.1, 1.4.1, 2.1.1, 2.4.3, 2.4.7, 4.1.2.
- **Evidenza**: unitari `renders tabs with correct roles`, `navigates tabs with arrow keys`, `does not activate on arrow keys by default`, `activates on arrow keys in automatic mode`, `has correct aria-selected attribute`, `builds valid ids from values with spaces`, `sets aria-controls only on the tab whose panel is rendered`, `marks the selected tab in forced colors` (solo classi), `has no accessibility violations`. E-KB `tabs: automatic activation with arrows, Home and End`. E-RB `forced colors: bars and selected tab stay visible` (bordo inferiore solo sul tab selezionato). Token: `muted-foreground` su `muted`, `foreground` e `primary` su `surface`.
- **Limiti**: il nome della `tablist` spetta a chi usa il componente. I pannelli inattivi non sono nel DOM (i tab inattivi non hanno `aria-controls`). Niente orientamento verticale né inversione per scrittura da destra a sinistra. Resa in forced colors provata solo nell'emulazione di Chromium. La `tablist` non va a capo.

### Textarea

- **Pattern**: `textarea` nativa; `variant="error"` imposta `aria-invalid`.
- **Tastiera**: nativa.
- **Criteri**: 1.4.11, 2.4.7, 3.3.1, 3.3.2.
- **Evidenza**: unitario `has no accessibility violations`. Token: come Input.
- **Limiti**: nessun test su `aria-invalid`; etichetta e testo d'errore esterni.

### Toast

- **Pattern**: regione con nome (predefinito "Notifications") e `aria-live="polite"` presente dall'avvio; ogni messaggio ha `role="status"`, o `role="alert"` se `error`. Le varianti diverse da `default` hanno un'icona decorativa di forma diversa e il tipo in testo `sr-only`.
- **Tastiera**: Tab fino al bottone di chiusura, Invio/Spazio nativi. Chiudendo con il focus sul bottone, il focus passa a un altro toast, oppure torna all'elemento da cui era entrato nella regione, oppure resta sulla regione. Nessuna scorciatoia né Escape.
- **Criteri**: 1.4.1, 2.1.1, 2.2.1, 2.4.3, 2.5.8, 4.1.3.
- **Evidenza**: unitari `has role status for non-error toasts`, `has the live region in the page before any toast`, `does not expire while it has %s` (puntatore e focus), `auto-dismisses after duration`, `with duration %s persists: %s` (errori), `moves to another toast, then back where it came from`, `falls back to the region when there is nowhere to return`, `names the %s type with text and a decorative icon`, `uses a different icon for each type`, `lets the provider replace region, dismiss and type texts`, `keeps the default type word for variants not replaced`, `lets a standalone Toast replace its texts`, `has no accessibility violations`. Token: `foreground` e il colore dell'icona sui fondi `*-subtle`. E-ALL vede solo il bottone che genera la notifica.
- **Limiti**: i messaggi non di errore scadono dopo 5 s, durata regolabile solo da chi chiama (2.2.1 da valutare); gli errori restano finché non vengono chiusi, salvo `duration` esplicita. Ruoli live annidati: effetto sugli screen reader non verificato. Bottone di chiusura con icona da 16 px senza padding. Testi predefiniti in inglese, sostituibili (`regionLabel`, `dismissLabel` e `typeLabels` su `ToastProvider`; `dismissLabel` e `typeLabel` su `Toast`).

### Tooltip

- **Pattern**: WAI-ARIA Tooltip: `role="tooltip"` collegato con `aria-describedby` quando è aperto.
- **Tastiera**: compare al focus del figlio (ritardo 200 ms), scompare al blur o con Escape. A tooltip aperto il primo Escape chiude solo il tooltip; a tooltip chiuso non viene intercettato.
- **Criteri**: 1.4.13, 2.1.1, 4.1.2.
- **Evidenza**: unitari `shows tooltip on focus`, `hides on Escape`, `keeps the child's own description`, `shows tooltip on hover`, `hides tooltip on mouse leave`, `Escape closes the tooltip first, then the enclosing dialog`, `does not consume Escape while closed`, `stays open on pointer leave while the trigger has keyboard focus`, `closes on pointer leave after a mouse click`, `has no accessibility violations` (da chiuso). E-KB `tooltip: stays open while the pointer moves onto it` (axe da aperto, tema predefinito) e `tooltip: long content wraps instead of growing without limit`.
- **Limiti**: il figlio deve essere focalizzabile. La descrizione è aggiunta dopo il ritardo: lettura al focus non verificata. Nessun comportamento dedicato al tocco. Nessun anticollisione: posizione ai bordi e a 320 px non verificata.

## Aspetti globali

### Temi

- Chiaro e scuro da `src/tokens/tokens.json`, attivati da `data-theme` o da `prefers-color-scheme`.
- Evidenza: Token (testo a 4,5:1; `border-strong` e `ring` a 3:1 su `background` e `surface`), E-ALL in entrambi i temi, E-OV in entrambi i temi.
- Limiti: E-KB gira solo nel tema predefinito. L'attivazione tramite `prefers-color-scheme` è provata solo come CSS generato (`emits light and dark values and keeps palette references`), non in browser. Non controllati: `ring` e `border-strong` su `muted` e sui fondi `*-subtle`, colori con opacità, stati hover non elencati.

### Reflow a 320 px (1.4.10)

- Evidenza: E-ALL (nessuno scroll orizzontale del documento, stato iniziale di ogni storia); E-OV (Popover, AlertDialog, Drawer, Modal e Menu aperti restano tra 0 e 320 px in orizzontale).
- Limiti: non coperti Combobox, Tooltip e Toast aperti. Non si controllano ritagli interni, altezza, zoom del testo al 200% (1.4.4) né spaziatura del testo (1.4.12).

### Movimento ridotto

- `src/styles/globals.css` riduce a 0,01 ms animazioni e transizioni con `prefers-reduced-motion: reduce`, lasciando animato `.animate-spin`. Vale se l'applicazione carica quel foglio di stile.
- Evidenza: E-RB `reduced motion: the dialog opens without a visible animation` (solo l'apertura di Modal). Per il resto, solo lettura del codice.

### Forced colors

- `globals.css` aggiunge un `outline` a `:focus-visible`. Regole dedicate in BarChart, Pagination, Progress, Skeleton, Switch e Tabs.
- Evidenza: E-RB `forced colors: bars and selected tab stay visible` (BarChart e Tabs, emulazione di Chromium). Per BarChart e Tabs anche test unitari sulle classi. Per il resto, solo lettura del codice.

### Lingua

- Le stringhe predefinite dei componenti qui elencati sono in inglese e sostituibili tramite prop (indicate nelle singole voci); non c'è una traduzione centralizzata. In una pagina in altra lingua vanno sostituite, altrimenti vanno valutate rispetto a 3.1.2.

## Pattern per interfacce AI

Cinque componenti solo di presentazione. Evidenza comune: test unitari con vitest-axe nella cartella di ciascuno, E-ALL (axe e reflow a 320 px nei due temi). Nessuna prova con screen reader.

| Componente | Struttura e comportamento | Criteri | Limiti |
|---|---|---|---|
| ToolCall | Stato con testo e icona in `role="status"`; input e output in `details` nativi | 1.4.1, 4.1.3 | Molte chiamate che cambiano insieme producono molti annunci |
| ApprovalGate | Gruppo con titolo; nessun focus o approvazione automatici; dopo la decisione i bottoni restano con `aria-disabled` | 2.4.3, 3.3.4, 4.1.3 | La protezione dall'invio doppio spetta a chi lo usa |
| StreamingText | `aria-busy` sul testo; un solo annuncio alla fine | 4.1.3 | Stop manuale e fine normale annunciano lo stesso testo; non va messo in un'altra live region |
| DiffViewer | Regione scorrevole con nome e focus; aggiunte e rimozioni con segno e testo per screen reader | 1.4.1, 2.1.1, 1.4.10 | Nessun numero di riga né differenza per parola |
| CostMeter | Elenco di descrizione, Progress, avviso testuale in `role="status"` | 1.4.1, 4.1.3 | Formato predefinito USD, en-US |

## Non verificato

- **Screen reader**: `docs/screen-reader-checklist.md` non è compilata. Solo una persona può compilarla, con NVDA e Orca. Nessun test di questo repository dimostra cosa viene effettivamente annunciato.
- Controllo manuale completo da tastiera in browser diversi da Chromium (Firefox, Safari), dispositivi touch, controllo vocale.
- Zoom, spaziatura del testo, orientamento. Forced colors e movimento ridotto oltre ai casi di E-RB, e mai a mano su un sistema reale.
- Contenuti e composizioni dell'applicazione finale: titoli, ordine di lettura, lingua, landmark, messaggi d'errore.

axe individua solo una parte dei problemi. **Non si dichiara alcuna conformità WCAG**, né dei singoli componenti né della libreria.
