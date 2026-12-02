# Deployment

Prima di operare seguire [Ambiente operativo](operational-environment.md). La pull request verso `main` esegue Quality Full. Per lo sviluppo locale usare la build e lo smoke Playwright descritti in [Testing](testing.md).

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

`Deploy CMS Plugin` e `Verify SiteGround` usano l’environment `production` da `main`. Il primo consente una simulazione con `dry_run=true`. Il secondo esegue una verifica SSH in sola lettura.

Per il CMS, `SG_CMS_WORDPRESS_PATH` identifica il document root di `cms.netmarket.it`. Il workflow usa i secret `SG_SSH_*`; gli equivalenti `SG_CMS_SSH_*` sono opzionali per un account dedicato. Le credenziali `CMS_BASIC_AUTH_USER` e `CMS_BASIC_AUTH_PASSWORD` sono server-only. Configurare `ADVERTISING_WEBHOOK_URL`, `SOCIAL_ANALYSIS_WEBHOOK_URL` e `SOCIAL_ANALYSIS_WEBHOOK_KEY` nello stesso environment per gestire le integrazioni NØD del CMS. Per sincronizzare la sola chiave social usare `Deploy CMS Plugin` con `dry_run=false` e `sync_social_key=true`.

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
