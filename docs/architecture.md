# Architettura

La piattaforma usa un frontend Astro statico in `apps/web` e WordPress headless come CMS in `apps/wordpress`.

Build e validazioni passano da GitHub Actions. Il frontend si pubblica su `netmarket.it`. Il deploy CMS è separato e limitato a `cms.netmarket.it`.

Decisioni:

- HTML statico generato in build.
- CMS su `cms.netmarket.it`.
- Il frontend si pubblica da `main` attraverso l’environment `production`.
- `quality.yml` esegue la QA completa sulle pull request verso `main`.
