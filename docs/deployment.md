# Deployment

`deploy-staging.yml` pubblica automaticamente staging a ogni push su `develop`.
`deploy-production.yml` pubblica `netmarket.it` esclusivamente da `main`, attraverso il
GitHub Environment protetto `production` e un avvio manuale confermato dalla stringa
`DEPLOY NETMARKET`.

La preparazione diagnostica locale del build production è disponibile con `pnpm build:production-candidate`. Il comando genera configurazione indexabile e redirect nel solo artifact locale, quindi esegue i gate SEO e routing descritti in `docs/migration/go-live-readiness.md`. Non effettua upload.

Lo staging statico viene pubblicato con `infrastructure/scripts/deploy-staging.sh`, che richiede build Astro già generata, SSH con known hosts espliciti e path assoluto.

Il deploy usa `rsync -az --delete` senza `--checksum`, perché Astro produce asset fingerprinted e il confronto checksum rallenterebbe inutilmente il normale ciclo di sviluppo. Prima del deploy reale viene salvato uno snapshot `before-<sha>.tgz` della build online, esclusa `.well-known`, nella directory `.netmarket-backups` accanto al document root.

Il deploy staging è volutamente rapido: installa le dipendenze, esegue `pnpm check:fast`, pubblica via rsync e poi lancia smoke test remoti. Non esegue Composer, PHPStan, PHPCS o Playwright E2E completo.

Ogni build pubblicata espone metadata verificabili:

- `meta[name="netmarket-build"]`
- `meta[name="netmarket-build-time"]`
- `meta[name="netmarket-environment"]`

Gli smoke test verificano che `https://staging.netmarket.it` serva lo stesso SHA della run GitHub appena pubblicata, evitando deploy stale o cache non aggiornate senza dipendere da testi editoriali fragili. Se SiteGround intercetta l'IP del runner GitHub con `/.well-known/sgcaptcha/` e status `202`, lo smoke HTTP lo segnala come challenge infrastrutturale e non come regressione HTML; in quel caso resta obbligatoria una verifica read-only esterna al runner su URL pubblico, build SHA, noindex e pagine principali. Dopo lo smoke HTTP (`pnpm smoke:staging`) `detect-staging-challenge.mjs` decide se il runner puo eseguire anche `pnpm test:e2e:smoke`: Playwright viene eseguito solo quando il runner riceve lo staging reale, e viene saltato quando riceve la challenge SiteGround.

`Quality Fast` vive in `quality-fast.yml`: gira su PR verso `develop` e manualmente. Usa path filtering, cancella run obsolete sullo stesso ref e include controlli rapidi proporzionati. Su push `develop`, `deploy-staging.yml` esegue direttamente `pnpm check:fast` prima del deploy per evitare una doppia installazione/build in workflow separati.

Misura del 2026-09-02: il deploy staging del commit `eece167d74da38772218ce02fea53c9e6e30ea7e` ha completato in 2m56s, includendo pull cache CMS, install, `pnpm check:fast`, deploy, smoke HTTP e Playwright smoke post deploy.

Misura successiva con cache browser Playwright già disponibile: il deploy staging del commit `b9d14e0e2a375d7d2e703178ef740e7ea044b89b` ha completato in 2m24s di run GitHub, con job principale da 2m19s.

La QA completa vive in `quality.yml`: ESLint, TypeScript, Vitest, build Astro, PHP lint, PHPCS, PHPStan, secret scan e Playwright E2E completo sono separati in job paralleli. Può richiedere più tempo e viene eseguita su Pull Request verso `main`, push diretti a `main`, e manualmente. Non parte automaticamente a ogni push su `develop`, `feature/*` o `fix/*`.

Rollback staging:

```sh
infrastructure/scripts/rollback-staging.sh --dry-run --host staging.netmarket.it --path "$SG_STAGING_DEPLOY_PATH"
infrastructure/scripts/rollback-staging.sh --execute --host staging.netmarket.it --path "$SG_STAGING_DEPLOY_PATH" --release latest
```

`latest` ripristina lo snapshot più recente. In alternativa si può passare il nome file del backup, ad esempio `before-<sha>.tgz`.

## Production

Il workflow `Deploy Production` separa due operazioni protette, entrambe soltanto su
`main`: `mode=candidate` produce e verifica l'artifact completo; `mode=deploy` richiede
`candidate_run_id` e pubblica esattamente quell'artifact, senza rebuild. Required reviewer,
SHA live atteso, checkout, provenienza CMS autenticata, integrità e run riuscita vengono
verificati prima della pubblicazione. Un candidate con fallback o accessi CMS saltati è rifiutato.
Il comando locale `pnpm build:production-candidate` è soltanto diagnostico e non sostituisce
questa procedura protetta.

Il deploy conserva il document root in `.netmarket-rollbacks/before-<nuovo-sha>` e preserva
`.well-known`. Errori dopo lo switch attivano il rollback automatico allo snapshot esatto.
Per un rollback successivo anche a una pipeline riuscita, usare `Rollback Production Manual`:
prima `mode=plan`, poi, solo previa autorizzazione, `mode=execute`, con SHA corrente, SHA da
ripristinare, snapshot `before-<sha-corrente>`, digest ottenuto dal piano e conferma esatta
`ROLLBACK NETMARKET <sha-corrente> TO <sha-da-ripristinare>`. Entrambe le run richiedono
l'approvazione dell'environment; `latest` non è ammesso. Non usare il vecchio wrapper rollback
production come procedura operativa. Dettagli, limiti e collaudo nel
[rapporto Stape](stape-release-candidate.md).

Secret richiesti nel GitHub Environment `production`:

- `SG_SSH_HOST`
- `SG_SSH_PORT`
- `SG_SSH_USER`
- `SG_SSH_PRIVATE_KEY`
- `SG_SSH_KNOWN_HOSTS`
- `SG_PRODUCTION_DEPLOY_PATH`
- `SG_CMS_WORDPRESS_PATH`
- `CMS_BASIC_AUTH_USER`
- `CMS_BASIC_AUTH_PASSWORD`

Il path production deve essere assoluto, contenere `/netmarket.it/` e terminare con
`/public_html`; lo script rifiuta ogni altra destinazione.

Il plugin proprietario del CMS viene pubblicato e attivato con `deploy-cms.yml`, che usa `infrastructure/scripts/bootstrap-wordpress.sh` su `cms.netmarket.it`, imposta `blog_public=0`, aggiorna i permalink e verifica `/wp-json/netmarket/v1/health`.

Secret/variables richiesti per staging:

- `SG_SSH_HOST` hostname SSH SiteGround, ad esempio `itm13.siteground.biz`; se si usa un dominio deve essere `staging.netmarket.it`
- `SG_SSH_PORT`
- `SG_SSH_USER`
- `SG_SSH_PRIVATE_KEY`
- `SG_SSH_KNOWN_HOSTS`
- `SG_STAGING_DEPLOY_PATH`
- `CMS_BASIC_AUTH_USER`
- `CMS_BASIC_AUTH_PASSWORD`

Le credenziali Basic Auth del CMS sono usate solo durante il build Astro per leggere `cms.netmarket.it` quando il dominio e protetto a livello server. Non hanno prefisso `PUBLIC_` e non vengono esposte al browser.

Secret richiesti per CMS:

- `SG_CMS_SSH_HOST` hostname SSH SiteGround, ad esempio `itm13.siteground.biz`; se si usa un dominio deve essere `cms.netmarket.it`
- `SG_CMS_SSH_PORT`
- `SG_CMS_SSH_USER`
- `SG_CMS_SSH_PRIVATE_KEY`
- `SG_CMS_SSH_KNOWN_HOSTS`
- `SG_CMS_WORDPRESS_PATH`
- `CMS_BASIC_AUTH_USER`
- `CMS_BASIC_AUTH_PASSWORD`

I secret `SG_CMS_SSH_*` sono opzionali se il CMS usa lo stesso account SSH dello staging: in quel caso `deploy-cms.yml` usa automaticamente i fallback `SG_SSH_HOST`, `SG_SSH_PORT`, `SG_SSH_USER`, `SG_SSH_PRIVATE_KEY` e `SG_SSH_KNOWN_HOSTS`. `SG_CMS_WORDPRESS_PATH` resta obbligatorio per evitare deploy su path ambigui.

Variables richieste:

- `PUBLIC_SITE_URL=https://staging.netmarket.it`
- `PUBLIC_CMS_URL=https://cms.netmarket.it`
- `PUBLIC_DEPLOY_ENV=staging`
- `PUBLIC_BUILD_SHA` generato automaticamente dalla GitHub Action
- `PUBLIC_BUILD_TIME` generato automaticamente dalla GitHub Action
- `CMS_API_BASE_URL=https://cms.netmarket.it/wp-json/netmarket/v1/`
- `NODE_VERSION=22` o `24`

Ordine operativo:

1. Configurare GitHub Environment `staging`.
2. Aggiungere secret SSH e variables.
3. Eseguire `verify-siteground.yml`.
4. Eseguire `deploy-cms.yml` in dry-run.
5. Eseguire `deploy-cms.yml` con `dry_run=false`.
6. Eseguire `deploy-staging.yml` in dry-run.
7. Eseguire `deploy-staging.yml` con `dry_run=false`, oppure fare push su `develop`.
8. Verificare health check staging e CMS.

### Webhook CMS: deploy ripetibili

La configurazione distingue creazione e aggiornamento dell’opzione server-only. Su un valore esistente, `wp option update` senza `--autoload` accetta anche il caso invariato; `wp option set-autoload ... off` mantiene separatamente l’esclusione dall’autoload. Un’opzione nuova viene creata direttamente con autoload disabilitato. Il valore continua a passare solo da stdin, senza output o argomenti di processo. Questo evita il falso errore WP-CLI nei deploy successivi alla prima configurazione.

## Candidate Stape e rollback production manuale

Il workflow production propone ora la modalità `candidate` senza deploy; la modalità `deploy`
richiede la conferma esplicita esistente. Entrambe richiedono un reviewer production effettivo
e un candidate senza errori o fallback CMS. Il rollback manuale richiede snapshot esatto,
SHA, digest del piano e approvazione. Procedure e blocchi correnti sono nel
[rapporto del candidate Stape](stape-release-candidate.md). Nessun rilascio è autorizzato dal solo rapporto.

## Contenuti CMS per il rilascio Stape

Il workflow separato `Import Stape CMS Content` prepara il piano read-only o applica/annulla
soltanto il manifest CMS revisionato, con digest e conferma esatti, main e approvazione
production. Non deploya il plugin o il frontend. Dopo apply verifica via HTTPS autenticato
i contenuti rispetto al manifest; il candidate verifica anche assenza di drift della build.
Il manifest editoriale `data/releases/case-studies-editorial-2026-11.json` estende il controllo
del candidate con i nuovi casi studio e le immagini aggiunte, mantenendo intatto il piano storico di import e rollback.
Il gate production richiede reviewer, solo main e bypass amministrativo disabilitato.
La suite motion è ripetibile con `pnpm test:e2e:motion` sui tre engine. Manifest, checkpoint
e rollback dei contenuti sono descritti nel [rapporto unico Stape](stape-release-candidate.md).

### Trasporto CMS via SSH

Il bridge di build legge la REST API interna di WordPress tramite WP-CLI e una
connessione SSH con verifica dell’host. Accetta GET sugli endpoint REST di lettura e HEAD sui media pubblici del CMS. Ascolta su loopback con un token
valido per la durata della build. Gli audit registrano il trasporto, gli hash delle
risposte, la paginazione e la provenienza. La verifica dei contenuti editoriali
rilegge gli archivi e confronta i digest prima di accettare il pacchetto.

### Pubblicazione automatica del frontend

Il workflow `Publish frontend` si attiva con `PRODUCTION_AUTO_DEPLOY=true` sui
merge a `main` che cambiano input del frontend. Prima dell’attivazione, GitHub
deve richiedere una pull request e i job Quality Full su `main`, anche per gli
amministratori. L’environment `production` resta vincolato al solo `main`.
La pipeline legge lo SHA live via SSH, verifica che sia un antenato del commit,
compila una volta, verifica l’artefatto e riusa il deploy atomico e il rollback
allo SHA precedente. Il dispatch manuale dello stesso workflow permette di
ripartire senza un nuovo commit. Se l’hosting intercetta gli smoke pubblici con
una challenge, il riepilogo chiede una verifica esterna dello SHA e delle pagine.

La variabile permette di sospendere i nuovi avvii automatici. Per riattivare le
procedure protette storiche di rollback manuale o import CMS occorre ripristinare
i reviewer dell’environment. La procedura di rollback del deploy automatico
continua a usare lo snapshot del commit immediatamente precedente.

I job browser di Quality Full e lo smoke del rilascio usano i browser e le librerie di sistema inclusi nell’immagine ufficiale Playwright. Quando cambia la versione nel lockfile, aggiornare versione, digest e controllo nei due workflow.
