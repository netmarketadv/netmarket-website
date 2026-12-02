# SiteGround

Questa directory documenta le destinazioni e le procedure SiteGround.

Target consentiti:

- `cms.netmarket.it` per WordPress headless.
- `netmarket.it` per il frontend statico tramite l’environment `production`.

Non sono consentiti upload production manuali. `deploy-production.sh` accetta soltanto
`netmarket.it`, richiede un path assoluto appartenente a `/netmarket.it/` e termina prima
di scrivere se artifact, environment o destinazione non sono conformi.

Il frontend statico di `netmarket.it` si pubblica da GitHub Actions con switch atomico, smoke e snapshot per il rollback. Vedere [Deployment](../../docs/deployment.md).

L’artifact viene caricato in una release separata e sostituisce il
document root tramite rename sullo stesso filesystem. La directory precedente resta in
`.netmarket-rollbacks/before-<sha>` e può essere ripristinata tramite il workflow di rollback. La directory `.well-known` viene preservata.
