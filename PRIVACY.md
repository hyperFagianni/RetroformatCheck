# Informativa sulla privacy — RetroFormatCheck

Ultimo aggiornamento: 17 agosto 2026

RetroFormatCheck è un'app gratuita per verificare la legalità di carte e mazzi Yu-Gi-Oh! nei format amatoriali "retro" della community (Edison, Tengu). Non è affiliata con Konami.

## Nessuna raccolta di dati personali

RetroFormatCheck **non raccoglie, non memorizza su server propri e non condivide con terzi alcun dato personale**. In particolare:

- Non è richiesta né disponibile alcuna registrazione o login.
- Non sono integrati SDK di analytics, tracciamento, pubblicità o crash reporting.
- L'app non ha un proprio backend: non esiste alcun server di RetroFormatCheck a cui i dati dell'utente vengano inviati.

## Unica connessione di rete: YGOPRODeck

Al primo avvio (e ai successivi aggiornamenti del database carte), l'app scarica i metadati pubblici delle carte Yu-Gi-Oh! dall'API gratuita e pubblica di [YGOPRODeck](https://db.ygoprodeck.com/api-guide/) (`cardinfo.php` / `checkDBVer.php`). Questa chiamata:

- non include alcun dato identificativo dell'utente;
- serve solo a scaricare informazioni pubbliche sulle carte, salvate poi in un database locale (SQLite) sul dispositivo;
- dopo la sincronizzazione iniziale, l'app funziona interamente offline.

L'uso di questa API è soggetto alle condizioni del servizio di YGOPRODeck, non gestito da RetroFormatCheck.

## Import di file .ydk

L'app permette di importare file `.ydk` (liste di carte di un mazzo) scelti dall'utente tramite il selettore di file del sistema operativo. Questi file vengono letti ed elaborati **esclusivamente in locale, sul dispositivo**: non vengono mai caricati su alcun server.

## Dati memorizzati sul dispositivo

Tutti i dati generati dall'uso dell'app (database carte sincronizzato, eventuali mazzi importati) restano esclusivamente nella memoria locale del dispositivo e vengono rimossi disinstallando l'app.

## Minori

L'app non è rivolta specificamente ai minori di 13 anni e non raccoglie consapevolmente dati da bambini, per il semplice fatto che non raccoglie dati da nessun utente.

## Modifiche a questa informativa

Eventuali modifiche a questa informativa saranno pubblicate in questa stessa pagina.

## Contatti

Per domande su questa informativa: laciufola@gmail.com
