# Analisi gratuita per la gestione social

La pagina è unica. I parametri settore e UTM dei vecchi link sono solo attribuzione e non cambiano il contenuto.

## Materiali

La hero usa i marchi SVG Instagram, Facebook e LinkedIn distribuiti su Wikimedia Commons e il simbolo vettoriale originale del TikTok Developer Logo Pack. I tre avatar sono ritratti del team Netmarket. La valutazione Google è quella dell’agenzia. La media dei quattro minuti è fornita nel brief e aggrega i lead di tutti i clienti nella giornata. Periodo e conteggi sorgente sono da riconciliare prima del rilascio in produzione.

Le illustrazioni di «Dal reel al contatto» mostrano il percorso da Instagram allo showroom e alla lezione di Pilates. Sono servite dal CMS con caricamento differito e mantengono l’inquadratura completa. Il confronto editoriale presenta i sei post selezionati nel CMS a novembre 2026. Le anteprime locali rispettano i formati quadrato e 4:5; ogni post apre il WebP originale in un dialogo.

Il carosello sotto la hero usa i 17 post del portfolio dalla libreria Media di cms.netmarket.it. Le immagini sono WebP e pesano complessivamente circa 573 kB. Solo le prime tre vengono caricate subito. Il gradiente e la trama puntinata della hero proseguono dietro il carosello e sfumano al bianco alla sua base. La card Netmarket invita al modulo. Su mobile le schede avanzano al centro a intervalli e il gesto nativo resta libero. Si può trascinare o scorrere con la tastiera. Il pannello successivo illustra quattro arrivi di lead con notifiche CRM in un ciclo continuo; con movimento ridotto mostra un fermo immagine. Il movimento ridotto lascia lo scorrimento manuale. Logo, voto Google e footer sono privi di collegamenti in uscita. Prima della metrica, i due esempi editoriali sono sempre visibili. Il confronto dispone i sei post in due piramidi, affiancate su desktop e sovrapposte su mobile. Il confronto si ingrandisce in dialogo e il modulo mostra l’informativa integrale Iubenda in pagina.

## Acquisizione

Il form usa `POST /wp-json/netmarket/v1/forms/contact`. Il commerciale riceve nome, azienda, email, telefono obbligatorio, obiettivo, settore ed eventuali profilo e descrizione della situazione. La provenienza usa la pagina senza query, con i cinque parametri UTM separati. La copia leggibile nel campo messaggio permette al commerciale di prendere in carico le richieste anche via email. Il backend della landing include i dettagli strutturati nel webhook dedicato. L’environment staging del workflow CMS usa il secret `SOCIAL_ANALYSIS_WEBHOOK_URL`, da valorizzare con una fonte attiva NØD.

Il CMS conferma l’acquisizione commerciale con JSON `{"success":true}` dopo l’accettazione della mail. Il form invita a una videochiamata gratuita da concordare successivamente via email. Blocca invii concorrenti e dopo la conferma reindirizza a `/grazie/` senza parametri personali. La pagina di ringraziamento registra una sola conversione `generate_lead` con `form_id=gestione-social`. Gli errori recuperabili lasciano i valori compilati. GTM e consenso seguono il layout del sito. Staging permette di ispezionare il dataLayer senza inviare eventi alle piattaforme marketing.

## Verifica

Lo smoke mirato è `apps/web/tests/e2e-smoke/social-analysis.spec.ts`. Intercetta la richiesta CMS e controlla campagne, focus, campi obbligatori, errore HTTP, risposta HTML, errore di rete, riprova, doppio invio e dati analytics. Per verificare la consegna vera usare staging con un nominativo riconoscibile, UTM dedicati e un controllo in posta e nella fonte NØD. I link definitivi delle campagne appartengono al dominio production dopo il rilascio protetto.

La landing mostra il −20% sulla gestione social e sui servizi collegati vicino alla CTA e al modulo fino al 31 dicembre 2026 incluso, ora italiana. L’offerta si nasconde alla scadenza anche con la pagina servita da una cache.
