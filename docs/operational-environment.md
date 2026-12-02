# Ambiente operativo Netmarket

Questa guida fissa le scelte del progetto: gli agenti le applicano senza chiedere ogni volta account, runtime o destinazione. Le connessioni possono scadere o cambiare: verificarle prima delle operazioni che ne dipendono, senza considerare questa configurazione una garanzia permanente di disponibilità.

## Repository e GitHub

Checkout su questo Mac: `/Users/enricotoso/Developer/netmarket-website`. Su altre macchine verificare il remote, senza dipendere dal percorso assoluto.

```sh
pwd
git status --short --branch
git remote -v
gh auth switch --hostname github.com --user netmarketadv
gh api user --jq .login
gh repo view netmarketadv/netmarket-website --json nameWithOwner,viewerPermission
git ls-remote origin refs/heads/develop refs/heads/main
```

Identità attesa: `netmarketadv`; repository: `netmarketadv/netmarket-website`. Per scritture servono permessi WRITE, MAINTAIN o ADMIN. Se `GH_TOKEN` o `GITHUB_TOKEN` sovrascrivono l'account del keychain, verificarne l'identità senza stamparne il valore; non procedere con un account diverso. Se l'account previsto non è autenticato, richiedere il login dell'utente, senza leggere o copiare token da altri progetti.

Git HTTPS può usare il keychain macOS anche quando `gh` usa l'account corretto. Prima di un push verificare `git config --show-origin --get-all credential.helper`. Se necessario, configurare **solo questo checkout** per usare GitHub CLI:

```sh
git config --local --replace-all credential.https://github.com.helper ''
git config --local --add credential.https://github.com.helper '!gh auth git-credential'
git config --local credential.https://github.com.username netmarketadv
```

Il helper segue le credenziali di `gh`: verificare sempre l'identità prima di una scrittura. Non modificare `user.name` o `user.email`: l'autore del commit è distinto dall'account che autentica il push. Non usare force push o cambiare remote automaticamente se non corrisponde al progetto.

## Runtime e dipendenze

`.nvmrc` indica Node 22. `package.json` definisce il range supportato e la versione pnpm. Usare Node 22 tramite il version manager già presente. Node 24 è ammesso per i controlli locali.

```sh
nvm use
node --version
pnpm --version
```

Se il PATH punta a un runtime fuori range, selezionare un eseguibile compatibile per la shell corrente. Usare `pnpm install --frozen-lockfile` per installare le dipendenze fissate dal lockfile. Per i controlli PHP servono PHP 8.2+, Composer e le dipendenze del plugin. Scegliere i controlli minimi descritti in `AGENTS.md`.

## SiteGround e SSH

Su questo Mac `~/.ssh/config` contiene l'alias `netmarket-sg`, diretto a `itm13.siteground.biz:18765`, utente `u1205-7zdilvpvt0li`, con chiave `~/.ssh/netmarket_siteground`. Le chiavi restano fuori dal repository.

```sh
ssh -o BatchMode=yes -o StrictHostKeyChecking=yes -o ConnectTimeout=15 -o AddKeysToAgent=no netmarket-sg 'whoami; pwd; php -v | head -n 1; wp --version'
```

Se l'host key cambia, non disabilitare il controllo e non accettare automaticamente una nuova chiave: verificare il fingerprint tramite una fonte affidabile. L'accesso SSH locale non dimostra che i secret Actions siano aggiornati. Per la pipeline controllare l'ultima esecuzione pertinente e la presenza dei nomi dei secret; i valori non sono leggibili da GitHub e non devono essere stampati.

Il percorso operativo per la pubblicazione è Git → GitHub Actions → SiteGround. Deploy frontend e CMS sono separati e seguono [Deployment](deployment.md).

## CMS e produzione

- CMS: `https://cms.netmarket.it`; verificare health e disponibilità effettiva degli endpoint necessari. Un HTTP 200 può essere una challenge SiteGround: controllare il corpo della risposta.
- Le variabili locali derivano da `.env.example`; non inventare credenziali, non copiarle in documenti e non disattivare controlli per ottenere una build verde. La cache CMS e i fallback possono rendere la build locale incompleta: dichiararlo.
- Il frontend si pubblica su `https://netmarket.it` da `main` attraverso l’environment `production`. Per audit usare GET e HEAD. Per i workflow, i gate e le conferme dei rilasci manuali seguire [Deployment](deployment.md).
- Verificare le protezioni effettive del branch e dell’environment per il workflow che si intende usare.

## Rilevazione del 5 ottobre 2026

GitHub `netmarketadv` ha permessi ADMIN; SSH locale funziona. Il frontend pubblico serviva lo SHA di `main`. Node 24 ha completato lint, typecheck, 79 test e build. La build locale ha però saltato contenuti CMS per credenziali non configurate.

Health e API case study del CMS rispondono pubblicamente con JSON; `/wp-admin/` risponde 403 e `robots.txt` contiene `Disallow: /`. Questo non dimostra una protezione Basic Auth globale e differisce dal target storico della documentazione. Non cambiare l'accessibilità del CMS durante un controllo connessioni.

L'environment production limita il deploy a `main`, senza required reviewer rilevati. Questi sono risultati datati, da riconfermare quando rilevanti, non condizioni garantite per le sessioni future.
