# Netmarket Design System

Contratto operativo del sito Netmarket. Fondazioni, primitive e comportamenti condivisi hanno una sola implementazione. Le composizioni editoriali possono differire quando svolgono compiti diversi. Revisione completa: 18 settembre 2026.

## 1. Gerarchia delle fonti

1. `apps/web/src/styles/tokens.css`: valori implementati e alias compatibili.
2. `docs/design-system.md`: regole, classificazione e criteri di riuso.
3. `docs/motion-system.md`: motion language e comportamento reduced motion.
4. Il catalogo interno `/design-system/` si apre tramite URL diretto. Mantenerlo in `noindex`, fuori dalla sitemap e senza collegamenti dalle altre pagine del sito.
5. CSS locale di pagina: eccezioni motivate, non precedenti automatici.

Un pattern diventa canonico quando ricorre in piu contesti, ha una responsabilita chiara e regge almeno mobile, tablet e desktop. Un componente usato una sola volta resta un'eccezione finche il riuso non e dimostrato.

## 2. Principi

- Minimal, editoriale, premium e modulare.
- Tipografia e immagini reali guidano la gerarchia.
- I progetti dimostrano il valore prima delle promesse.
- Il blu Netmarket segnala accento, focus e azione; non riempie ogni superficie.
- Pochi componenti forti, nessuna micro-card senza una funzione.
- Nessun linguaggio da prodotto SaaS, stock, dashboard finta o decorazione gratuita.
- Il 1986 comunica continuita e competenza, non nostalgia.
- Accessibilita, performance e contenuto server-rendered fanno parte del design.

## 3. Design Tokens

### 3.1 Colore

| Ruolo          | Token                  | Valore    | Uso                                           |
| -------------- | ---------------------- | --------- | --------------------------------------------- |
| Brand          | `--nm-color-blue`      | `#0E51FE` | accenti, focus, stati attivi, momenti visuali |
| Brand profondo | `--nm-color-blue-deep` | `#0735B9` | testo su superfici blu chiare                 |
| Brand soft     | `--nm-color-blue-soft` | `#EAF1FF` | note e supporto                       |
| Ink            | `--nm-color-ink`       | `#090A0F` | testo e pannelli scuri                        |
| Ink secondario | `--nm-color-ink-2`     | `#1D2430` | testo UI ad alto contrasto                    |
| Muted          | `--nm-color-muted`     | `#5B6472` | body secondario                               |
| Subtle         | `--nm-color-subtle`    | `#626C7A` | metadata e label                              |
| Canvas         | `--nm-color-canvas`    | `#F6F7F9` | fondi neutri di sezione                       |
| Surface        | `--nm-color-surface`   | `#FFFFFF` | pagina e card                                 |
| Surface 2      | `--nm-color-surface-2` | `#EEF2F7` | frame media e pannelli                        |
| Border         | `--nm-color-border`    | `#DDE2EA` | hairline strutturali                          |
| Inverse        | `--nm-color-inverse`   | `#080B16` | sezioni e CTA scure                           |

Rosso, verde e arancio sono riservati a stati semantici. Le tinte specifiche di un cliente possono vivere nei case study tramite variabili `--case-*`, senza entrare nella palette globale.

### 3.2 Griglia e contenimento

- Gutter pagina: `--nm-page-margin`, da 16px a 56px.
- Contenuto: `--nm-layout-content`, 1200px.
- Wide: `--nm-layout-wide`, 1328px, per hero, portfolio, team e media.
- Shell: `--nm-layout-shell`, 1472px, riservato a header e footer.
- Gutter interno griglia: `--nm-grid-gutter`, 16-24px.
- Le colonne usano sempre `minmax(0, ...)` per impedire overflow.
- Il full-width editoriale e intenzionale: rail e marquee possono attraversare il viewport, mentre heading e controlli restano sulla griglia.

### 3.3 Spacing

La scala `2xs`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl` governa i gap locali. Il ritmo di sezione usa:

- Standard: `--nm-section-space`, 64-120px.
- Compatto: `--nm-section-space-compact`, 44-80px.
- Heading/body: `--nm-heading-gap-xs|sm|md|lg`.

Valori locali sono ammessi per composizioni editoriali o media art-directed. Non devono duplicare un token esistente.

### 3.4 Tipografia

Mona Sans self-hosted, pesi 400, 500 e 600. Fallback: Aptos, Segoe UI e system UI.

| Livello | Token               | Line-height | Uso                 |
| ------- | ------------------- | ----------- | ------------------- |
| Display | `--nm-text-display` | `0.90-0.96` | hero eccezionali    |
| H1      | `--nm-text-h1`      | `0.94-1`    | titolo pagina       |
| H2      | `--nm-text-h2`      | `0.98-1.04` | apertura sezione    |
| H3      | `--nm-text-h3`      | `1.04-1.12` | card e sottosezioni |
| Lead    | `--nm-text-lead`    | `1.42-1.50` | introduzioni        |
| Body    | `--nm-text-body`    | `1.58`      | contenuto corrente  |
| Small   | `--nm-text-small`   | `1.45`      | supporto            |
| Label   | `--nm-text-label`   | `1.35-1.45` | tassonomie e UI     |
| Meta    | `--nm-text-meta`    | `1.35-1.45` | metadata            |

Il peso standard degli heading e 500. Il body non supera normalmente `--nm-measure-body` (58ch); i blocchi editoriali lunghi usano misure piu strette. Il `letter-spacing` canonico e `0` a ogni livello: la compattezza deriva da font, scala, misura e line-height, non da tracking negativo.

#### La “o” obliqua

Negli heading la lettera `o` o `O` interna a una parola riceve il trattamento `.nm-heading-o`: lieve inclinazione tramite `skewX(-5deg)`, stessa famiglia, peso, colore e baseline. La congiunzione italiana “o” isolata resta roman. Body, label, menu, bottoni e metadata non vengono trasformati. Il parser preserva il testo originale in `aria-label` e non deve spezzare le parole.

#### Accenti nei titoli

- `.nm-heading-accent`: una parola o frase breve in blu.
- `.nm-heading-muted`: accento secondario grigio, raro.

Massimo un accento forte per titolo, sempre come semplice testo blu senza fondo, barre o handle. Il wrapper del reveal deve lasciare spazio ad ascendenti e discendenti.

### 3.5 Radius, bordi e ombre

- `--nm-radius-control` (12px): controlli e piccoli pannelli.
- `--nm-radius-media` (16px): immagini e card media-first.
- `--nm-radius-card` (24px): pannelli importanti.
- `--nm-radius-feature` (36px): hero visual e CTA sceniche.
- `--nm-radius-pill`: bottoni, badge, filtri e chip.
- Hairline da 1px come separazione primaria. I bordi dei campi usano `--nm-color-field-border`; i bordi decorativi non sostituiscono quelli dei controlli.
- Ombre solo per overlay, media flottanti o gerarchie che il bordo non risolve.

Il radius indica un oggetto. Le sezioni non diventano card per semplice decorazione e le card non vengono annidate.

## 4. Primitive

### Canoniche

- `Container`: contenimento standard o wide.
- `Section`: landmark e ritmo verticale standard/compact.
- `Stack`: ritmo verticale locale tramite `gap`.
- `.nm-cluster`: gruppi inline che possono andare a capo.

### Aperture di sezione

`SectionHeading` è l’unico componente per un titolo di sezione semplice: `id` obbligatorio, `title` o slot `title`, `eyebrow` e `text` opzionali, `align="left|center"`, `tone="default|inverse"`. Sinistra è il default; centro è una scelta intenzionale per una sezione focalizzata. L’accento tipografico vive nello slot e mantiene la stessa gerarchia.

Le precedenti primitive Grid, Split, Bleed, Frame, StickyRegion e i wrapper motion non avevano consumatori: sono state rimosse. Un layout si esprime con CSS Grid e le tre primitive esistenti finché non emerge una responsabilità riusabile concreta.

## 5. Componenti Riutilizzabili

### Navigazione

- `SiteHeader`: sticky bianco, logo, navigazione sobria, CTA primaria.
- Mega menu: `details/summary`, introduzione breve e link con icone Tabler.
- Menu mobile: pannello dedicato, gerarchia piatta, sottomenu accessibili e CTA contatto.
- `SiteFooter`: identita, colonne di link, social, trust badge e dati societari. I badge seguono l'ordine iubenda, Google Partner (immagine SVG dal CMS con link al profilo in nuova scheda), Brevo, WooCommerce; WooCommerce e ridotto del 15% circa per bilanciare il peso visivo. Il watermark e un'eccezione controllata del footer.

### Azioni e form

- `Button`: primary nero, secondary bianco con bordo, inverse bianco su scuro.
- `Button` è obbligatorio per le azioni principali: non scrivere a mano `.nm-button--*`. `type="button"` è il default sicuro; l’invio richiede `type="submit"` esplicito.
- Due taglie: default minimo 44 px, large minimo 56 px. Label concise, hover massimo 1px, focus blu con separatore bianco.
- Disabilitato: button nativo `disabled`; link senza href e fuori dal tab order, con `aria-disabled`. Busy: disabilitato e `aria-busy`, label esplicita.
- `IconButton`: un solo controllo senza testo visibile, label obbligatoria, target 44 px. Usato per frecce e chiusura recensioni.
- `ContactForm.channelOptions` aggiunge, quando configurato, un canale facoltativo distinto dall’obiettivo; stesso select canonico. La variante advertising usa questa opzione e valida il messaggio utente prima di aggiungere il contesto all’invio.
- Campi: `styles/forms.css` è l’unica implementazione visuale per ContactForm, CareerForm e catalogo. Label visibile, input a 16 px, errori associati via `aria-describedby`, `aria-invalid`, messaggio di stato. Il caricamento file rimane un sottopattern specifico delle candidature.
- Link testuali: underline animato discreto; link-card senza underline.
- Form: label sempre visibile, campi dimensionati, messaggi e stati accessibili. La disposizione pill è ammessa solo nei moduli brevi; non e un pattern hero obbligatorio.

### Contenuto e fiducia

- `ClientMarquee`: rail full-width continuo, loghi normalizzati otticamente, pausa/reduced motion e gruppo duplicato `aria-hidden`.
- `ReviewsSection` + `ReviewCard`: header centrato, badge Google, rail manuale, clamp e fade solo quando il testo e troncato, pulsante occhio e dialog accessibile.
- `FAQBlock`: split tra introduzione e accordion; trigger button, stato `aria-expanded`, pannello associato e animazione misurata.
- `TeamSection` + `PersonCard`: ritratti 3:4, dati reali, LinkedIn discreto, griglia desktop e rail mobile.
- `ContactCTA`: unico pannello di chiusura per Agenzia, archivio Progetti, case study e servizi. Due toni `dark|light`, una sola destinazione Contatti, heading H2 e Button large. I toni non generano nuove implementazioni.
- `CTAInlineForm`: modulo breve quando il contesto richiede raccolta email immediata; è un compito diverso dalla semplice CTA di navigazione.

### Progetti

- `ProjectCard`: unica card per prove nelle pagine servizio e progetti correlati. Immagine 4:3 con dimensioni riservate, categoria fuori dalla foto, cliente e sintesi fino a tre righe. Destinazione obbligatoria. Nessuna variante large senza una necessità distinta.
- `CaseStudyHero`, `CaseStudyStory`, `CaseStudyMedia`, `CaseStudyResults`, `RelatedProjects`, `CaseStudyCTA`: sistema canonico delle pagine case study.
- Le card progetto mostrano immagine reale, tipologia, cliente e sintesi. Hover: micro-zoom massimo `1.025-1.035` e segnale blu, senza spostamenti di layout.
- In mobile, rail e sequenze media usano overflow orizzontale nativo e scroll snap; le immagini restano presenti senza dipendere da JS.

### Icone

Tabler Icons e il set canonico: stroke 1.7-1.8, normalmente 16-20px. `IconBubble` resta adatto a menu e liste tassonomiche. Nelle pagine servizio il pattern canonico e il medaglione circolare neutro: superficie bianca, pittogramma nero, bordo hairline e secondo anello esterno molto leggero. Non usa fondi colorati e non eredita l'accento del servizio. Le icone chiariscono categoria, azione o stato; non riempiono griglie solo per decorazione.

### Breadcrumb di servizio

Tutte le pagine dettaglio servizio riservano la stessa riga iniziale al breadcrumb: altezza, margine inferiore e distanza dall'header sono condivisi. Il nome corrente resta su una riga e viene abbreviato con ellissi soltanto quando non entra nel viewport, senza cambiare la quota della hero.

## 6. Pattern Editoriali

### Hero editoriale

Eyebrow breve, H1 dominante con un accento, lead misurato, una o due CTA e visual reale o composizione proprietaria. Non esiste un hero unico universale: homepage, Agenzia, Servizi, Progetti e Insight condividono gerarchia e griglia, non la stessa scenografia.

### Layout split

Due colonne asimmetriche con copy e prova visiva o operativa. Collassa in una colonna sotto 760-900px; ogni figlio usa `min-width: 0`. In mobile l'ordine segue la comprensione, non la posizione desktop.

### Featured content

Un contenuto dominante per volta. Negli archivi Progetti e Insight il featured usa immagine reale, caption breve e percorso chiaro; non e una card generica duplicata in griglia.

### Portfolio e case study

- Archivio Progetti: hero editoriale, progetto in evidenza, filtri accessibili, griglia media-driven e CTA finale.
- Case study: hero adattiva, metadati, capitoli narrativi, sequenze media, risultati verificati, progetti correlati e CTA.
- Le sezioni vuote non vengono renderizzate.
- Colori e crop cliente sono art direction locale; griglia, tipografia, accessibilita e responsive restano sistemici.

### Sezioni chiare e scure

Il bianco e la superficie dominante. Il canvas grigio organizza senza separare eccessivamente. I pannelli scuri concentrano metodo, vincoli, risultati o conversione; non sono alternanza decorativa obbligatoria.

### Editoriale Insight

Cover story ampia su superficie scura, metadata discreti, titolo forte, descrizione breve e stream asimmetrico deterministico. Le immagini sono contenuto, non riempitivo; le card non hanno un box esterno e affidano gerarchia a ratio, scala tipografica e ritmo. Le categorie sono link a pagine statiche reali, non filtri decorativi.

Le pagine articolo usano hero a due colonne, cover wide, misura di lettura entro 44rem, indice condizionale e rail contestuale. CTA servizio, progetti e approfondimenti correlati compaiono solo quando pertinenti. Cover story scura e rail restano pattern specifici del magazine, non primitive automatiche per servizi o case study.

## 7. Responsive Behaviour

- Mobile first nel comportamento, non semplice riduzione del desktop.
- Nessun figlio puo imporre una larghezza superiore al viewport; usare `min-width: 0`, `max-width: 100%` e `minmax(0, 1fr)`.
- CTA affiancate diventano full-width quando il testo non entra comodamente.
- Griglie dense diventano una colonna o rail swipe con anteprima della card successiva.
- I rail devono restare usabili manualmente anche quando hanno autoplay.
- Media con formato fisso dichiarano `aspect-ratio`, dimensioni e `object-fit`.
- Evitare `100vh` per hero; `100dvh` e solo un limite quando serve.
- Validare almeno 390, 430, 768, 1024, 1280, 1440 e 1728px per pattern condivisi.

## 8. Motion Language

Il dettaglio operativo vive in `docs/motion-system.md`.

- GSAP e ScrollTrigger sono progressive enhancement, non prerequisiti di lettura.
- Preset canonici: `fade`, `up`, `down`, `scale`, `media`, `line`.
- `line` anima gruppi di parole senza tagliare `g`, `p`, `q`, la “o” obliqua.
- Hover e magnetic sono desktop-only quando dipendono dal puntatore.
- Niente pinning o scrub se non migliorano una narrazione reale.
- Con `prefers-reduced-motion: reduce`, contenuto subito visibile, autoplay fermo e transizioni ridotte.

## 9. Immagini e Mockup

- Priorita ad asset reali di clienti, team e lavori.
- `width`, `height`, `sizes`, `srcset`, `loading` e `fetchpriority` vanno definiti in base alla posizione.
- L'immagine LCP e eager e `fetchpriority="high"`; il lazy loading parte fuori dalla prima viewport.
- Fotografie: `object-fit: cover` quando il crop e editoriale.
- Mockup e PNG trasparenti: `object-fit: contain`, senza fondi aggiunti che alterano l'asset.
- Il CMS e source dei media; il frontend deve comunque fornire nomi, alt e contesto SEO corretti.
- Vietati stock, placeholder che sembrano lavori reali e mockup UI finti quando esiste il progetto.

## 10. Accessibilita

- Obiettivo WCAG 2.2 AA, da verificare anche manualmente.
- Landmark e heading in ordine, un H1 per pagina.
- `aria-label` solo su elementi che supportano nome accessibile; nessun ARIA decorativo su `div` generici.
- Focus visibile, touch target adeguati, controlli nativi e tastiera completa.
- Icone decorative `aria-hidden`; link esterni con label comprensibile.
- Carousel e rail non catturano lo scroll verticale e restano navigabili senza autoplay.
- Testo e immagini restano visibili senza JavaScript e in reduced motion.

## 11. Eccezioni Specifiche Di Pagina

- Homepage social hero: composizione art-directed unica, non componente generico.
- In `CaseStudyShowcase` titolo, paragrafo e pulsante seguono i margini di `Container wide`. Solo lo slider occupa tutta la larghezza della pagina. Le card hanno larghezza uniforme, con scorrimento continuo, touch nativo e trascinamento con il mouse. L'autoplay è riservato ai puntatori precisi. Altrove si usa `ProjectCard`.
- Pagina Siti web: hero browser/device, bento tipologie e blocco AI sono specifici del servizio.
- Agenzia: montage di progetti reali, timeline storica e diagramma editoriale delle tre aree sono pattern narrativi locali.
- Lavora con noi: mosaico del team e form di candidatura spontanea sono specifici della pagina; principi, liste editoriali e campi form riusano primitive canoniche.
- Archivio Progetti: featured editoriale e filtri sono propri dell'archivio.
- Case study: variabili colore `--case-*`, ordine media e proporzioni possono cambiare per cliente.
- NOD e pagine di campagna possono avere art direction distinta, ma devono rispettare fondazioni, accessibilita e motion.

## 12. Regole Deprecate

Non sono piu standard:

- La definizione “agency marketplace system”.
- Hero con form come struttura predefinita.
- Alternanza obbligatoria di bento, dark checklist, proof strip e landscape CTA.
- Griglie di icone usate per spiegare ogni contenuto.
- Un unico `ProjectCard` per archivio, featured e dettaglio progetto.
- Mockup finti o texture sceniche come prova primaria.
- Tracking negativo negli heading.
- Radius grande applicato a ogni sezione.

## 13. Checklist Per Nuove Pagine

1. Parti da contenuto, progetto reale e gerarchia, non da un catalogo di card.
2. Usa token e primitive canoniche prima di introdurre valori locali.
3. Scegli un solo accento forte per heading.
4. Dichiara cosa e componente riusabile e cosa resta eccezione.
5. Verifica overflow, wrapping, focus, reduced motion e immagini ai breakpoint canonici.
6. Esegui lint, typecheck, test, build e visual QA mirato.

## Correzioni audit settembre 2026

Le maschere reveal vengono rimosse a fine ingresso, inclusi i wrapper delle parole: nessun titolo o medaglione resta tagliato. Gli stili delle label e degli accenti sono applicati a classi specifiche, non ai generici span tipografici.

Archivio Servizi: container wide e titoli a sinistra, padding verticale uniforme nelle righe, hover senza traslazione dell'intera riga. Le tre card di prova hanno la stessa larghezza e destinazioni reali. Un solo titolo introduce i loghi. I controlli recensioni seguono l'allineamento centrale del titolo; le CTA portfolio seguono l'allineamento sinistro dei contenuti.

Case study: i capitoli mantengono la stessa colonna. Le metriche e le evidenze dimensionano la tipografia sulla larghezza disponibile della card. Una metrica sola occupa tutta la griglia. Le tipologie web e le discipline del team partono dall'alto.

Il modulo breve accompagna al form Contatti e mantiene l'email nella sola sessione del browser, senza inserirla nell'URL; il form completo consente revisione e consenso prima dell'invio.

## 14. Governance e controllo delle varianti

Prima di aggiungere un componente:

1. Identificare il compito dell’utente, non la differenza estetica.
2. Consultare la mappa di `/design-system/` e `src/data/design-system.ts`.
3. Riutilizzare la primitiva; aggiungere una variante tipizzata solo se cambia un comportamento o una gerarchia necessaria in almeno due contesti.
4. Per un nuovo compito, documentare responsabilità, proprietario, stati, responsive, tastiera e reduced motion.
5. Registrare il file in `docs/design-system-registry.json`; aggiornare il catalogo e i test prima del merge.

Il registro distingue 15 componenti canonici, infrastruttura e composizioni. I sottocomponenti interni (ad esempio ReviewCard, PersonCard e le parti del demo NOD) non sono alternative da scegliere liberamente per altre pagine. Un componente privo di consumatori non resta nel repository come proposta futura.

`styles/components.css` contiene le implementazioni delle primitive condivise; `styles/forms.css` governa i campi. Il CSS di pagina può definire disposizione e contesto, ma non ridefinire font, colore, radius o stato di un pulsante canonico. I token semantici precedono i valori letterali. Gli alias storici restano compatibilità, non nuovi nomi da usare.

### Criteri verificabili

- Nessun componente fuori registro o inutilizzato.
- Nessuna azione primaria ricostruita con classi a mano.
- Coppie testo/sfondo approvate almeno 4,5:1; metadati leggibili anche su canvas e surface-2.
- Campi e azioni coerenti tra contatti e candidature; stato disabled, loading, error e success presenti nel catalogo.
- Target azioni almeno 44 px; input a 16 px; focus visibile anche su scuro.
- Nessun overflow del documento a 390, 430, 768, 1024, 1280, 1440 e 1728 px.
- Verifica visuale delle pagine rappresentative, navigazione da tastiera, reduced motion e contenuto senza JS.
- Staging con SHA verificato, Quality Full prima del merge production e smoke pubblico dopo deploy.

Questi criteri sono gate di qualità, non una certificazione WCAG né una classifica rispetto ad altre agenzie. La qualità competitiva richiede anche risultati reali, contenuti aggiornati e misure di performance sul traffico effettivo.

### Eccezioni ammesse

Le hero di home, Agenzia, Siti web e NOD, gli archivi editoriali e il rail continuo hanno composizioni specifiche. Non devono inventare nuovi controlli, form, palette o stati. Gli archivi distinguono featured, filtri e card perché assolvono compiti diversi; le prove semplici e i correlati usano ProjectCard. Il tema chiaro con pannelli scuri intenzionali resta l’identità esistente del brand: non viene introdotto un tema automatico alternativo.

### Livelli di sovrapposizione

Header, scrim, navigazione, pannelli e trigger usano la famiglia `--nm-layer-*`. I livelli 1-3 sono ammessi solo dentro un contesto locale isolato (media, hero). I dialog nativi usano il top layer del browser. Non introdurre z-index globali numerici nelle nuove composizioni.

## Landing di campagna

`BaseLayout` accetta una configurazione `landing` tipizzata (`LandingShellConfig`). Attiva `LandingHeader` e `LandingFooter` al posto della navigazione istituzionale. Il logo porta all’inizio della pagina; le voci di navigazione ammettono solo ancore. I link di verifica delle fonti, privacy e contatto restano espliciti. Nessuna duplicazione dei badge: `PartnerBadges` è condiviso dai due footer.

`StickyContactCTA` mantiene un solo contatto mobile: appare dopo che la CTA hero ha superato il viewport, scompare quando il modulo è visibile o il menu è aperto. Fuori stato attivo è inert e non entra nel percorso tastiera. Non compare su desktop, senza JS o prima della hero. Padding per safe area iOS, movimento ridotto disabilitato. Esempi nella sezione landing di `/design-system/`.

Button dispone del tono `brand` (blu Netmarket, hover blu profondo), richiesto dalle CTA di campagna nella hero e nella barra mobile. Le selezioni contestuali riusano Button secondary con `aria-pressed`, fondo blue-soft e testo blue-deep. Il contrasto e gli stati restano centralizzati in components.css. TeamSection può omettere i link LinkedIn tramite `showProfiles={false}` per mantenere il percorso nella landing, conservando gli stessi ritratti e ruoli.

Revisione landing del 9 ottobre: `LandingLink.description` opzionale alimenta il menu mobile a righe con numero, titolo, descrizione e freccia. Il menu indica la sezione corrente con `aria-current="location"`; soglia a 1100px per mantenere leggibile la navigazione estesa. `StickyContactCTA` ha contenitore trasparente, pointer-events sul solo pulsante e ombra canonica. Su richiesta esplicita, `/advertising/` usa tracking H1 locale -0.045em; non modifica la regola globale a zero.

ContactForm: `serviceOptions` consente opzioni contestuali conservando valori servizio canonici; `showEmailFallback` controlla il suggerimento email nel noscript (default true). La landing advertising usa opzioni pertinenti e fallback senza email; il form istituzionale conserva i default.

Il menu landing mobile usa ora `LandingLink.icon` opzionale (projects/goals/method/team/markets/reviews), risolto esclusivamente in icone Tabler. Toggle con sola icona, righe a due colonne icona/testo, nessuna numerazione o freccia; evidenza della sezione corrente su fondo soft. Le regole sono namespaced `.landing-header .landing-menu` per assicurare stile e allineamento indipendenti dagli attributi Astro. Desktop invariato.

### ProjectCard: prova numerica nelle landing

Lo slot `media` accoglie evidenze documentate quando non è disponibile un’immagine reale del cliente; le props immagine restano il default. `.project-card__evidence` in components.css governa superficie e numeri responsive, senza dashboard o immagini fittizie. Categoria, titolo, sintesi e link restano quelli della ProjectCard canonica. `/advertising/` usa quattro casi forniti da Netmarket; `/design-system/` mostra Pilates distinguendo CLV e fatturato.

ReviewsSection accetta `reviews` (default googleReviews) e slot `title` per composizioni editoriali locali. ContactForm accetta label, placeholder ed errore del selettore configurabili insieme a serviceOptions; presentazione dei campi e comportamento restano canonici. La landing advertising è il consumatore dei quattro obiettivi e della selezione recensioni dedicata.

### ContactForm: istanze e requisiti di pagina

`idPrefix` rende univoci i riferimenti accessibili quando il modulo compare più volte; ogni istanza mantiene stato e tracking indipendenti tramite `formId`. `phoneRequired` richiede un telefono composto da cifre e abilita tastiera numerica; `messagePlaceholder` personalizza il suggerimento. I default istituzionali restano invariati. La landing advertising usa queste opzioni per hero desktop e chiusura, con gli stessi campi e stili canonici.

La densità `compact` è riservata ai form inseriti in una hero desktop: riduce i gap, affianca obiettivo e canale e usa tre righe iniziali per il messaggio. Mantiene altezze dei controlli, font, errori e focus standard. Il catalogo campi mostra questa densità; la chiusura della landing mantiene quella standard.
