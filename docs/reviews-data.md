# Netmarket Reviews Data

## Fonte

Le recensioni mostrate nel frontend sono dati statici salvati in `apps/web/src/data/reviews.ts`.

Fonte utilizzata il 2026-09-01:

- Google Place Details API
- Place ID: `ChIJqQav5mnafkcRWAtHnewoKQo`
- Profilo pubblico: `https://share.google/DPsZDzWohdLvBMwmZ`

La selezione iniziale contiene quattro delle cinque recensioni restituite da Place Details.

Il 22 dicembre 2026 sono state aggiunte quattro recensioni dalla stessa scheda pubblica su Google Maps. I nomi rimandano alle singole recensioni e le valutazioni sono quelle degli autori.

- [Q&B Grafiche](https://maps.app.goo.gl/xZkNTXeuNEVaPZox8) · 5 stelle
- [giorgia prior](https://maps.app.goo.gl/MfV7SzvSdxmMwXdN7) · 5 stelle
- [werther guerreschi](https://maps.app.goo.gl/iCbG4BGrEqAY9Lsx7) · 5 stelle
- [Pavimenti Resina](https://maps.app.goo.gl/AFLoPVw82AADPsij6) · 4 stelle

Homepage e catalogo mostrano otto recensioni. La landing Advertising mantiene la selezione di Svetlana Soboleva, gherardo Gasparin e Pazzo Design. Il totale pubblico rilevato su Google Maps il 22 dicembre è di 49 recensioni con media visualizzata di 5,0.

## Regole

- La fonte visibile nel sito è `Google`.
- Le date e le descrizioni relative, come `2 anni fa`, non vengono mostrate.
- Valutazione, autore, testo, avatar e link al profilo o alla recensione provengono dalla scheda pubblica o dalla risposta API.
- Il frontend non chiama Google a runtime per renderizzare le recensioni.

## Aggiornamento

1. Recuperare le recensioni pubbliche dal profilo Google verificato.
2. Aggiornare `apps/web/src/data/reviews.ts` mantenendo testi, nomi e rating fedeli alla fonte.
3. Eseguire la validazione Zod implicita tramite test, typecheck e build.
4. Controllare `/design-system/` e homepage a 390, 430, 768, 1024, 1280, 1440 e 1920 px.
5. Eseguire `pnpm validate`.
6. Pubblicare su `staging.netmarket.it`.
