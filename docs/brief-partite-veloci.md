# Brief: partite più veloci, gioco più leggero

*Deciso il 06/12/2026. I numeri segnati «da tarare» sono un punto di partenza: si sistemano giocando.*

## L'obiettivo

Partite più frenetiche e un gioco più snello. Si toglie tutto quello che sta fra chi apre il gioco
e il duello (tutorial, dialoghi, camminate), il duello si rifà da capo con un mazzo da 20 carte
tutte diverse e un mana che cresce da solo, e le carte diventano immagini disegnate da te.

Non si aggiunge niente che non serva a questo. Quello che non è nominato qui resta com'è.

---

## 1. Cosa si toglie

| Via | Cosa voleva dire | Al suo posto |
|---|---|---|
| Tutorial | la professoressa Iride che spiega, il duello di prova con Teo | niente: si parte dalla scelta del mazzo |
| Dialoghi | tutte le frasi dei personaggi, prima e dopo i duelli | l'avversario si presenta con nome, titolo e ritratto nella scheda di sfida |
| Movimento del personaggio | camminare nel mondo e nei luoghi, le caselle, gli sprite che si muovono | si sceglie dove andare da un menu (regioni e palestre) |
| Luccichii | le 16 buste nascoste nel mondo, la busta Corona al Faro | niente: senza camminare non si trovano. Le buste si vincono e si comprano |
| Bacheca e Baldo | le sfide del giorno e la bottega stavano «in un posto» | voci di menu, raggiungibili da ogni schermata della regione |
| Energie | carte energia, attaccarle, pagarci attacchi e ritirata | il mana (sezione 4) |
| Aspetti a tema | Notturno, Cristallo, Antico e `asset/aspetti.txt` | una sola versione cromatica (sezione 6) |
| Cornici e `asset/carte.css` | bordi e impaginazione delle carte disegnate dal gioco | le carte sono immagini tue (sezione 5) |

Il codice del mondo a caselle (tessere, sprite che camminano, mappa disegnata a caselle,
personaggi) se ne va con il movimento.

**Le partite salvate di adesso non passano al nuovo gioco** (mazzi da 40, energie, collezione a
copie): al primo avvio il gioco lo dice e si riparte da zero.

---

## 2. Il nuovo percorso

```
Titolo  ──►  Scegli il mazzo  ──►  Scegli la regione  ──►  Regione  ──►  Duello
(Continua,   (3 mazzi iniziali,    (3 regioni +            (palestre,     │
 Nuova,       uno per creatura     il Faro quando          menu)          ▼
 Officina)    iniziale)            si apre)                  ▲        Esito, premi
                                                             └──────────┘
```

- **Titolo**: Continua, Nuova partita, Officina degli asset, Opzioni. Niente nome da scrivere.
- **Scegli il mazzo**: tre mazzi da 20, ognuno costruito attorno a una creatura iniziale con la
  sua linea intera (base, evoluta, suprema):

  | Mazzo | Creatura iniziale | Secondo tipo |
  |---|---|---|
  | Mazzo di Favillo | Favillo → Fiammardo → Fiammagno (brace) | pietra |
  | Mazzo di Muschietto | Muschietto → Muschione → Selvarbo (germoglio) | tuono |
  | Mazzo di Ondina | Ondina → Ondalta → Marosone (marea) | ombra |

  Le 20 carte del mazzo scelto sono la collezione di partenza.
- **Scegli la regione**: una schermata con le regioni come riquadri. Si va in quella che si vuole,
  nell'ordine che si vuole, e si cambia quando si vuole.
- **Regione**: la mappa della regione con le sue palestre; ogni palestra elenca i suoi sfidanti.
  In alto le voci fisse: Mazzi, Album, Bottega, Sfide del giorno, Obiettivi, Opzioni.
- **Duello → esito → di nuovo la regione**, senza passaggi in mezzo. Le buste vinte si aprono
  subito o dopo, dalla Bottega.

---

## 3. Regioni e palestre

Le sei palestre ci sono già (i circoli di adesso, uno per tipo, con due membri e un maestro).
Si raggruppano in tre regioni da due palestre più un campione; il Faro resta la finale.

| Regione | Palestre | Campione |
|---|---|---|
| Isole Ardenti | Fucina (brace), Cava (pietra) | Gaspare (gioca Fiammagno) |
| Isole Verdi | Serra (germoglio), Torre dei Venti (tuono) | Selene (gioca Selvarbo) |
| Isole Scure | Porto (marea), Biblioteca (ombra) | Aurelio (gioca Marosone) |
| **Il Faro** | si apre con i sei sigilli | Nico |

- In ogni palestra si sfidano i due membri e poi il maestro, che dà il sigillo (come adesso).
- Il campione di una regione si sfida con i due sigilli della regione. I campioni sono gli unici
  avversari che giocano le supreme delle iniziali (come i guardiani adesso).
- La mappa di una regione è un'immagine ferma: `asset/regioni/<id>.png`, con le palestre come
  pulsanti sopra. Finché non c'è, il gioco mette uno sfondo semplice coi colori dei tipi.
- I nomi delle regioni sono provvisori: si cambiano in un file.

---

## 4. Il nuovo duello

### Mazzo

- **20 carte, una sola copia di ciascuna.** Niente energie.
- Almeno **4 creature Base** (servono per cominciare).
- Le carte in tutto sono 53 (42 creature e 11 aiuti): un mazzo è circa un terzo della collezione
  completa, quindi costruirlo è una scelta vera.

### Il tavolo

- Una creatura **attiva** e una **panchina da 3 posti** (adesso 5): meno cose da guardare, più
  scontri diretti.
- Si comincia con **5 carte** in mano. Si sceglie l'attiva fra le creature Base in mano, gratis;
  chi non ne ha rimescola e ripesca (come adesso).
- Chi gioca per secondo pesca una carta in più all'inizio.
- Si pesca una carta all'inizio di ogni turno.

### Il mana: cresce da solo ogni turno

- Al tuo primo turno hai **1 mana**, poi **+1 a ogni tuo turno**, fino a un tetto di **8** (da tarare;
  il brief diceva 6, alzato a 8 all'avvio della fase 1).
- A ogni turno il mana si ricarica tutto; quello che non spendi non si accumula.
- Il mana paga tutto: **evocare, evolvere, gli aiuti, gli attacchi e la ritirata.** La scelta di
  ogni turno è fra mettere creature in campo e colpire forte.
- Nessuna carta del mazzo produce mana: ogni carta pescata si gioca.

### Evocare ed evolvere

Ogni creatura ha un **costo** e si può evocare **da sola**, anche un'evoluta o una suprema: va in
panchina (o attiva, se il posto è vuoto). Costi di partenza (da tarare), dai PV di adesso:

| Stadio | Costo |
|---|---|
| Base | 1 fino a 50 PV, 2 da 60 PV in su |
| Evoluta | 3 fino a 80 PV, 4 da 90 PV in su |
| Suprema | 5 fino a 120 PV, 6 da 130 PV in su |
| Leggendaria | 6 |

**Evoluzione scontata**: un'evoluta si può giocare **sopra una creatura della sua linea** già in
campo pagando solo la **differenza** fra i due costi (minimo 1). Esempio: Fiammardo (80 PV, costa 3)
su Favillo (1) costa 2; Fiammagno (130 PV, costa 6) su Fiammardo (3) costa 3.
- I danni che la creatura aveva addosso restano; le condizioni (veleno, sonno…) si tolgono, come adesso.
- **Nessun turno d'attesa**: si può evolvere anche una creatura appena entrata. Il limite è il mana.
- Con una copia sola per carta, così nessuna evoluta resta morta in mano se la sua base è in fondo
  al mazzo.

### Attaccare

- Attacca solo l'attiva, **una volta per turno**, e l'attacco chiude il turno (come adesso).
- Ogni attacco costa mana: le **energie che chiede adesso, meno una** (quindi da 0 a 3). Gli
  attacchi da una energia diventano gratis: si picchia dal primo turno.
- Chi comincia non attacca nel suo primo turno.
- Restano debolezza (danni ×2), resistenza (−20), le quattro condizioni e le monete.
- **Ritirata**: 1 mana, una volta per turno.

### Vincere

> **Cambiato dopo la fase 4** (sezione 16): le carte premio sono tornate, **tre a testa con tutti
> gli sfidanti**, e ogni KO te ne fa prendere una in mano. La tabella qui sotto è la regola di
> prima, che non vale più.

Niente carte premio da mettere da parte: si vince mandando KO un certo numero di creature.

| Avversario | KO per vincere |
|---|---|
| Membro di palestra | 2 |
| Maestro di palestra | 3 |
| Campione di regione, Nico | 4 |

Si vince anche se l'avversario resta senza creature in campo o non può pescare (come adesso).

### Gli effetti che parlavano di energie

| Adesso | Diventa |
|---|---|
| L'attaccante scarta energie (il prezzo dei colpi grossi) | **Sovraccarico**: nel tuo prossimo turno hai tanti mana in meno quante erano le energie |
| Il difensore perde un'energia | l'avversario ha **1 mana in meno** nel suo prossimo turno (con la moneta se c'era) |
| Danno in più per ogni energia oltre il costo | **Potenzia**: puoi spendere mana in più (fino allo stesso massimo), danno in più per ognuno |
| Aiuto *Rete da pesca* (riprendi energie) | **+2 mana** in questo turno |
| Aiuto *Acqua di fonte* (cura tutto, scarta le energie) | cura tutto, con Sovraccarico 2 |
| Aiuto *Pugno di sabbia* (scarta un'energia avversaria) | l'avversario ha **2** mana in meno nel suo prossimo turno (costa 2: con 1 sarebbe stato uno scambio in perdita) |
| Aiuto *Vento nuovo* (rimescola e pesca 7) | rimescola e pesca 5 |
| Aiuto *Bussola* (cerca una Base) | cerca una creatura qualsiasi |

**Gli aiuti costano mana**: comuni 0, non comuni 1, rari 2.

### L'avversario

L'intelligenza del gioco si riscrive per le regole nuove (oggi ragiona su energie da attaccare).
I mazzi di tutti gli avversari si rifanno da 20 carte, una copia ciascuna.

---

## 5. Le carte sono immagini tue

Ogni carta è **un'unica immagine disegnata da te**: sprite, nome, costo, PV, attacchi, tutto.
Il gioco la mostra così com'è e ci aggiunge sopra solo quello che cambia durante il duello.

### La carta vuota

- Formato standard delle carte collezionabili: **63 × 88 mm**, cioè **750 × 1050 px** a 300 dpi
  (proporzione 5:7).
- `asset/modelli/carta-vuota.png`: la carta vuota, con gli angoli arrotondati, pronta da riempire.
- `asset/modelli/carta-vuota-guide.png`: la stessa con il margine di sicurezza (36 px dal bordo:
  il gioco non ci mette niente sopra) e le zone suggerite (nome e costo in alto, illustrazione,
  attacchi, PV e debolezza in basso). Le zone sono un consiglio: dentro il margine impagini come vuoi.
- Si scaricano anche dall'Officina degli asset.

### Nomi e disegni: si parte vuoti, li metti tu

**Il gioco non mette niente nelle cartelle delle carte e dei nomi.**
- `asset/carte/` parte **vuota**: ci sono solo le carte che ci metti tu.
- `asset/nomi.txt` parte **senza nomi**: una riga per carta con l'identificativo e niente dopo
  l'uguale (`favillo =`). Lo riempi tu. Il nome che scrivi lì è quello che il gioco usa nei
  messaggi del duello («… attacca»), nell'album e nei mazzi; conviene che sia lo stesso scritto
  sulla carta. Finché una riga è vuota, i messaggi usano l'identificativo.
- Le carte che non hanno ancora un'immagine si giocano lo stesso con la carta provvisoria (sotto).

### I file

| File | Cosa |
|---|---|
| `asset/carte/<id>.png` | la carta (anche `.webp` o `.jpg`) |
| `asset/carte/<id>-cromatico.png` | la sua versione cromatica (solo creature) |
| `asset/nomi.txt` | i nomi, uno per carta |
| `asset/regioni/<id>.png` | la mappa di una regione |

Gli `<id>` sono in `nomi.txt` e nell'elenco dei valori, qui sotto. `npm run asset` controlla nomi
dei file e misure, come adesso. Le cartelle `creature/`, `aiuti/`, `energie/`, `cornici/`,
`aspetti/` e i file `aspetti.txt` e `carte.css` non servono più.

### L'elenco dei valori

Siccome i numeri li scrivi tu sull'immagine, `npm run asset` genera `asset/VALORI.md` (fuori
dalla cartella delle carte): per ogni identificativo i numeri che il gioco usa davvero (costo, PV,
attacchi con costo, danno ed effetto, debolezza, resistenza, ritirata, rarità). Se un numero
cambia perché lo si tara, l'elenco segna quali carte sono cambiate, così sai quali ridisegnare.

**Conviene disegnare dopo la fase 1** (sotto): è lì che i numeri si fissano. Prima si possono
preparare sprite e impaginazione senza i numeri.

### Durante il duello

Il gioco aggiunge sopra la tua immagine solo: i danni subiti, le condizioni, la scritta
«evolvi a N» quando una carta in mano può evolvere scontata, e un'evidenza sulle carte che puoi
pagare. Lo fa fuori dal margine di sicurezza.

### Finché un'immagine manca

Il gioco usa la **carta vuota** con sopra solo i numeri per giocare (costo, PV, attacchi) e il
nome da `nomi.txt`, se c'è. Niente disegno: così si gioca da subito e le tue carte arrivano una
alla volta.

---

## 6. Una sola versione cromatica

- Ogni creatura ha la sua versione normale e **una cromatica**. Gli aiuti non ne hanno.
- Probabilità invariate rispetto a ieri: **0,3%** per ogni creatura che esce da una busta,
  **garanzia** dopo 99 buste senza cromatici.
- Nell'album, sulle creature di cui hai la cromatica, un interruttore sceglie quale usare.
- Senza `<id>-cromatico.png` il gioco ricolora la carta normale e ci mette il riflesso, come adesso.

---

## 7. Motore grafico: un ritocco leggero

- **Niente lampi**: all'inizio del duello le immagini delle carte del mazzo si caricano e si
  decodificano prima di servire.
- **Animazioni più rapide** (evocazione, attacco, KO tra 150 e 250 ms) e fatte solo di spostamenti
  e dissolvenze, che sul telefono restano fluide.
- **La carta reagisce**: sotto il mouse o il dito si inclina appena; il riflesso della cromatica
  è un solo livello sopra l'immagine.
- **Nitide** sugli schermi ad alta densità; nell'album si caricano solo le carte che si vedono.
- Con «riduci movimento» attivo nel sistema, le animazioni si accorciano.

---

## 8. Collezione, buste, Conchiglie

- **Una copia per carta anche nella collezione**: i doppioni diventano Conchiglie appena escono
  (comune 5, non comune 10, rara 25), e il riepilogo della busta lo dice. Una cromatica si tiene
  sempre.
- **Buste senza energie**, 5 carte: Sorgente e Abisso 3 comuni, 1 non comune, 1 rara; Corona 2
  comuni, 1 non comune, 2 rare. Prezzi invariati (100, 150, 300).
- **Bottega, Sfide del giorno, Obiettivi** restano, come voci di menu.
- **Obiettivi**: si tolgono quelli legati a cose che spariscono (luccichii, duello di prova,
  camminare); «Giro dell'arcipelago» diventa «batti tutti gli sfidanti delle tre regioni».
- Le Conchiglie si guadagnano come adesso (vittorie, sfide, obiettivi).

---

## 9. Cosa resta com'è

- La **Spedizione** (`?modo=spedizione`), l'altro modo di gioco: non si tocca.
- **Officina degli asset**, suoni e musica.
- Le regole delle creature: tipi, debolezze, resistenze, attacchi (cambia solo cosa costano).

---

## 10. Ordine dei lavori

Ogni fase finisce con il gioco giocabile e i test verdi.

1. **Il duello nuovo.** *(Fatta il 06/12/2026.)* Regole (mana, evocazione, evoluzione scontata,
   KO), effetti e aiuti convertiti, mazzi da 20 per i tre iniziali e per tutti gli avversari,
   intelligenza del gioco. Prima di tutto il resto perché fissa i numeri da scrivere sulle carte.
   Decisioni prese strada facendo (sezione 12).
2. **Il percorso corto.** *(Fatta il 06/12/2026.)* Via tutorial, dialoghi, movimento, duello di
   prova e luccichii; titolo → mazzo → regione → palestra → duello; regioni e Faro. Decisioni
   prese strada facendo (sezione 13).
3. **Le carte immagine.** *(Fatta il 06/12/2026.)* Carta vuota e guide in `asset/modelli/`,
   `asset/carte/` e `nomi.txt` che partono vuoti, `VALORI.md`, carta provvisoria, cromatica unica;
   via cornici, temi degli aspetti, `carte.css`, energie dagli asset. I file che hai già in
   `asset/` non li tocco. Decisioni prese strada facendo (sezione 14).
4. **Rifiniture.** *(Fatta il 06/12/2026.)* Buste da 5, doppioni in Conchiglie, obiettivi
   aggiornati, animazioni e ritocchi grafici della sezione 7. Decisioni prese strada facendo
   (sezione 15).

## 11. Da tarare giocando

Tetto del mana (8), costi delle creature e degli attacchi, premi (3; prima i KO per vincere),
posti in panchina (3), quante Conchiglie vale un doppione. Si cambiano tutti da un solo file di numeri.

## 12. Cosa è cambiato strada facendo (fase 1)

- **Tetto del mana a 8** invece di 6.
- **Buste da 8 carte** già adesso (erano 9, con le energie dentro): senza energie quei posti
  sarebbero rimasti vuoti. Le buste da 5 restano per la fase 4.
- **La sfida del giorno «un tipo solo»** è diventata **«senza evoluzioni»**: con mazzi da 20 e
  una copia per carta, un tipo solo dà al massimo 7 creature più 11 aiuti, cioè 18 carte. Non
  si poteva più fare.
- **Le partite salvate con le regole di prima** (energie, mazzi da 40) non si possono continuare:
  il titolo lo dice e si ricomincia.
- **Officina**: via il simbolo «incolore» e la cornice delle carte Energia; la cartella
  `energie/` resta, ma ora sono i simboli dei tipi.
- **Il suono dell'energia** ora suona quando il mana si ricarica o cresce.
- **L'avversario di livello 1** spende il mana come gli viene, senza tenerne per l'attacco: è
  questo che lo distingue dal livello 2 (che lo batte il 71% delle volte). Prima del mana i
  livelli vincevano quasi uguale.
- **Teo**, il duello di prova, gioca senza l'Acqua di fonte (al suo posto Vento nuovo): i mazzi
  iniziali lo battono il 71% delle volte. È un punto da tarare giocando.
- Un duello fra due avversari automatici dura in media 13-16 turni in tutto, cioè 7-8 a testa.

## 13. Cosa è cambiato strada facendo (fase 2)

- **Teo e il primo Nico** (quello dell'Osservatorio) non ci sono più: erano tappe del tutorial.
  Nico si incontra solo in cima al Faro.
- **I campioni sono i tre guardiani di prima**, ognuno nella regione del tipo della sua suprema:
  Gaspare (Fiammagno) alle Isole Ardenti, Selene (Selvarbo) alle Isole Verdi, Aurelio (Marosone)
  alle Isole Scure. Chi parte con Favillo trova nelle Isole Ardenti un campione col suo stesso
  fuoco, evoluto fino in fondo. Mazzi e livelli sono quelli di prima.
- **Il Faro è il quarto riquadro** della scelta della regione: col lucchetto e il motivo («ne hai
  N») finché i sigilli non sono sei. Dentro, la mappa ha un solo pulsante: Nico.
- **Il nome non si scrive più**: nel duello sei «Tu». Con i dialoghi se ne va anche l'opzione
  «Testo» (la velocità delle frasi), che non aveva più niente da regolare.
- **Le musiche restano**, riassegnate: quella del mondo suona nella scelta della regione, quella
  dei circoli dentro una regione, quella del Faro al Faro. Se ne vanno quella dell'Osservatorio e
  i suoni dei passi contro un muro, delle porte e delle lettere che scorrono.
- **I salvataggi della fase 1 si continuano**: la partita perde posizione, nome e luccichii
  trovati, tiene carte, mazzi, vittorie, sigilli e Conchiglie, e riparte dalla scelta della regione.
- **«Apri più tardi»**: davanti alla busta chiusa un pulsante manda in Bottega quelle che restano.
- **I ritratti** senza file sono il mezzo busto a pixel di prima, disegnato dal codice: gli sprite
  che camminavano non ci sono più, i volti servivano ancora.
- **Officina**: via le cartelle dei personaggi, delle tessere e del mondo; c'è `regioni/`
  (1200×900), con il modello da scaricare anche con i pulsanti segnati.
- **Obiettivi**: via «Cinque luccichii»; «Giro dell'arcipelago» chiede gli sfidanti delle tre
  regioni, campioni compresi.
- **La curva di difficoltà** non controlla più Teo ma i membri delle palestre: in media si battono
  circa tre volte su quattro, il più duro (Gemma) il 58%.
- **Due correzioni trovate provando**: arrendersi durante la presentazione o la preparazione del
  campo ora chiude davvero il duello (prima restava fermo lì); Esc chiude schede e menu come B.

## 14. Cosa è cambiato strada facendo (fase 3)

- **Le carte sono 5:7 dappertutto**, anche piccole (mano, album, editor dei mazzi, buste): la
  forma della carta vuota. Perché la mano del duello non diventi più alta, le carte in mano sono
  più strette di un settimo: sul telefono la mano occupa la stessa altezza di prima.
- **Sul campo del duello si vede la zona dell'illustrazione**, ritagliata dalla tua carta e
  allargata quanto basta a riempire il riquadro (nelle miniature quadrate perde un po' ai lati).
  È l'unica delle zone delle guide che conta davvero; le altre sono un consiglio.
- **La carta provvisoria** ha la zona dell'illustrazione vuota, col simbolo del tipo appena
  accennato (gli aiuti nemmeno quello): il tipo decide debolezze e resistenze, ma un disegno del
  gioco no, i disegni sono tuoi.
- **I segni del gioco stanno a cavallo del bordo**: il numero di copie, «nuova!», il segno ✦ della
  cromatica (in basso a sinistra) e l'etichetta «Attiva/Panchina» della preparazione. La luce
  sulle carte che puoi pagare è sotto la carta. Danni e condizioni stanno sulle creature in
  campo, che mostrano il ritaglio e non la carta.
- **La cromatica senza file** ricolora tutta la carta, non solo l'illustrazione: dove sta il
  disegno lo decidi tu, quindi ricolorare una zona sola rischierebbe di prendere i numeri.
- **I salvataggi con i temi** (Notturno, Cristallo, Antico) si continuano: un tema cromatico
  diventa la cromatica (le copie si sommano), un tema senza cromatica sparisce, e una scelta
  dell'album resta solo se è ancora buona. L'obiettivo «aspetto alternativo» se ne va con i temi.
- **Nei messaggi, senza un nome in `nomi.txt`, c'è l'identificativo così com'è**, minuscolo
  («favillo attacca»). La Spedizione tiene i nomi del codice.
- **`VALORI.md` si fida delle immagini che trova la prima volta**: una carta che il file non
  conosceva ancora prende la data della sua immagine più vecchia, così le carte già disegnate non
  finiscono tutte in «Da ridisegnare» al primo giro (né se il file si cancella).
- **Le cartelle di prima non entrano nella build** e l'Officina non le mostra; `npm run asset` le
  segnala una volta per cartella. I file restano dove sono.
- **Dall'Officina** ogni carta ha due download: la carta vuota, già col nome della carta, e quella
  con le guide, che si chiama `carta-vuota-guide.png` perché non va nella cartella.

## 15. Cosa è cambiato strada facendo (fase 4)

- **Una copia per carta anche nei salvataggi di prima**: chi aveva più copie di una carta, al
  primo avvio le vede diventare Conchiglie (stessi valori dei doppioni: comune 5, non comune 10,
  rara 25), e il titolo lo dice una volta: il salvataggio convertito si riscrive subito, così chi
  chiude senza giocare non rivede l'avviso. Le copie cromatiche non contano (prima finivano anche
  nella collezione, ma una cromatica si tiene sempre). Caricando un salvataggio di prima da file,
  lo dice il messaggio «Partita caricata». Le Conchiglie della conversione contano come
  guadagnate, quindi possono completare l'obiettivo «Tesoretto». Il numero di copie sparisce da
  album, editor e buste: una carta o ce l'hai o no («nel mazzo» nell'editor). I valori stanno in
  `VALORE_DOPPIONE` (`avventura/economia.ts`).
- **La cromatica garantita trova sempre una creatura**: con cinque carte una busta Abisso può
  uscire di soli aiuti (circa 3 su 1000). Se è la busta della garanzia, la sua ultima carta
  diventa una creatura rara della stessa serie; le altre buste non cambiano.
- **Nel riepilogo della busta** i doppioni sono sbiaditi, con il «+N» delle Conchiglie che
  valgono; quando la carta si gira lo dice subito («Già tua · +5 Conchiglie»).
- **Nell'album le immagini si scaricano quando stanno per vedersi** (`loading="lazy"`); nel duello
  mai: lì devono essere già pronte.
- **Le carte del duello si preparano durante la presentazione**: quelle dei due mazzi (la tua
  cromatica compresa) si scaricano e si decodificano mentre scorrono il «VS» e la moneta, e il
  tavolo si scopre quando sono pronte. Con un file lento si parte comunque dopo 2,5 secondi;
  arrendersi o uscire non aspetta. A fine duello le immagini si lasciano andare.
- **Le animazioni** durano: evocazione 220 ms più 200 di arrivo, attacco 240, colpo 200 (250 sul
  punto debole), KO 250, evoluzione 240 più 250 di luce, pesca 240. Fatte solo di spostamenti e
  dissolvenze: il lampo bianco del colpo, il grigio del KO e il bagliore dell'evoluzione erano
  `filter`, che il telefono ridisegna a ogni fotogramma; ora il colpo è un attimo di trasparenza e
  la luce dell'evoluzione è un livello chiaro sopra la creatura. Le durate dei passi (quanto resta
  in vista una mossa) non cambiano: quelle le decide il ritmo nelle opzioni, e un tocco le salta.
- **Con «riduci movimento»** le animazioni del duello durano la metà e restano solo le
  dissolvenze; quelle che sono solo movimento (il volo delle carte, lo slancio, la scossa) e
  l'inclinazione delle carte non ci sono; le luci che pulsano si fermano.
- **La carta si inclina come se la premessi** nel punto in cui la tocchi (al massimo 7 gradi), e
  il riflesso della cromatica smette di scorrere e si mette sotto il puntatore. Col dito vale
  finché lo tieni giù; nel duello, mentre trascini una carta, no.
- **Nitide**: le carte sono immagini da 750 px, che bastano anche a tre volte la densità. Lo
  sfondo di ripiego delle regioni era disegnato a 600×450 e sugli schermi ad alta densità si
  allargava quattro volte: ora si disegna largo quanto lo schermo in pixel veri (fino a 1600), in
  JPEG perché è tutto opaco e un PNG così grande si codificava in un tempo che si vedeva.
- **Correzioni della fase 3** venute dalla revisione:
  - `VALORI.md` ricorda il giorno **e l'ora** del cambio: un'immagine salvata la mattina con i
    valori cambiati il pomeriggio va ridisegnata. Le carte che il file non conosceva ancora
    prendono «valori di partenza» (`mai`), che nessuna immagine può precedere: al primo giro
    nessuna carta già disegnata finisce in «Da ridisegnare». I file col solo giorno si leggono
    ancora.
  - La carta con le guide è un livello **trasparente** da mettere sopra il disegno (fascia rossa
    fuori dal margine, zone appena velate), non una carta opaca da cui ripartire.
  - I segni del gioco stanno **sulla linea del margine di sicurezza**: «nuova!» sopra, ✦ sotto,
    l'etichetta «Attiva/Panchina» sotto. Nel duello il ✦ non c'è: sopra le carte il duello mette
    solo quello che cambia mentre si gioca, e in mano per stare fuori dal margine il segno sarebbe
    dovuto uscire dalla mano, che lo tagliava.
  - La carta con un'immagine non ha più bordo né fondo, e ha gli angoli della carta vuota.

## 16. Dopo la fase 4: le carte premio

Richiesta dopo aver provato la fase 4: «Carte premio rimettiamole, 3 e ogni KO ti dà una carta».
Le carte e le evoluzioni non cambiano qui: sono una riprogettazione a parte, ancora da decidere.

**Cosa cambia**

- Subito dopo le mani iniziali (prima delle carte in più dei rimescolamenti e di chi gioca per
  secondo) ognuno mette da parte, coperte, le prime **3 carte** del suo mazzo: i **premi**. Sono
  tre con tutti: membri, maestri, campioni e Nico. Il numero sta in `PREMI` (`duello/regole.ts`).
- Ogni creatura avversaria che va KO ti fa prendere **un premio in mano**: anche se è caduta per
  il veleno, per un colpo alla panchina o per un colpo che si è data da sola. Due KO nello stesso
  colpo valgono due premi.
- **Vinci quando prendi l'ultimo.** Restano le altre due vittorie: l'avversario senza creature in
  campo, o senza carte da pescare.
- I premi non si pescano e nessun aiuto li cerca: di 20 carte se ne pescano **17**.
- I KO per vincere di ogni avversario (2 coi membri, 3 coi maestri, 4 coi campioni e con Nico)
  non ci sono più: né nei dati degli sfidanti, né nelle schede della regione, né nella
  presentazione del duello, che ora dice «3 premi a testa: uno per ogni KO».
- **Sul tavolo** i pallini dei KO sono diventati i premi: tre dorsi piccoli sotto il mana, di
  qua e di là. Quando ne prendi uno, il dorso più a destra vola in mano come una carta pescata
  (stessa durata, 240 ms) e il suo posto resta segnato da un contorno tratteggiato, così si vede
  quanti ne mancano senza che gli altri si spostino.
- **L'avversario automatico** conta i premi invece dei KO: non usa un attacco che, mandando KO una
  sua creatura, regala all'altro l'ultimo premio.

**Perché così.** È la regola chiesta: un KO non è più solo un punto, è anche una carta in più, e
per vincere serve la stessa cosa con tutti. La difficoltà degli sfidanti resta nei mazzi e nel
livello dell'avversario automatico.

**Il bilanciamento.** I tre mazzi iniziali giocati dall'avversario automatico di livello 2 contro
ogni sfidante, con gli stessi semi del test «la curva di difficoltà» (12 duelli per mazzo e
sfidante, 792 in tutto; fra parentesi con 40, 2.640 in tutto):

| | Prima (2, 3 o 4 KO) | Con i premi |
|---|---|---|
| Membri (livello 1), media | 76% (75%) | 72% (71%) |
| Il membro più duro | Gemma 61% | Lia 58% |
| Maestri (livello 2), media | 56% (53%) | 50% (52%) |
| Campioni e Nico (livello 3), media | 41% (44%) | 40% (44%) |
| Turni per duello, in tutto | 14,0 (13,7) | 14,8 (14,7) |
| Finiti a mazzo vuoto | 21 su 792 (38 su 2.640) | 181 su 792 (498 su 2.640) |

Le soglie del test passano senza toccare né loro né i mazzi: i membri restano sopra il 65% in
media e nessuno sotto il 45%, nessuno sfidante è un muro o una passeggiata. Le sfide del giorno
si fanno più strette (avversario di livello 3, primi dodici sfidanti, 540 duelli): delle vittorie,
quelle entro 8 turni passano dall'87% al 62%, quelle senza perdere creature dal 41% al 25%. I loro
premi in Conchiglie non sono cambiati.

**Da guardare: il mazzo vuoto.** Con 17 carte da pescare quasi un duello su cinque finisce perché
qualcuno non può più pescare (prima fra l'1 e il 3%). Succede verso il turno 17-20, cioè 8-10 a
testa: una pescata a turno più quelle degli aiuti e delle ricerche bastano a finire 17 carte. Quasi
sempre i duelli erano vicini alla fine (in 395 dei 498 a qualcuno mancava un premio solo; in 204 a
tutti e due), e capita più coi membri (26% dei duelli) che coi maestri (13%) e coi campioni e Nico (7%),
perché coi membri prima bastavano 2 KO. Chi lo perde è diviso a metà (247 il giocatore, 251
l'avversario). Non si è corretto qui: dipende da quante carte ha un mazzo, che è proprio una delle
decisioni aperte della riprogettazione.

**Le correzioni della revisione (stesso giorno).**

- I premi si mettevano da parte DOPO le carte in più: un mazzo con meno carte del necessario
  restava con meno di tre premi (con una Base sola, nessuno) e si vinceva senza fare KO. Ora si
  mettono da parte prima, un mazzo con meno di 8 carte (5 in mano e 3 premi) non comincia il
  duello, e si vince quando si sono **presi** tre premi (`premiPresi`), non quando l'array è vuoto.
- L'avversario automatico conta anche il KO del veleno a fine turno fra i premi che regala, e
  quando il veleno sta per dare all'altro l'ultimo premio si ritira, quali che siano i PV di chi
  entra (prima ne voleva più di 40, e restava ad aspettare il veleno). Il livello 1 continua a non
  ritirarsi mai.
- L'avversario automatico vede anche i premi presi con un colpo solo (l'attiva e la panchina) e la
  vittoria per campo vuoto.

Il bilanciamento sugli stessi semi: membri 67% (68% su 2.640), maestri 49% (49%), campioni e Nico
42% (46%); il membro più duro è Rocco col 56%; mazzo vuoto 163 su 792 (460 su 2.640). Lo
spostamento viene dall'ordine dei premi, che cambia QUALI carte del mazzo mescolato finiscono nei
premi e quali in mano a chi gioca per secondo, quindi cambia i singoli duelli di questi semi: le
correzioni dell'avversario da sole lasciano tutto dov'era (72%, 51%, 40%). Su altri 2.640 duelli
(semi spostati di 5.000) l'ordine vecchio e quello nuovo danno lo stesso: membri 69% e 70%, maestri
50% e 49%, campioni e Nico 40% e 42%.
