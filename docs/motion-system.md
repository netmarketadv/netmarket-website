# Netmarket Motion System

Il motion Netmarket comunica qualita, precisione e controllo. Questa pagina documenta il comportamento realmente implementato; nuove animazioni non entrano nel sistema finche non sono riutilizzate e verificate.

## Principles

- Purposeful: ogni movimento deve sostenere comprensione, stato o gerarchia.
- Restrained: distanze brevi, scale minime, nessun bounce aggressivo.
- Hierarchy-first: hero, heading, CTA, media e card hanno priorita; gli elementi secondari restano sobri.
- Responsive: desktop puo usare micro-interazioni piu ricche, mobile riduce distanza, durata e stagger.
- Interruptible: menu, accordion e hover devono rispondere subito a input, ESC e cambio contesto.
- Accessible: il contenuto resta disponibile senza JavaScript e con `prefers-reduced-motion`.
- Performance-aware: transform e opacity come default, un solo orchestratore JS, niente listener scroll pesanti.

## Technology Choice

Il sistema usa GSAP per entrance, line reveal e media reveal. I tween entrance partono in pausa e sono avviati da un solo osservatore di visibilità, con recupero dello scroll ripristinato: ScrollTrigger non deve poterli rimettere in pausa durante un refresh di layout o font. ScrollTrigger gestisce gli enhancement legati allo scroll, come scrub media e timeline. CSS e Web Animations API governano fallback, micro-interazioni, menu, accordion, hover, focus e stati rapidi.

Finché restano reveal pending, un ResizeObserver sul body e gli eventi load catturati richiedono lo stesso controllo geometrico coalescente in requestAnimationFrame. Questo recupera cambi layout tardivi anche senza un evento scroll o una transizione IntersectionObserver; observer e listener vengono rimossi quando tutti i reveal sono avviati.

Non vengono usati plugin premium Club GSAP. Lo splitting dei titoli e proprietario: il DOM viene preparato in modo progressivo, senza dipendere da SplitText.

React non e usato: il sito e Astro statico e le interazioni sono progressive enhancement.

## Tokens

Durate:

- `--nm-motion-duration-instant`: 90ms
- `--nm-motion-duration-fast`: 190ms
- `--nm-motion-duration-base`: 320ms
- `--nm-motion-duration-slow`: 720ms
- `--nm-motion-duration-overlay`: 920ms

Easing:

- `--nm-motion-ease-hover`: micro-interazioni e stati.
- `--nm-motion-ease-enter`: elementi in ingresso.
- `--nm-motion-ease-exit`: chiusure rapide.
- `--nm-motion-ease-layout`: layout, menu e accordion.
- `--nm-motion-ease-emphasized`: heading, media e sezioni importanti.

Distanze:

- `--nm-motion-distance-xs`: 4px
- `--nm-motion-distance-sm`: 0.7rem
- `--nm-motion-distance-md`: 1.45rem
- `--nm-motion-distance-lg`: 2.25rem

## Presets

- `fade`: opacita soltanto, per elementi piccoli e footer.
- `up`: fade + translateY percepibile, default per blocchi editoriali.
- `down`: fade + translateY negativo, solo per piccoli elementi sopra heading.
- `scale`: scale morbido + fade + blur minimo, per card e moduli.
- `media`: clip reveal + scale + brightness/fade, per immagini importanti.
- `line`: text masking proprietario per parole raggruppate per riga visiva, con stagger breve e padding di sicurezza per ascendenti, discendenti, “o” obliqua. Usa lo stesso motore GSAP anche nelle pagine `light`; in quel caso GSAP gestisce soltanto i titoli e non attiva gli enhancement della pagina completa.

## Data Attribute API

Il sistema preferisce data attribute per restare leggero:

```html
<section data-reveal="up" data-reveal-stagger="2">...</section>
```

Attributi supportati:

- `data-reveal`: `fade`, `up`, `down`, `scale`, `media`, `line`.
- `data-reveal-delay`: indice semantico, non millisecondi arbitrari.
- `data-reveal-stagger`: applica delay breve ai figli diretti.
- `data-motion-state`: stato interno `ready` -> `revealed`; non va scritto a mano nei componenti.
- `data-motion-count`: abilita count-up su metriche selezionate.
- `data-motion-magnetic`: applica magnetic micro-effect solo a CTA importanti.
- `data-motion-engine`: stato interno su `html`, `gsap` quando GSAP ha preso controllo.
- `data-agency-timeline`: progressione locale della storia dell'agenzia; anima la linea e rende attivo un capitolo per volta senza nascondere informazioni.

## Usage Rules

- Hero: header visibile subito, badge/heading/form/rail con stagger leggero e differenza iniziale percepibile.
- Section headings: reveal `line` su H1 e titoli editoriali di sezione; applicarlo al titolo, o a un wrapper che contiene il titolo, senza includere intere card o liste.
- Project cards: hover curato con image scale massimo 1.035, segnale blu sul titolo e cursore nativo. Nessuna immagine duplicata che segue il puntatore.
- Service cards: hover piu sobrio, image scale massimo 1.025.
- Buttons: nessun layout jump, translate massimo 1px e background interpolation.
- FAQ: accordion accessibile con WAAPI su altezza misurata.
- Mega menu: apertura piu lenta della chiusura, overlay leggero, delayed close su pointer.
- Mobile: niente magnetic, durata/distanza ridotte.
- Media scroll: immagini importanti possono avere scale/brightness scrub leggero, senza pinning obbligatorio e senza bloccare la navigazione.
- Services: l'archivio usa reveal progressivo sulle righe del service index; il dettaglio usa line reveal sull'H1, media reveal sul visual, stagger leggero su processo e related content.
- Rail e carousel: lo scorrimento manuale nativo resta sempre disponibile, incluso lo scroll verticale quando un gesto touch nasce sul rail. I rail continui supportano drag mouse e normalizzano la posizione senza un bordo finale; autoplay e animazioni si fermano durante hover, focus o interazione e non sono essenziali al contenuto.
- Case study: media e capitoli entrano con i preset esistenti; nessun effetto deve alterare crop, aspect ratio o ordine narrativo.
- Timeline Agenzia: una sola linea di progresso con scrub leggero e capitoli in ingresso; niente pinning e niente scroll-jacking.

## Reduced Motion

Con `prefers-reduced-motion: reduce`:

- GSAP, reveal e stagger sono disabilitati;
- count-up mostra subito il valore finale;
- magnetic è disabilitato;
- accordion cambia stato senza animazioni lunghe;
- transitions globali sono portate a 1ms.
- marquee e autoplay dei rail sono fermi, con contenuto comunque esplorabile manualmente.
- la timeline Agenzia mostra linea completa e capitoli statici.

## No-JS Resilience

Nessun contenuto dipende da JS per essere visibile. Le classi di hidden/reveal si attivano solo quando `html.js` e presente e il controller ha marcato l'elemento con `data-motion-state="ready"`. Se JavaScript fallisce, arriva in ritardo o viene bloccato, HTML e CSS restano leggibili e navigabili.

La state machine reveal e:

- default: contenuto visibile;
- `ready`: elemento registrato dall'orchestratore e temporaneamente animabile;
- `revealed`: elemento visibile in modo definitivo, con delay ripulito dopo l'ingresso.

Gli elementi sopra o gia vicini al viewport vengono rivelati in modo fail-safe. Alla registrazione e al refresh GSAP, i target gia vicini al viewport usano il bordo inferiore come soglia di ingresso: un reload con scroll ripristinato non lascia nascosto un titolo gia parzialmente visibile. Un IntersectionObserver condiviso avvia lo stesso tween se il contenuto entra effettivamente nel viewport dopo cambi di geometria o scroll ripristinato, senza cambiare easing o durate. Un controllo passivo condiviso, accorpato in requestAnimationFrame e rimosso quando non restano target pendenti, copre i ripristini tardivi che saltano direttamente sopra il viewport senza attraversare una soglia IntersectionObserver. I target gia superati vengono completati al primo frame; quelli ancora lontani restano affidati al motore di scroll. Lo stagger e percepibile ma breve; non deve mai rallentare la leggibilita del contenuto.

## Performance Budget

GSAP e caricato nel bundle motion del frontend e deve restare l'unica libreria di animazione. Usare ScrollTrigger solo su elementi chiave, passive listeners e `requestAnimationFrame` per pointer/magnetic. `will-change` e ammesso solo durante l'interazione o sull'elemento attivamente animato, mai come stato permanente di liste numerose.

## Eccezioni Locali

La composizione social della homepage, la timeline Agenzia, i rail dell'archivio e le sequenze media dei case study possono definire timing o direzione locali, ma devono riusare easing, durate e criteri reduced motion del sistema. Pinning, scroll-jacking e nuove dipendenze motion non sono pattern canonici.

## Regressioni rail e reveal (settembre 2026)

- Autoplay: accumulare le frazioni di pixel prima di scrivere scrollLeft, per i browser che arrotondano le scritture. Disattivare lo snap sul rail continuo inizializzato, mantenendo scroll manuale e accesso da tastiera.
- Pausa: hover e focus da tastiera restano rispettati; blur/focus, pageshow e visibilitychange non lasciano la riproduzione bloccata dopo una nuova finestra. Click modificati non avviano il drag.
- Duplicati: dimensioni identiche agli originali, indipendenti dall'indice nel secondo gruppo.
- Reveal: nessuna maschera permanente sui blocchi completati; GSAP pulisce transform, filter e clipPath. Nessuna transizione CSS sovrapposta ai tween GSAP.
- Card progetto: lo zoom hover CSS non compete con uno scrub GSAP sulla stessa immagine. Le anteprime flottanti e le label al cursore sono rimosse: duplicavano contenuto visibile e aggiungevano listener senza un compito utile.

## Landing advertising

La composizione usa il controller full: line reveal per titoli, up/media per sezioni e foto, count-up per risultati BRB documentati. Il rail clienti è quello canonico; progetti, team e recensioni mantengono scorrimento manuale nativo, senza pinning o scroll-jacking.

La CTA mobile usa IntersectionObserver sulla CTA hero e sulla sezione form. Ingresso/uscita con opacity e translateY(distance-md), duration-base e ease-enter; visibility e inert impediscono focus su controlli invisibili. Il menu aperto nasconde la barra. Nessun ascoltatore scroll su window.

La mappa è una visualizzazione geografica Natural Earth: una selezione esplicita cambia raggio, evidenza Italia e collegamenti. Transizioni duration-slow/ease-layout, nessun autoplay geografico o falsa presenza di sedi. Con reduced motion gli stati cambiano immediatamente. Il mockup reale BRB nella hero passa da -5° a -2° all’hover solo per puntatori precisi, con duration-slow/ease-layout, senza muovere il layout.

Menu landing: ingresso opacity + translateY negativo della distanza sm, durata base/ease-enter; disabilitato in reduced motion. Il rail advertising usa snap inline proximity, overflow-y hidden e nessuna intercettazione wheel/touch; i gesti verticali continuano sulla pagina. La mappa mantiene transizioni solo su selezione, anche nella composizione mobile compatta.

Il controller GSAP riusa `revealFailsafeDelayMs` (1250 ms) per una verifica geometrica
limitata dopo inizializzazione/font. Copre spostamenti di sola posizione che non ridimensionano
il body e non notificano l'intersezione; non introduce polling e cancella il timer quando
non restano reveal pending. La regressione mantiene invariata la dimensione del body e verifica
il recupero in WebKit; durate, easing, stagger e gestione reduced motion restano quelli canonici.
Il failsafe completa direttamente i soli target ancora pending che risultano nel viewport o già
passati, anche se il browser non consegna altri animation frame. Un tween accodato resta pending
fino a onStart; il limite non interrompe le animazioni già avviate. Scroll/resize/load/font
riarmano la stessa verifica differita, con cleanup completo e senza intervallo di polling.
Per un entrance già avviato, un timer cancellato in onComplete completa il tween solo oltre
la sua durata prevista più `revealFailsafeDelayMs`. Copre una pausa del ticker dopo onStart;
non cambia la durata normale e non si applica agli effetti scrub/timeline.

La timeline lead di gestione social scorre di una tappa in un secondo con accelerazione e decelerazione power2.inOut. Il segno di conferma supera leggermente la scala finale (1,09) e rientra con la durata slow. La notifica entra a fine corsa e resta leggibile durante la sosta. Il ciclo si sospende fuori vista e il movimento ridotto mantiene una tappa statica.
