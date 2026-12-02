# 0004 SiteGround Static Hosting

## Stato

Accettata.

## Contesto

Il progetto userà SiteGround.

## Decisione

Pubblicare il frontend statico su `netmarket.it` via SSH da GitHub Actions.

## Alternative Considerate

Vercel, Netlify, hosting Node.

## Conseguenze

Nessun runtime frontend server. Servono script SSH sicuri, health check e rollback.
