# 0005 GitHub Actions Deployment

## Stato

Accettata.

## Contesto

Build e deploy devono essere ripetibili.

## Decisione

GitHub Actions esegue Quality Full sulle pull request verso `main` e su richiesta. Il frontend si pubblica da `main` nell’environment `production` con build verificata, metadati SHA e rollback atomico.

## Alternative Considerate

Deploy manuale locale, CI esterna.

## Conseguenze

Maggiore tracciabilità. I secret restano fuori dal repository.
