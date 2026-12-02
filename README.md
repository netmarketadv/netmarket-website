# Netmarket Website

Il sito di Netmarket usa Astro statico su `netmarket.it` e WordPress headless su `cms.netmarket.it`.

## Architettura

- `apps/web`: frontend Astro statico, TypeScript strict, CSS custom e componenti accessibili.
- `apps/wordpress`: plugin proprietario WordPress `Netmarket Headless Core`.
- `packages/schemas`: schemi Zod condivisi per le risposte REST.
- `packages/seo`: utility SEO e JSON-LD tipizzate.
- `packages/analytics`: eventi `dataLayer` tipizzati.
- `infrastructure` contiene gli script di pubblicazione, verifica e rollback su SiteGround.
- `docs`: guide operative e ADR.

## Requisiti

- Node.js LTS 22.
- pnpm 11.
- PHP 8.2+ per il plugin WordPress.
- WordPress target: 6.6+.

## Comandi

```sh
pnpm install
pnpm dev
pnpm build
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm format
pnpm validate
```

I controlli PHP statici completi richiedono Composer e le dipendenze del plugin.

## Ambienti

Per l’ambiente locale usare `.env.example`. Configurare i segreti di produzione nell’environment GitHub dedicato.

## CI/CD

Le pull request verso `main` eseguono Quality Full. Il frontend si pubblica da `main` su `netmarket.it` tramite i workflow dell’environment `production`. Il CMS su `cms.netmarket.it` ha un workflow dedicato. Consultare [Deployment](docs/deployment.md) e [Ambiente operativo](docs/operational-environment.md).
