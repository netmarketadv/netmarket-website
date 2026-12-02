# AGENTS.md

## Contesto

Netmarket è un'agenzia italiana attiva dal 1986. Questo repository prepara la nuova piattaforma: Astro statico, TypeScript strict e WordPress headless proprietario su `cms.netmarket.it`.

## Avvio Sessione E Identità Operativa

La procedura canonica è `docs/operational-environment.md`. Applicarla prima di operazioni GitHub, build o accessi remoti; non chiedere nuovamente all'utente quale account o hosting usare.

- Repository atteso: `netmarketadv/netmarket-website`, remote `https://github.com/netmarketadv/netmarket-website.git`. Verificare directory, remote e `git status` prima di modificare; preservare modifiche e file non tracciati preesistenti.
- Per questo progetto usare sempre l'account GitHub `netmarketadv`, anche se altri account sono autenticati. Se necessario eseguire `gh auth switch --hostname github.com --user netmarketadv` e verificare identità e permessi. La selezione dell'account già autenticato è autorizzata; non richiedere conferma. Non usare credenziali personali alternative per aggirare errori.
- Autenticazione di `gh` e di Git HTTPS sono distinte: verificare anche il credential helper prima di push. Non cambiare configurazioni Git globali; usare la procedura limitata al repository descritta nella guida.
- Usare Node 22 da `.nvmrc`; Node 24 è un fallback locale consentito. Se il PATH punta a una versione non supportata, selezionare una versione già installata per la sessione prima di eseguire pnpm. Non cambiare il runtime globale né aggiornare dipendenze per aggirare il problema.
- SSH locale canonico: alias `netmarket-sg`, host `itm13.siteground.biz`, porta `18765`, chiave `~/.ssh/netmarket_siteground`. Usare verifica host rigorosa e modalità non interattiva; non stampare chiavi o secret. La pipeline usa i secret GitHub, non la configurazione SSH locale.
- Verificare la connessione SSH quando il lavoro richiede hosting o deploy. Un audit di connessione resta read-only: non avviare deploy per provarla.
- Credenziali scadute, permessi mancanti o problemi di rete vanno distinti. Un errore nel sandbox non prova che il token sia invalido: ripetere il controllo con l'accesso di rete consentito prima di proporre login o rotazione.
- Eseguire solo controlli pertinenti al lavoro; non ripetere l'intero audit a ogni piccola modifica. Non dichiarare completa una verifica CMS basata su build con contenuti saltati o fallback.

## Regola Di Produzione

Il frontend si pubblica su `netmarket.it` dal GitHub Environment `production`. Il plugin e le integrazioni del CMS operano su `cms.netmarket.it`.

Per migrazione e audit contenuti usare richieste HTTP `GET` e `HEAD` verso `https://netmarket.it`. Per pubblicare il frontend, redirect, robots e sitemap usare i workflow production. Le modifiche manuali al WordPress legacy, plugin, database, DNS e Search Console della produzione restano vietate.

## Branch E Deploy

- Aprire pull request da branch dedicati verso `main`. `develop` resta disponibile per integrazione e QA.
- I workflow frontend operano esclusivamente da `main` attraverso il GitHub Environment `production`. Seguire la procedura in `docs/deployment.md` per pubblicazione automatica e avvii manuali.
- La full QA automatica passa dalle pull request verso `main`.
- Il deploy frontend e il deploy CMS sono separati: una modifica Astro non deve deployare automaticamente il plugin WordPress.
- Ogni build pubblicata espone `netmarket-build`, `netmarket-build-time` e `netmarket-environment`. Lo smoke test verifica lo SHA online e il deploy atomico conserva uno snapshot per il rollback.
- La source of truth operativa è `Git -> GitHub -> GitHub Actions -> SiteGround`. Non usare normalmente FTP, SCP, rsync locale diretto, modifiche file server o upload manuali SiteGround se la pipeline ufficiale funziona.
- Eseguire i controlli mirati, aprire la pull request verso `main` e attendere Quality Full. Dopo la pubblicazione verificare la run, lo smoke test e lo SHA su `https://netmarket.it`.
- Non aspettare o lanciare automaticamente la full E2E suite durante sviluppo normale, salvo rischio reale o richiesta esplicita.

## Comandi

- `pnpm install`
- `pnpm dev`
- `pnpm build`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm check:fast`
- `pnpm test:e2e:smoke`
- `pnpm test:e2e`
- `pnpm validate`

## Standard

- TypeScript strict, niente `any` non motivati.
- Astro statico, niente SSR, adapter Node, SPA globale o dipendenze Vercel/Netlify.
- React solo per future island realmente interattive.
- PHP 8.2+, namespace `Netmarket\HeadlessCore`, text domain `netmarket-headless-core`.
- WordPress solo API native; vietati ACF, Elementor e page builder.

## Struttura

- `apps/web`: frontend.
- `apps/wordpress`: plugin e codice CMS.
- `packages/*`: config, schemi, SEO, analytics.
- `docs`: guide e ADR.
- `infrastructure`: workflow e script sicuri.

## Git

Usare branch dedicati, commit piccoli, niente force push, niente merge diretto su `main`. Controllare sempre lo stato prima di modificare.

## Qualità

Ogni modifica deve aggiornare test e documentazione quando cambia comportamento. Scegliere sempre il livello minimo di validazione sufficiente:

- small change: lint/build mirati o controllo del package interessato;
- medium change: lint, typecheck, unit e build;
- functional/routing/form/navigation change: aggiungere smoke E2E mirato;
- release o merge verso `main`: full validation e full Playwright E2E.

Per sviluppo quotidiano preferire `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm check:fast` o comandi filtrati. Non lanciare automaticamente `pnpm test:e2e` per copy, CSS, spacing, colore, piccole animazioni o refactor locali non critici. Usare `pnpm test:e2e:smoke` per controlli funzionali rapidi. Usare `pnpm test:e2e` solo quando richiesto, prima di release, su modifiche E2E, routing, navigazione, form, flussi critici o quando il rischio lo giustifica.

`Quality Fast` gira su PR verso `develop` e avvio manuale con controlli frontend, controlli WordPress sui file pertinenti, secret scan e path filtering. `Quality Full` vive in `.github/workflows/quality.yml` e gira su PR verso `main` o avvio manuale. Comprende lint, TypeScript, Vitest, build Astro, PHP lint, PHPCS, PHPStan, secret scan, Playwright E2E completo e test motion.

## Accessibilità, SEO, Performance

Target WCAG 2.2 AA, senza dichiarare conformità finché non verificata manualmente. Le build locali sono sempre noindex. Budget iniziali in `docs/performance-budgets.md`.

## Motion

`docs/motion-system.md` è la source of truth per animazioni, easing, durate, distanze e preset. Non creare easing arbitrari o nuove animazioni non documentate. Usare i preset esistenti, rispettare sempre `prefers-reduced-motion`, e dare priorità a performance, accessibilità e contenuto visibile senza JavaScript.

## Design System

`docs/design-system.md` è la source of truth del linguaggio visivo Netmarket e `apps/web/src/styles/tokens.css` contiene i token implementati. Prima di introdurre un nuovo pattern, verificare se è già coperto da primitive o componenti canonici; le eccezioni di pagina restano locali e non diventano standard senza riuso comprovato. La pagina interna `/design-system/` è il catalogo visuale di controllo e deve rimanere coerente con la documentazione.

## Sicurezza

Nessun secret versionato. Gli script distruttivi devono richiedere parametri espliciti, usare `set -Eeuo pipefail`, supportare dry-run e rifiutare target non autorizzati.

## Definition Of Done

Codice verificato, documentazione aggiornata, limiti dichiarati, deploy production consentito solo tramite environment protetto, nessun segreto nel repository.

### Governance Componenti

Prima di aggiungere UI, consultare la mappa di `src/data/design-system.ts` (in `apps/web`) e `docs/design-system-registry.json`. Ogni componente Astro deve essere registrato e avere un consumatore reale. Usare Button per azioni, IconButton per controlli con sola icona, SectionHeading per aperture semplici, ProjectCard per prove/correlati e ContactCTA per chiusure di contatto. Non ricreare varianti tramite classi scritte a mano o CSS locale. Campi e stati dei form hanno una sola fonte in `apps/web/src/styles/forms.css`; le primitive condivise in `apps/web/src/styles/components.css`. Una nuova variante richiede responsabilità distinta, documentazione, esempio nel catalogo e test pertinenti. `pnpm test` include i gate di governance e contrasto.
