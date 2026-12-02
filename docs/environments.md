# Ambienti

## Local

- `PUBLIC_SITE_URL=http://localhost:4321`
- Indicizzazione disattivata.

## Production

- `PUBLIC_SITE_URL=https://netmarket.it`
- `PUBLIC_CMS_URL=https://cms.netmarket.it`
- `PUBLIC_DEPLOY_ENV=production`
- Robots: `index, follow`; sitemap `https://netmarket.it/sitemap-index.xml`.
- Tracking: GTM `GTM-K782CJ46`, caricato solo in production con Consent Mode iniziale denied.

Il frontend si pubblica da `main` con i workflow del GitHub Environment `production`. Consultare [Deployment](deployment.md) per i gate e le modalità di avvio. Il deploy del CMS usa lo stesso environment con un workflow distinto.

Segreti richiesti nel GitHub Environment `production`:

- `SG_SSH_HOST`
- `SG_SSH_PORT`
- `SG_SSH_USER`
- `SG_SSH_PRIVATE_KEY`
- `SG_SSH_KNOWN_HOSTS`
- `SG_PRODUCTION_DEPLOY_PATH`
- `SG_CMS_WORDPRESS_PATH`
- `CMS_BASIC_AUTH_USER`
- `CMS_BASIC_AUTH_PASSWORD`
