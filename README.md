# RetroFormatCheck

App Expo/React Native (TypeScript) per verificare la legalità di carte e mazzi Yu-Gi-Oh! nei format amatoriali "retro" della community — **Edison** e **Tengu** al momento, pensata per aggiungerne altri senza toccare la logica dell'app.

Non affiliata con Konami. Yu-Gi-Oh! e i nomi delle carte sono marchi di Konami. I dati dei format sono derivati da [edisonformat.com](https://www.edisonformat.com/) e [tenguformat.com](https://tenguformat.com/) — vedi la sezione [Dati dei format](#dati-dei-format-cosa-è-verificato-e-cosa-va-ricontrollato) più sotto per i dettagli e i crediti.

## Vincoli di progetto

- Zero costi ricorrenti: nessun backend proprio, nessun account/login, nessuna pubblicità.
- Offline-first: dopo la sincronizzazione iniziale del database carte, l'app funziona senza connessione.
- Unica dipendenza di rete a runtime: l'API pubblica e gratuita [YGOPRODeck](https://db.ygoprodeck.com/api-guide/) (`cardinfo.php` / `checkDBVer.php`), usata solo per sincronizzare i metadati generali delle carte in un database SQLite locale (`expo-sqlite`).
- I dati specifici dei format (banlist, card pool, cutoff) sono **statici**, raccolti una volta in fase di sviluppo e impacchettati nell'app (`src/data/formats/*.json`) — zero chiamate di rete per questa parte.

## Architettura

```
app/                          Expo Router (file-based routing)
  _layout.tsx                 Root layout: SQLiteProvider + sync gate
  (tabs)/                     Format | Verifica | Confronto
  format/[formatId]/          Scheda format + card pool browser

src/
  types/                      Tipi condivisi (carta, format, verdetto legalità)
  data/formats/*.json         Un file JSON per format (schema FormatDefinition)
  data/setReleaseDates.json   Date di uscita dei set (per il cutoff data-based)
  db/                         Schema SQLite, sync da YGOPRODeck, query carte
  logic/                      Motore di legalità (puro, testato), parser .ydk
  hooks/, components/         React Context (sync DB, format selezionato), UI

scripts/                      Script di sviluppo (mai eseguiti dall'app)
  fetch-set-release-dates.js  Costruisce setReleaseDates.json da YGOPRODeck
  format-source-data.json     Liste curate (nomi carte) per ogni format
  resolve-format-ids.js       Risolve i nomi in id YGOPRODeck -> src/data/formats/*.json
```

### Aggiungere un nuovo format

1. Aggiungi una voce a `scripts/format-source-data.json` con le liste di nomi (forbidden/limited/semiLimited/ecc.) e i metadati del format.
2. Esegui `npm run resolve-format-ids` per generare `src/data/formats/<id>.json`.
3. Registra il file in `src/data/formats/index.ts` (un import + una riga nell'array `FORMATS`).

Nessun'altra parte dell'app fa riferimento a un format specifico per nome: schermate, motore di legalità e query SQLite lavorano tutte sul tipo generico `FormatDefinition`.

### Motore di legalità

`src/logic/legality.ts` decide lo stato di una carta in un format combinando:
- stato di banlist (`forbidden` / `limited` / `semiLimited` / `unlimited`);
- **esclusioni esplicite** (`exclusions`): carte fuori dal pool nonostante la data di stampa;
- **eccezioni esplicite** (`extraLegalIds`): carte confermate legali nonostante la data di stampa;
- altrimenti, eleggibilità per data: la stampa più vecchia conosciuta della carta (da `card_sets`, incrociata con `setReleaseDates.json`) deve essere `<= legalCutoffDate` del format. I set "Duel Terminal" sono esclusi da `setReleaseDates.json` perché nessuna delle community di questi format retro li considera set legali (vedi nota più sotto).

## Sviluppo locale (Expo Go)

```bash
npm install
npx expo start
```

Scansiona il QR code con l'app Expo Go (Android/iOS). Le modifiche al codice si ricaricano automaticamente, senza ricompilare. Al primo avvio l'app scarica l'intero database carte da YGOPRODeck (una tantum, richiede connessione); gli avvii successivi usano la cache SQLite locale e funzionano offline.

Altri comandi utili:

```bash
npm run typecheck   # tsc --noEmit
npm test            # Jest sulla logica di legalità e sul parser .ydk
```

## Build per test su Google Play

**Opzione A — EAS Build (piano gratuito, ~15 build Android/mese)**

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview   # genera un .apk installabile direttamente
# oppure, per il bundle richiesto da Play Console:
eas build --platform android --profile production # genera un .aab
```

I profili sono già definiti in `eas.json` (`development`, `preview`, `production`).

**Opzione B — build locale a costo zero**

Setup dell'ambiente (una tantum per macchina, non serve Android Studio — bastano gli SDK command-line tools):

```bash
# 1. JDK 17
winget install --id EclipseAdoptium.Temurin.17.JDK -e

# 2. Android SDK command-line tools (~155 MB): scarica lo zip da
#    https://developer.android.com/studio#command-tools ed estrailo in
#    %LOCALAPPDATA%\Android\Sdk\cmdline-tools\latest\  (la cartella "cmdline-tools"
#    dentro lo zip va rinominata/spostata in "latest")

# 3. Variabili d'ambiente permanenti (Pannello di controllo > Variabili d'ambiente, o setx):
#    ANDROID_HOME = %LOCALAPPDATA%\Android\Sdk
#    JAVA_HOME    = C:\Program Files\Eclipse Adoptium\jdk-17.x.x.x-hotspot
#    PATH += %ANDROID_HOME%\platform-tools;%ANDROID_HOME%\cmdline-tools\latest\bin;%JAVA_HOME%\bin
#    (riavvia il terminale dopo averle impostate)

# 4. Licenze + pacchetti SDK richiesti da Expo SDK 54 (compileSdk/targetSdk 36)
sdkmanager --licenses
sdkmanager "platform-tools" "platforms;android-36" "build-tools;36.0.0"
```

Genera il progetto nativo Android (rigenerabile in ogni momento, per questo è escluso da git):

```bash
npx expo prebuild --platform android
```

**Chiave di firma per Google Play (una tantum, da conservare per sempre):** Play Console rifiuta build firmate con la debug keystore di default. Genera la tua chiave di upload **fuori** da `android/` (che viene rigenerata da `prebuild` e non è versionata):

```bash
keytool -genkeypair -v -keystore keystore/retroformatcheck-upload.keystore \
  -alias retroformatcheck-upload -keyalg RSA -keysize 2048 -validity 10000
```

Salva le password generate in `keystore/keystore.properties` (gitignorato, mai committare):

```properties
storeFile=retroformatcheck-upload.keystore
storePassword=...
keyAlias=retroformatcheck-upload
keyPassword=...
```

`android/app/build.gradle` è già configurato per leggere queste credenziali (con fallback sulla debug keystore se il file manca) tramite un blocco `signingConfigs.release` aggiunto a mano dopo il `prebuild`. Un normale `expo prebuild` non lo tocca, ma **`expo prebuild --clean` o la cancellazione manuale di `android/` lo cancellano**: se succede, riapplica queste due modifiche a `android/app/build.gradle` prima di buildare:

```groovy
// subito prima di "android {"
def keystorePropertiesFile = rootProject.file("../keystore/keystore.properties")
def keystoreProperties = new Properties()
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
}
```

```groovy
// dentro signingConfigs {}, accanto a debug {}
release {
    if (keystorePropertiesFile.exists()) {
        storeFile file("${rootProject.projectDir}/../keystore/${keystoreProperties['storeFile']}")
        storePassword keystoreProperties['storePassword']
        keyAlias keystoreProperties['keyAlias']
        keyPassword keystoreProperties['keyPassword']
    } else {
        storeFile file('debug.keystore')
        storePassword 'android'
        keyAlias 'androiddebugkey'
        keyPassword 'android'
    }
}
```

E in `buildTypes { release { ... } }`, cambia `signingConfig signingConfigs.debug` in `signingConfig signingConfigs.release`.

⚠️ **`keystore/retroformatcheck-upload.keystore` e la password non sono recuperabili se persi** (non sono nel repo, di proposito). Perderli significa non poter più pubblicare aggiornamenti sotto lo stesso `applicationId` — falli il backup subito (password manager / cloud privato), fuori da questa cartella di progetto.

Build:

```bash
cd android
./gradlew bundleRelease       # .aab firmato, in android/app/build/outputs/bundle/release — è quello che carichi su Play Console
./gradlew assembleRelease     # .apk firmato, in android/app/build/outputs/apk/release — per side-load rapido sul telefono, senza passare da Play
```

**Caricamento su Play Console:**

1. [play.google.com/console](https://play.google.com/console) → crea l'app (nome, lingua predefinita, gratuita, dichiarazioni su contenuti/privacy — richieste anche per il solo internal testing).
2. Vai su **Test > Test interno (Internal testing)** → **Crea nuova release** → carica `app-release.aab`.
3. Aggiungi te stesso come tester: nella scheda **Tester**, crea una lista email e inserisci il tuo indirizzo Google, poi copia il link di partecipazione al test che Play genera.
4. Apri quel link dal telefono con lo stesso account Google, accetta di diventare tester: l'app diventa installabile da Play Store (a volte serve fino a un'ora prima che compaia).

L'internal testing non richiede review di Google ed è illimitato, a differenza delle build EAS gratuite: è la via corretta per test ripetuti senza costi.

## Dati dei format: cosa è verificato e cosa va ricontrollato

Ogni file in `src/data/formats/*.json` include un campo `verificationNotes` con la provenienza esatta dei dati e i punti di incertezza — vengono mostrati anche nella schermata "Scheda format" dell'app. Riepilogo:

### Edison — confidenza alta, cross-validata su due fonti indipendenti

- Banlist (Forbidden/Limited/Semi-Limited) confrontata programmaticamente tra due fonti: un archivio della banlist ufficiale TCG di marzo 2010 e la lista specifica per Edison di un sito community (`yugiohedison.com`). La pagina banlist di edisonformat.com incorpora la lista come **immagini**, non testo, e non è stata letta via OCR — andrebbe controllata a vista una volta.
- Il confine del card pool (quali carte sono "abbastanza vecchie") usa la data di stampa più vecchia nota per ciascuna carta, esclusi i set Duel Terminal. È stato incrociato carta per carta con il filtro nativo `cardinfo.php?format=edison` di YGOPRODeck stesso (che sembra costruito in collaborazione con/riferendosi a questo stesso format): le 23 carte dove i due metodi non coincidevano sono in `exclusions`, le 2 dove YGOPRODeck le considera legali nonostante la data sono in `extraLegalIds`. Consigliato un controllo a campione su una manciata di queste 25 carte.
- Errata funzionale (35 voci) preso testualmente da `edisonformat.com/rulings/relevant-errata` — alta confidenza.

### Tengu — confidenza alta sulla banlist, pool non cross-validato

- Banlist presa testualmente e per intero da `tenguformat.com/banlist/` (pagina in puro HTML, non immagini). Non è stata incrociata con una seconda fonte indipendente come per Edison: consigliata una rilettura manuale della pagina live prima di affidarcisi per un vero torneo.
- Una voce della lista Forbidden sul sito sorgente è troncata a "Magical" senza seguito (probabile refuso del sito). È stata risolta come "Magical Scientist" per alta plausibilità (carta forbidden in ogni banlist adiacente, e confermata per esteso in una lista candidata fornita separatamente per il controllo incrociato) — ma non confermata visivamente, va ricontrollata.
- Il confine del card pool (cutoff a Generation Force) usa lo stesso meccanismo di Edison (data di stampa + esclusione Duel Terminal), ma **senza** un riferimento autorevole equivalente al filtro `format=edison` di YGOPRODeck per validarlo: `formatlibrary.com/cards?format=tengu-plant`, suggerito come riferimento incrociato, è un'app JavaScript il cui contenuto non è recuperabile da HTML statico. Va considerato "non verificato ai bordi": per un mazzo che dipende da una carta di confine, controllare manualmente su tenguformat.com o formatlibrary.com/formats/tengu.
- Nessuna errata estratta per Tengu: `tenguformat.com/rulings/` è uno strumento di ricerca interattivo senza lista statica (la pagina stessa dichiara che molte delle sue ruling derivano da quelle di Edison, già incluse sopra).

## Test

```bash
npm test
```

I test coprono: il parser `.ydk` (sezioni, commenti, CRLF), il motore di legalità (stati banlist, limiti di copie, esclusioni/eccezioni, carta sconosciuta — incluso il caso "stessa carta, verdetto diverso in due format diversi" richiesto), e alcuni controlli di integrità sui dati JSON dei format effettivamente distribuiti con l'app (incluso un caso reale: "Giant Trunade" è Limited in Edison ma Forbidden in Tengu).

## Scelte fatte in autonomia

- UI in italiano, dato il contesto della richiesta.
- Motore di legalità basato su cutoff-data + `setReleaseDates.json` (costruito una volta da `cardsets.php`, escludendo i set Duel Terminal) invece di un elenco esplicito di set legali per ogni format, per restare generico ed estendibile; le eccezioni puntuali (23+2 carte per Edison, vedi sopra) coprono i casi limite.
- Import `.ydk` letto con `expo-file-system` (nuova API a classi, `File.text()`) perché sugli URI `content://` restituiti da `expo-document-picker` su Android il `fetch()` nativo di React Native non è affidabile.
- Icona/splash screen lasciati ai placeholder generati da Expo: nessun brand specifico richiesto.
