# GitHub

Workflow predisposti:

- `quality.yml`: QA completa su pull request verso `main` e avvio manuale. I job sono paralleli e includono Playwright E2E completo.
- `publish-frontend.yml` pubblica su `netmarket.it` da `main` quando la pubblicazione automatica è attiva.
- `deploy-production.yml`: build, audit, deploy atomico e smoke su `main`, protetto dal GitHub Environment `production`.
- `deploy-cms.yml` pubblica il plugin su `cms.netmarket.it` da `main`.
- `verify-siteground.yml` esegue un controllo SSH in sola lettura da `main`.

I workflow di pubblicazione e verifica SSH usano l’environment `production`.
