# Brief: il gameplay nuovo e la Scalata

*08/12/2026. Viene dopo il brief delle partite veloci (`brief-partite-veloci.md`) e quello delle
vie (`brief-evoluzioni-a-vie.md`), che restano validi per tutto quello che qui non cambia.*

## L'obiettivo

Tre cose, in quest'ordine:

1. **Più giocate in ogni turno.** Gli attacchi diventano gratis e il mana serve solo a crescere:
   evocare, evolvere, giocare aiuti, ritirarsi. Ogni turno diventa «come spendo il mana, poi
   attacco».
2. **Più profondità.** Ogni tipo ha tre creature con un ritmo diverso: una forte subito, una a
   metà partita, una alla fine. Le creature che non si evolvono hanno un **Risveglio**: restano loro, più forti e con
   un'abilità. A metà duello arriva un evento casuale, annunciato prima. Alcune carte premiano le creature dello
   stesso tipo.
3. **Un motivo per rigiocare.** Oggi l'avventura finisce con Nico. La **Scalata** è una modalità
   a run che non viene mai uguale; **Quote**, **Maestria** e **diario** sono quello che resta anche
   quando perdi; la **Seconda traversata** rimette in gioco l'avventura, più dura.

## Le decisioni

| Cosa | Deciso |
|---|---|
| Attacchi | **gratis**; uno per turno con l'attiva, e chiude il turno; chi comincia non attacca nel suo primo turno |
| Preparazione | l'attiva **e una base in panchina** (fino a 3 prima del 14/12/2026), gratis e coperte; si scoprono insieme a quelle dell'avversario |
| Chi gioca per secondo | al suo primo turno ha **2 mana** invece di 1, una volta sola; la sua carta in più si pesca dopo la preparazione |
| Mazzo | almeno **4 basi** (erano 6) |
| Creature | per ogni tipo **tre**: una **solo base** (forte subito, col **Risveglio**), una con **un'evoluzione**, una con **due** |
| Risveglio (la «mega») | la creatura **resta lei**: più PV, la stessa mossa ma più forte, e un'**abilità passiva** |
| Eventi | **Luna piena, Burrasca, Arsura, Stelle cadenti**: uno per duello, a caso, **annunciato** alla fine del turno 2 e in vigore dalla fine del turno 4 |
| Ruoli | **per famiglia**: la bestia è la solo base, lo spirito ha un'evoluzione, l'umanoide due (§4.2) |
| Abilità | le sei della tabella del §4.4, da tarare |
| In più | **sinergie di tipo**; un **livello 3** più bravo |
| Rigiocare | **Scalata** (si apre dopo il primo campione), **Quote**, **Maestria**, **Seconda traversata** |
| Scalata | **boss e miniboss rimescolati** a ogni run nuova; **nessun evento fisso** per isola: gli eventi restano quelli casuali di ogni duello |
| Seconda traversata | maestri e campioni **restano al loro posto** |

Restano come sono, perché sono scelte tue: 20 carte con una copia ciascuna, sconfitta a mazzo
vuoto, 3 premi, evoluzione 2 / 4 / 6, niente monete, vie senza sasso-carta-forbice, leggendarie
senza limite.

---

## 1. Il mana paga la crescita, non il colpo

- Il mana paga **evocare, evolvere, gli aiuti e la ritirata**. Gli attacchi non costano niente.
- Il resto non cambia:
  - un attacco per turno, solo con l'attiva, e l'attacco chiude il turno;
  - chi comincia non attacca nel suo primo turno;
  - la ritirata costa 1 mana, una volta per turno;
  - il mana è 1 al primo turno, cresce di uno a ogni turno, fino a 8. Una sola eccezione: chi
    gioca per secondo, al suo primo turno, ne ha 2 (§9).
- Dalle carte e dal campo sparisce il costo dell'attacco.

**Due effetti cambiano**, perché parlavano del costo dell'attacco:

| Effetto | Prima | Adesso |
|---|---|---|
| Carica (Aggro) | l'attacco costa 1 mana in meno se la creatura è entrata o si è evoluta in questo turno | **+20 danni** se la creatura è entrata o si è evoluta in questo turno |
| Peso (Control) | il prossimo attacco avversario costa 1 mana in più | nel suo prossimo turno l'avversario paga **1 mana in più per ogni evoluzione** |

Il Peso conta le **azioni** di evoluzione: il salto alla fase 2 (6 mana) è una sola, e paga 1 in
più, non 2. Anche il Risveglio è un'evoluzione, per il Peso come per la Carica (§4.4).

**Gli altri effetti sul mana:**
- Gelo, Sovraccarico, Pugno di sabbia e Acqua di fonte tolgono ancora mana: adesso rallentano la
  crescita invece del colpo.
- La regola «niente catene» vale anche per il Peso nuovo.
- Il Tamburo resta così.
- La Rete da pesca (2 mana in più, ma non per evolvere) resta così. Se le misure dicono che non
  serve più a niente, si cambia.

**L'ordine dei danni** resta quello del brief delle vie (§5), con i bonus nuovi al loro posto:
1. il danno scritto, più i bonus: quello dell'effetto della mossa (Furia, Grazia, Sovraccarico),
   la Carica e, dalle fasi dopo, Focolare, Branco, ninnoli e stelle. I bonus che non vengono
   dalla mossa, tutti insieme, fanno al massimo **+40**;
2. il Tramonto, poi il Tamburo;
3. il ×2 della debolezza;
4. le riduzioni, Roccia madre compresa, con il tetto di 30;
5. se chi attacca è confuso, la metà;
6. il minimo di 10.

Riduzioni e minimo valgono solo per gli attacchi: veleno, Burrasca e Piove su di te fanno sempre
10.

**I danni si ritarano.** Prima un attacco che costava poco faceva meno danni proprio perché
costava poco; adesso costano tutti uguale. La tabella degli attacchi (`ATTACCHI_FORME` in
`numeri.ts`) perde la colonna del mana e riparte dai danni di oggi. Le misure (sezione 9) dicono
dove spostarli. In fase 1 si toccano solo quanto serve a tenere verdi le soglie: la ritaratura
vera la fa la fase 2, che rifà i numeri per ruolo.

## 2. La preparazione: la panchina gratis

- Prima si pescano le 5 carte, con i rimescolamenti di adesso.
- Poi ognuno sceglie **l'attiva e una base** per la panchina, **coperte** (fino al 14/12/2026 erano
  fino a 3: vedi in fondo). Le leggendarie no: non sono basi.
- Quando tutti e due sono pronti, le carte si girano **insieme**.
- Le carte in più si pescano **dopo** la preparazione, non prima: quella di chi gioca per secondo
  e quelle che si guadagnano quando l'avversario rimescola. Così nessuno sceglie la panchina
  gratis fra più carte dell'altro.
- L'IA sceglie le sue **senza guardare le tue**. Un test lo verifica: sceglie le stesse carte,
  qualunque cosa abbia scelto tu.
- **A video:** trascini (o tocchi) l'attiva e le basi nei posti coperti e premi «Pronto». Poi una
  breve animazione le gira tutte insieme.

Quasi sempre conviene mettere giù tutte le basi che hai, perché così le evochi gratis invece di
pagarle dopo. È voluto: i primi turni diventano subito turni di scelte, non di posa.

## 3. Il mazzo: almeno 4 basi

| Basi nel mazzo | Mano con almeno una base | Si rimescola |
|---|---|---|
| 4 | 72% | 28% |
| 5 | 81% | 19% |
| 6 | 87% | 13% |
| 7 | 92% | 8% |
| 8 | 95% | 5% |

Il rimescolamento resta com'è: chi rimescola ripesca, e l'avversario pesca una carta in più per
ogni volta, dopo la preparazione (§2).

Con 4 basi il rischio è tuo:
- una mano su quattro va rimescolata;
- se in campo hai una creatura sola e va KO, hai perso.

L'editor lo dice accanto alla regola, e consiglia **7–8 basi**.

## 4. Tre creature per tipo

### 4.1 I tre ruoli

| Ruolo | Forme | Evocarla costa | Come gioca |
|---|---|---|---|
| **Due evoluzioni** | base, 3 forme di fase 1 (una per via), 3 di fase 2 | 1 | debole all'inizio, la più forte alla fine |
| **Una evoluzione** | base e 3 forme di fase 1 | 2 | discreta subito, forte a metà partita: la sua fase 1 sta fra la fase 1 e la fase 2 delle altre |
| **Solo base** | base e la sua forma risvegliata | 3 | forte subito; il Risveglio la tiene forte fino in fondo |

- **Evocare.** Il costo dipende dal ruolo, non più dai PV (prima era 1 fino a 60 PV, 2 da 70 in
  su).
- **La leggendaria** resta a 6, non si evolve e non si risveglia.
- **Evolvere** costa come adesso: 2 per la fase 1, altri 4 per la fase 2, 6 col salto.
- **Il Risveglio** costa 2, come il passo alla fase 1, e si apre dal tuo 5° turno: l'hai scelto tu
  l'08/12, dopo le misure del passo B della fase 2 (§13). All'inizio costava 4, come il passo alla
  fase 2, e si faceva da subito.
- **Se la bestia esce troppo forte.** Con la panchina gratis i suoi 3 mana non li paga più. Se le
  misure dei ruoli (fase 2) la danno troppo forte, le leve sono, in quest'ordine:
  - il Risveglio a 5–6 mana, oppure non prima del tuo 5° turno;
  - la fase 2 dell'umanoide nettamente sopra la forma risvegliata.

  Nel passo B della fase 2 è servita la prima, nella seconda forma, insieme a due numeri che la
  leva non nominava: il prezzo del Risveglio sceso a 2 (fissato poi da te, sopra) e il danno della
  bestia sceso da 50 a 40, dentro la sua fascia del §4.3 (§13).

  La preparazione resta gratis com'è: un limite (gratis solo le basi da 1, oppure 3 mana di basi
  in tutto) l'hai escluso tu, il 08/12.

### 4.2 Chi fa cosa

**La regola: il ruolo segue la famiglia.** La direzione artistica (`arte-creature.md`, §7) divide
già ogni tipo in una bestia, uno spirito e un umanoide. Ognuna ha un ruolo:
- la **bestia** è forte subito e resta lei: è la «solo base», col Risveglio;
- lo **spirito** cresce una volta;
- l'**umanoide** cresce due volte, come un eroe.

Così il ritmo di una creatura si riconosce dal disegno, e le tre iniziali diventano tre modi di
giocare: chi sceglie Favillo prende un eroe che cresce, chi sceglie Muschietto una bestia forte
subito, chi sceglie Ondina uno spirito che arriva a metà partita.

| Tipo | Umanoide: due evoluzioni | Spirito: una evoluzione | Bestia: solo base, col Risveglio |
|---|---|---|---|
| Brace | favillo | cenerino | tizzone |
| Germoglio | felcina | ghiandino | muschietto |
| Pietra | ciottolo | basaltino | grevo |
| Tuono | scattino | volticchio | nembino |
| Marea | medusella | ondina | corallina |
| Ombra | penombra | nebbiolo | fosco |

### 4.3 I numeri, da tarare

| Ruolo | Forma | PV | Danni (senza bonus) |
|---|---|---|---|
| Due evoluzioni | base | 50–60 | 10–20 |
| | fase 1 | come dopo la fase 1: Aggro 80–110, Control 130–160, Utility 110–140 | come oggi |
| | fase 2 | come dopo la fase 1: Aggro 140–170, Control 190–230, Utility 180–210 | come oggi |
| Una evoluzione | base | 70–80 | 20–30 |
| | fase 1 | Aggro 110–140, Control 160–190, Utility 130–160 | a metà fra la fase 1 e la fase 2 di oggi |
| Solo base | base | 100–120 | 40–50 |
| | risvegliata | quelli della base più 70 | quelli della base più 40 |
| Leggendaria | | 180–200, come oggi | 100–120 più il Sovraccarico, come oggi |

Le vie, le fasce e i colpi per KO del brief delle vie (§4) valgono per le forme che restano, con
una differenza: dalla fase 1 l'Utility ha 10 PV in più in tutte e due le fasi (§12, passo B-bis).
Come adesso, tutti i numeri stanno in `numeri.ts`.

### 4.4 Il Risveglio

- **Come si fa.** Come un'evoluzione: tocchi la creatura e scegli **Evolvi**. Nel foglio c'è la
  forma risvegliata, unica scelta: niente vie.
- **La creatura resta lei.** Ha lo stesso tipo, la stessa debolezza e la stessa resistenza. Il suo
  attacco è lo stesso, con lo stesso nome e lo stesso effetto, ma fa più danni. Ha anche più PV.
- **Danni e condizioni.** Come in ogni evoluzione, i danni restano e le condizioni si tolgono.
- **Conta come un'evoluzione** per la Carica (+20 nel turno del Risveglio), per il Peso (+1 mana,
  come ogni evoluzione) e per la Rete da pesca (il suo mana non paga il Risveglio). Non ha una
  via, quindi non entra nei conti delle vie.
- **La Regressione non la tocca.** Con gli attacchi gratis la Regressione non costa niente: se
  togliesse un Risveglio pagato, si potrebbe ripeterla ogni due turni.
- **Quando e quanto.** Costa 2 mana e si apre dal tuo 5° turno (§4.1): il turno 9 per chi
  comincia, il 10 per chi gioca per secondo. Prima non si fa, nemmeno col mana.
- **L'abilità passiva.** In più la forma risvegliata ha un'abilità passiva, che vale finché è in campo,
  **anche in panchina**. Sulla carta è una riga sotto l'attacco.

| Risvegliata | Abilità | Cosa fa |
|---|---|---|
| tizzone | Focolare | le tue creature Brace fanno 10 danni in più |
| muschietto | Fotosintesi | alla fine del tuo turno ognuna delle tue creature Germoglio recupera 10 PV |
| grevo | Roccia madre | le tue creature Pietra subiscono 10 danni in meno dagli attacchi (dentro il tetto di 30) |
| nembino | Piove su di te | alla fine di ogni tuo turno l'attiva avversaria prende 10 danni |
| corallina | Pesciolini pulitori | le tue creature Marea non prendono condizioni |
| fosco | Ombra qualsiasi | le tue creature Ombra non hanno debolezza |

Ogni abilità viene dalla descrizione della creatura. Quelle che parlano del tipo valgono anche per
la forma risvegliata stessa. Fotosintesi non conta come la cura del turno: non blocca una
Borraccia, e una Borraccia non blocca lei.

**Il nome.** Nel gioco si chiama **Risveglio**: «Tizzone si risveglia». «Megaevoluzione» è il nome
di una meccanica dei Pokémon, e un nome tuo tiene il gioco originale.

### 4.5 Le forme che restano e quelle che spariscono

- **Quante.** Le forme evolute passano da **108 a 54**, più **6 forme risvegliate**: 60 in tutto.
- **Quali spariscono.** Tutte le forme delle sei «solo base» (36) e le fasi 2 delle sei «una
  evoluzione» (18).
- **I tuoi disegni restano tutti**: sono della linea di Favillo, che resta intera. Se ci hai scritto
  i numeri di `VALORI.md`, come chiede la guida, dalla fase 1 non tornano più (l'attacco non ha più
  un costo): il LEGGIMI li segnala da ridisegnare. Conviene ritoccarli dopo la fase 2, che cambia
  anche PV e danni.
- **Sei forme col tuo nome spariscono dall'avventura**: tizzonante, muschione, grevone, nembone,
  scogliera, foscuro. Spariscono anche selvarbo e marosone, che un nome non ce l'hanno.
  - Ogni linea ha un'evoluta di prima col tuo nome, quindi qualunque base diventi «solo base» ne
    perde una.
  - Restano però creature della **Spedizione**, che prende i nomi dallo stesso `nomi.txt`: le loro
    righe sono ancora buone. Il gioco non riscrive mai il file, e il LEGGIMI le nomina a parte,
    «vanno bene così», non fra quelle da sistemare (corretto dopo la revisione del passo A: prima
    diceva «non più usate», che non era vero).
  - Se vuoi, quel nome lo dai alla forma risvegliata. Ha la sua riga (per esempio
    `tizzone-risveglio`), e finché è vuota si chiama come la base.
- **Il disegno della forma risvegliata.** Può avere il suo (`asset/carte/tizzone-risveglio.svg`);
  finché non c'è, usa quello della base con una cornice sua.
- **I salvataggi vecchi vanno protetti.** La conversione dei salvataggi di prima (`convertiForme`
  e `RARITA_DI_PRIMA` in `src/avventura/partita.ts`) cerca in `FORME` la linea delle 21 evolute di
  prima, e 8 di quelle spariscono. Senza correzione un salvataggio non ancora convertito, o
  esportato prima del 06/12, non si aprirebbe più, e «Nuova partita» ci scriverebbe sopra. Nella
  fase 2 la linea si ricava da `ID_DI_PRIMA` (è il prefisso della chiave), e un test apre un
  salvataggio con tutti e 8 quegli id.
- **Obiettivi e sfide** che parlano di fasi e vie restano validi; se ne aggiunge uno per il primo
  Risveglio.

## 5. Gli eventi

- **Quale.** Uno per duello fra i quattro, tutti con la stessa probabilità. Lo sceglie un seme
  **derivato** da quello del duello: stesso seme, stesso evento, e i mescolamenti di oggi non
  cambiano. Finché non è annunciato, non sta nella parte dello stato che l'IA legge.
- **Quando.** Si annuncia **alla fine del turno 2**, cioè alla fine del 1° giro. Arriva **alla
  fine del turno 4**, cioè alla fine del 2° giro, e vale dal 3° giro fino alla fine, per tutti e
  due.
- **Col Tramonto.** Dall'8° giro i due si sommano.
- **Niente eventi fissi**: né per isola, né per sfidante, né nella Scalata.

| Evento | Cosa fa |
|---|---|
| **Luna piena** | 1 mana in più a ogni turno, per tutti e due. Si aggiunge dopo le penalità (Gelo, Peso…) e arriva fino a 9; il massimo normale resta 8. A video, una gemma in più |
| **Burrasca** | la ritirata è gratis, ma sempre una per turno (Radici e Sonno la bloccano ancora); alla fine di ogni turno l'attiva di chi ha giocato prende 10 danni |
| **Arsura** | niente cure: Rigenera e Fotosintesi non tolgono danni, Borraccia e Acqua di fonte non si giocano (a video sono spente). Le Erbe funzionano, perché tolgono condizioni. Quando una creatura regredisce, i danni restano dentro i suoi PV come sempre: non è una cura, evita un KO senza attacco |
| **Stelle cadenti** | chi subisce un KO nel suo prossimo turno ha 1 mana in più, fino a 9; uno solo per turno, anche dopo due KO. Niente carta: è una scelta dell'utente dell'08/12, dopo le misure del passo A della fase 3 (§14), dove con una carta per KO fino a tre duelli su dieci fra le coppie di vie finivano a mazzo vuoto |

**La fine del turno** ha un ordine fisso, e le previsioni dell'IA usano lo stesso:
1. Fotosintesi;
2. veleno;
3. Burrasca;
4. Piove su di te;
5. risveglio dal sonno;
6. KO e premi;
7. Stelle cadenti;
8. annuncio o arrivo dell'evento.

Se le ultime creature di tutti e due cadono insieme, è pareggio, come adesso.

**A video:**
- all'annuncio, una scritta («Alla fine del prossimo giro: Luna piena») e il segno dell'evento
  accanto all'indicatore del giro;
- il segno, se lo tocchi, spiega cosa fa l'evento;
- alla fine del turno 4, una seconda scritta («Arriva la Luna piena»);
- il segno resta fino alla fine del duello.

**L'IA** sa l'evento quando lo sai tu, all'annuncio, e ne tiene conto. Per esempio: con l'Arsura in
arrivo non tiene da parte le cure; con la Luna piena sa che avrà più mana.

## 6. Le sinergie di tipo

- **Le abilità delle forme risvegliate** (sezione 4.4): cinque su sei premiano le creature del loro tipo.
- **Un effetto nuovo, Branco**: +10 danni per ogni altra tua creatura in campo dello stesso tipo
  dell'attaccante, al massimo +30 (dentro il tetto dei bonus, §1).
  - Lo prende **una forma per tipo**, al posto di un effetto che nella sua linea si ripete.
  - Quali forme, si decide nella fase 3, con le misure.
- **Nell'editor**, accanto alle regole del mazzo, c'è il conto delle basi per tipo.

Con tre creature per tipo e almeno 4 basi, un mazzo ha sempre almeno due tipi. Le sinergie premiano
chi mette tre creature dello stesso tipo, senza obbligare nessuno a farlo.

## 7. Il livello 3

Oggi il livello 3 gioca quasi come il 2 (lo misura il brief delle vie, §16), e i campioni non sono
più duri dei maestri. Il livello 3 nuovo:

- valuta il **turno intero**: prova gli ordini possibili delle sue mosse (evocare, evolvere, aiuti,
  ritirata) e poi l'attacco, invece di scegliere una mossa alla volta;
- per le due o tre giocate migliori guarda **la risposta migliore dell'avversario**, con quello
  che vede: il tavolo e quante carte hai in mano, mai quali;
- tiene conto dell'evento annunciato, delle abilità delle forme risvegliate e del Branco.

**Senza barare.** Il motore di oggi simula sullo stato vero, che contiene la tua mano e l'ordine
del tuo mazzo: simulare lì la tua risposta vorrebbe dire leggerle. Il livello 3 simula su una
copia in cui le carte che non ha visto sono estratte fra quelle possibili (oppure guarda solo le
mosse pubbliche, come attacco e ritirata). Un test lo verifica, come per la preparazione: fa la
stessa mossa se cambiano la tua mano, l'ordine dei mazzi o l'evento non ancora annunciato.
Il livello 3 non conosce la lista del tuo mazzo: le carte che non ha visto le immagina fra tutte
quelle possibili (scelta dell'utente dell'08/12).

Deve restare veloce: un suo turno dura meno di mezzo secondo su un PC normale. Nei test ha un
limite di nodi (circa 5 ms per turno), così la suite resta sotto il minuto. Campioni e Nico
giocano al livello 3, come adesso.

## 8. Rigiocare

*I nomi (Scalata, Quote, Maestria, ninnoli, perle, veterani) sono provvisori, come quelli delle
regioni.*

### 8.1 La Scalata

**Quando si apre.** Dopo il primo campione battuto, in qualunque regione. Prima la voce c'è, col
lucchetto e una frase che dice come aprirla.

**Una run.**
- **Il compagno.** Scegli un compagno fra le basi della tua collezione. Il gioco ti dà un mazzo da
  20 modesto, costruito intorno a lui:
  - il compagno;
  - altre 5 basi del tuo album, almeno una del suo tipo se ce l'hai;
  - 14 aiuti fra i più semplici (dal passo B della fase 5, dieci dei più semplici e quattro rari:
    §16).
- **Il mazzo resta di 20**, perché è l'orologio del duello. Un mazzo da 12 che cresce, come in
  altri giochi a run, perderebbe a mazzo vuoto al 4°–5° turno. Ogni carta nuova **prende il
  posto** di una che scegli tu: la run è il tuo mazzo che migliora pezzo per pezzo.
- **Tre isole.** Ogni isola è una mappa a bivi con tre tappe, poi il boss (dal 12/12/2026 tre
  tappe per riga, tutte raggiungibili, e una riga in più sulla terza isola: §19). Le tappe possono
  essere:
  - un duello;
  - un duello duro, col **miniboss** e un premio migliore;
  - il mercante;
  - una sorpresa: una scelta a carte scoperte, con un prezzo dichiarato (per esempio, un ninnolo
    in più, ma il duello dopo è col miniboss). Mai un tiro a caso: niente monete, anche qui.

  Una run fa 8–10 duelli (10–13 dal 12/12/2026, §19) e dura circa tre quarti d'ora. Si
  interrompe e si riprende quando vuoi:
  il duello in corso si salva con la run dopo ogni azione, e riaprendo sei nello stesso punto,
  non all'inizio. Un duello non si rigioca da capo; un pareggio sì, con un seme nuovo.
- **Boss e miniboss si rimescolano a ogni run**, senza ripetersi nella stessa run:
  - i boss si pescano a caso fra i tre campioni e Nico;
  - i miniboss fra i sei maestri (alla Quota 10 sono tutti e sei sulla mappa); se una run ne chiede
    più di sei, si ripetono con un mazzo diverso;
  - i duelli normali sono con i membri delle palestre.
- **Gli sfidanti crescono a ogni isola.** Sulla prima giocano coi mazzi e col livello
  dell'avventura, i membri al livello 1 e i maestri al 2, ma miniboss e boss hanno meno PV su ogni
  creatura: 30 in meno i miniboss, 20 i boss. Poi a ogni isola hanno mazzi più forti, e miniboss e
  boss anche PV in più su ogni creatura: 20 e 10 sulla seconda isola, 50 e 40 sulla terza (fase 6,
  passi B e D: §17). I membri non hanno mai PV in più né in meno. I boss giocano al livello 3. Di
  quanto crescono, lo dicono le soglie della Scalata (§9).
- **Le regole dei duelli** sono quelle di sempre, eventi casuali compresi.
- **Il mazzo della run.**
  - Una sostituzione non può portare il mazzo sotto le 4 basi.
  - Il compagno non si sostituisce.
  - Le offerte di carte non propongono carte che hai già nel mazzo (una copia per carta). Se
    l'album non ne ha più, l'offerta diventa un potenziamento.
  - Se sostituisci una carta potenziata, il potenziamento va perso.

**Dopo ogni vittoria scegli 1 fra 3** offerte. Ogni offerta è una di queste tre cose:
- una **carta** del tuo album, da mettere al posto di una del mazzo;
- un **potenziamento** di una carta del mazzo, per questa run. Per esempio: Borraccia+ toglie 60
  danni, Taccuino+ pesca 3, una base+ ha 20 PV in più in tutte le sue forme;
- un **ninnolo**: una regola che cambia il duello per tutta la run. Per esempio:
  - al tuo primo turno di ogni duello hai 2 mana invece di 1;
  - le tue forme evolute hanno 20 PV in più;
  - le tue creature Brace fanno 10 danni in più (ce n'è uno per tipo);
  - la prima ritirata di ogni turno è gratis;
  - all'inizio del duello cerchi una base nel mazzo: è una delle 5 carte della mano iniziale,
    quindi non accorcia il mazzo.

I ninnoli sono quello che rende diversa ogni run, perché le combinazioni cambiano sempre. Dopo un
duello normale si sceglie fra carte e potenziamenti, senza ninnoli: i ninnoli arrivano soprattutto
da miniboss, boss e mercante, così il mazzo cresce più piano (decisione E3 del 10/12/2026, §16).
Anche due sorprese li toccano: il patto ne dà uno, e il baratto cambia uno dei tuoi, comune o raro,
con un raro che non hai, uno per uno (decisione dell'utente dopo la revisione del passo B, §16).
Dopo il miniboss scegli fra tre carte o ninnoli migliori; il boss dà un ninnolo raro. Come le Quote,
nessun ninnolo tocca le tue regole fisse: per questo non ce n'è uno che fa costare meno le
evoluzioni.

**I veterani.** Ogni KO fatto con un attacco dà una **stella** alla creatura che l'ha fatto, fino
a 3; veleno, Burrasca e Piove su di te non ne danno. Ogni stella vale **+10 danni** per il resto
della run, in tutte le sue forme (dentro il tetto dei bonus, §1), e si vede sulla carta.

**Il mercante** vende carte, potenziamenti e ninnoli. Si paga in **perle**, che si guadagnano nei
duelli della run e finiscono con lei.

*Nota del 12/12/2026: a video le perle si chiamano «Monetine della run» e hanno il disegno della
moneta (§20). In questo brief, fino al §19, e nel codice il nome resta `perle`.*

**Come finisce.**
- Alla prima sconfitta la run finisce, e prendi Conchiglie in proporzione a quanto sei arrivato.
- Se batti il terzo boss, prendi Conchiglie, una busta, e si apre la Quota dopo.
- In tutti e due i casi crescono Maestria e diario.

### 8.2 Le Quote

- Vincere una Scalata alla Quota N apre la Quota N+1, fino a 10.
- All'inizio della run scegli la Quota, fino alla più alta che hai aperto.
- Ogni Quota aggiunge una regola a quelle di prima (in quest'ordine dal passo B della fase 6, che
  l'ha misurato: §17):
  1. i veterani arrivano al massimo a 2 stelle;
  2. i miniboss partono con 2 mana al primo turno;
  3. dopo i duelli normali scegli 1 fra 2, non fra 3;
  4. i boss hanno un ninnolo;
  5. il mercante costa la metà in più;
  6. i miniboss hanno 10 PV in più su ogni creatura;
  7. il boss finale ha due ninnoli;
  8. anche i boss hanno 10 PV in più su ogni creatura;
  9. anche i membri delle palestre partono con 2 mana al primo turno;
  10. c'è un miniboss in più su ogni isola, al posto dei duelli normali.
- Nessuna Quota tocca le tue regole fisse: 20 carte, 3 premi, evoluzione 2 / 4 / 6 e le altre.

### 8.3 La Maestria

- **Il livello.** Ogni base ha un livello di **maestria da 0 a 5**.
- **Come sale.** Sale con le run in cui porti la base, anche quando perdi:
  - il compagno prende 3 punti per ogni duello vinto e 1 per ogni duello perso;
  - le altre basi del mazzo prendono 1 punto per ogni duello vinto;
  - della Scalata del giorno conta solo il primo tentativo, e un compagno prestato non prende
    punti: così la cromatica non si fa in una sera.
- **I premi sono solo estetici**, così le misure restano vere:

  | Livello | Premio |
  |---|---|
  | 1 | cornice di bronzo |
  | 2 | un titolo |
  | 3 | cornice d'argento |
  | 4 | un dorso |
  | 5 | cornice d'oro e la sua **cromatica** (se ce l'hai già, Conchiglie) |
- **Dove si vede.** Nell'album, sulla carta della base.

### 8.4 Il diario e la Scalata del giorno

- **Il diario** tiene, per ogni compagno:
  - la Quota più alta;
  - la run più veloce;
  - il colpo più forte;
  - i KO.
- **La Scalata del giorno** è una run di un'isola sola, uguale per tutto il giorno:
  - compagno, mappa, sfidanti e ricompense vengono dalla data; i mescolamenti dei duelli no,
    cambiano a ogni tentativo, così la run non si impara a memoria;
  - se il compagno non ce l'hai, il gioco te lo presta;
  - la riprovi quante volte vuoi, e conta il record;
  - la prima volta che la vinci c'è un premio piccolo.

### 8.5 La Seconda traversata

- **Quando si apre.** Dopo Nico: nella scelta della regione compare la **Seconda traversata**.
- **Com'è.** Stesse isole, stesse palestre e stessi sfidanti, ognuno al suo posto (qui niente
  rimescolamento: ogni palestra tiene il suo tipo e il suo maestro), ma con **mazzi rifatti più forti**
  (più leggendarie e aiuti migliori) e **tutti al livello 3**.
- **I premi.** I sigilli sono d'argento, e i premi sono nuovi: più Conchiglie e cornici della
  traversata, diverse da quelle della Maestria.
- **Niente eventi fissi**: gli eventi restano quelli casuali di ogni duello.
- **La prima traversata** resta com'è, rivincite comprese.

## 9. Come si misura

Le soglie del brief delle vie (§14) restano:
- ogni mazzo iniziale vince contro gli altri fra il 35 e il 65% delle volte;
- in ogni coppia di vie, nessuna vince fuori dal 40–60%;
- l'IA libera sceglie ogni via almeno una volta su cinque;
- al più un duello su dieci finisce a mazzo vuoto;
- nessun duello va oltre il 12° turno di chi gioca per secondo.

Se ne aggiungono altre:
- **chi comincia** vince fra il 40 e il 60% delle volte. Le misure della fase 1 hanno detto il
  contrario di quello che si pensava: non vince troppo chi gioca per secondo, ma chi comincia, che
  arriva per primo a 2 mana e alla prima evoluzione. Vinceva il 72% fra i mazzi iniziali, l'80%
  fra le vie e il 69% nelle palestre già prima degli attacchi gratis, e il 66, il 77 e il 66% dopo.
  «Nessuno attacca nel 1° giro» peggiorava (76, 82, 75%). Quindi l'08/12 hai scelto: **chi gioca
  per secondo ha 2 mana al suo primo turno**, una volta sola (misurato prima della ritaratura: 47,
  58, 53%);
- **i tre ruoli a confronto**, con mazzi di soli ruoli uguali e degli stessi tipi: nessun ruolo
  vince fuori dal 40–60%;
- **la durata**: un duello fra mazzi iniziali dura in media fra 6 e 10 giri;
- **gli eventi**: con ognuno dei quattro le soglie qui sopra restano vere, e nessun evento sposta
  la durata media di più di due giri;
- **il livello 3** vince almeno il 60% delle volte contro il livello 2, con lo stesso mazzo da tutte
  e due le parti. Oggi sta al 48%: se entro il mezzo secondo per turno non ci arriva, se ne parla
  con te. **Come si legge** (scelta dell'utente dell'08/12): questa soglia e quella dei campioni (il
  più duro sopra il 15% per il giocatore automatico) si leggono sui cinque gruppi di semi dello
  script insieme, cioè 1500 duelli per il 3 contro il 2 e 360 per campione, e non gruppo per
  gruppo, che per caso oscilla di 3–5 punti; le letture per gruppo si riportano lo stesso, per
  trasparenza. La lettura la fa lo script: `node scripts/misure-vie.ts soglie [evento] [scala]`
  gira da sé i gruppi 0–4 con gli stessi duelli delle sezioni `livelli` e `palestre`, stampa le
  letture per gruppo e il totale dei cinque, e scrive FUORI se una soglia letta insieme non tiene
  (`evento`: `seme`, il default, uno dei quattro o `tutti`). L'istinto del livello 3 è a 55 (§14,
  «Correzioni della revisione del passo B»);
- **la Scalata**, con soglie per duello e non per run: una run è una catena, e per vincerne una su
  quattro in 9 duelli servirebbe l'86% a duello. Alla Quota 0 il giocatore automatico (livello 2,
  scelte semplici) vince almeno 9 duelli normali su 10 dalla seconda isola in poi, i miniboss fra
  il 70 e l'85% delle volte e i boss fra il 55 e il 75%, questi due su tutte le isole insieme: ne
  viene circa una run su dieci, e chi sceglie bene fa di più. **I normali della prima isola si
  riportano senza soglia** (decisione dell'utente del 10/12/2026, dopo il passo B della fase 5): i
  membri della prima isola giocano come nell'avventura, lì il mazzo modesto fa il suo rodaggio e
  vince circa l'80%, e il primo duello della run viene prima di qualunque offerta. **La prima
  isola si passa in circa quattro run su dieci**, fra il 38 e il 45%, e la seconda e la terza non
  sono più facili di lei oltre il rumore, sui miniboss e sui boss (decisione dell'utente
  dell'11/12/2026, passo D della fase 6: §17). Lo script le riporta tutte e due, senza FUORI. Alla
  Quota 10 vince meno di una run su 50. Anche la soglia del mazzo vuoto si misura qui, perché
  Taccuino+ e i ninnoli toccano l'orologio.

**Dove si misura.** I test guardano pochi semi e stanno sotto il minuto, e ci sono già vicini: «i
tre mazzi iniziali si battono» da solo prende 35 s. Una banda come 40–60% su pochi semi scatta per
caso, quindi nei test i margini sono larghi e la misura vera la fa uno script in `scripts/`.

| Soglia | Dove | Da quando |
|---|---|---|
| mazzi iniziali, coppie di vie, ogni via, mazzo vuoto, 12° turno | test, come adesso | ora |
| chi comincia | test, contato sui duelli che i test giocano già | fase 1 |
| durata | contata nei test dalla fase 1; la soglia dalla fase 2, che rifà i numeri | fase 2 |
| tre ruoli | script; nei test un caso solo, con margini larghi | fase 2 |
| eventi | script; nei test un duello per evento | fase 3 |
| livello 3 | script; nei test il limite di nodi e la prova che non bara (§7) | fase 3 |
| Scalata | script (`node scripts/misure-scalata.ts`: i normali della prima isola riportati, la soglia sulle isole 2–3; le isole passate e la curva riportate); nei test sei run dei giocatori automatici, valide a ogni passo, e l'impronta del duello senza modifiche | fase 5 |

## 10. Ordine dei lavori

Ogni fase finisce col gioco giocabile, i test verdi e una revisione fatta da un agente separato.

1. **Le regole.**
   - Attacchi gratis, preparazione con la panchina coperta e le carte in più dopo, 2 mana al primo
     turno di chi gioca per secondo, almeno 4 basi, Carica e Peso nuovi, l'ordine dei danni.
   - L'IA aggiornata:
     - non spende più mana per attaccare;
     - Gelo, Peso e Pugno di sabbia valgono per quanto rallentano la crescita, non più il colpo;
     - sceglie attiva e panchina senza guardare le tue;
     - il livello 1 ha un'ingenuità nuova, perché quella di oggi (spendere senza tenere il mana per
       attaccare) non esiste più.
   - A video, il campo senza i costi d'attacco e la preparazione nuova.
   - Le misure: a fine fase valgono le soglie di oggi più «chi comincia».
2. **Le creature.**
   - I tre ruoli, i costi per ruolo, le forme che restano, il Risveglio con le abilità, i numeri.
   - La conversione dei salvataggi vecchi senza passare da `FORME` (§4.5).
   - I mazzi iniziali e quelli degli sfidanti rifatti per i ruoli nuovi.
   - L'IA che sa usare il Risveglio e le abilità, e colpire la panchina quando serve (Piove su di
     te funziona anche da lì).
   - Album, editor, Bottega e obiettivi aggiornati.
   - Le misure.
3. **La profondità.**
   - Gli eventi: regole, annuncio, segno a video e IA.
   - Il Branco e il livello 3.
   - Le misure.
4. **Gli asset.**
   - L'elenco delle forme che restano e di quelle che spariscono, e le righe delle forme risvegliate.
   - `LEGGIMI.md` e `VALORI.md`.
   - L'Officina e la carta della forma risvegliata.
   - Il LEGGIMI dice quali tuoi disegni hanno i numeri vecchi.
   - Come sempre, i file che hai già in `asset/` non li tocco.
5. **La Scalata.**
   - Mappa e duelli, con boss e miniboss rimescolati.
   - Ricompense, potenziamenti, ninnoli, veterani e mercante.
   - Il salvataggio della run.
6. **Quello che resta fra una run e l'altra.** Quote, Maestria, diario, Scalata del giorno.
7. **La Seconda traversata.**

La Spedizione (`?modo=spedizione`, `src/dati/*`, `src/motore/*`) non cambia. Della Spedizione la
Scalata prende l'idea della mappa e dei ninnoli, ma con codice suo.

## 11. Da tarare

Le scelte sono fatte (tabella in cima). Dopo la revisione del brief sono scritte anche le regole di
dettaglio: l'ordine dei danni (§1), il Risveglio come evoluzione (§4.4), la fine del turno (§5),
il livello 3 che non bara (§7), il mazzo della run (§8.1). Restano i numeri, da tarare giocando e
con le misure: il tetto dei bonus (+40) e tutti i numeri delle sezioni 1, 4, 5, 6 e 8, tranne il
Risveglio (qui sotto). Come adesso, stanno in `numeri.ts`.

Le leve che cambiavano una tua decisione le hai già decise l'08/12: per chi comincia, 2 mana al
primo turno di chi gioca per secondo (§9); la preparazione resta gratis; la bestia troppo forte si
frena col Risveglio, che costa 2 e si apre dal tuo 5° turno (§4.1). Nel passo B della fase 2, che
ha portato a questa scelta, è sceso anche il danno della bestia, da 50 a 40, dentro la fascia del
§4.3: serviva alla durata dei duelli, e frena la bestia anche lui. Quello resta un numero da
tarare (§13).

## 12. Cosa è cambiato strada facendo (fase 1)

*I passi A, B e B-bis della fase 1, dell'08/12/2026: regole, intelligenza, taratura minima e
misure. A video c'è il minimo per giocare: la schermata di preparazione chiama `prepara` con la
sola attiva, e la preparazione vera è del passo C. Dopo i passi A e B chi comincia vinceva troppo,
e la leva del §9 lo faceva vincere di più (i numeri sono in «Chi comincia»). Hai scelto i 2 mana al
primo turno di chi gioca per secondo, e il passo B-bis li ha messi.*

### Passo A: le regole e l'intelligenza

**Le regole** (`src/duello/regole.ts`; i numeri in `src/carte/numeri.ts`)

- **L'attacco è gratis**: uno per turno, con l'attiva, e chiude il turno; chi comincia non attacca
  nel suo primo turno. Il mana paga evocare, evolvere, gli aiuti e la ritirata. Il costo
  dell'attacco è sparito dalle carte, dalle forme, dal foglio delle regole e da `VALORI.md`
  (rigenerato in una copia pulita del repo: nomi scritti 0, da ridisegnare 0).
- **La Carica** dà 20 danni in più (`CARICA`) nel turno in cui la creatura entra o si evolve, e si
  conta insieme al danno scritto, come Furia, Grazia e Sovraccarico. L'ordine intero del conto:
  danno scritto più il bonus dell'effetto, poi il Tramonto, poi il Tamburo, poi il ×2 della
  debolezza, poi le riduzioni (al più 30, nessuna con lo Sfondamento), poi la confusione (la metà,
  arrotondata alla decina sotto), e almeno 10. Un test lo fissa: con la Carica contata dopo la
  debolezza, il colpo del test farebbe 340 invece di 360.
- **Il Peso** fa pagare all'avversario 1 mana in più (`PESO`) per ogni evoluzione del suo
  prossimo turno; il salto dalla base alla fase 2 conta come un'evoluzione sola. «Niente catene»
  resta.
- **Almeno 4 basi** (`BASI_MINIME`, erano 6). L'editor ne consiglia 7 o 8 e dice perché: con 4
  basi una mano su quattro va rimescolata, e ogni volta l'avversario pesca una carta in più; e con
  una creatura sola in campo, un KO fa perdere. I mazzi iniziali e quelli degli sfidanti non
  cambiano.
- **La preparazione** (`prepara`): l'attiva e fino a 3 basi in panchina, gratis e coperte. Quando
  sono pronti tutti e due, le carte si girano insieme, con una voce «scoperta» nel registro.
- **La carta in più di chi gioca per secondo si pesca dopo la preparazione**, a campo girato:
  pescata prima, gli dava una carta in più fra cui scegliere la panchina gratis. Le carte in più
  per i rimescolamenti dell'altro si pescano ancora prima: la correzione parlava solo di quella
  carta, e non l'ho estesa (l'ha fatto il passo B-bis). Sui semi dei test, con la carta prima chi comincia vinceva il 64% fra i
  mazzi iniziali e il 76% nelle coppie di vie; con la carta dopo vince il 66% e il 77%. Togliere a
  chi gioca per secondo quella scelta aiuta un po' chi comincia, che era già il lato forte.

**L'intelligenza** (`src/duello/ia.ts`)

- **Non spende per attaccare**: il mana va tutto alla crescita. Guarda ancora un passo avanti, ma
  per vedere come una mossa cambia il colpo del turno (la Carica di un'evoluzione, il Tamburo, una
  ritirata, l'Esca), non più per tenersi il mana dell'attacco.
- **Gelo, Peso e Pugno di sabbia** valgono il mana che tolgono davvero alla crescita
  dell'avversario (`crescita`, `manaPerso`): per ogni sua creatura che può ancora evolvere, il
  prezzo della forma più economica, più un mana per ogni carta che avrà in mano. Con mana d'avanzo,
  o niente da far crescere, non valgono niente, e la Sabbia resta in mano. Prima valevano molto
  solo se l'attacco avversario diventava impagabile, e con l'attacco gratis non succede più.
- **Prepara alla cieca** (`preparaIA`): guarda solo la sua mano e mette giù tutte le basi che ci
  stanno, gratis adesso e a pagamento dopo. I livelli 2 e 3 mettono in attiva chi regge di più (il
  3 conta anche quanto colpisce) e, se le basi sono più dei posti, tengono in mano quella che costa
  meno evocare dopo; il livello 1 le prende nell'ordine della mano. Un test lo controlla: su 12
  semi la tua mano ha 4 basi e quella dell'intelligenza 5, una più dei posti (scambiate col mazzo
  o coi premi se non ci sono), e tu prepari in due modi, la sola attiva oppure un'altra attiva con
  la panchina piena; a tutti e tre i livelli l'intelligenza sceglie le stesse carte che sceglie
  quando tu non hai ancora preparato, e ai livelli 2 e 3 sceglie davvero, l'attiva e la base che
  tiene in mano. Così il test vede un'intelligenza che legga la tua attiva, la tua panchina o la
  mano che ti resta; non una che legga il tuo mazzo, i premi o gli scarti, uguali nelle due prove:
  lì la garanzia è il codice, perché `preparaIA` guarda solo le basi della sua mano.
- **Il livello 1 ha un'ingenuità nuova.** Quella di prima era spendere il mana che serviva per
  attaccare: con l'attacco gratis non esiste più, e senza una nuova il livello 1 giocava quasi
  come il 2. Adesso schiera le basi nell'ordine della mano, e nel turno fa la prima cosa che gli
  serve in un ordine fisso: le creature della mano, poi le evoluzioni (l'attiva per prima), poi gli
  aiuti. Non guarda avanti, non si ritira e non gioca gli aiuti «cattivi» (Sabbia, Nebbia, Esca,
  Scudo, Tamburo). L'ordine è tarato sull'avventura: con le evoluzioni dopo tutte le carte della
  mano, i mazzi iniziali battevano i membri delle palestre l'89% delle volte (Remo il 97%, oltre il
  95% del test); con l'evoluzione dell'attiva prima di ogni altra cosa, il 54%, quasi come contro
  il livello 2, perché con l'attacco gratis chi evolve prima colpisce prima. Così è il 78%.
- **Il livello 3**: delle sue regole proprie è cambiato solo quello che parlava del costo
  dell'attacco (la ritirata voleva una creatura capace di pagarlo). I tre livelli restano
  distinti: il 2 batte l'1 il 70% delle volte, il 3 batte il 2 il 52% (300 duelli a coppia).

### Passo B: le misure e la taratura

**Dove si misura**

- **Chi comincia e la durata** si contano sui duelli che i test giocano già (`primoVince` e
  `giri` di `Fine`, in `test/vie.ts`), senza duelli in più: `vie-mazzi.test.ts` e
  `vie-coppie.test.ts` li stampano accanto alle altre misure, e la suite resta sui 25 secondi. Le
  soglie non ci sono: quella di chi comincia oggi sarebbe rossa (è arrivata col passo B-bis), e
  quella della durata arriva con la fase 2. Nessuna soglia dei test è stata allargata.
- `scripts/misure-vie.ts` stampa le stesse due cose, anche per le palestre, con qualunque gruppo di
  semi. Le misure qui sotto sono sui semi dei test, salvo dove è scritto: 1.200 duelli fra i mazzi
  iniziali, 1.080 nelle coppie di vie, 792 nelle palestre, 300 per coppia di livelli. Poi, con lo
  script, su altri tre gruppi di semi.

**I numeri** (`ATTACCHI_FORME` in `src/carte/numeri.ts`: solo danni, fra le leve ammesse dal §9)

- **Le fasi 2 Utility a 90 danni**: Studio da 70; Colpisci e torna, Furto, Veleno, Sonno e
  Confusione da 80. Con gli attacchi gratis l'Utility ha perso il suo vantaggio, colpire spendendo
  poco: a via fissa perdeva il 72% dei duelli contro l'Aggro e il 71% contro il Control.
- **Richiamo e Regressione a 30** (da 20), il massimo che il brief delle vie dà loro.
- **Carica e Sfondamento in fase 1 a 50** (da 60). Con l'Utility più forte l'Aggro restava al 59%
  contro le altre due vie, e su altri semi passava il 60%: sono i colpi che chiudono i duelli nei
  primi turni.
- Nient'altro: è la taratura minima, e la fase 2 rifà i numeri per ruolo.

**Chi comincia**

Il §9 si aspettava un vantaggio per chi gioca per secondo, che con gli attacchi gratis colpisce
subito e ha una carta in più. Le misure dicono il contrario: vince chi comincia, e vinceva ancora
di più prima della fase 1.

| Chi comincia vince (semi dei test) | Mazzi iniziali | Coppie di vie | Palestre |
|---|---|---|---|
| Prima della fase 1 (29184c8) | 72% | 80% | 69% |
| Fase 1, carta in più prima della preparazione | 64% | 76% | 65% |
| Fase 1, carta in più dopo (com'è adesso) | 66% | 77% | 66% |
| Fase 1, e nessuno attacca nel 1° giro (la leva del §9) | 76% | 82% | 75% |

- **Perché.** Chi comincia arriva per primo a 2 mana, cioè alla prima evoluzione. Su 1.200 duelli
  fra i mazzi iniziali, in 968 chi comincia evolve al 3° turno e l'altro al 4°; il primo KO arriva
  al 3° turno in 705 duelli; lo fa chi comincia il 72% delle volte, e chi lo fa vince il 71%. Quasi
  metà dei duelli (547) finisce con chi perde senza creature in campo, non coi premi. Il colpo che
  chi gioca per secondo dà al 2° turno, con la sua base, non pareggia; togliergli anche quello
  («nessuno attacca nel 1° giro») allarga il vantaggio.
- **La leva non è applicata.** È il caso del §9 «se il vantaggio passa a chi comincia»: ci si
  ferma e se ne parla con te. Le regole, il foglio delle regole e i test dicono ancora «chi
  comincia non attacca nel suo primo turno», e nei test la soglia di chi comincia non c'è.
- **Le leve ammesse non bastano.** Prima della taratura dell'Utility ho provato i danni delle basi
  e delle forme e le fasce di PV. Con gli attacchi delle basi più forti (30 → 40, 10 → 20) chi
  comincia vince il 61% fra i mazzi iniziali e il 71% nelle vie; con in più 20 PV in meno alle
  fasi 1, il 59% e il 69%, ma con duelli di 4 giri e il Control che batte l'Utility il 76%. Fra le
  prove, nessuna porta le vie sotto il 68%.
- **Due mana al primo turno di chi gioca per secondo**, solo per confronto: è l'altra leva del §9
  girata dall'altra parte, e non è applicata. Chi comincia vince il 47% fra i mazzi iniziali, il
  58% nelle vie e il 53% nelle palestre, dentro il 40–60%. Ma l'Utility torna indietro (l'Aggro la
  batte il 64%, il Control il 63%) e campioni e Nico diventano più duri (i mazzi iniziali li
  battono il 38%): servirebbe un'altra taratura. Con un mana in più per tutto il duello, chi
  comincia scende al 30%.

**Le misure**

| | Prima della fase 1 (29184c8) | Regole nuove, prima della taratura | Dopo la fase 1 |
|---|---|---|---|
| Mazzi iniziali fra loro, 400 duelli a coppia | 40%, 41%, 48% | 48%, 45%, 44% | 44%, 46%, 46% |
| Vie scelte dall'intelligenza libera: Aggro, Control, Utility | 26%, 41%, 33% | 50%, 27%, 23% | 40%, 30%, 31% |
| Coppie di vie a via fissa, 360 duelli: Aggro–Control, Aggro–Utility, Control–Utility | 49%, 55%, 53% | 59%, 72%, 71% | 56%, 57%, 58% |
| Giri medi: mazzi iniziali, vie, palestre | 8,4; 9,6; 8,9 | 4,6; 7,5; 5,1 | 5,0; 7,5; 5,5 |
| Finiti a mazzo vuoto: mazzi iniziali, vie, palestre | 20, 41, 6 | 1, 10, 0 | 0, 4, 0 |
| Membri delle palestre (il più duro) | 75% (64%) | 89% (78%) | 78% (Olga e Gemma, 72%) |
| Maestri (il più duro) | 54% (39%) | 42% (28%) | 43% (Brunilde, 28%) |
| Campioni e Nico (il più duro) | 50% (42%) | 52% (44%) | 48% (Gaspare, 44%) |
| Livello 2 contro 1; 3 contro 2 | 64%; 48% | 90%; 48% | 70%; 52% |

Nella colonna di mezzo il livello 1 metteva le evoluzioni dopo tutte le carte della mano. Il
duello più lungo arriva al più al 23° turno, prima e dopo, sotto il tetto del 24°.

Con altri tre gruppi di semi, dopo la taratura: i mazzi iniziali a coppia fra il 39% e il 47%; le
coppie di vie fra il 52% e il 63% (in un gruppo l'Aggro batte l'Utility il 63%, in un altro il
Control la batte il 61%); l'intelligenza libera sceglie l'Aggro il 40% delle volte, il Control il
28–30%, l'Utility il 30–32%; chi comincia vince il 67–69% fra i mazzi iniziali, il 75–79% nelle
vie e il 67% nelle palestre; i giri medi sono 4,9–5,0, 7,5–7,7 e 5,4–5,6; i membri 71–75%, i
maestri 38–44% (Brunilde fino al 17%), campioni e Nico 47–50%; il livello 2 batte l'1 il 70–74%,
il 3 batte il 2 il 48–53%.

### Passo B-bis: i 2 mana di chi gioca per secondo

**Le regole** (`src/duello/regole.ts`; il numero in `src/carte/numeri.ts`)

- **Chi gioca per secondo ha 2 mana al suo primo turno** (`MANA_PRIMO_TURNO_SECONDO`), una volta
  sola. È il mana di base di quel turno: le penalità (Sovraccarico, Gelo, Pugno di sabbia, Fonte)
  si tolgono da lì, come in ogni turno, e con un mana in meno ne ha 1. La curva no: al suo secondo
  turno ne ha 2, come chi comincia al suo. `manaPrevisto`, che l'intelligenza usa per Gelo e
  Sabbia, li vede già nel turno 1. Lo dicono il foglio delle regole («Il mana.») e un test.
- **Le carte dei rimescolamenti si pescano dopo la preparazione**, quando le carte coperte si
  girano, come quella di chi gioca per secondo e per la stessa ragione (§2): pescate prima, erano
  carte in più fra cui scegliere la panchina gratis. Fino alla scoperta stanno in `allaScoperta`;
  poi chi comincia pesca le sue, e chi gioca per secondo la sua carta e le sue, insieme. Le firme
  di `prepara`, `preparaIA` e `nuovoDuello` e la voce «scoperta» non cambiano: dopo la scoperta
  c'è al più una «pesca» in più, quella di chi comincia.
- **Quanto spostano le carte dei rimescolamenti**, misurato a parte coi 2 mana e prima della
  taratura, pescandole subito o dopo: le coppie, le vie scelte e i gruppi delle palestre di 2 punti
  al più, chi comincia di 1, sui semi dei test e sugli altri tre gruppi. Con 6 basi su 20, come nei
  mazzi iniziali, si rimescola circa una mano su otto, e le carte sono le stesse: cambia solo
  quando arrivano.

**La taratura** (`PV_FORME` in `src/carte/numeri.ts`)

- **L'Utility ha 10 PV in più**, in tutte e due le fasi: 110–140 in fase 1 e 180–210 in fase 2
  (erano 100–130 e 170–200). Resta a metà fra Aggro e Control, e la tabella dei colpi per un KO del
  brief delle vie regge (la controlla un test). Cambiano i PV delle 36 forme Utility, quindi
  `VALORI.md`, rigenerato in una copia pulita del repo (nomi scritti 0, da ridisegnare 0).
- **Perché.** Coi 2 mana chi comincia è sceso dal 77 al 58% nelle coppie di vie, e si è visto
  quello che copriva: l'Utility perdeva il 64% contro l'Aggro e il 63% contro il Control. Finché
  vinceva quasi sempre chi cominciava, la via contava meno.
- **Le altre prove**, sui semi dei test. I danni dell'Utility sono già in cima alla fascia. Con lo
  Sfondamento e le Schegge di fase 2 a 100 e 90, l'Aggro batte l'Utility il 61%, e il Control la
  batte ancora il 63%. Coi danni di fase 2 del Control più bassi di 10 (Gelo, Contraccolpo e Peso a
  60, Radici a 70) il Control contro l'Utility scende al 54%, ma nell'avventura Brunilde scende al
  14%, sotto il 15% del test: a colpire meno sono anche i mazzi iniziali. Abbassando anche l'Aggro
  le coppie stanno fra il 51 e il 56%, e Brunilde resta al 14%; con in più Carica, Sfondamento e
  Schegge di fase 1 a 40, chi comincia sale al 60% nelle vie (61% con altri semi), perché il primo
  colpo di chi gioca per secondo, appena evoluto, fa meno male. Coi 10 PV alla sola fase 2 Brunilde
  scende al 17%, a un duello dal limite; alla sola fase 1 il Control batte l'Utility il 60%, sul
  bordo; con 20 PV in fase 1 e 10 in fase 2 l'Utility passa davanti all'Aggro (53%). Coi 10 PV,
  anche gli attacchi delle basi da 2 mana a 40 (da 30) portano chi comincia al 57% nelle vie, ma
  sono sei carte in più da cambiare: non l'ho messo.

**Nei test**

- **Chi comincia ha la sua soglia**, contata sui duelli che i test giocano già: fra il 40 e il 60%
  in `vie-mazzi.test.ts` e nel test delle palestre (`avventura.test.ts`); fra il 35 e il 65% in
  `vie-coppie.test.ts`, dove sta sul bordo (59,8%), con un commento che lo dice. La banda vera la
  guarda `scripts/misure-vie.ts`, che adesso segna chi ne esce. Nessuna soglia di prima è stata
  allargata, e la suite resta sotto i 30 secondi.
- `duello.test.ts` fissa i 2 mana (anche con una penalità segnata nel turno 1: 2 meno 1) e le carte
  dei rimescolamenti alla scoperta. Nel test della vista (`duello-vista.test.ts`) è cambiato il
  minimo: dopo la scoperta ci può essere la «pesca» di chi comincia. `duello-vista.ts` è com'era.

**Le misure** (semi dei test)

| | Prima del passo B-bis | 2 mana, prima della taratura | Dopo il passo B-bis |
|---|---|---|---|
| Mazzi iniziali fra loro, 400 duelli a coppia | 44%, 46%, 46% | 44%, 43%, 45% | 43%, 44%, 45% |
| Vie scelte dall'intelligenza libera: Aggro, Control, Utility | 40%, 30%, 31% | 36%, 32%, 32% | 35%, 30%, 35% |
| Coppie di vie a via fissa, 360 duelli: Aggro–Control, Aggro–Utility, Control–Utility | 56%, 57%, 58% | 53%, 64%, 63% | 53%, 54%, 49% |
| Chi comincia vince: mazzi iniziali, vie, palestre | 66%, 77%, 66% | 47%, 58%, 53% | 46%, 60% (59,8%), 53% |
| Giri medi: mazzi iniziali, vie, palestre | 5,0; 7,5; 5,5 | 4,9; 7,6; 5,4 | 5,0; 7,8; 5,5 |
| Finiti a mazzo vuoto: mazzi iniziali, vie, palestre | 0, 4, 0 | 2, 2, 0 | 2, 5, 0 |
| Membri delle palestre (il più duro) | 78% (Olga e Gemma, 72%) | 82% (Zeno, 72%) | 82% (Ugo, 72%) |
| Maestri (il più duro) | 43% (Brunilde, 28%) | 41% (Brunilde, 19%) | 42% (Brunilde, 19%) |
| Campioni e Nico (il più duro) | 48% (Gaspare, 44%) | 38% (Gaspare, 28%) | 39% (Gaspare, 28%) |
| Livello 2 contro 1; 3 contro 2 | 70%; 52% | 79%; 49% | 81%; 48% |

Il duello più lungo arriva al 23° turno, sotto il tetto del 24°.

Con altri tre gruppi di semi, dopo il passo B-bis: i mazzi iniziali a coppia fra il 37% e il 47%;
le coppie di vie fra il 48% e il 58% (prima, in due gruppi su tre, una passava il 60%);
l'intelligenza libera sceglie l'Aggro il 35–37% delle volte, il Control il 28–30%, l'Utility il
34–37%; chi comincia vince il 48–50% fra i mazzi iniziali, il 57–60% nelle vie (al più 59,7%) e il
47–53% nelle palestre (prima 67–69%, 75–79% e 67%); i giri medi sono 4,8–5,1, 7,6–7,8 e 5,4–5,7; i
membri 73–78% (il più duro fino al 58%), i maestri 38–42% (Brunilde 19–33%), campioni e Nico
43–47%; il livello 2 batte l'1 il 76–79%, il 3 batte il 2 il 43–52%.

### Correzioni della revisione

*Una revisione indipendente della fase 1 ha trovato due errori nel conto con cui l'intelligenza
pesa Gelo, Peso e Pugno di sabbia, test che controllavano meno di quello che dicevano e due
commenti sbagliati.*

**L'intelligenza** (`crescita`, `cresce` e `manaPerso` in `src/duello/ia.ts`)

- **Il mana perso è la crescita che manca, non il mana tolto.** Il conto di prima sottraeva il
  mana tolto da quello previsto senza fermarsi a 0: con l'avversario già a 0 per le penalità
  segnate (`manaPrevisto` le toglie già), la Sabbia valeva ancora 2 mana, e l'intelligenza la
  giocava a vuoto e lo segnava come rallentato. Adesso è la crescita che l'avversario avrebbe
  meno quella che gli resta: la Sabbia toglie 2 a 3 mana, 1 a 1 e niente a 0, e lo stesso il Gelo
  dopo una Sabbia dello stesso turno.
- **Il Peso conta le evoluzioni ai loro prezzi, anche due di fila.** Prima divideva il mana
  previsto per il prezzo della fase 1 più il Peso (3), anche per una creatura che può solo andare
  in fase 2 (4): a 3 mana valeva un mana un'evoluzione che l'avversario non poteva pagare comunque.
  Adesso ogni creatura ha le strade che il motore le lascia fare in un turno: da una base la fase 1
  (2), la fase 2 col salto (6, il Peso una volta) o in due passi (2 e 4, il Peso due volte); da una
  fase 1 la fase 2 (4). La crescita prova tutte le combinazioni e tiene la più alta fra quelle che
  non lasciano pagabile un altro passo, perché le evoluzioni vengono prima delle carte; il resto va
  alle carte, un mana a carta. Il Peso vale 0 se l'evoluzione era impagabile lo stesso; 1 a 2 mana
  con la mano vuota (salta l'evoluzione e c'è solo la carta pescata) e a 4 mana con un'evoluzione
  da 2 e le carte in mano; 3 a 6 mana con una base e la mano vuota, come il Gelo, perché gli tolgono
  la fase 2. E vale meno quando il salto gli fa pagare il Peso una volta invece di due: a 8 mana,
  con una fase 1, una base e le carte in mano, 1 invece di 2.
- **Un Gelo o una Sabbia possono valere più del mana che tolgono**, se fanno saltare un'evoluzione
  e non c'è una carta da giocare al suo posto. Prima il conto si fermava al mana tolto.
- **Provato e scartato.** La revisione prendeva le evoluzioni dalla più economica, una per
  creatura; il primo giro di correzioni dalla più cara (a 5 mana, con una carta e due evoluzioni da
  2 e da 4, l'avversario fa quella da 4 e la carta, 5 mana, non quella da 2 e la carta, 3). Tutte e
  due ignoravano la fase 2 in un turno, e la seconda revisione l'ha trovato: la ricerca sulle
  combinazioni copre l'ordine e i due passi. Scartata anche la crescita più alta su tutte le
  combinazioni, senza la regola delle evoluzioni prima: a 6 mana con due basi e cinque carte in
  mano il Peso varrebbe 0 (sei carte, con quella che pescherà, e nessuna evoluzione) invece di 2,
  ma col Peso si evolve lo stesso.
- **Le proprietà, a tappeto.** Su tutti i casi fino a 4 creature, 12 mana e 10 carte `cresce` dà
  quello che dà un conto a forza bruta scritto a parte, non scende quando il mana sale e non sale
  col Peso, e `manaPerso` non è mai negativa. Vale col Peso a 1; a 2 non più (con una base, 3 a 3
  mana e 2 a 4), e il conto andrebbe rivisto.
- **Quanto spesso cambia.** In 150 duelli di livello 2 fra i mazzi iniziali (1.345 turni) la fase
  2 in un turno cambia il valore del Peso in 12 turni (3 in su, 9 in giù), del Gelo e della Sabbia
  in 3 (in su).

**Nei test** (`test/duello.test.ts`)

- **Gelo, Peso e Sabbia, direttamente**: quattro test nuovi (la Sabbia a 3, 1 e 0 mana, e il Gelo
  dopo una Sabbia; la Sabbia tenuta in mano quando non toglie niente e giocata quando morde, ai
  livelli 2 e 3 con `turnoIA`; il Peso coi prezzi veri; la fase 2 in un turno, dove a 6 mana con
  una base Peso e Gelo valgono 3 con la mano vuota e 2 con una carta). Col conto di prima della
  revisione i primi tre sono rossi, col conto del primo giro di correzioni il quarto. Per questo
  `manaPerso` è esportata.
- **Il contraccolpo**: il livello 1 deve di nuovo passare, perché non si ritira (passo A); il test
  controllava solo che non attaccasse. I controlli dei livelli 2 e 3 sono quelli di prima.
- **I duelli a caso** (`duelloACaso`) mettono in panchina un numero a caso di basi, fino a 3 (prima
  la sola attiva), e le 20 carte si contano anche fra le due preparazioni, coperte comprese.
- **La preparazione alla cieca**: prima, in 7 semi su 12, la tua mano aveva una base sola, le due
  preparazioni erano la stessa e la panchina non arrivava mai a 3; e in 6 semi su 12 ne aveva una
  sola l'intelligenza, che quindi non sceglieva niente, e nessun trucco si poteva vedere. Adesso la
  tua mano ha 4 basi e la sua 5. Provato con tre intelligenze truccate apposta: una che sceglie
  l'attiva contro la debolezza della tua il test la prende in 26 controlli su 72, in 10 semi (prima
  8, in 3 semi); una che tiene in mano una base se hai messo qualcuno in panchina, e una che lo fa
  se ti restano meno di 4 carte, in 36 su 72, in tutti e 12 i semi (prima 18, in 6). Di più non si
  può: con la sola attiva le ultime due non hanno niente da leggere.

**Nei commenti**: la Carica non sta «in basso nella fascia» (`src/carte/numeri.ts`), e il minimo
di basi di `carte/mazzi.ts` è 4, non 6 (`src/avventura/avversari.ts`).

**Le misure** (semi dei test)

| | Prima delle correzioni | Dopo le correzioni |
|---|---|---|
| Mazzi iniziali fra loro, 400 duelli a coppia | 43%, 44%, 45% | 42%, 44%, 46% |
| Vie scelte dall'intelligenza libera: Aggro, Control, Utility | 35%, 30%, 35% | 35%, 29%, 36% |
| Coppie di vie a via fissa, 360 duelli: Aggro–Control, Aggro–Utility, Control–Utility | 53%, 54%, 49% | 53%, 54%, 49% |
| Chi comincia vince: mazzi iniziali, vie, palestre | 46%, 60% (59,8%), 53% | 46%, 60% (59,7%), 52% |
| Giri medi: mazzi iniziali, vie, palestre | 5,0; 7,8; 5,5 | 4,9; 7,8; 5,5 |
| Finiti a mazzo vuoto: mazzi iniziali, vie, palestre | 2, 5, 0 | 2, 5, 0 |
| Membri delle palestre (il più duro) | 82% (Ugo, 72%) | 82% (Ugo, 75%) |
| Maestri (il più duro) | 42% (Brunilde, 19%) | 42% (Brunilde, 19%) |
| Campioni e Nico (il più duro) | 39% (Gaspare, 28%) | 40% (Gaspare, 28%) |
| Livello 2 contro 1; 3 contro 2 | 81%; 48% | 81%; 48% |

Il duello più lungo arriva al 23° turno, come prima. Le soglie dei test non sono cambiate.

Con altri tre gruppi di semi, dopo le correzioni (fra parentesi prima, dove cambia): i mazzi
iniziali a coppia fra il 37% e il 47%; le coppie di vie fra il 48% e il 57%; l'intelligenza libera
sceglie l'Aggro il 35–37% delle volte, il Control il 27–30% (28–30%), l'Utility il 34–38%
(34–37%); chi comincia vince il 47–50% fra i mazzi iniziali (48–50%), il 57–60% nelle vie (al più
59,5%; prima 59,7%) e il 47–53% nelle palestre; i giri medi sono 4,8–5,1, 7,6–7,8 e 5,4–5,7; i
membri 73–77% (73–78%; il più duro fino al 58%), i maestri 38–43% (38–42%; Brunilde 19–33%),
campioni e Nico 43–47%; il livello 2 batte l'1 il 75–79% (76–79%), il 3 batte il 2 il 43–52%.

Con la fase 2 in un turno (la seconda revisione) le misure sui semi dei test restano quelle della
colonna «Dopo le correzioni», numero per numero, chi comincia nelle vie compreso (59,7%). Sugli
altri tre gruppi cambiano due cose: in un gruppo l'Aggro batte il Control il 58% (era il 57%), e
in un altro un duello in meno finisce a mazzo vuoto; le coppie di vie stanno quindi fra il 48% e il
58%.

### Cosa resta aperto

- **Chi comincia nelle coppie di vie** sta sul bordo: 59,7% sui semi dei test, fino al 59,5% sugli
  altri. La mia lettura, non misurata a parte: coi 2 mana chi gioca per secondo evolve per primo,
  ma ai 4 mana della fase 2 chi comincia arriva ancora per primo (al suo 4° turno, il 7°, contro
  l'8°), e nelle vie i duelli durano quasi 8 giri, fra i mazzi iniziali 5. Una leva c'è (gli
  attacchi delle basi, sopra), ma cambia sei carte; la fase 2 rifà i numeri per ruolo.
- **La durata**: 5 giri fra i mazzi iniziali, contro i 6–10 che il §9 vorrà dalla fase 2; prima
  della fase 1 erano 8,4. Con gli attacchi gratis i duelli durano quasi la metà.
- **Gli sfidanti più duri**: sui semi dei test Brunilde è al 19%, a due duelli dal limite del test
  (15%), come coi 2 mana prima della taratura; campioni e Nico al 40%, Gaspare al 28% (prima del
  passo B-bis 48% e 44%).
- **Il brief delle vie** (§4) dà ancora all'Utility 100–130 e 170–200 PV, come fasce di partenza:
  non l'ho toccato.
- **Il tetto di +40 ai bonus che non vengono dalla mossa** (§1) non è ancora nel codice. In fase 1
  l'unico è la Carica (+20), quindi non scatterebbe mai; va scritto quando arrivano il Focolare
  (col Risveglio), il Branco, i ninnoli e le stelle.

## 13. Cosa è cambiato strada facendo (fase 2)

*Il passo A della fase 2, dell'08/12/2026: i ruoli, il Risveglio con le sei abilità, la fine del
turno in ordine, il tetto dei bonus, i salvataggi e l'intelligenza. Le soglie dei test sono tutte
verdi e nessuna è stata allargata. A video c'è il minimo per giocare: il segno del Risveglio è di
servizio, e la veste vera è del passo C.*

### Passo A: i ruoli e il Risveglio

**Le creature** (`src/carte/forme.ts`, `src/carte/carte.ts`; i numeri in `src/carte/numeri.ts`)

- **I ruoli del §4.2**: l'umanoide ha le 6 forme di prima, lo spirito le 3 fasi 1, la bestia una
  forma sola, la risvegliata (`tizzone-risveglio`…). Le forme evolute passano da 108 a 54, più le 6
  risvegliate. Le risvegliate stanno in un elenco a parte (`RISVEGLIATE`): `FORME` è quello che
  legge la fabbrica delle immagini, e i loro disegni sono della fase 4. `forma()` le trova tutte e
  due.
- **Evocare costa per ruolo** (`COSTO_EVOCARE`): 1 l'umanoide, 2 lo spirito, 3 la bestia; la
  leggendaria resta a 6. Evolvere costa 2, 4 e 6 col salto, come prima.
- **I numeri del §4.3**, tutti in `numeri.ts`: le basi per ruolo (`BASI_PER_RUOLO`: 50–60 PV e
  10–20 danni l'umanoide, 70–80 e 20–30 lo spirito, 100–120 e 40–50 la bestia; ogni carta dice solo
  dove sta nella fascia), la fase 1 dello spirito (`PV_FORME_SPIRITO`: Aggro 110–140, Control
  160–190, Utility 130–160) e il suo danno (`DANNO_SPIRITO_FRA_LE_FASI`, sotto). Le forme
  dell'umanoide sono quelle della fase 1.
- **Il Risveglio** (§4.4): costa 4 (`COSTO_RISVEGLIO`) e nel foglio «Evolvi» è l'unica scelta,
  senza via. Stesso tipo, debolezza, resistenza e attacco; 70 PV e 40 danni in più (`RISVEGLIO`):
  le risvegliate hanno 170–190 PV e attaccano per 90. I danni restano, veleno e condizioni se ne
  vanno, il registro dice «Nembino si risveglia: Piove su di te!». Conta come un'evoluzione per la
  Carica, il Peso e la Rete; non ha via, quindi non entra nei conti delle vie. La Regressione non
  la tocca, e il registro dice perché.
- **Le sei abilità** valgono anche dalla panchina (`abilitaInCampo`). Focolare sta coi bonus che non
  vengono dalla mossa, insieme alla Carica; Roccia madre sta dentro il tetto di 30 delle riduzioni,
  e lo Sfondamento la ignora; Ombra qualsiasi toglie la debolezza alle Ombra (`debolezzaIn`);
  Pesciolini pulitori ferma le condizioni nuove sulle Marea (`immuneAlleCondizioni`), quelle che
  c'erano restano finché passano. Fotosintesi non è la cura del turno: non blocca una Borraccia e
  non ne è bloccata. Piove su di te fa sempre 10, come il veleno: niente riduzioni, niente minimo,
  niente Tramonto. Quelle che parlano del tipo valgono anche per la risvegliata stessa.
- **Il tetto di +40** (`TETTO_BONUS`) somma la Carica e il Focolare prima del Tramonto. Con i numeri
  veri non scatta mai (20 + 10); un test lo prova con un Focolare finto da 50.

**Le regole** (`src/duello/regole.ts`)

- **La fine del turno ha l'ordine del §5**: Fotosintesi, veleno, [Burrasca], Piove su di te,
  sveglia, KO e premi, [Stelle cadenti], [evento]. I tre posti fra parentesi sono un commento, per la
  fase 3. Una creatura a 0 PV resta in campo fino al passo dei KO, e fino ad allora la sua abilità
  vale. Le previsioni dell'intelligenza (`danniAFineTurno`) fanno gli stessi passi: un test le
  confronta con le regole su 30 duelli interi, 2.791 confronti (16 con la pioggia, 9 con la
  Fotosintesi, 8 col veleno).

**L'intelligenza** (`src/duello/ia.ts`)

- **Risveglia** come evolve: valuta la risvegliata contro la bestia di adesso, abilità comprese, e
  la paga col suo prezzo. Le abilità si leggono da uno stato in cui la bestia è già risvegliata
  (`conForma`), cioè lo stato che il Risveglio produrrebbe: niente di quello che il tavolo non
  mostra. Il Risveglio non ha via, quindi anche le intelligenze a via fissa lo fanno: senza, nelle
  coppie di vie le bestie resterebbero basi tutto il duello.
- **Conta le abilità**, le sue e quelle dell'avversario, che sono sul tavolo: quello che l'abilità
  fa alle altre creature lo pesa `valoreAbilitaPerLaSquadra`, a punti come gli effetti degli
  attacchi.
- **Colpisce la panchina** quando lì c'è una risvegliata (`bersaglioConAbilita`): +20 per la
  pioggia, +10 per le altre abilità, il doppio se il colpo la manda KO. Un test lo controlla con le
  Schegge (Nembino risvegliato sì, Nembino base no) e con le carte coperte dell'avversario cambiate:
  la scelta non cambia.
- **Tiene in campo una risvegliata**: si ritira se il prossimo colpo avversario la manda KO e chi
  entra regge di più.

**I salvataggi** (`src/avventura/partita.ts`)

- La linea delle evolute di prima si ricava da `ID_DI_PRIMA`, non più da `FORME`: 8 di quelle 21
  (tizzonante, muschione, selvarbo, grevone, nembone, marosone, scogliera, foscuro) non ci sono più.
  Un salvataggio vecchio che le nomina si apre, e quello che davano torna come la base della linea o
  come Conchiglie, coi prezzi di allora. Un salvataggio di oggi che nomina forme sparite (viste,
  aspetti, aspetto scelto) e un obiettivo che non esiste si apre lo stesso, e i contatori prendono
  `risvegli: 0`.

**Obiettivi e sfide** (`src/avventura/obiettivi.ts`): i contatori hanno i risvegli, e c'è
l'obiettivo del primo Risveglio (40 Conchiglie, come la prima fase 2). Gli obiettivi e le sfide
che parlano di fasi e vie restano validi. Il Risveglio non è una fase 2 e non ha una via: la sfida
della fase 1 non lo conta, e in quella di una via sola non è «anche un'altra via». Un duello vinto
col solo Risveglio, però, quella sfida lo chiama «senza evolvere» (serviva un'evoluzione nella
via): è vero per la regola, ma la parola stona.

**I mazzi** non sono cambiati. Ogni tipo ha una bestia, uno spirito e un umanoide, e i mazzi
iniziali e degli sfidanti sono fatti di tipi interi: i ruoli sono già in parti uguali, le basi
sono 6 o più, e la curva è quella misurata. Un test lo controlla.

**A video** (`src/schermi/`): la carta e la tessera della risvegliata hanno una stella al posto del
segno della via e l'abilità sotto l'attacco (`carta-vista.ts`); sul campo la stella e «Risv.»
(`duello-campo.ts`); il foglio «Evolvi» della bestia dice cosa dà il Risveglio, coi numeri di
`numeri.ts`, e il titolo del foglio della creatura ha la stella (`duello-fogli.ts`); la voce del
menu dice «Risveglio · 4 mana» e non promette più un salto a chi non ha una fase 2
(`duello-vista.ts`); le forme di una base sono quelle di `evoluzioniDi`, col Risveglio per la
bestia (`collezione-comune.ts`), e l'album non conta più 6 forme per tutte (`album.ts`). Provato a
video su un duello intero contro Rocco, a 1280×800 e a 390×844: Muschietto e Nembino in campo,
Nembino si risveglia con 4 mana, piove sull'attiva di Rocco, Rocco risveglia il suo Muschietto e la
Fotosintesi lavora; nessun errore in console.

**La misura dei ruoli** sta in `scripts/misure-vie.ts` (sezione `ruoli`): due mazzi con le sei basi
di un ruolo solo, una per tipo, quindi gli stessi tipi dalle due parti, più i 14 aiuti dei mazzi
iniziali. Senza soglia: la mette il passo B.

**Le misure** (semi dei test; i ruoli sui semi 0 dello script)

| | Prima del passo A (c7b9a5f) | Dopo il passo A |
|---|---|---|
| Mazzi iniziali fra loro, 400 duelli a coppia | 42%, 44%, 46% | 50%, 53%, 55% |
| Vie scelte dall'intelligenza libera: Aggro, Control, Utility | 35%, 29%, 36% | 35%, 33%, 32% |
| Coppie di vie a via fissa, 360 duelli: Aggro–Control, Aggro–Utility, Control–Utility | 53%, 54%, 49% | 58%, 57%, 57% |
| Chi comincia vince: mazzi iniziali, vie, palestre | 46%, 60% (59,7%), 52% | 46%, 57%, 49% |
| Giri medi: mazzi iniziali, vie, palestre | 4,9; 7,8; 5,5 | 5,4; 7,8; 5,6 |
| Finiti a mazzo vuoto: mazzi iniziali, vie, palestre | 2, 5, 0 | 0, 8, 0 |
| Membri delle palestre (il più duro) | 82% (Ugo, 75%) | 71% (Vera, 58%) |
| Maestri (il più duro) | 42% (Brunilde, 19%) | 44% (Folco, 36%) |
| Campioni e Nico (il più duro) | 40% (Gaspare, 28%) | 40% (Nico, 36%) |
| Livello 2 contro 1; 3 contro 2 | 81%; 48% | 72%; 49% |
| Ruoli, 400 duelli a coppia: umanoide–spirito, umanoide–bestia, spirito–bestia | 53%, 43%, 37% | 40%, 37%, 47% |
| Giri medi fra i ruoli | 5,6 | 5,0 |

Prima del passo A i ruoli erano solo nomi: tutte le basi avevano le 6 forme e costavano secondo i
PV. Il duello più lungo arriva al 23° turno, sotto il tetto del 24°. La suite resta sotto i 30
secondi.

Con altri gruppi di semi (fra parentesi prima): i mazzi iniziali a coppia fra il 48% e il 56%
(37–47%); le coppie di vie fra il 53% e il 58% (47–59%); l'intelligenza libera sceglie l'Aggro il
35–36% delle volte, il Control il 32–34%, l'Utility il 31–32%; chi comincia vince il 45–48% fra i
mazzi iniziali (46–50%), il 56–57% nelle vie (57%) e il 41–50% nelle palestre (47–52%); i giri
medi sono 5,3–5,4 (4,8–5,1), 7,6–7,7 e 5,4–6,2 (5,4–5,7); i membri 71–75% (73–80%; il più duro fino
al 56%), i maestri 32–45% (38–43%; Ardesio scende al 22% in un gruppo), campioni e Nico 43–45%
(43–47%); il livello 2 batte l'1 il 69–75% (75–77%), il 3 batte il 2 il 47–50% (43–50%). I ruoli:
umanoide–spirito 41–44% (50–53%), umanoide–bestia 35–39% (40–44%), spirito–bestia 45–50%
(37–42%); giri medi 5,0–5,1 (5,3–5,5).

**Provato e scartato**

- **Il danno dello spirito a metà** fra la fase 1 e la fase 2, come diceva il §4.3: l'Aggro batteva
  l'Utility il 59–63% a via fissa (fuori dal 40–60% in tre gruppi di semi su quattro), e col mazzo
  di Ondina il 72–78%. I due spiriti Utility di Ondina colpiscono con Richiamo e Regressione, che
  restano ai 30 della fase 1 (il tetto del brief delle vie), e quelli Aggro con la Carica a 90 (110
  nel turno in cui evolvono). A un terzo (`DANNO_SPIRITO_FRA_LE_FASI` = 0,3) le coppie stanno al
  57–58% e i mazzi iniziali fra il 50 e il 55%: è la leva usata, fra i numeri di `numeri.ts`.
- **A 0,4**: Aggro–Utility al 58–59%, Control–Utility fino al 60%, sul bordo.
- **L'Utility dello spirito a 160–190 PV**, al posto del danno: non sposta quasi niente, il guaio
  non sono i suoi PV.
- **La Carica di fase 2 a 90**: nessun umanoide la usa in quella misura, le coppie restano al
  58–60%.
- **Il Risveglio a 5 e a 6 mana**, la prima leva del §4.1 per la bestia, misurato e non applicato:
  il passo A fissa il Risveglio a 4 e i ruoli non hanno ancora una soglia. A 5, sui semi 0 e 2,
  umanoide–bestia 51–52% e spirito–bestia 58–59%, umanoide–spirito fermo al 40–43%; sui semi dei
  test i mazzi iniziali 51%, 51%, 55%, le coppie di vie 59%, 56%, 52%, chi comincia 45%, 56% e 47%,
  i membri 72%, i maestri 43%, campioni e Nico 35% (Gaspare 19%, a quattro punti dal limite del
  test);
  la durata non cambia (5,4 giri). A 6 la bestia passa dall'altra parte: perde il 66–69%.

### Correzioni della revisione del passo A

*Una revisione indipendente del passo A ha trovato un errore nel controllo dei nomi, due previsioni
dell'IA e due segni a video che non guardavano la debolezza di adesso, e tre buchi nei test.*

- **`nomi.txt` e la Spedizione.** Le righe delle 8 forme sparite (tizzonante, grevone…) il LEGGIMI
  le dava «da sistemare», e per tre suggeriva un altro id («forse «grevo»?»): chi seguiva il
  consiglio toglieva il nome a una creatura della Spedizione, o lo dava alla base. Ora
  `scripts/asset.ts` passa al controllo anche gli id della Spedizione (`ID_CREATURE`, letti da
  `src/dati` senza toccarlo): quelle righe sono buone, non ricevono suggerimenti, e il LEGGIMI le
  nomina a parte («lasciale come sono»). Corretto il §4.5, che diceva «non più usate».
- **La pioggia di chi attacca e il contraccolpo.** L'IA contava la pioggia anche quando il
  contraccolpo del difensore mandava KO la creatura che la porta, durante l'attacco: a premi 2 a 2
  attaccava per un KO a fine turno che non arrivava, e regalava l'ultimo premio. Ora la pioggia
  conta solo se a fine turno c'è ancora qualcuno che la porta (`danniAFineTurno` ha un parametro
  per dirlo).
- **La pioggia su chi è già a 0 PV.** Se il veleno finiva l'attiva, la pioggia le cadeva addosso lo
  stesso: «subisce 10 danni» su una creatura già KO. Ora salta lei, e la previsione dice lo stesso.
- **La debolezza a video.** Il «×2» sul campo e il dettaglio della creatura guardavano la debolezza
  scritta: con Ombra qualsiasi in campo promettevano un ×2 che non arriva. Ora usano `debolezzaIn`,
  e il dettaglio dice «nessuna debolezza: Ombra qualsiasi toglie quella a Marea». Lo stesso per
  l'Esca nell'IA.
- **I test**: il Furto torna provato, con una forma finta (`test/furto.test.ts`); gli sfidanti
  devono avere almeno 6 basi, non 4; un id della Spedizione in `nomi.txt` non è un errore.
- **Le misure non si muovono**: `scripts/misure-vie.ts tutto` sui semi 0 e 1, prima e dopo, dà le
  stesse righe una per una. I due casi della pioggia sono rari nei duelli delle misure.

### Passo B: le soglie dei ruoli e della durata

*Dell'08/12/2026. Una regola e tre numeri. La regola è la leva che avevi lasciato contro la bestia
troppo forte (§4.1), nella sua seconda forma: il Risveglio non prima del tuo 5° turno. Due dei tre
numeri non stavano in quella leva: il Risveglio sceso da 4 a 2 mana (un numero «da tarare» del
§11) e la bestia stessa scesa da 50 a 40 danni (dentro la sua fascia del §4.3); il terzo è la
Carica di fase 1 a 40. La leva voleva un Risveglio più difficile: questo arriva più tardi ma costa
la metà, quanto una fase 1, e la bestia ha perso 10 danni per allungare i duelli. Il Risveglio a 2
mana dal 5° turno l'hai scelto tu l'08/12, sapendo che diventa quasi automatico appena si apre (su
203 duelli con un Risveglio, in 173 il primo arriva al turno 9 o al 10); le alternative misurate
sono nella tabella qui sotto. Nessuna fascia del §4.3
(né del §4 del brief delle vie) è uscita, e nessuna soglia è stata allargata. I ruoli stanno nel
40–60% del §9 su cinque gruppi di semi; la durata fra i mazzi iniziali passa da 5,4 a 6,1–6,3
giri. La preparazione resta gratis.*

**Cosa è cambiato**

- **Il Risveglio non si fa prima del tuo 5° turno** (`RISVEGLIO_DAL_TURNO` in `numeri.ts`,
  `risveglioAperto` in `regole.ts`): è la prima leva del §4.1, nella sua seconda forma. Il tuo turno
  n è il giro n, per chi comincia (turno 9) e per chi gioca per secondo (turno 10). Prima, «Evolvi»
  non offre il Risveglio (`possibili`), e l'intelligenza non lo conta fra le crescite che Peso e
  Gelo possono togliere (`crescita` in `ia.ts`). Il Risveglio a 5 mana, l'altra forma della leva,
  frenava la bestia di più: 5 mana non li hai prima del 4°–5° turno comunque, e lì si mangia il
  turno intero (sotto, fra gli scartati).
- **Il Risveglio costa 2** (`COSTO_RISVEGLIO`, era 4). Col turno a frenarlo, a 4 si mangiava quasi
  tutto il 5° turno: l'umanoide batteva la bestia fino al 61%; a 3 i ruoli stanno nella banda
  (48–57%), ma chi comincia nelle coppie di vie arriva al 60,6% in un gruppo; a 2 l'umanoide sta al
  47–55%. (Misure rifatte col codice finale, dopo le correzioni della revisione.) La risvegliata è
  la stessa di prima: la base più 70 PV e 40 danni.
- **La bestia a 120 PV e 40 danni** (`BASI_PER_RUOLO`, era 100–120 e 40–50): in cima alla sua fascia
  dei PV e in fondo a quella dei danni. È la leva della durata: a 50 la bestia chiudeva i duelli in
  fretta, a 40 le serve un colpo in più, e i 120 PV la tengono in campo quanto basta. La risvegliata
  ha 190 PV e 80 danni. Le robustezze delle bestie in `carte.ts` restano scritte, ma con una fascia
  di un numero solo non spostano niente.
- **La Carica di fase 1 a 40** (`ATTACCHI_FORME`, era 50; la fascia dell'Aggro 1 è 40–70). Ce
  l'hanno Scattino e due spiriti, Basaltino e Ondina, e lo spirito la prende a un terzo verso la
  fase 2: colpiva per 70, e per 90 nel turno in cui evolve, cioè subito per chi gioca per secondo
  coi suoi 2 mana. Ora 60 e 80. L'umanoide perdeva il 56–60% contro lo spirito in duelli di
  4,2–4,5 giri; ora sta al 47–51%, in 5 giri. Col mazzo di Ondina l'Aggro batteva l'Utility fino
  al 68%: ora fra il 46 e il 64%.
- **La seconda leva del §4.1** (la fase 2 dell'umanoide nettamente sopra la risvegliata) non è
  servita: dopo la prima la bestia non è più troppo forte.

**Le alternative**

Le ha misurate la revisione indipendente del passo B, sul commit del passo, cambiando solo questi
numeri e lasciando gli altri com'erano, sui cinque gruppi di semi 0–4. Le percentuali sono le
vittorie del primo ruolo nominato; «fuori in N» vuol dire fuori dal 40–60% del §9 in N gruppi su
cinque. E1 ed E2 hanno il Risveglio come quello scelto.

| | Umanoide–bestia | Spirito–bestia | Giri fra i mazzi iniziali | Chi comincia nelle vie |
|---|---|---|---|---|
| A: il Risveglio a 5 mana, da subito | 58–63% (fuori in 4) | 56–60% | 6,1–6,3 | 57–60% |
| B: a 6 mana, da subito | 74–76% (fuori in 5) | 71–77% (fuori in 5) | 6,0–6,3 | 56–60% |
| C: dal 5° turno, a 4 mana | 54–60,3% (fuori in 1) | 54–59% | — | 57–61,5% (fuori in 1) |
| D: a 4 mana, da subito (la regola del passo A) | 39–47% (fuori in 1) | 38–45% (fuori in 2) | 6,0 (semi del test) | 59–60,6% (fuori in 2) |
| E1: la bestia com'era (100–120 PV, 50 danni) | 42–46% | 41–46% | 5,6–5,7 (fuori in 5) | — |
| E2: la bestia a 120 PV e 50 danni | 34–40% (fuori in 5) | 32–41% (fuori in 4) | 5,8–5,9 (fuori in 5) | — |
| **La scelta: dal 5° turno, a 2 mana, la bestia a 120/40** | 47–55% | 48–55% | 6,1–6,3 | 55–59% |

Il solo prezzo (A, B), cioè la prima forma della leva, frena troppo la bestia: a 5 esce in quattro
gruppi su cinque, a 6 in tutti. Il turno col prezzo di prima (C) la frena un po' troppo, la regola
di prima (D) troppo poco: escono in un gruppo o due. Senza il taglio dei danni della bestia (E1,
E2) la durata resta sotto i 6 giri in tutti i gruppi. Rifatte col codice finale, dopo le
correzioni della revisione (sotto), le stesse misure si spostano al più di 2 punti, ed escono
tanti gruppi quanti prima, tranne in D, dove chi comincia nelle vie esce in tre gruppi invece che
in due. Il Risveglio a 3 mana dal 5° turno, che la tabella non ha: umanoide–bestia 48–57%,
spirito–bestia 52–56%, chi comincia nelle vie fino al 60,6% (fuori in 1).

**Le misure nei test e nello script**

- **`test/ruoli.test.ts`**, nuovo: l'umanoide contro la bestia, 400 duelli sui semi 0 dello script.
  Sta al 47%; il test vuole il 38–62% (la banda del §9 la guarda lo script, sui cinque gruppi), e
  il 37% di prima resta fuori. Le tre coppie insieme nei test durerebbero quanto il resto della
  suite.
- **`test/vie-mazzi.test.ts`**: la durata media fra 5,7 e 10,3 giri, contata sui duelli che il test
  gioca già. Sta a 6,1; i 6–10 del §9 li guarda lo script, e i 5,4 di prima restano fuori.
- **`scripts/misure-vie.ts`**: la sezione `ruoli` ha la banda del 40–60% e i giri di ogni coppia;
  `iniziali` segna la durata fuori dai 6–10; le palestre nominano il più duro di ogni gruppo. La
  misura dei ruoli sta in `test/vie.ts` (`misuraRuoli`, `mazzoDiRuolo`), con gli stessi semi del
  passo A: i numeri di prima si rifanno identici.
- **I test coi numeri scritti a mano** (il Morso delle bestie a 50, il Lampo di Saettone a 50, il
  Risveglio a 4 mana, il tavolo del Risveglio al turno 3) li ho portati ai numeri nuovi, coi conti
  nei commenti. Due test nuovi: il Risveglio non c'è ai turni 7 e 8 e c'è al 9 e al 10, mentre le
  altre evoluzioni sì; e l'intelligenza prima del 5° turno attacca anche col mana. Il test delle
  previsioni della fine del turno conta ora 3.503 confronti (31 con la pioggia, 17 con la
  Fotosintesi, 1 solo col veleno; erano 2.791, 16, 9 e 8).
- **`asset/VALORI.md`** rigenerato con `node scripts/asset.ts`: cambiano 9 carte (le sei bestie,
  Basaltino e Ondina Aggro, Saettone). Il LEGGIMI non cambia.

**Le misure** (semi dei test; ruoli e livelli sui semi 0 dello script)

| | Prima del passo B (8df9940) | Dopo il passo B |
|---|---|---|
| Mazzi iniziali fra loro, 400 duelli a coppia | 50%, 53%, 55% | 51%, 50%, 55% |
| Vie scelte dall'intelligenza libera: Aggro, Control, Utility | 35%, 33%, 32% | 30%, 34%, 37% |
| Coppie di vie a via fissa, 360 duelli: Aggro–Control, Aggro–Utility, Control–Utility | 58%, 57%, 57% | 52%, 52%, 57% |
| Chi comincia vince: mazzi iniziali, vie, palestre | 46%, 57%, 49% | 48%, 57%, 50% |
| Giri medi: mazzi iniziali, vie, palestre | 5,4; 7,8; 5,6 | 6,1; 8,6; 6,5 |
| Finiti a mazzo vuoto: mazzi iniziali, vie, palestre | 0, 8, 0 | 0, 6, 0 |
| Il duello più lungo: mazzi iniziali, vie, palestre | 22°, 23°, 21° turno | 21°, 23°, 21° turno |
| Membri delle palestre (il più duro) | 71% (Vera, 58%) | 72% (Olga, 56%) |
| Maestri (il più duro) | 44% (Folco, 36%) | 48% (Brunilde, 33%) |
| Campioni e Nico (il più duro) | 40% (Nico, 36%) | 30% (Nico, 25%) |
| Livello 2 contro 1; 3 contro 2 | 72%; 49% | 68%; 48% |
| Ruoli, 400 duelli a coppia: umanoide–spirito, umanoide–bestia, spirito–bestia | 40%, 37%, 47% | 47%, 47%, 48% |
| Giri medi fra i ruoli (per coppia, nello stesso ordine) | 5,0 (4,2; 5,2; 5,5) | 6,2 (5,0; 6,9; 6,8) |

Sui cinque gruppi di semi 0–4 (fra parentesi prima): i mazzi iniziali a coppia fra il 47% e il 58%
(48–56%); l'intelligenza libera sceglie l'Aggro il 30–31% delle volte, il Control il 34–35%,
l'Utility il 35–37% (35–36%, 32–34%, 31–32%); le coppie di vie Aggro–Control 46–52%,
Aggro–Utility 48–55%, Control–Utility 53–59% (53–58%, 57–58%, 53–57%); chi comincia vince il
47–51% fra i mazzi iniziali (45–48%), il 55–59% nelle vie (56–57%) e il 45–51% nelle palestre
(41–50%); i giri medi sono 6,1–6,3 (5,3–5,4), 8,3–8,6 (7,6–7,9) e 6,2–7,1 (5,4–6,2); a mazzo vuoto
al più 4 duelli su 1.200 fra i mazzi iniziali (4) e 11 su 1.080 nelle vie (8), nessuno oltre il
23° turno; i membri 70–74% (71–75%; il più duro fino al 56%), i maestri 36–48% (32–45%; Silvano e
Ardesio scendono al 25%), campioni e Nico 30–42% (40–45%; il più duro fino al 25%), il più facile
fino al 92% (89%); il livello 2 batte l'1 il 67–72% (69–75%), il 3 batte il 2 il 47–51% (47–55%).
I ruoli: umanoide–spirito 47–51% (40–44%), umanoide–bestia 47–55% (35–39%), spirito–bestia 48–55%
(45–50%); giri medi 6,1–6,3 (5,0–5,1).

**Provato e scartato** (i ruoli nell'ordine umanoide–spirito, umanoide–bestia, spirito–bestia, sui
semi 0 se non è detto altro; le uscite stanno nella cartella delle misure della sessione)

- **Il Risveglio a 5 mana, da solo**: 40%, 51%, 58%, durata 5,4–5,5. La bestia rientra, ma
  l'umanoide resta sul bordo contro lo spirito e la durata non si muove; campioni e Nico fino al
  19%.
- **La bestia a 40 danni col Risveglio a 5**: 40%, 66%, 73%, durata 5,8–5,9 (la bestia passa
  dall'altra parte); coi PV a 120, 40%, 58%, 69%. **Col Risveglio a 4 e niente turno**: 40%, 47%,
  58%, chi comincia nelle vie al 61%; coi PV a 120, 40%, 40%, 50%.
- **Il danno dello spirito più basso** (`DANNO_SPIRITO_FRA_LE_FASI` a 0,2 e a 0,25, col Risveglio a
  5): 58%, 51%, 38% e 54%, 51%, 46%, durata 5,7–5,8: lo spirito cade contro la bestia prima che la
  durata arrivi a 6.
- **Lo spirito a 20 danni di base, o le sue forme in fondo alle fasce dei PV**: niente di misurabile.
- **I PV delle forme dell'umanoide alzati in fondo alle fasce** (Aggro 90–110 e 150–170, Control
  140–160 e 200–230, Utility 120–140 e 190–210): un decimo di giro in più, e l'umanoide 3–6 punti
  più forte (contro la bestia fino al 66%).
- **L'umanoide a 10 danni di base**: niente sui ruoli (umanoide–bestia 52–61% contro 53–60%), e chi
  comincia nelle vie fino al 61,9%.
- **Gli attacchi Utility di fase 1 a 30**: l'Utility scelta il 23% delle volte, Control–Utility al
  60%.
- **Il Risveglio a 5 con Carica, Sfondamento e Schegge a 40 e la bestia a 120/40**: durata 6,2–6,4,
  ma umanoide–bestia al 58–63% (fuori in quattro gruppi su cinque) e chi comincia nelle vie fino al
  60,5%.
- **Il Risveglio dal 5° turno a 4 mana**, con Carica, Sfondamento e Schegge a 40 e la bestia a
  120/40 (col codice finale, Sfondamento e Schegge a 50, è la riga C della tabella delle
  alternative): durata 6,2–6,4, umanoide–bestia al
  53–60,3% (fuori in un gruppo). A 3 mana 49–59%, chi comincia nelle vie fino al 60,7%. A 2 mana,
  con Sfondamento e Schegge a 40 anche loro: ruoli fra il 44 e il 55%, durata 6,2–6,5, ma chi
  comincia nelle vie arriva al 60,1% in un gruppo. Con la Carica a 50 e quei due a 40:
  umanoide–spirito 44–45%, chi comincia nelle vie fino al 60,5%.
- **La bestia a 120 PV e 50 danni** (Risveglio dal 5° turno a 4): batte lo spirito il 61–64% e
  l'umanoide il 57–58%, durata 5,9; con le forme dello spirito in cima alle fasce dei PV,
  spirito–bestia 40–43% e durata 5,9–6,0. **Senza toccare la bestia**: ruoli fra il 43 e il 52%, ma
  durata 5,7.

### Correzioni della revisione del passo B

*Una revisione indipendente del passo B ha rifatto tutte le misure, e tornano. Ha trovato il brief
che presentava il Risveglio a 2 mana e la bestia a 40 danni come leve che avevi lasciato, due
spiegazioni in `numeri.ts` che citavano una configurazione scartata, la soglia della durata troppo
larga, un difetto dell'intelligenza che il Risveglio a 2 rendeva più facile da incontrare, e due
test deboli.*

- **Il brief dice cosa si è usato**: in testa al passo B, nel §4.1, nel §4.4 e nel §11, con la
  tabella delle alternative. Poi il Risveglio a 2 mana dal 5° turno l'hai scelto tu.
- **L'intelligenza non regala più un premio con 2 mana esatti.** Dal 5° turno, con in campo una
  risvegliata che il prossimo colpo manda KO e in panchina una bestia fresca, risvegliava la bestia,
  che vale di più, e poi non le restava l'1 della ritirata: la risvegliata restava davanti al colpo
  e l'avversario prendeva un premio. Il difetto c'era già (l'intelligenza sceglie una mossa alla
  volta), ma col Risveglio a 4 servivano 4 mana esatti. Ora la ritirata che salva la risvegliata
  viene prima di una mossa che le toglierebbe il mana (`salvaLaRisvegliata` in `ia.ts`); con 3 mana
  fa tutte e due, e il Risveglio resta il primo. Il test è tornato a 2 mana, coi casi a 1 e a 3.
- **Le misure si spostano di poco** (sui cinque gruppi di semi, fra parentesi quelle della tabella
  del passo B): le coppie di vie Aggro–Control 45–53% (46–52%), Aggro–Utility 47–55% (48–55%),
  Control–Utility 52–59% (53–59%), in 8,4–8,6 giri (8,3–8,6); l'Aggro scelto dall'intelligenza
  libera il 29–31% (30–31%); i maestri 36–47% (36–48%), campioni e Nico 31–42% (30–42%); il
  livello 2 batte l'1 il 68–72% (67–72%); col mazzo di Ondina l'Aggro batte l'Utility fra il 45 e il
  64% (46–64%). Il resto non cambia: mazzi iniziali 47–58%, chi comincia 47–51%, 55–59% e 45–51%,
  giri 6,1–6,3, ruoli 47–51%, 47–55% e 48–55%, membri 70–74%, a mazzo vuoto al più 4 su 1.200 e 11
  su 1.080. Sui semi dei test: Muschietto contro Ondina 56% (55%) e chi comincia 47% (48%) fra i
  mazzi iniziali; Aggro–Control 53%, Control–Utility 58% e 8 a mazzo vuoto (52%, 57%, 6) nelle vie;
  maestri 47% (48%) e campioni 31% (30%) nelle palestre.
- **La durata nel test** (`test/vie-mazzi.test.ts`) vuole almeno 5,9 giri, non più 5,7: la bestia a
  120 PV e 50 danni, scartata per la durata, fa 5,78 giri sui semi del test e passava.
- **`risveglioAperto` per l'avversario**: il test la prova anche per chi non è di turno, il caso che
  usa l'intelligenza (`crescita`): al turno 7 per lui è chiusa, all'8 è aperta.
- **Il veleno nel test delle previsioni della fine del turno.** Era in un confronto solo: un test
  appeso a un duello diventa rosso per i semi. Ora i duelli sono 60: nei 30 in più chi ha Felcina o
  Medusella gioca la via Utility, fissa come nelle misure. Il veleno passa da 1 confronto su 3.508 a
  51 su 7.919, in 10 duelli; il test dura 1,6 secondi.
- **`numeri.ts`**: le spiegazioni di `BASI_PER_RUOLO` e `COSTO_RISVEGLIO` citano misure col codice
  di oggi (Sfondamento e Schegge a 50, non a 40; con la bestia a 50 danni i duelli durano 5,8–5,9
  giri, non i 5,4 del passo A).

### Passo C: la veste delle creature

*Il passo C mette a video quello che i passi A e B hanno messo nelle regole: la forma risvegliata,
il foglio del Risveglio (a 2 mana, dal 5° turno), le abilità che scattano, i ruoli nell'album,
nell'editor e in Bottega. Le regole (`src/duello`, `src/carte`) non le ho toccate: tutto quello
che serve a spiegare un'abilità o un Risveglio ancora chiuso si ricava dal registro, dallo stato e
da `risveglioAperto`, che il passo B esporta apposta.*

**Cosa c'è a video**

- **Il segno del Risveglio è un occhio che si apre**, con tre raggi sopra: la creatura «apre gli
  occhi», resta sé stessa. Non è più la stella provvisoria, che si confondeva con la ✦ delle
  cromatiche. È disegnato in CSS con le variabili del gioco (`--risveglio`, `--inchiostro`), ha
  `role="img"` e un nome per chi usa un lettore di schermo («Risvegliata: Focolare», «Abilità:
  Focolare»). Sta nell'angolo della creatura in campo, accanto al nome sulla carta e nel foglio, e
  sulla riga dell'abilità.
- **La carta risvegliata ha la sua veste**: una cornice d'alba (dal viola all'ambra, in campo e
  sulla carta) e la riga dell'abilità in ambra sotto l'attacco, col nome in grassetto e il testo per
  intero. Si legge a 390×844 e a 1280×800 (foto del passo C). Finché la risvegliata non ha un disegno
  suo (§4.5) usa quello della base con la sua cornice; quando il file arriva, lo prende da sé.
- **Il foglio di Evolvi**, su una base col Risveglio, si intitola «Risveglia X» e dice che è la sola
  scelta, quanto costa, da quando si fa e cosa dà: «Una scelta sola, senza vie: il Risveglio, per 2
  mana, dal tuo 5° turno. X resta sé stessa, con lo stesso attacco: +70 PV, +40 danni e l'abilità
  …, che vale anche dalla panchina. Il Risveglio è uno: dopo non cresce più.» I numeri si ricavano
  dalle due forme e da `COSTO_RISVEGLIO`/`RISVEGLIO_DAL_TURNO`, non sono scritti a mano. Prima del
  5° turno `possibili()` non offre il Risveglio: il foglio lo mostra lo stesso, spento, con «Il
  Risveglio si fa dal tuo 5° turno (giro 5): ora è il giro 3.» (il giro è quello scritto accanto
  alla barra), invece di farlo sparire o di parlare del mana: anche con un mana solo il perché è il
  turno, perché «Costa 2 mana: ne hai 1.» farebbe credere che con un mana in più si possa già. Il
  mana si cita solo quando è l'unico ostacolo. «Evolvi…» resta nel
  menu anche quando non si può, spento e col perché: «Le leggendarie non si evolvono e non si
  risvegliano.», «Si è già risvegliata: il Risveglio è uno solo.». Il 5° turno lo dicono anche le
  regole del duello, l'album (accanto al prezzo: «Dalla base 2 · dal tuo 5° turno») e l'obiettivo.
- **Le abilità che scattano si annunciano**: la creatura che porta l'abilità si accende (un anello
  ambra, fermo: vale anche con «Riduci movimento») e sopra le sale l'etichetta col nome (e il
  numero, per Focolare e Roccia madre). La barra dei messaggi e il registro dicono la frase intera:
  «… subisce 60 danni. È il suo punto debole! Focolare: 20 danni in più.» Per Fotosintesi, Piove su
  di te e Pesciolini pulitori basta il messaggio che le regole scrivono già (inizia col nome
  dell'abilità). Focolare, Roccia madre e Ombra qualsiasi le regole non le scrivono: stanno dentro
  `calcolaColpo`. La vista rifà il conto del colpo togliendo dal campo chi porta l'abilità e
  guarda la differenza; se il conto rifatto non torna col danno del registro non dice niente,
  invece di dire una cosa falsa. Il numero è la differenza vera: col punto debole i +10 di Focolare
  diventano +20, come il danno che si vede. Un annuncio tiene la voce in vista almeno 1,6 s.
- **Ruoli e costi dappertutto**: sotto il nome nella scelta del primo mazzo, nell'editor (ogni riga
  e le regole: «Una base costa secondo il suo ruolo: con 2 evoluzioni 1, con 1 evoluzione 2, col
  Risveglio 3»), nel sottotitolo della carta e nelle tessere delle forme. Nell'album la risvegliata
  sta sotto la sua base, in una sezione «Risveglio» che lo dice in una riga; la leggendaria dice
  «non si evolve e non si risveglia». La Bottega dice che le forme risvegliate non si trovano nelle
  buste. Nessun testo a video dice più «6 forme per base», i vecchi costi o le forme sparite.
- **La sfida di una via sola** dopo un Risveglio, senza evoluzioni nella via chiesta: «Hai vinto, ma
  il Risveglio non ha una via: serviva almeno un'evoluzione nella via Control.» Prima diceva «senza
  evolvere» a chi aveva appena risvegliato una creatura.

**Il premio del primo Risveglio: resta 40 Conchiglie**

Misurato con uno script mio (fuori dal repo), col metodo dei premi delle vie: livello 3, i tre mazzi
iniziali contro i primi dodici sfidanti, 30 duelli a coppia, 1080 duelli a gruppo. Sui numeri del
passo B (Risveglio a 2 mana dal 5° turno, bestia a 120 PV e 40 danni) il primo Risveglio del
giocatore arriva nel **63%** dei duelli sui semi 0 e sui semi 1, e nel 64% col livello 2; giro
medio 5,6. Per mazzo 58–69% (Muschietto il meno, Ondina il più), per sfidante dal 48–49% (Rocco,
Folco) al 74% (Gemma, Ugo). Una fase 2 negli stessi duelli arriva nel 66–70%. Prima del passo B (4
mana, da subito) erano 54% e 53–58%, giro medio 5,3: il Risveglio arriva più tardi ma in più
duelli, perché costa meno e i duelli durano di più. Resta raro quanto la prima fase 2, che paga 40:
stesso premio. Al 63% a duello il primo Risveglio arriva entro due duelli l'86% delle volte, entro
tre il 95%. Il commento sopra «fase-due» in `obiettivi.ts` cita ancora il 92% di prima del passo
A: non l'ho cambiato, il numero nuovo sta nel commento del Risveglio.

**I test** (in `test/duello-vista.test.ts`, `test/carte-immagine.test.ts`, `test/sfide.test.ts`):
il foglio della bestia, il perché di un Evolvi spento, chi porta un'abilità, i tre conti di
Focolare, Roccia madre e Ombra qualsiasi (anche dalla panchina, e due insieme), la durata di un
annuncio, il ripiego sul disegno della base, il Risveglio spento prima del 5° turno (anche con poco
mana, col turno come perché) che si accende al giro giusto; e 60 duelli interi in cui ogni colpo
con un'abilità in campo deve tornare col registro e col testo a video (più di 400 colpi, tutte e
sei le abilità viste).

### Correzioni della revisione del passo C

*Una revisione indipendente del passo C l'ha approvato con correzioni minori: una voce spenta che
non si leggeva, un'abilità annunciata anche quando non cambiava niente, un anello che in pausa si
spegneva da solo, un testo a 5 px, due testi rimasti ai numeri vecchi e qualche ritocco. Ha anche
chiesto di togliere il patto col testo delle regole, ora che il passo B è su main.*

- **«Evolvi…» spenta si legge.** Era velata come tutte le voci spente (opacità .4), e il perché,
  che è l'unica ragione per cui la voce c'è, stava a 1,63:1 (il titolo a 2,42:1). Ora resta a
  opacità piena, con l'inchiostro secondario e un tratteggio che dice «spenta», come le forme spente
  del foglio di Evolvi (`du-att--perche` in `duello-fogli.ts` e `duello.css`): titolo e perché a
  7,1:1, misurati sulla pagina al PC e al telefono. Gli attacchi spenti restano come prima.
- **Ombra qualsiasi si annuncia solo se cambia i danni**, come Focolare e Roccia madre. Contro uno
  Scudo, o con l'attaccante confuso, col punto debole e senza si finisce comunque al colpo minimo:
  prima si diceva «niente punto debole» per un colpo identico. Test: Medusella su Penombra senza
  niente (si nomina), dietro lo Scudo e confusa (no); a video lo stesso.
- **L'anello d'ambra si spegne quando la voce finisce davvero**: quando comincia la voce dopo, o
  quando la riproduzione si chiude. Prima lo spegneva un timer, anche a duello in pausa. La pausa
  si ferma fra una voce e l'altra, quindi in pausa l'anello resta acceso; a video, Esc durante
  Focolare: dopo 2,5 s l'anello c'è ancora, «Riprendi» fa proseguire e a mosse finite non resta
  acceso niente. L'etichetta che sale invece dura 1,1 s come i numeri dei danni, e la pausa non
  ferma le animazioni: in pausa sparisce, la frase resta nella barra e nel registro.
- **Sulla carta piccola accanto al menu** dell'abilità restano il nome e il segno: il testo usciva a
  4,8 px al telefono. La frase intera sta in «Dettagli» e nel riquadro sotto il menu.
- **I testi coi numeri vecchi.** Il commento dei premi delle vie in `obiettivi.ts` dice le misure
  di prima (07/12) e quelle di oggi sui numeri del passo B: fase 2 nel 66–70% dei duelli (era 92%),
  tre vie nello stesso duello nel 17–18% (39–44%), vittoria con tre vie nell'11% (uno su quattro).
  I premi non li ho cambiati: vedi «Cosa resta aperto». Il README dice «le sue forme evolute (sei
  o tre, secondo il ruolo)» dove diceva «le sue 6 forme».
- **Ritocchi.** Nell'album «Dalla base 2, dal tuo 5° turno»: la virgola va a capo col suo pezzo,
  il «·» restava appeso in fondo alla riga a 390 px. Il ruolo della base è «col Risveglio» («Base ·
  Brace · col Risveglio»): «Risveglio» da solo sembrava il nome della forma già risvegliata. Dove
  la parola «Risveglio» è già scritta accanto (la carta immagine, il titolo della sezione
  nell'album, il titolo «Risveglia X») il segno dell'occhio è solo un disegno (`aria-hidden`), e il
  lettore di schermo non dice più «Risveglio Risveglio». L'etichetta che sale da una creatura in
  panchina parte dentro la carta e non copre più l'attiva (misurato: zero pixel dell'attiva
  coperti). Il registro dice ancora «Turno 9» accanto al «giro 5» del foglio: lasciato com'è.
- **Il campo `abilita` nel registro.** `regole.ts` scrive l'abilità nella voce del messaggio per
  Fotosintesi, Piove su di te e Pesciolini pulitori (`{ v: "messaggio"; abilita?: Abilita }`), e la
  vista legge il campo invece di guardare se la frase comincia col nome: una frase riscritta non
  spegne più l'annuncio in silenzio. Il cambio è piccolo: un campo facoltativo e tre chiamate, nessun
  conto toccato. Test: un messaggio che comincia col nome ma senza il campo non accende niente; nei
  60 duelli interi ogni messaggio che nomina un'abilità porta il campo, e solo quelli.
- **Test mirati sugli annunci del colpo**: col tetto dei bonus (Focolare portato a 50 con
  `vi.mock`, in `test/tetto-bonus.test.ts`) la scritta dice «Focolare +40», non +50; lo
  Sfondamento salta Roccia madre e non la nomina; Focolare dalla panchina contro uno Scudo finisce
  al colpo minimo e non si nomina; Ombra qualsiasi senza differenza nei danni, sopra.

### Cosa resta aperto

- **Il Risveglio a 2 mana dal 5° turno l'hai scelto tu l'08/12**, sapendo che diventa quasi
  automatico appena si apre: su 300 duelli (mazzi iniziali e mazzi di un ruolo solo) 203 hanno un
  Risveglio, e in 173 il primo arriva al turno 9 o al 10, mai prima; con 5–6 mana si risvegliano
  due bestie nello stesso turno. Le misure dei ruoli lo comprendono e stanno nella banda; come si
  sente in partita lo dirà il gioco. Le alternative stanno nella tabella del passo B.
- **La durata sta a 6,1–6,3 giri** fra i mazzi iniziali: dentro i 6–10 del §9, ma vicina al bordo
  basso. Le leve che la allungherebbero ancora (i PV dell'umanoide, il danno dello spirito)
  spostano i ruoli fuori dalla banda.
- **Chi comincia, nelle coppie di vie, vince il 55–59%**: dentro, ma sul bordo come prima (56–57%).
  Tutte le varianti con la bestia a 40 danni lo alzano di un punto o due; fra quelle misurate su
  tutti e cinque i gruppi, quella scelta è la sola che lo tiene sotto il 60% in ognuno.
- **Campioni e Nico sono più duri**: 31–42% (prima 40–45%), Nico al 25% sui semi del test, contro la
  soglia del 15%. Il più facile arriva al 92% in un gruppo, contro il tetto del 95%.
- **Col mazzo di Ondina il Control batte l'Utility fino al 65%** a via fissa (la coppia sui tre
  mazzi sta al 53–59%); l'Aggro contro l'Utility è sceso dal 68% al 64%.
- **Il tetto di +40** non scatta mai coi numeri di oggi (la scritta a video col tetto la prova un
  test, con Focolare finto a 50). E **nessuna bestia ha la Carica**, quindi i
  +20 del Risveglio come evoluzione sono una regola pronta che oggi non si vede.
- **Il Furto non è più su nessuna forma**: stava sulle forme sparite. Il ramo resta nelle regole e
  nell'IA, e `test/furto.test.ts` lo prova prestandolo a una forma finta.
- **La pioggia sulla creatura promossa.** Se l'attacco manda KO il difensore e l'avversario promuove
  una creatura che la pioggia finisce, l'IA non conta quel premio in più. Non l'ho aggiunto: chi
  entra lo sceglie l'avversario, quindi il premio è sicuro solo se la pioggia finirebbe chiunque
  in panchina, e col Richiamo e i colpi alla panchina il conto di chi resta si intreccia. È una
  sottostima: al più una mossa un po' meno buona, mai una partita regalata.
- **Dopo il passo C (la veste).** Fatto: vedi «Passo C: la veste delle creature», compreso quello
  che il passo B chiedeva (il perché del Risveglio prima del 5° turno con `risveglioAperto`, il
  prezzo letto da `COSTO_RISVEGLIO`, la misura del primo Risveglio rifatta sui numeri nuovi).
- **I premi delle tre vie sono stati scelti su numeri che non ci sono più.** Il 07/12 le tre vie
  nello stesso duello arrivavano nel 39–44% dei duelli e la vittoria con tre vie in uno su quattro;
  sui numeri del passo B sono al 17–18% e all'11% (la fase 2 dal 92% al 66–70%). I premi sono
  rimasti gli stessi (fase 2 40, tre vie 50, vittoria con tre vie una busta): se le tre vie, ora
  più rare, vadano pagate di più lo decidi tu.
- **Le tre note per la fase 4** (le righe e i disegni delle risvegliate, il conto «Le N forme
  evolute» dell'Officina, Aurelio e Selene che «giocano Marosone» e «Selvarbo» in `personaggi.ts`):
  chiuse nella fase 4, vedi §15.

## 14. Cosa è cambiato strada facendo (fase 3)

*Il passo A della fase 3, dell'08/12/2026: gli eventi del §5 e il Branco del §6, nelle regole e
nell'intelligenza. Le regole e l'IA sono fatte e i test sono verdi, senza soglie allargate. Le
soglie del §9 però non reggono tutte con gli eventi imposti uno per uno: con la Burrasca e con
l'Arsura i duelli fra i mazzi iniziali scendono sotto i 6 giri, con le Stelle cadenti tre duelli su
dieci fra le coppie di vie finiscono a mazzo vuoto, con la Luna piena un ruolo passa il 60% in un
gruppo di semi. I numeri degli eventi sono già al loro minimo (un mana, 10 danni, una carta), e
le leve degli altri numeri provate spostano i ruoli fuori dalla banda: come chiedeva il passo, mi
sono fermato e le scelte sono in «Cosa resta aperto». Dopo la revisione, l'08/12, l'utente le ha
fatte: le Stelle cadenti danno solo il mana, la durata con la Burrasca e con l'Arsura resta com'è,
gli sforamenti piccoli sono accettati (vedi «Correzioni della revisione del passo A»).*

### Passo A: gli eventi e il Branco

**Gli eventi nelle regole** (`src/duello/regole.ts`; i numeri in `src/carte/numeri.ts`, sezione
«Gli eventi»)

- **Quale.** Lo estrae `nuovoDuello` da un generatore a parte, col seme del duello mescolato a una
  costante (`SALE_EVENTO`): stesso seme, stesso evento, e il generatore del duello non avanza di
  un passo, quindi moneta, mani, premi e mescolamenti sono quelli di prima. Lo prova un test che
  rigioca 30 duelli fino al turno 5 e ne confronta l'impronta con quella del commit 93a421b,
  l'ultimo senza eventi; un altro conta 4000 semi: ognuno dei quattro fra il 22 e il 28%, anche
  separando chi comincia. Per le misure `OpzioniDuello.evento` lo impone (null: nessun evento).
- **Quando.** Fino alla fine del turno 2 sta in `eventoCoperto`. Al passo 8 della fine del turno 2
  passa in `evento` e il registro scrive l'annuncio («Alla fine del prossimo giro: Arsura (niente
  cure: …)»); alla fine del turno 4 l'arrivo («Arriva l'Arsura!»). Vale dal turno 5
  (`eventoInVigore`), cioè dal 3° giro, e si somma al Tramonto.
- **Il registro.** Una voce nuova, `evento`, con l'evento e il momento (`annuncio` o `arrivo`); i
  messaggi della Burrasca, dell'Arsura e delle Stelle hanno il campo `evento`, come quelli delle
  abilità hanno `abilita`.
- **Luna piena**: un mana in più dopo le penalità, fino a 9 (`MANA_MASSIMO_EVENTI`); la voce del
  mana lo dice («2 in meno, uno in più per la Luna piena»).
- **Burrasca**: la ritirata costa `costoRitirata`, zero con la Burrasca, ma resta una per turno e
  Radici e Sonno la bloccano; al passo 3 l'attiva di chi ha giocato prende 10, non se il veleno l'ha
  già portata a 0 PV.
- **Arsura**: il Rigenera colpisce e non cura («Arsura: X non si riprende»), la Fotosintesi tace,
  Borraccia e Acqua di fonte non hanno bersagli (`bersagliAiuto`), le Erbe sì. La Regressione è
  quella di sempre.
- **Stelle cadenti**: `controllaKO` conta i KO subìti; al passo 7, per ognuno di chi ne ha subiti,
  la frase, una carta per KO e il mana in più nel suo prossimo turno, uno solo. A mazzo vuoto non
  pesca e non perde. (Dopo la revisione solo il mana: vedi «Correzioni della revisione del passo A».)
- **La fine del turno** fa gli otto passi del §5 in quest'ordine, e lo prova un test passo per
  passo. Il pareggio è quello di prima, anche quando a far cadere l'ultima creatura è la Burrasca.
- **Il Branco**: un effetto d'attacco, `branco`, che conta le altre creature del tipo
  dell'attaccante in campo (`compagniDiTipo`), 10 l'una fino a 30. Sta coi bonus che non vengono
  dalla mossa, dentro il tetto di 40.

**L'evento coperto e l'IA** (`src/duello/ia.ts`). `mossaIA` legge una vista dello stato
(`vistaIA`) senza `eventoCoperto` e col seme a zero: il seme porta all'evento, perché il generatore
avanza sommando una costante e le estrazioni fatte si contano dal registro. Il perché sta sopra la
funzione. Due test: con i quattro eventi, 8 semi e i tre livelli, le mosse fino all'annuncio sono
le stesse; e in ogni momento di un duello prima dell'annuncio, cambiando evento coperto e seme, la
mossa non cambia.

**L'IA dopo l'annuncio** (vale per tutti i livelli: il livello 1 usa gli stessi conti, solo più
grezzi)

- **Luna piena**: `manaPrevisto` conta il mana in più, quindi `crescita` e `manaPerso` lo sanno
  (un Gelo fa meno male a chi ne avrà 9).
- **Burrasca**: la ritirata gratis la vedono `possibili` e il conto del mana; nelle previsioni della
  fine del turno l'attiva prende i suoi 10 (`danniAFineTurno`, `valoreForma`); e `valutaRitirata`
  ritira un'attiva che la Burrasca finirebbe, se chi entra regge.
- **Arsura**: dall'annuncio Rigenera e Fotosintesi valgono zero; la Borraccia non si tiene da parte
  (soglia 20 invece di 30–40) e l'Acqua di fonte si gioca con un terzo dei PV di danni invece della
  metà; dall'arrivo non si possono più giocare.
- **Stelle cadenti**: un KO fatto vale meno, uno subìto costa meno (`scontoStelle`: un mana e una
  carta; dopo la revisione un mana solo), nel colpo, nella Fionda e nella ritirata.
- **Il Branco**: evocare una creatura del tipo di chi il Branco ce l'ha (o può prenderlo) vale 10
  (`valoreBranco`), e il colpo col Branco lo conta già il passo avanti, quindi a parità promuove chi
  ce l'ha. Lo provano due test costruiti a parità: senza Branco l'IA prende la prima scelta, col
  Branco la stessa nei due ordini.
- **Le previsioni contro le regole**: il test di `risveglio.test.ts` ora gioca i duelli col loro
  evento (8056 confronti), e uno nuovo impone i quattro eventi su 40 duelli: 5179 confronti dei
  danni, 154 con la Burrasca, 19 con l'Arsura; 1163 del mana, 300 con la Luna piena, 16 con le
  Stelle (quelle si vedono dalla promozione dopo un KO).

**Le forme col Branco** (`VIE` in `src/carte/forme.ts`, il perché sopra la tabella): tutte e sei
dell'umanoide, Aggro.

| Tipo | Forma | Prende il posto di | Che resta su |
|---|---|---|---|
| Brace | Fiammagno (fase 2), «Corona ardente» | Schegge | Cenerino, della stessa Brace |
| Germoglio | Felcina Aggro 1, «Foglia lama» | Schegge | Cenerino e Volticchio |
| Pietra | Ciottolo Aggro 2, «Valanga furiosa» | Furia | Ciottolo Aggro 1: era l'unico effetto ripetuto nella sua linea |
| Tuono | Scattino Aggro 2, «Saetta che trapassa» | Sfondamento | Felcina Aggro 2 |
| Marea | Medusella Aggro 2, «Pioggia di filamenti» | Schegge | Cenerino e Volticchio |
| Ombra | Penombra Aggro 2, «Eclissi» | Grazia | Medusella Aggro 1 |

Un effetto ripetuto dentro la stessa linea, fra le forme Aggro, c'è solo in Ciottolo (la Furia due
volte; il Veleno doppio di Medusella è Utility, e il Branco è della famiglia Aggro). Per gli altri
tipi ho letto il §6 come «un effetto che il gioco non perde»: il Branco prende il posto di uno che
resta su un'altra forma, del suo tipo dove c'è (le Schegge della Brace), e nessun effetto sparisce.
Il danno scritto è quello della Furia (40 e 90): senza compagne Felcina, Fiammagno e Medusella
colpiscono 10 meno di prima e Scattino 20; con tre compagne 20 di più, Scattino 10. Ciottolo e
Penombra partono dagli stessi 90. I nomi degli attacchi restano quelli di prima (vedi «Cosa resta
aperto»). `asset/VALORI.md` è rigenerato con `node scripts/asset.ts` (cambiano i valori delle sei
forme); il LEGGIMI non cambia.

Perché l'umanoide: il Branco vale solo con compagne del tipo in campo, e i mazzi dei ruoli (una
base per tipo) non le hanno mai. Sugli spiriti Aggro, che hanno una fase sola, il Branco toglieva
allo spirito l'effetto che gli serve per tutta la partita (vedi «Provato e scartato»).

**A video** (`src/schermi/duello-vista.ts`, l'unico file di `src/schermi` toccato). Annuncio e
arrivo vanno nel registro e nella barra come le altre voci (`duello.ts` non cambia: il suo ramo di
default scrive il testo della voce), e restano a video quanto il Tramonto. La vista rigiocata sa
l'evento dall'annuncio e fa pagare la ritirata quello che costa: con la Burrasca il foglio
dell'attiva la scrive con la gemma grigia dello zero e il trascinamento dice «gratis». Con l'Arsura Borraccia e Acqua di fonte sono spente, e il motivo lo dice. Il Focolare a
video si conta spegnendo solo chi lo porta (`senzaAbilita`): togliendo tutto il campo, il Branco
delle compagne finiva nel suo «+N» (`test/branco-tetto.test.ts`, col Branco a 20 e il Focolare a 30
per far tagliare i due tetti).

**La prova a video** (Playwright contro Rocco, un duello intero per evento, cercando la partita il
cui primo duello ha quell'evento): Arsura, Burrasca e Luna piena a 1280×800, Stelle cadenti a
390×844 col tocco. In tutti e quattro la barra dice l'annuncio alla fine del primo giro («Alla fine
del prossimo giro: …») e l'arrivo alla fine del secondo, e il registro li ha tutti e due, in
quest'ordine. Con l'Arsura l'Acqua di fonte non si gioca e il foglio dice «C'è l'Arsura: niente
cure fino alla fine del duello»; con la Burrasca la ritirata costa zero e il registro scrive «il
vento sferza» l'attiva di chi ha giocato; con la Luna piena la voce del mana dice «uno in più per
la Luna piena»; con le Stelle cadenti il registro scrive il mana in più a chi ha subito il KO.
Quando il KO di un attacco obbliga a promuovere, l'arrivo viene dopo «… entra in campo»: le regole
promuovono prima di chiudere il turno, e l'arrivo è l'ultimo passo della fine del turno.

**Le misure** (`scripts/misure-vie.ts`, la sezione nuova `eventi`; i gruppi di semi 0–4). Prima:
il commit 93a421b, senza eventi. Dopo: questo codice, ogni duello con l'evento del suo seme.

| | Prima | Dopo | Soglia |
|---|---|---|---|
| Mazzi iniziali fra loro | 47–58% | 47–60% | 35–65% |
| Vie scelte dall'IA libera (Aggro, Control, Utility) | 29–31, 34–35, 35–37% | 27–29, 35–36, 36–37% | ≥ 20% |
| Coppie di vie | 45–59% | 44–58% | 40–60% |
| Chi comincia: mazzi, vie, palestre, ruoli | 47–51, 55–59, 45–51, 47–50% | 45–51, 54–57, 43–49, 45–50% | 40–60% |
| Giri medi: mazzi, vie, palestre | 6,1–6,3; 8,4–8,6; 6,2–7,1 | **5,97**–6,2; 8,2–8,4; 6,1–6,9 | mazzi 6–10 |
| Mazzo vuoto: mazzi (su 1200), vie (su 1080), palestre (su 792), ruoli (su 1200) | 0–4, 3–11, 0–1, 1–3 | 24–45, 80–99, 2–32, 21–27 (fino al 9,2%) | ≤ 10% |
| Turno più lungo | 23 | 23 | ≤ 24 |
| Ruoli | 47–55% | 44–56% | 40–60% |
| Livello 2 contro 1; 3 contro 2 | 68–72%; 47–51% | 69–72%; 47–53% | 3 contro 2: ≥ 60% (passo B) |
| Membri (il più duro) | 70–74% (56–64%) | 68–73% (56–64%) | |
| Maestri (il più duro) | 36–47% (25–39%) | 38–41% (28–33%) | |
| Campioni e Nico (il più duro) | 31–42% (25–36%) | 33–40% (25–36%) | il più duro > 15% |

Con l'evento imposto a tutti i duelli (stessi semi per tutti, 200 duelli a coppia fra i mazzi
iniziali e fra i ruoli, 60 per le coppie di vie, 12 per mazzo nelle palestre; gruppi 0–4):

| | Senza eventi | Luna piena | Burrasca | Arsura | Stelle cadenti |
|---|---|---|---|---|---|
| Mazzi iniziali | 48–56% | 46–57% | 46–58% | 48–57% | 46–60% |
| Via meno scelta | 28% | 27% | 28% | 28% | 27% |
| Coppie di vie | 42–59% | 42–55% | 43–60% | 45–**60,x**% (gruppo 4) | 43–59% |
| Ruoli | 45–55% | 45–**63**% (gruppo 1) | 42–53% | 41–55% | 42–53% |
| Giri fra i mazzi iniziali | 6,16–6,36 | 6,22–6,36 | **5,75–5,92** | **5,69–5,87** | 6,21–6,42 |
| Spostamento della durata | | −0,11…+0,06 | −0,41…−0,49 | −0,47…−0,57 | −0,01…+0,06 |
| Mazzo vuoto, il gruppo peggiore: mazzi, vie, ruoli, palestre | 0,3; 0,8; 0,3; 0% | 0,4; 0,7; 0,2; 0,5% | 0,2; 0,3; 0,1; 0,1% | 0,1; 0,2; 0,1; 0% | **10,8; 31,0**; 9,4; **10,4**% |
| Chi comincia | 46–58% | 45–59% | 44–58% | 42–55% | 44–56% |
| Turno più lungo | 23 | 23 | 23 | 22 | 22 |
| Il campione più duro | 28–36% | 22–36% | 28–31% | 22–33% | 19–33% |

Nessun evento sposta la durata di più di due giri. Le soglie che non reggono sono in grassetto: la
durata con la Burrasca e con l'Arsura in tutti e cinque i gruppi, il mazzo vuoto con le Stelle
(le coppie di vie in tutti e cinque, i mazzi iniziali e le palestre in due), un ruolo con la Luna
piena (due evoluzioni contro solo base al 63% nel gruppo 1, al 60% negli altri) e una coppia di vie
con l'Arsura (Control–Utility appena sopra il 60% nel gruppo 4). Con l'evento del seme, cioè come
si gioca, la durata fra i mazzi iniziali scende a 5,97 giri nel gruppo 1.

**Provato e scartato** (le uscite stanno nella cartella delle misure della sessione)

- **Il Branco sugli spiriti Aggro** (Cenerino, Ghiandino, Basaltino, Volticchio, Ondina, Nebbiolo,
  al posto di Schegge, Furia e Carica): una evoluzione contro solo base al 31–41% (fuori in quattro
  gruppi), due evoluzioni contro una al 59–64% (fuori in tre); l'Aggro scelto il 23–24%. Senza
  eventi lo stesso (35% e 62% nel gruppo 0), quindi era il Branco. **Col Branco a 50 e 100** su
  quelle forme (lo spirito colpisce per 70): una contro solo base al 38–46% (fuori nel gruppo 4), e
  la durata fra i mazzi iniziali a 5,93–6,0 in tre gruppi.
- **Le Stelle cadenti con l'IA che tiene il mazzo**: non c'è niente da tenere. Su 180 duelli fra le
  coppie di vie (gruppo 0) con le Stelle, 50 finiscono a mazzo vuoto, e chi perde ha pescato in
  media 8,78 carte a inizio turno, 1,00 alla scoperta, 1,88 per le Stelle e 0,04 per scelta sua
  (aiuti e attacchi che pescano). `scorta` in `ia.ts` già pesa le carte tolte dal mazzo.
- **Le Stelle cadenti senza la carta** (`PESCA_STELLE` a 0, solo il mana): a mazzo vuoto lo 0,1–0,2%
  fra i mazzi iniziali e lo 0,6–0,9% fra le coppie (gruppi 0 e 1), i mazzi al 47–57%, i ruoli al
  43–50%. Funziona, ma toglie all'evento metà di quello che hai scritto: è una scelta tua.
- **Tutte le basi a 10 PV in più** (umanoide 60–70, spirito 80–90, bestia 130), per allungare i
  duelli: senza eventi 6,52–6,60 giri, con la Burrasca 6,01–6,07, con l'Arsura 6,03–6,08 (gruppi 0
  e 1); ma la bestia a 130 rompe i ruoli: due evoluzioni contro solo base al 36%, una contro solo
  base al 35–37% senza eventi, al 34–36% con la Luna piena.
- **Solo umanoide e spirito a 10 PV in più** (la bestia resta a 120): la durata quasi non si muove,
  6,19–6,29 senza eventi, 5,82–5,83 con la Burrasca e 5,75–5,76 con l'Arsura (gruppi 1 e 3). La
  durata la tiene la bestia, come diceva il passo B della fase 2.

### Correzioni della revisione del passo A

*Una revisione indipendente del passo A non ha trovato errori gravi: due MINOR e tre LOW, corretti
qui. Dopo la revisione l'utente ha deciso le soglie degli eventi che il passo A aveva lasciato
aperte (08/12/2026).*

**Le scelte dell'utente**

- **Stelle cadenti: solo il mana.** Chi subisce un KO ha un mana in più nel suo prossimo turno,
  fino a 9, uno solo anche dopo due KO; la carta non c'è più. La pesca è tolta dal codice, non
  messa a zero: niente più `PESCA_STELLE`, e al posto del conto dei KO (`koSubiti`) c'è un segno
  (`koSubito`), perché il numero dei KO non serve più. Cambiano la riga del §5, il testo
  dell'annuncio («chi subisce un KO ha un mana in più nel suo prossimo turno, fino a 9») e i test,
  che ora pretendono che dopo la frase delle Stelle non si peschi niente. A video basta il testo
  dell'evento: una passata veloce contro Rocco (1280×800) mostra l'annuncio nuovo nella barra e nel
  registro, e dopo «Stelle cadenti: nel tuo prossimo turno avrai un mana in più» solo la carta del
  turno.
- **La durata con la Burrasca e con l'Arsura resta com'è** (5,69–5,92 giri contro i 6–10 del §9):
  l'utente la prova giocando. Nessun numero e nessuna soglia cambiano. Con l'evento del seme, cioè
  come si gioca, la durata fra i mazzi iniziali sta a 5,98 giri in un gruppo di semi su cinque.
- **Gli sforamenti piccoli sono accettati**: con la Luna piena due evoluzioni contro solo base al
  60–63% (il 63% in un gruppo), e Control–Utility appena sopra il 60% in un gruppo.
- **Decisi dall'orchestratore**: il livello 1 sa l'evento come gli altri, perché il brief dice
  «l'IA» senza livelli; i nomi degli attacchi col Branco si rivedono nella fase 4, insieme ai
  disegni.

**Le correzioni**

- **M1, il commento della durata in `test/vie-mazzi.test.ts`.** Diceva 6,1 giri e un margine di
  due decimi: era la misura di prima degli eventi. Con gli eventi del seme, sui semi del test, la
  durata è 5,98 giri, 8 centesimi sopra la soglia di 5,9, che non cambia. Il commento ora dice i
  numeri veri, che la durata con gli eventi l'ha lasciata così l'utente, e di guardare lo script
  sui cinque gruppi prima di toccare qualcosa se un giorno diventa rossa.
- **M2, il §6 alla lettera vale per un tipo solo.** Il §6 vuole il Branco «al posto di un effetto
  che nella sua linea si ripete», e fra le forme Aggro un effetto ripetuto in una linea c'è solo
  nella Pietra (la Furia di Ciottolo). Negli altri cinque tipi il Branco ha preso il posto di un
  effetto che resta su un'altra forma. Il codice non cambia, ma i numeri sono questi: le Schegge
  passano da 5 forme a 2 (Cenerino e Volticchio), lo Sfondamento da 2 a 1 (Felcina Aggro 2), la
  Grazia da 2 a 1 (Medusella Aggro 1), la Furia da 4 a 3. È uno scostamento dal §6 che l'utente può
  voler rivedere («Cosa resta aperto»).
- **L1, il Branco con la via fissa.** `valoreBranco` guardava le evoluzioni di tutte le vie: un'IA
  fissa su Control o Utility (le misure delle coppie di vie) dava 10 punti a un Branco che non
  avrebbe mai preso. Ora riceve `piano` e `fissa`, e con `fissa` guarda solo le forme della via del
  piano e quelle senza via (il Risveglio). Lo prova un test con Ciottolo e Scattino, pari in tutto
  tranne il tipo, e Grevo in panchina.
- **L2, la Nebbia e l'Arsura.** Per la Nebbia Borraccia e Acqua di fonte valevano come sempre anche
  quando non si potevano più giocare. Ora `valoreInMano` riceve lo stato, e le cure valgono zero se
  l'Arsura sarà in vigore nel prossimo turno di chi scarta: con l'Arsura annunciata e la Nebbia al
  turno 3, la cura si gioca ancora al 4 e vale come sempre. Lo prova un test ai turni 3, 4 e 9.
- **L3, l'evento nascosto provato sull'accesso.** `test/evento-nascosto.test.ts` dà a `preparaIA` e
  a `mossaIA` lo stato dentro un Proxy che lancia a ogni lettura di `eventoCoperto` e di `seme`, e
  gioca 48 duelli interi (quattro eventi, tre livelli, quattro semi: 1528 mosse dell'IA). Per
  passarlo `vistaIA` copia i campi uno per uno saltando i due nascosti: la copia di prima
  (`{ ...s }`) li leggeva tutti, e poi li buttava via. La `prepara` delle regole riceve lo stato
  vero, perché lo clona intero e un Proxy non si clona. Provato anche al contrario: con la copia di
  prima in `vistaIA`, o con una lettura del seme in `preparaIA`, il test diventa rosso.
- **Lo sconto delle Stelle nell'IA** (`scontoStelle`) era un mana e una carta, 8 + 8 punti; senza
  la carta è un mana, 8. Misurato testa a testa con le Stelle imposte, mazzi iniziali, lati
  alternati: lo sconto a 8 contro quello a 16 vince il 50,1% e il 48,9% al livello 2 (1000 duelli
  per gruppo di semi, gruppi 0 e 1) e il 52,2% al livello 3 (600 duelli, gruppo 0); contro nessuno
  sconto il 50,0%, il 48,8% e il 52,3%. Le differenze stanno dentro il caso (più o meno 3 punti),
  quindi resta quello che l'evento vale adesso: un mana.
- **I numeri nei commenti dei test sono rimisurati** con tutte le correzioni: le previsioni della
  fine del turno (`test/risveglio.test.ts`) 7886 confronti, prima 8056; quelle dei danni e del mana
  con gli eventi imposti (`test/eventi-duello.test.ts`) 5137 e 1168, con 19 confronti sulle Stelle
  cadenti; la coppia dei ruoli (`test/ruoli.test.ts`) al 45% sui semi del test, 45–56% sui cinque
  gruppi. Nessuna soglia delle misure nei test è cambiata.

**Le misure di nuovo** (`scripts/misure-vie.ts`, sezioni `tutto` ed `eventi`, gruppi di semi 0–4,
con tutte le correzioni). Le Stelle cadenti imposte a tutti i duelli:

| Stelle cadenti | Con la carta (passo A) | Solo il mana | Soglia |
|---|---|---|---|
| Mazzi iniziali | 46–60% | 47–58% | 35–65% |
| Via meno scelta | 27% | 27% | ≥ 20% |
| Coppie di vie | 43–59% | 43–58% | 40–60% |
| Ruoli | 42–53% | 42–55% | 40–60% |
| Giri fra i mazzi iniziali | 6,21–6,42 | 6,20–6,41 | 6–10 |
| Spostamento della durata | −0,01…+0,06 | −0,01…+0,05 | ≤ 2 giri |
| Mazzo vuoto, il gruppo peggiore: mazzi, vie, ruoli, palestre | **10,8; 31,0**; 9,4; **10,4**% | 0,2; 0,8; 0,3; 0,3% | ≤ 10% |
| Chi comincia | 44–56% | 46–60% | 40–60% |
| Turno più lungo | 22 | 23 | ≤ 24 |
| Il campione più duro | 19–33% | 25–36% | > 15% |

Con l'evento del seme, cioè come si gioca:

| Evento del seme | Passo A | Dopo le correzioni | Soglia |
|---|---|---|---|
| Mazzi iniziali fra loro | 47–60% | 47–59% | 35–65% |
| Vie scelte dall'IA libera (Aggro, Control, Utility) | 27–29, 35–36, 36–37% | 27–28, 35–36, 36–37% | ≥ 20% |
| Coppie di vie | 44–58% | 44–59% | 40–60% |
| Chi comincia: mazzi, vie, palestre, ruoli | 45–51, 54–57, 43–49, 45–50% | 44–50, 55–59, 44–51, 45–51% | 40–60% |
| Giri medi: mazzi, vie, palestre | **5,97**–6,2; 8,2–8,4; 6,1–6,9 | **5,98**–6,2; 8,2–8,4; 6,1–6,9 | mazzi 6–10 |
| Mazzo vuoto: mazzi (su 1200), vie (su 1080), palestre (su 792), ruoli (su 1200) | 24–45, 80–99, 2–32, 21–27 | 0–6, 4–6, 0–2, 0–2 (al più lo 0,6%) | ≤ 10% |
| Turno più lungo | 23 | 23 | ≤ 24 |
| Ruoli | 44–56% | 45–56% | 40–60% |
| Livello 2 contro 1; 3 contro 2 | 69–72%; 47–53% | 67–72%; 47–51% | 3 contro 2: ≥ 60% (passo B) |
| Membri (il più duro) | 68–73% (56–64%) | 67–74% (56–64%) | |
| Maestri (il più duro) | 38–41% (28–33%) | 37–44% (28–33%) | |
| Campioni e Nico (il più duro) | 33–40% (25–36%) | 33–42% (25–36%) | il più duro > 15% |

Il mazzo vuoto torna vicino a dov'era prima degli eventi (commit 93a421b: 0–4, 3–11, 0–1, 1–3).
Gli altri eventi imposti danno i numeri del passo A, durata compresa, tranne le coppie di vie, che
l'L1 rimescola un poco (e con loro, di un punto al più, chi comincia e il mazzo vuoto contati su
quei duelli): Control–Utility con l'Arsura passa dal 60,x% al 60% nel gruppo 4, e con la
Burrasca dal 60% al 62% nel gruppo 3. Con cinque volte i duelli (300 a mazzo invece di 60) la
stessa coppia con la Burrasca sta al 57,6% sia con l'L1 sia senza, e con l'Arsura al 58,7% (58,3%
senza): sono i semi, non l'L1. È uno sforamento piccolo come quelli accettati, ma non è fra quelli
che l'utente ha visto, quindi lo segnalo.

### Passo B: il livello 3

*Il passo B della fase 3, dell'08/12/2026: il livello 3 del §7, in un modulo suo
(`src/duello/ia3.ts`). Contro il livello 2 vince il 61–67% nei cinque gruppi di semi (prima
47–51%), e un suo turno dura in media 11–12 ms su questo PC, al più 0,2 s. I campioni restano
battibili ma sono più duri di prima: il più duro, su 24 duelli per mazzo, sta fra il 18 e il 29%
con l'evento del seme (prima 25–36%), e con uno dei quattro eventi imposto non scende sotto il
16,7%. Quanto pensa, cioè l'istinto a 60, è deciso: vedi «Quanto istinto». Dopo la revisione il
livello 3 non sa più la lista del tuo mazzo, l'istinto è a 55 e le soglie si leggono sui cinque
gruppi di semi insieme: i numeri di adesso sono in «Correzioni della revisione del passo B».*

**Come pensa** (`src/duello/ia3.ts`; in `ia.ts` solo l'aggancio in `mossaIA`, la costante dei
campi nascosti e due funzioni esportate, `valoreMossa` e `valoreOrdine`)

- **I mondi, cioè senza barare.** Parte dalla vista di `mossaIA` (`vistaIA`, senza l'evento
  coperto e senza il seme) e toglie anche quello che una persona al suo posto non vede: la mano
  dell'avversario, l'ordine dei due mazzi e i premi. Le carte nascoste di ogni lato (per
  l'avversario mano, mazzo e premi, per sé mazzo e premi) si rimettono insieme e si
  ridistribuiscono, ognuna nella sua zona con lo stesso numero di carte, con un generatore il cui
  seme viene solo da cose pubbliche: il turno, il lato e QUALI carte sono nascoste, ordinate per
  nome, quindi mai dove. L'evento non ancora annunciato si estrae fra i quattro in ogni mondo.
  Dentro lo stesso turno i mondi sono gli stessi, così alla mossa dopo i tavoli già valutati si
  ritrovano in memoria.
- **Le giocate.** Nel primo mondo prova le sequenze del turno in un ordine fisso — gli aiuti che
  preparano, evocare, evolvere, la ritirata, gli aiuti sull'attiva, e per ultimo l'attacco (ogni
  bersaglio) o il passo — così la stessa giocata in due ordini si prova una volta sola. Entrano
  tutte le evocazioni, le tre forme migliori per creatura (anche quelle che il livello 2 scarta),
  gli aiuti che il 2 giocherebbe (`valoreMossa` sopra zero), la ritirata verso chi ha più PV o
  per le ragioni del 2, una Lente sola: l'ordine delle carte lo sceglie dopo, guardandole, come al
  tavolo. Dopo il Taccuino, lo Zaino e il Ricordo il turno lo finisce il livello 2, perché le carte
  pescate le conosce solo il mondo.
- **La risposta.** Le tre giocate migliori del primo mondo si rigiocano in sei mondi; l'avversario
  risponde come il livello 2, con le carte del mondo, e il tavolo che resta prende un voto. Vince
  la media più alta, e si fa la sua prima mossa: alla mossa dopo il livello 3 ripensa dal tavolo
  nuovo. Una Bussola o un Seme pensati in un mondo cercano la stessa carta al tavolo vero, o la
  prima per nome se lì è fra i premi.
- **Il voto** (`valuta`): 300 punti a premio; per ogni creatura i PV che le restano, una volta e
  mezza il colpo contro l'attiva avversaria (`calcolaColpo`: il Branco, il Focolare, le debolezze,
  le resistenze, la Roccia madre), l'abilità di una risvegliata (40 punti a PV pieni, in
  proporzione ai PV), 10 se può ancora evolvere e 15 se è della via del piano; 6 punti a carta in
  mano fino a 6; 80 in meno con la panchina vuota, 40 in meno per ogni carta che manca al mazzo
  sotto le tre; e la minaccia di chi muove adesso: se il suo colpo manda KO l'attiva dell'altro,
  mezzo premio, o un decimo della vittoria se quel KO chiude il duello. L'evento annunciato entra da solo: i
  mondi giocano con le regole vere.
- **Il limite** è un numero di nodi, non il tempo, così le mosse sono le stesse su ogni PC: una
  mossa eseguita vale un nodo, una mossa del livello 2 dentro una simulazione quante sono le mosse
  che può provare. Nel gioco 6000 (un quarto alle giocate, il resto alle risposte), nei test 100
  (`test/limiti-ia.ts`, caricato da `vite.config.ts` prima di ogni file): circa 5 ms a turno.
- **L'istinto.** Pensando ogni turno vincerebbe il 79–85% contro il livello 2, e i campioni
  diventerebbero un muro: il più duro al 7–12% per il giocatore automatico. Così 60 turni su 100
  li gioca d'istinto, come il livello 2 nel primo mondo (`LIMITI_GIOCO` in `ia3.ts`; il numero è
  deciso, vedi «Quanto istinto»; dopo la revisione 55). La moneta viene dal turno, dal lato e dalle
  carte nascoste dell'avversario ordinate per nome: non vede niente di nascosto nemmeno lei (dopo la
  revisione, da cose pubbliche e dalle sue carte: vedi sotto).

**I test**

- **`test/livello3.test.ts`, il «senza barare» del §7.** Più di cinquanta tavoli presi da sei
  duelli veri contro il livello 2 (ogni mossa dei primi quattro turni, dove l'evento è ancora
  coperto, e altre otto per duello): la mossa deve restare la stessa cambiando la mano e il mazzo
  dell'avversario (le stesse carte ridistribuite), l'ordine del proprio mazzo, il seme del duello,
  l'evento coperto (gli altri tre) e tutto insieme, senza istinto e con quello del gioco. Della
  Bussola e del Seme conta quale carta prendono, non il posto nel mazzo; della Lente che si gioca,
  non l'ordine. Provato al contrario: con la mano avversaria nel seme dei mondi, o con le carte
  vere al posto di quelle ridistribuite, il test diventa rosso. Un secondo test chiede gli stessi
  tavoli in un altro ordine: la memoria dei tavoli valutati non cambia le mosse.
- **`test/evento-nascosto.test.ts`** (la revisione del passo A, R1 e R2). I campi che l'IA non
  legge stanno in una costante sola, `CAMPI_NASCOSTI_ALL_IA` in `ia.ts`, che usano sia `vistaIA`
  sia il Proxy del test. Il livello 3 c'era già fra i livelli dei 48 duelli, e passa dalla stessa
  vista. Il Proxy ora guarda anche la fase «scarto» della Nebbia, che i mazzi di quei duelli non
  hanno: un tavolo costruito al turno 1, con l'Arsura coperta e Acqua di fonte e Taccuino in mano,
  ai tre livelli. Provato al contrario: una lettura dell'evento nel ramo dello scarto fa rosso
  questo caso e non i 48 duelli.
- **`test/risveglio.test.ts`**: un'asserzione resta al solo livello 2. Con Nembino non risvegliato
  a 30 PV, Grevo in panchina e il colpo di Penombra che lo manda KO, il 2 attacca e il 3 si
  ritira; finendo il duello 1500 volte da lì al livello 2 vince il 10% attaccando e l'11%
  ritirandosi, cioè le due mosse sono pari. Gli altri test del livello 3 passano senza cambiare:
  il Branco (evoca Grevo accanto alla Pietra col Branco) e le Schegge sulla risvegliata che fa
  piovere erano rossi con il primo voto, che contava il colpo scritto e non le abilità; col colpo
  di `calcolaColpo` e il valore delle abilità sono verdi.
- La suite: 542 test in 23–26 secondi.

**Le misure** (`scripts/misure-vie.ts`, gruppi di semi 0–4, ogni duello con l'evento del suo
seme, l'istinto a 60; la sezione `livelli` ora misura anche il tempo di ogni turno del livello 3,
lanciata da sola). Prima: il passo A con le correzioni della revisione (la tabella qui sopra, con
le palestre a 12 duelli per mazzo).

**Le palestre dello script ora giocano 24 duelli per mazzo iniziale, non 12** (`DUELLI_PALESTRE`;
il test dell'avventura resta a 12, per stare sotto il minuto). Con 12 un campione gioca 36 duelli e
la sua percentuale si sposta di circa 7 punti per caso: con l'istinto a 55 il più duro leggeva il
14% nel gruppo 0 a 12 duelli per mazzo e il 18% a 24, sugli stessi primi semi, cioè la soglia del
15% si leggeva sulla fortuna di un gruppo. Con 24 (72 duelli a campione) il caso pesa circa 5
punti. Il costo: la sezione `palestre` da sola passa a 38 secondi, lo script intero a 121 (gruppo 0,
su questo PC).

| | Prima | Passo B | Soglia |
|---|---|---|---|
| Livello 3 contro 2 (300 duelli per gruppo) | 47–51% | 61–67% (66,7; 62,3; 62,0; 62,0; 61,0) | ≥ 60% |
| Turno del livello 3: medio, 95° percentile, massimo | | 10,6–11,6 ms; 46–49 ms; 115–197 ms | < 500 ms |
| Livello 2 contro 1 | 67–72% | 67–72% | |
| Membri (il più duro) | 67–74% (56–64%) | 70–73% (56–68%) | |
| Maestri (il più duro) | 37–44% (28–33%) | 36–43% (26–36%) | |
| Campioni e Nico (il più duro) | 33–42% (25–36%) | 22–34% (18–29%) | il più duro > 15% |
| Palestre: mazzo vuoto, chi comincia, giri, turno più lungo | 0–2 su 792; 44–51%; 6,1–6,9; 23 | 0–5 su 1584; 44–49%; 6,2–6,7; 23 | ≤ 10%; 40–60%; ; ≤ 24 |

Membri (livello 1) e maestri (livello 2) non passano dal livello 3: i loro numeri cambiano solo
perché i duelli sono il doppio. Il campione più duro è Selene nei gruppi 0, 3 e 4 (18, 29 e 24%) e
Nico nei gruppi 1 e 2 (19 e 22%); sui cinque gruppi insieme (360 duelli per campione) Gaspare sta
al 27,8%, Selene al 25,3%, Aurelio al 31,1%, Nico al 25,6%. Il 3 contro il 2, sui 1500 duelli
insieme, al 62,8%.

Con l'evento imposto a tutti i duelli, i campioni (24 duelli per mazzo, gruppi 0–4):

| Il campione più duro | Luna piena | Burrasca | Arsura | Stelle cadenti |
|---|---|---|---|---|
| Prima, per gruppo | 29–38% | 32–40% | 28–35% | 31–32% |
| Passo B, per gruppo | 19–29% | 17–29% | 19–31% | 18–29% |
| Passo B, il più duro sui cinque gruppi insieme | 24,7% | 25,8% | 25,6% | 25,3% |

La lettura più bassa è la Burrasca nel gruppo 2: Gaspare vince 12 duelli su 72 (16,7%).

Le misure del livello 2 (mazzi iniziali, coppie di vie, ruoli, con l'evento del seme e con quelli
imposti) non cambiano: il livello 2 non passa dal codice nuovo. Le sezioni `iniziali`, `vie` e
`ruoli` del gruppo 0 danno un'uscita identica a quella di `main`, e gli altri gruppi i numeri della
tabella qui sopra (mazzi 47–59%, coppie 44–59%, ruoli 45–56%, la durata a 5,98 giri nel gruppo 1).

**Provato e scartato** (senza istinto, 150 duelli contro il livello 2 nei gruppi 0 e 1, se non è
detto altro; quasi tutto misurato prima del ribasamento sul passo A corretto, con le Stelle che
davano ancora la carta: le differenze fra le prove sono molto più grandi di quello che le Stelle
spostano)

- **Solo il turno, senza la risposta** (una giocata finale, con la prima versione del voto): 74,0 e
  81,3%. Con la risposta, tre giocate in un mondo solo 78,7 e 86,7%, due in due mondi 83,3 e
  83,3%, tre in sei (quella tenuta) 81,7 e 85,0% su 300 duelli. La risposta vale circa cinque
  punti; i sei mondi servono a non giocare per la mano di un mondo solo.
- **La ritirata filtrata come per il livello 2**: 58,0 e 55,3%, contro 78,7 e 85,3%. È la ritirata
  a fare la differenza: il 3 toglie dal colpo chi andrebbe KO e manda avanti chi regge.
- **La ritirata anche verso chi ha meno PV**: 80,7 e 87,3%, dentro il caso, ma il turno costa
  quasi la metà in più e il voto la sbaglia (conta il colpo di chi va in panchina come se restasse): si
  ritirava una risvegliata a 30 PV dietro un Favillo a 20, e il test della risvegliata era rosso.
- **Un giro in più** (il mio turno dopo, giocato dal livello 2, e una seconda risposta): 86,0 e
  84,7%, contro 78,7 e 85,3%, con il turno che dura il doppio. La forza in più l'istinto la
  butterebbe via.
- **Altre manopole della difficoltà al posto dell'istinto** (campioni su 24 duelli per mazzo):
  - un margine (gioca come il 2 a meno che la ricerca non trovi almeno N punti in più): con 500
    punti 71,3 e 72,7% contro il 2, ma il campione più duro al 13 e al 10%;
  - meno nodi (100, quelli dei test): 74% contro il 2 nel gruppo 0, il campione più duro all'11 e
    al 14% (12 duelli per mazzo);
  - l'istinto solo quando è avanti nei premi, e 45 su 100 altrimenti: 61,3–65,3% contro il 2 (300
    duelli, cinque gruppi), il campione più duro al 15–29%, come l'istinto a 55.

  A parità di forza contro il 2 tutte tengono i campioni più duri dell'istinto, o uguali: il
  vantaggio che il 3 ha sul 2 nello specchio è lo stesso che ha come campione.
- **Quanto istinto** (300 duelli per gruppo, cinque gruppi; campioni su 24 duelli per mazzo):

  | Istinto | 3 contro 2 | Il campione più duro |
  |---|---|---|
  | 0 | 79–85% (150 duelli, gruppi 0 e 1) | 7 e 12% (gruppi 0 e 1, prima versione del voto) |
  | 40 | 68–71% (150 duelli, gruppi 0 e 1, prima versione del voto) | 13 e 17% (gruppi 0 e 1) |
  | 50 | 64,3–70,0% | 15–29% |
  | 55 | 63,3–68,3% | 17–31%; con un evento imposto fino al 13% |
  | 60 | 61,0–66,7% | 18–29%; con un evento imposto 16,7–31% |

  **Deciso l'08/12: 60.** A 55 le due soglie avevano margini simili, ma con l'evento imposto a
  tutti i duelli un campione scendeva al 13% (la Burrasca nel gruppo 2) e con i 12 duelli per
  mazzo dello script al 14% (gruppo 0). A 60 il 3 contro il 2 sta al 61% nel gruppo più basso e
  nessuna lettura dei campioni va sotto il 16,7%; il 50 porta il campione più duro al 15%. (Dopo
  la revisione l'istinto è a 55: «Correzioni della revisione del passo B», qui sotto.)
- **La posizione del test della ritirata** (Nembino a 30 PV, Grevo in panchina, 1 mana contro
  Penombra Control 2): finita 1500 volte al livello 2, 10% attaccando e 11% ritirandosi. La stessa
  con la risvegliata e un Favillo a 20 PV in panchina: 0 su 1500 in tutti e due i modi, quindi da
  lì non si impara niente, e conta il test (chi entra cade prima di lei: niente ritirata).

### Correzioni della revisione del passo B

*Una revisione indipendente del passo B ha dato REVISE: un MAJOR (il Furto, latente: oggi nessuna
forma lo porta) e cinque MINOR, corretti qui. Dopo la revisione l'utente ha deciso due cose
(08/12/2026): il livello 3 non conosce la lista del tuo mazzo, e le soglie del livello 3 si
leggono sui cinque gruppi di semi insieme, con l'istinto a 55.*

**Le scelte dell'utente**

- **Il livello 3 non conosce la lista del tuo mazzo** (la riga nuova del §7). Prima i mondi
  ridistribuivano le carte nascoste dell'avversario prendendole dalla sua lista vera, meno quelle
  viste: con una copia per carta il livello 3 sapeva quali carte ti restavano fra mano, mazzo e
  premi, mai dove. Ora le immagina fra tutte quelle che possono stare in un mazzo, le 41 della
  collezione con una copia ciascuna, meno quelle già viste di te, in campo e negli scarti
  (`possibiliAvversario`). La regola delle quattro basi non si impone: con 18 basi su 41 un mondo
  che ne ha meno capita quasi mai. Il seme dei mondi e la moneta dell'istinto vengono da
  `pubblico`: il turno, il lato, le carte nascoste del livello 3 (quali, mai dove), le tue carte
  viste e quante ne hai in mano, nel mazzo e nei premi. Niente che venga dalla tua lista.
  Il test del «senza barare» (`test/livello3.test.ts`) ora cambia anche la composizione: altre
  carte, stesse grandezze, in due composizioni e nella variante con tutto cambiato insieme.
  Provato al contrario: con la lista vera nei mondi, o con il seme e la moneta presi dalle carte
  nascoste vere, il test diventa rosso. Con tutte le correzioni insieme, a istinto 60, il 3
  contro il 2 scende dal 62,8 al 60,3% sui 1500 duelli, circa due punti e mezzo. Nei duelli
  misurati le mosse le cambiano la lista, le giocate finali (m1) e la Lente (m3): nessuna forma
  porta il Furto e la memoria lascia le impronte uguali. La Lente cambia le mosse (giocata 46
  volte invece di 28 su 150 duelli, e i gruppi si spostano di qualche decimo) ma non il totale,
  60,3% con e senza (sotto). Quanto pesano la lista e m1, ciascuna, non l'ho misurato.
- **Le soglie del livello 3 si leggono sui cinque gruppi insieme, e l'istinto va a 55** (la riga
  nuova del §9). Senza la lista nessun istinto teneva le due soglie in ogni gruppo: dal 52 in su
  il 3 contro il 2 scende sotto il 60% nel gruppo 2 (dal 55 anche nel 3), al 52 e al 50 un
  campione scende al 13,9% (Nico con la Luna piena nel gruppo 4, 10 duelli su 72). Un gruppo
  solo oscilla di 3–5 punti per caso; sui cinque insieme (1500 duelli per il 3 contro il 2, 360
  per campione) tutti i valori provati tengono le due soglie. Le letture per gruppo restano nelle
  tabelle, per trasparenza, e lo script segna ancora un gruppo sotto la soglia, dicendo che la
  soglia si legge insieme.

  | Istinto | 3 contro 2, per gruppo | Insieme | Il campione più duro, la lettura per gruppo più bassa (seme e quattro eventi) | Il campione più duro sui cinque gruppi insieme, il più basso dei cinque eventi |
  |---|---|---|---|---|
  | 60 | 62,0 / 60,3 / 56,7 / 58,7 / 64,0 | 60,3% | 15,3% (Arsura, gruppo 4) | 22,8% |
  | 55 | 64,0 / 62,0 / 58,3 / 58,7 / 67,0 | 62,0% | 15,3% (Burrasca nel gruppo 2, Arsura nel 4) | 22,2% |
  | 52 | 64,7 / 64,3 / 59,0 / 62,0 / 68,7 | 63,7% | 13,9% (Luna piena, gruppo 4) | 20,8% |
  | 50 | 66,0 / 64,7 / 60,3 / 63,3 / 69,0 | 64,7% | 13,9% (Luna piena, gruppo 4) | 20,8% |

  (300 duelli per gruppo contro il livello 2; campioni su 24 duelli per mazzo iniziale, 72 per
  campione e gruppo. Con l'istinto a 60 e la Lente di prima, per vedere se la correzione m3
  spostava qualcosa: 62,0 / 59,7 / 57,0 / 59,0 / 63,7, ancora 60,3%. Sposta i gruppi, non il
  totale.)

**Le correzioni**

- **M1 [MAJOR], il Furto.** Il livello 3 ricordava il Furto solo se l'attacco pensato nel primo
  mondo aveva un bersaglio. Se lì la mano avversaria non aveva aiuti e quella vera sì, al tavolo
  vero «attacca» senza bersaglio non era legale, e la mossa ripiegava fino al passo: la scelta
  leggeva un pezzo della tua mano vera, e in più era un errore grosso. Ora ogni attacco col Furto
  è «furto», e il bersaglio lo sceglie il tavolo dove si gioca (`passo` in `ia3.ts`). In
  `test/furto.test.ts` c'è il caso della revisione: le stesse carte nascoste, in mano un aiuto o
  una creatura, 40 semi, coi limiti del gioco, con e senza istinto. Prima 30 casi su 80 erano
  diversi; ora il livello 3 attacca in tutti, e rimettendo la condizione vecchia il test è rosso.
- **m1, le giocate finali.** Le tre giocate che guardano la risposta ora sono diverse nella prima
  mossa, come diceva il commento: con la chiave sulla giocata intera, nel 13% delle chiamate
  avevano la stessa prima mossa, e i mondi della risposta non avevano niente da scegliere.
- **m2, la memoria.** Si svuota quando cambia il turno: un tavolo di un turno passato non si
  ritrovava mai, e la memoria cresceva fino al tetto. Le mosse non cambiano: le impronte sono le
  stesse di prima, a istinto 0 e a 60, sui 208 tavoli della revisione (3188d3a7ba9f e 4333ceadcaf8)
  e su 20 duelli interi contro il livello 2; dopo quei 20 duelli l'heap scende da 24,6 a 14,9 MB
  (istinto 0) e da 17,9 a 14,5 MB (istinto 60).
- **m3, la Lente.** Entra nelle giocate col suo ordine migliore per il livello 2, non col primo che
  `possibili` dà (sulle prime tre carte di un mondo, cioè a caso). Su 150 duelli specchio senza
  istinto il livello 3 la gioca 46 volte invece di 28 (il livello 2 60 e 65). Il voto però non vede
  ancora cosa fa: vede la carta in meno in mano, non quella che si pescherà. È in «Cosa resta
  aperto».
- **m4, i commenti che non dicevano il vero.** Il seme dei mondi e la moneta (ora `pubblico`)
  dicono quando cambiano dentro il turno: con la Bussola, il Seme, il Taccuino, lo Zaino, il Vento
  nuovo e un premio preso (anche dopo un KO della Fionda) cambiano le carte nascoste del livello
  3, con la Nebbia le tue carte viste; il KO le viste non le cambia, la carta va dal campo agli
  scarti. La chiave della memoria non contiene i limiti, e non serve. In
  `test/limiti-ia.ts` il motivo vero del limite dei test: coi limiti del gioco la suite dura
  circa quanto adesso (32 s), ma tre test superano i 5 secondi che vitest dà a ognuno e uno di
  `duello-vista.test.ts`, che cerca tutte e sei le abilità in pochi duelli interi, ne vede cinque.
- **m5, le coperture.** Un test coi limiti del gioco in `test/livello3.test.ts`: 13 tavoli, tutto
  cambiato insieme, e 12 arrivano al sesto mondo (nell'altro l'attacco vince subito e `mossaIA`
  lo gioca prima di chiedere al livello 3); circa mezzo secondo. In `test/risveglio.test.ts` il livello 3 ha di nuovo un'asserzione: davanti al colpo
  di Penombra sceglie fra attacco e ritirata, e non passa. `LIMITI_GIOCO` è congelato
  (`Object.freeze`). Il test dell'invarianza ha un tempo massimo di 30 secondi: da solo dura circa
  due, ma con gli altri file in parallelo superava i 5 di vitest.

**Le misure** (`scripts/misure-vie.ts`, gruppi di semi 0–4, istinto 55; i campioni con l'evento
imposto con gli stessi semi della sezione `palestre`; i tempi con la sezione `livelli` lanciata
da sola). Prima: il passo B qui sopra (istinto 60, la lista nota).

| | Prima | Dopo | Soglia, letta insieme |
|---|---|---|---|
| Livello 3 contro 2, per gruppo | 66,7 / 62,3 / 62,0 / 62,0 / 61,0 | 64,0 / 62,0 / 58,3 / 58,7 / 67,0 | |
| Livello 3 contro 2, i 1500 duelli insieme | 62,8% | 62,0% (930) | ≥ 60% |
| Turno del livello 3: medio, 95° percentile, massimo | 10,6–11,6 ms; 46–49 ms; 115–197 ms | 12,9–14,6 ms; 54–62 ms; 136–209 ms | < 500 ms |
| Livello 2 contro 1 | 67–72% | 67–72% | |
| Membri (il più duro) | 70–73% (56–68%) | 70–73% (56–68%) | |
| Maestri (il più duro) | 36–43% (26–36%) | 36–43% (26–36%) | |
| Campioni e Nico, la media per gruppo | 22–34% | 25–35% | |
| Palestre: mazzo vuoto (su 1584), chi comincia, giri, turno più lungo | 0–5; 44–49%; 6,2–6,7; 23 | 1–4; 43–49%; 6,2–6,7; 23 | ≤ 10%; 40–60%; ; ≤ 24 |

| Il campione più duro | Evento del seme | Luna piena | Burrasca | Arsura | Stelle cadenti |
|---|---|---|---|---|---|
| Prima, per gruppo | 18,1 / 19,4 / 22,2 / 29,2 / 23,6 | 19,4 / 20,8 / 19,4 / 29,2 / 25,0 | 22,2 / 22,2 / 16,7 / 29,2 / 23,6 | 20,8 / 25,0 / 19,4 / 30,6 / 22,2 | 18,1 / 18,1 / 27,8 / 29,2 / 18,1 |
| Prima, sui cinque gruppi insieme | 25,3% | 24,7% | 25,8% | 25,6% | 25,3% |
| Dopo, per gruppo | 20,8 / 18,1 / 23,6 / 26,4 / 20,8 | 19,4 / 22,2 / 25,0 / 27,8 / 16,7 | 22,2 / 18,1 / 15,3 / 25,0 / 22,2 | 27,8 / 18,1 / 22,2 / 29,2 / 15,3 | 20,8 / 19,4 / 20,8 / 23,6 / 22,2 |
| Dopo, sui cinque gruppi insieme | 26,4% (Gaspare e Selene) | 22,2% (Nico) | 23,6% (Gaspare) | 22,5% (Gaspare) | 23,3% (Gaspare) |

Le due soglie, lette insieme, tengono: il 3 contro il 2 al 62,0%, il campione più duro mai sotto il
22,2%. Per gruppo il 3 contro il 2 sta sotto il 60% nei gruppi 2 e 3 (58,3 e 58,7%), e la lettura
più bassa di un campione è il 15,3% (11 duelli su 72: Gaspare con la Burrasca nel gruppo 2 e con
l'Arsura nel gruppo 4). Membri e maestri non passano dal livello 3: i loro numeri sono identici.
Le misure del livello 2 (mazzi iniziali, coppie di vie, ruoli) non cambiano.

La suite: 544 test in 31–32 secondi.

**Dopo il ricontrollo** (APPROVE, con cinque note):
- due test lenti, «mano, attacchi, ritirata e «passa»» (`test/duello-vista.test.ts`) e
  «preparaIA e mossaIA» (`test/evento-nascosto.test.ts`), hanno un tempo massimo di 20 secondi,
  come quello accanto: nella suite arrivavano a 4–4,3 s, l'83–86% dei 5 di default, e con la
  macchina carica li passavano;
- con il Furto le giocate finali si contano per passo e non per azione: gli attacchi col Furto
  verso bersagli diversi sono una mossa sola, perché `traduci` li gioca allo stesso modo. Le
  impronte dei duelli di oggi non cambiano (cec129ed69d1 a istinto 55, 85781eb29ff4 a 0);
- tre frasi corrette: il tredicesimo tavolo del test a 6000 nodi, il KO della Fionda (non cambia
  le carte viste), la Lente (cambia le mosse, non il totale);
- lo script legge le soglie sui cinque gruppi insieme (sezione `soglie`, §9);
- le mani grandi sono in «Cosa resta aperto».

### Passo C: gli eventi e il Branco a video

*Le regole del passo A, sul tavolo: chi gioca le vede arrivare, le legge e le riconosce senza
aprire il registro. Niente cambia nelle regole né nell'IA (`regole.ts` e `ia.ts` non si toccano):
tutto sta nelle viste dello schermo (`src/schermi/`), che leggono solo i dati già esportati.*

- **Il segno dell'evento** sta accanto all'indicatore del giro, come bottone (zona «centro» della
  tastiera, fra le due righe del campo). È nascosto e VUOTO fino all'annuncio; tratteggiato e
  sbiadito fino all'arrivo; pieno da lì alla fine. Quattro disegni originali, nella scatola 30×22 e
  nella veste del segno della via e del Risveglio (sagoma piena col contorno scuro, che si legge
  piccola e senza colori): una luna coi crateri, tre raffiche di vento, una goccia crepata, una
  stella con la scia. Toccato, o col fuoco e A, apre un riquadro come gli altri del duello: cosa
  fa (le parole delle regole, `testoEvento`), da quando, «Dal giro 8 vale insieme al Tramonto.» e
  dove si vede sul tavolo; si chiude con A, B, START, un tocco fuori o «Ho capito», e ferma la
  riproduzione finché è aperto. Per i lettori di schermo: «Evento: Luna piena, arriva alla fine
  del giro 2. Tocca per sapere cosa fa.» (`segnoEvento`, `spiegaEvento`).
- **Le due scritte** usano la scritta grande del Tramonto, col segno sopra il titolo e uno sfondo
  notte bordato del colore dell'evento: «Alla fine del prossimo giro: Luna piena» all'annuncio,
  «Arriva la Luna piena» all'arrivo («Arriva l'Arsura», «Arriva la Burrasca», «Arrivano le Stelle
  cadenti»: la frase del registro senza il punto esclamativo, così articolo e verbo li sa una
  tabella sola). Sotto, cosa fa, in tutti e due i momenti: chi ha perso l'annuncio la legge
  all'arrivo (`scrittaEvento`). Durano quanto la voce al ritmo scelto, mai meno di 1,4 s; con
  «riduci movimento» solo una dissolvenza. La pausa (e il registro, e un dettaglio) **ferma** la
  scritta e la fa ripartire alla chiusura (`fermaConLaPausa`): prima finiva sotto il riquadro e,
  chiuso quello, non c'era più. Una voce per momento, quindi una scritta per momento: saltare la
  riproduzione chiude anche la scritta (correzione 5, sotto).
- **Il mana sopra 8.** La gemma in più degli eventi ha il disegno dell'evento e sta a destra delle
  altre, alta quanto le due righe (`gemmeMana`). La Luna c'è dall'annuncio, tratteggiata finché non
  arriva; poi accesa nel tuo turno finché hai mana (si spende per ultima, così resta in vista) e col
  contorno fuori dal tuo turno: il 9 su 8 si spiega da solo. La stella delle Stelle c'è solo quando
  serve: tratteggiata dal messaggio delle Stelle (la promessa), accesa nel turno del mana in più.
  Le regole spengono la promessa all'inizio di quel turno, quindi lì quel mana si riconosce dal
  messaggio fra il tuo turno di prima e questo; lo schermo passa il registro vero e si guarda solo
  all'indietro, così la riproduzione non anticipa niente. Per i lettori di schermo: «Mana 9 su 9,
  uno è della Luna piena.».
- **L'Arsura.** Borraccia e Acqua di fonte restano spente in mano, col motivo «C'è l'Arsura: niente
  cure fino alla fine del duello.» anche senza il mana per pagarle («Costa 2 mana» farebbe credere
  che col mana si giochino). Il menu dell'attacco e il dettaglio della creatura aggiungono, per il
  Rigenera e la Fotosintesi, «C'è l'Arsura: il Rigenera non toglie danni.» e «… la Fotosintesi non
  cura.» (`notaArsura`); la carta stampata resta com'è.
- **La Burrasca e la ritirata stampata.** `htmlCarta` ha un'opzione `ritirata`, che passa solo il
  duello (`costoRitirata` della vista): la carta provvisoria scrive 0 (lo zero grigio del mana);
  quella col disegno, che il numero ce l'ha dipinto, ha un contrassegno «ritirata 0» sul bordo,
  come «nuova!», ma non sulle carte piccole della mano. Fuori dal duello la carta dice 1.
- **Il Branco.** Sulle carte era già leggibile: la riga dell'effetto sotto l'attacco, nelle tessere
  delle forme dell'album e dell'editor («Foglia lama 40+», «Branco: 10 danni in più per ogni altra
  tua creatura in campo dello stesso tipo, fino a 30.»). Nel duello `brancoNelColpo` rifà il conto
  del colpo senza le compagne e, **solo se il colpo cambia**, accende chi attacca e le compagne del
  colore del loro tipo (non d'ambra: l'ambra è del Risveglio, e il Branco è l'effetto dell'attacco),
  fa salire «Branco +10» e scrive «Branco: 10 danni in più.» nella barra e nel registro a video.
  Le compagne si spengono dando loro l'id di chi attacca, che `compagniDiTipo` salta: toglierle dal
  campo avrebbe spento anche un Focolare in panchina, e la differenza sarebbe finita sul Branco.
- **L'editor** ha «Basi per tipo» sotto il riassunto del mazzo: il segno del tipo e il numero, una
  riga sola anche sul telefono (`basiPerTipo`; le leggendarie non sono basi).
- **I testi.** Le regole del duello (pausa → Regole) hanno «Gli eventi» (i quattro, annuncio alla
  fine del giro 1, arrivo alla fine del giro 2, dal giro 8 insieme al Tramonto, il segno), «Il
  Branco» e la ritirata «gratis con la Burrasca»; il README gli eventi, la loro vista e il Branco.
  Delle Stelle si dice solo il mana.
- **L'evento nascosto, a video.** Tutto quello che lo schermo mostra legge `evento` (l'annunciato),
  mai `eventoCoperto`. `test/eventi-a-video.test.ts` prende 16 duelli ai turni 1 e 2, cambia
  l'evento coperto fra i quattro e pretende risposte identiche da segno, riquadro, gemme di tutti e
  due, costo della ritirata, menu della mano, degli attacchi e della ritirata.

**Le scelte di forma.** Il segno nella veste di quello della via (stessa scatola, stessa sagoma),
perché un segno nuovo nella stessa lingua si impara subito; tratteggiato prima dell'arrivo, come le
gemme dei turni dopo e i premi già presi; la gemma in più col disegno dell'evento e non un nono tondo
(un tondo in più sembrava un errore, con la luna si capisce da dove viene); sulla carta col disegno
un contrassegno e non un numero ridipinto; il Branco del colore del tipo, perché sono le creature di
quel tipo a farlo.

**Una correzione nata dalla prova.** La gemma dell'evento come quinta colonna della griglia la
allargava oltre il segnapunti, che è largo fisso e centrato: il bordo del tavolo tagliava la prima
colonna delle tue gemme (foto `desk-luna-luna-mana` della prima prova). Ora sta fuori dalla griglia,
a destra, dove c'è spazio vuoto per tutti e due i lati.

**La prova a video** (Playwright, Vite sulla 5191, una partita nuova per evento scelta dal seme:
l'evento e una mano con Felcina e un'altra Germoglio, così il Branco di Felcina Aggro 1 scatta; lo
stato si legge, mai si scrive). Otto duelli giocati dai clic (più la Luna rifatta dopo la correzione qui sopra), i quattro eventi a 1280×800 col mouse
e la tastiera (Luna al ritmo calmo, Burrasca e Arsura normale, Stelle svelto) e a 390×844 col dito e
«riduci movimento» (svelto, Stelle normale):
- prima dell'annuncio, a ogni giro di controllo (da 45 a 155 per duello), nel DOM del duello
  nessuna classe dell'evento, nessun suo nome nel testo, il segno nascosto, vuoto e senza etichetta;
- in ogni duello esattamente due scritte dell'evento, col segno, coi titoli giusti; durate misurate
  4,1 s al calmo, 2,6 s al normale, 1,4 s allo svelto; con la pausa aperta durante l'annuncio la
  scritta è ferma («paused») e riparte alla chiusura («running»);
- il segno prende il fuoco con le frecce e apre il riquadro con A (Z), si chiude con B; col dito si
  apre toccandolo e si chiude con «Ho capito»;
- Luna: «Mana 4 su 4, uno è della Luna piena.», la luna accesa nel tuo turno e col contorno
  nell'altro, tratteggiata fra annuncio e arrivo; Stelle: la stella tratteggiata dopo un KO e accesa
  nel turno dopo, per tutti e due i lati, con la barra «Hai 4 mana (uno in più per le Stelle
  cadenti).»; Burrasca: nella carta del foglio della mano «ritirata 0»; Arsura: Acqua di fonte
  spenta, col motivo;
- il Branco nei quattro duelli della Luna e delle Stelle: Felcina e la compagna accese, «Branco +10», barra «… subisce 50 danni.
  Branco: 10 danni in più.»;
- fuori dal duello: le forme di Felcina nell'album col Branco, «Basi per tipo» nell'editor (2 Brace,
  3 Germoglio, 1 Pietra) su schermo largo e sul telefono;
- nessun errore in console. Foto in `scratchpad/f3c-video/foto/` (fuori dal repo).

I test nuovi sono 17 (`test/eventi-a-video.test.ts` 14, uno in `collezione.test.ts` per le basi per
tipo, due in `carte-immagine.test.ts` per la ritirata stampata); fra questi due giocano 24 duelli
interi ciascuno come li rigioca lo schermo: la stella accesa a inizio turno se e solo se la voce del
mana dice le Stelle (40 volte) e la promessa della vista uguale a quella delle regole dopo ogni
mossa; il Branco spiegato su ogni colpo con le compagne giuste (10 volte su 226 colpi).

### Correzioni della revisione del passo C

*La revisione (REVISE, nove MINOR, nessun BLOCKER) ha trovato tre punti in cui lo schermo diceva al
giocatore una cosa falsa, un buco nella rete dei test, due scritte insieme e quattro cose piccole.
Corretti tutti; regole e IA non cambiano.*

1. **Il foglio diceva «annunciato» durante la scritta dell'arrivo.** Mentre lo schermo rigioca la
   voce dell'arrivo la vista è ancora al turno 4, e solo il segno sapeva che l'evento era arrivato.
   Ora lo schermo tiene un segno suo, `arrivoMostrato`, acceso dalla voce dell'arrivo (uno schermo è
   un duello solo, quindi non si spegne): lo leggono il segno a ogni ridisegno (`disegnaCampo`,
   opzione `eventoArrivato`: un ridisegno durante la scritta lo rimetteva tratteggiato) e il foglio
   (`spiegaEvento(s, giaArrivato)`).
2. **Prima dell'arrivo il foglio parlava al presente.** «Borraccia e Acqua di fonte restano
   spente» ai turni 3 e 4, quando si giocano ancora; «la ritirata segna 0» sopra una carta che
   segnava 1. Fino all'arrivo la riga del tavolo è al futuro: «Dall'arrivo Borraccia e Acqua di
   fonte resteranno spente in mano: fino ad allora si giocano.», «Dall'arrivo le carte segneranno
   la ritirata a 0.», «Accanto al tuo mana la gemma della luna è tratteggiata: dall'arrivo sarà
   quella in più.», e per le Stelle la stella che «sarà» il mana promesso.
3. **Sul punto debole il Branco diceva «+60».** Il numero era la differenza del conto rifatto, che
   sul punto debole è doppia. Ora il Branco, e per coerenza il Focolare, dicono quello che hanno
   messo PRIMA del ×2 (`bonusPrimaDelPuntoDebole`): la loro parte della somma dei bonus fuori dalla
   mossa che resta dentro `TETTO_BONUS`. Con tre compagne «Branco +30» anche contro un debole, e il
   raddoppio lo dice il «Punto debole!» che sale col danno. Si tiene il tetto dei bonus e non il
   numero della regola perché `tetto-bonus.test.ts` e `branco-tetto.test.ts` vogliono che il
   Focolare dica quello che ha fatto davvero quando il tetto taglia. Il conto è lo stesso di
   `calcolaColpo` scritto una seconda volta (le regole non si toccano): un bonus nuovo sotto il
   tetto va messo anche lì. Roccia madre e Ombra restano col conto rifatto: tolgono dopo il ×2.
4. **Il test dell'informazione nascosta non vedeva la nota dell'Arsura né il testo
   dell'attacco.** In più del confronto fra i quattro eventi coperti, ora ogni funzione che lo
   schermo usa per disegnare e per i menu (segno, foglio, gemme, ritirata, attacchi, mano, rilasci,
   creature, note dell'Arsura, punto debole, Branco e abilità nel colpo) gira su uno stato dentro un
   Proxy che si rompe leggendo `eventoCoperto`, come quello dell'IA; l'elenco dei campi lo nasconde,
   perché i conti del colpo copiano lo stato con `{ ...s }`. Ci sono 32 stati dei duelli e quattro
   fatti apposta, prima dell'annuncio, col Rigenera e la Fotosintesi in campo e Borraccia e Fonte in
   mano. I due mutanti della revisione (la nota e il testo dell'attacco letti dal coperto) ora sono
   presi.
5. **Saltando, la scritta dell'evento restava sopra al «Tocca a te».** La scritta grande in scena
   (evento o Tramonto) sta in un campo dello schermo, e saltare l'attesa la finisce (`finish`:
   `annuncio` toglie l'elemento da sé). La pausa non la fa ripartire se nel frattempo è finita.
6. **Il «su» del mana cambiava con la Luna.** «Mana 4 su 4», spesi tre, «1 su 3». Nel turno col
   mana dell'evento (la Luna dal turno 5, le Stelle nel turno del mana in più) il massimo detto è
   quello del turno, uno in più fino a 9, e resta fermo mentre si spende.
7. **Il riquadro non aveva un nome.** Tutti i riquadri del duello con un titolo (pausa, regole,
   scarti, registro, evento) prendono il nome dal loro `h2` con `aria-labelledby`; il dettaglio di
   una carta non ha titolo e resta com'era. Chiuso il foglio dell'evento, il fuoco del documento
   torna al segno invece che al corpo della pagina.
8. **README**: dal segno con la tastiera «a riproduzione ferma» (mentre scorrono le mosse A le fa
   andare avanti), e il numero del Branco e del Focolare spiegato.
9. **«La nona»** diventa «la gemma in più»: con un massimo sotto 8 non è la nona.

**I test.** In `test/eventi-a-video.test.ts` quattro nuovi (il foglio aperto durante l'arrivo, il
Proxy, il Branco e il Focolare sul punto debole) e più controlli in quelli che c'erano: il foglio
al futuro, il «su» della Luna e delle Stelle (anche nei 24 duelli interi), il Branco uguale alla
regola su ogni colpo dei duelli. Nove mutanti, i due della revisione e sette sulle correzioni 1, 2,
3 e 6: presi tutti. La suite: 560 test in 29 s; con la macchina carica un test vecchio di
`duello-vista.test.ts` (i menu contro le mosse legali, 1,6 s da solo) ha superato una volta i 5 s
del suo tetto, che non è stato toccato.

**La prova a video** (Vite sulla 5191, tre duelli dai clic: Arsura a 1280×800 al ritmo normale,
Luna piena a 390×844 col dito al calmo, Burrasca a 390×844 allo svelto): saltando durante la
scritta dell'annuncio, 120 ms dopo la scritta non c'è più e resta solo «Tocca a …»; al primo turno
dopo l'annuncio il foglio dice «annunciato» e la riga al futuro; toccando il segno durante la
scritta dell'arrivo il foglio dice «in vigore», «È arrivato alla fine del giro 2» e la riga al
presente, con la vista ancora al turno 4, il segno pieno e la scritta ferma; il dialogo ha il nome
del suo titolo («Arsura in vigore») e, chiuso con «Ho capito», il fuoco torna al segno. Il Branco sul
punto debole non capita nei duelli giocati, quindi una volta per duello, dal turno 5, lo stato vero
è stato sostituito (Felcina Aggro 1 con tre compagne Germoglio contro Grevo) e poi si è attaccato
dai clic: «−140», «Punto debole!», «Branco +30», barra «… È il suo punto debole! Branco: 30 danni
in più.». Nessun errore in console. Foto `c-*` in `scratchpad/f3c-video/foto/`.

**Dopo il ricontrollo** (APPROVE, con sette note; regole e IA non cambiano):
- **R1, il Proxy e le copie.** Una lettura di `eventoCoperto` su una copia `{ ...s }` il Proxy non
  la vede: la copia non ha il campo, e leggerlo dà undefined senza rompersi. Il commento del test
  non lo promette più, e un test nuovo confronta fra i quattro eventi coperti le risposte di Branco
  e Focolare, i due conti rifatti su una copia, su 108 tavoli (le sei forme col Branco con due
  compagne e chi porta il Focolare in panchina, contro ognuna delle 18 basi). Il mutante della
  revisione che legge il coperto sulla copia ora è preso.
- **R2, la copia del conto dei bonus.** `test/annunci-bonus.ts` ricava da `calcolaColpo` la parte
  vera del Branco e del Focolare (difensore neutro, col bonus e senza) su 21.600 tavoli, e vuole
  che l'annuncio sia quella e più di zero. Gira coi numeri veri (`eventi-a-video.test.ts`), con
  Branco 20 e Focolare 30 (`branco-tetto.test.ts`) e col Focolare 50 (`tetto-bonus.test.ts`), in
  mezzo secondo ciascuno. Presi i mutanti M6b, M7, M13 e M16. M14 (la Carica tolta dal conto) non
  si può prendere: nessuna Brace ha la Carica, e un attacco col Branco non ce l'ha, quindi la
  Carica non divide mai il tetto con loro. **Deciso:** quando il tetto taglia, le parti annunciate
  sommano meno di quello che i bonus mettono insieme (Branco 30 e Focolare 30 sotto 40: «+10» e
  «+10»). Ogni annuncio dice quanto perde il colpo senza quel bonus, che è la domanda che decide se
  nominarlo; la parte tagliata non è di nessuno dei due da solo, e dividerla in un ordine potrebbe
  dare un numero a un bonus che, tolto, non cambia il colpo. Coi numeri di oggi non succede, e il
  test coi numeri veri lo controlla (444 tavoli con tutti e due, nessuno tagliato).
- **R3 e R7, il fuoco.** `modale()` ricorda l'elemento col fuoco del documento all'apertura e ce lo
  rimette alla chiusura (se non c'è più, sulla cornice); il segno dell'evento non se lo riprende
  più da sé. `mettiFuoco` porta con la cornice anche il fuoco del documento, tranne quando sta in
  un foglio o in un riquadro; un `focusin` fa il contrario quando lo sposta il Tab, e il CSS non
  disegna l'anello del browser dove non c'è la cornice. Il dettaglio di una carta o di una
  creatura ha un nome (`aria-label`).
- **R4.** Durante la scritta dell'arrivo la gemma della Luna non è più tratteggiata (`gemmeMana`
  riceve l'arrivo mostrato), ma si accende solo dal turno 5, quando la Luna il mana l'ha dato.
- **R5.** Il «su» del mana tiene conto anche del mana più alto avuto nel turno, letto dalle voci
  «mana» del registro della vista. Al primo turno di chi gioca per secondo dice «2 su 2» e poi
  «0 su 2», e lo stesso succede dopo la Rete. Si legge il registro della vista e non quello vero,
  perché durante la riproduzione il vero ha già la Rete che l'avversario sta per giocare.
- **R6.** Prima dell'arrivo il foglio dice «in arrivo». Prima diceva «annunciato», che non
  concordava («Arsura annunciato»).
- **I test e la prova.** Ci sono sei test nuovi: il confronto sulle copie, la luna durante
  l'arrivo, il «su» del turno, e la proprietà dei bonus nei tre file. Ci sono anche cinque mutanti
  nuovi su R4 e R5, presi tutti. La suite fa 571 test in 30–32 s.
  La prova a video è sulla 5191, con la Luna piena, a 1280×800 e al ritmo svelto. Il fuoco del
  documento resta sull'elemento con la cornice, con un contorno solo, nelle frecce, in A e B sul
  segno, nel Tab, nella pausa con le regole e nel dettaglio di una creatura (col tasto destro). Vale
  anche per il dettaglio di una carta dagli scarti; chiuso un riquadro, il fuoco torna dov'era. Il
  menu della pausa ha un fuoco suo e non prende quello del documento, che resta sull'elemento del
  tavolo sotto. Durante la scritta dell'arrivo la luna ha il contorno pieno e l'etichetta non dice
  più «dal giro 3». La console non ha dato errori. Le foto `r-*` sono in `scratchpad/f3c-video/foto/`.
- **L'ultimo giro (F1–F5).** La tastiera la accendono anche il Tab e i tasti dentro i riquadri; il
  velo di un foglio rimette il fuoco sulla cornice; all'esito il contorno è uno; «in arrivo» e «in
  vigore» li dice `spiegaEvento` (testato); la scritta grande copre i numeri che galleggiano.

### Cosa resta aperto

- **Il fuoco non ha test (F3 del ricontrollo di 60eb536): una proposta.** La parola del riquadro
  dell'evento sta in `spiegaEvento` e un test la guarda; il resto (il ripristino di `modale()`,
  `mettiFuoco` col fuoco del documento, il nome del dettaglio, il modo tastiera) lo difende solo la
  prova a video, perché i test non hanno un DOM. Due strade: happy-dom come ambiente dei soli test
  dello schermo (una dipendenza di sviluppo in più; `FogliDuello` si monta con un `ContestoFogli`
  finto), oppure gli script Playwright di questa fase in una cartella del repo, lanciati a mano
  prima di chiudere un passo (niente dipendenze nel gioco, ma servono il server e Python, e non
  stanno nella suite). happy-dom non calcola il layout: i contorni visibili e la scritta sopra i
  numeri resterebbero comunque della prova a video.

- **Le soglie degli eventi sono decise** (sopra). La durata con la Burrasca e con l'Arsura resta
  sotto i 6 giri e la prova l'utente giocando; se non va, le leve note sono nel passo A (la bestia
  a 130 PV allunga abbastanza, ma da sola rompe i ruoli). Luna piena e ruoli, Control–Utility con
  l'Arsura e con la Burrasca sono sforamenti piccoli; le Stelle danno solo il mana, e il mazzo vuoto
  è tornato sotto l'1%.
- **Il §6 alla lettera (M2).** Il Branco toglie un effetto che si ripete solo nella Pietra; negli
  altri cinque tipi ne toglie uno che resta altrove, e le Schegge passano da 5 forme a 2. Per il §6
  alla lettera andrebbe ripensata la tabella delle forme Aggro, e con lei i ruoli: sugli spiriti il
  Branco li rompeva («Provato e scartato»).
- **Il livello 3 e i campioni (passo B): deciso, l'istinto a 55, con le soglie lette sui cinque
  gruppi insieme.** Il livello 3 vince il 62,0% dei 1500 duelli contro il 2, e il campione più
  duro sui cinque gruppi insieme sta al 26,4% con l'evento del seme e fra il 22,2 e il 23,6% con
  gli eventi imposti (prima del passo B fra il 32 e il 35%). Per gruppo il 3 contro il 2 va al
  58,3% e un campione al 15,3%. Se giocando i campioni sembrano un muro, la manopola è l'istinto
  (`LIMITI_GIOCO` in `ia3.ts`), che però abbassa anche il 3 contro il 2.
- **La Lente non la vede il voto del livello 3.** Il voto conta la carta che la Lente toglie dalla
  mano, non la carta che farà pescare: una giocata con la Lente vale quasi sempre un po' meno della
  stessa senza. Nei turni d'istinto la gioca come il livello 2; pensando, solo quando è comunque la
  giocata migliore (senza istinto 46 volte su 150 duelli, il livello 2 60). Per vederla il voto
  dovrebbe arrivare alla pescata del turno dopo, cioè a un giro in più nei mondi, che il passo B ha
  provato: il turno dura il doppio. Anche Amuleto e Ricordo il livello 3 li gioca meno del 2 (12 e
  12 volte contro 41 e 46): perché, non l'ho guardato.
- **Con le mani grandi il limite di nodi non tiene il tempo.** I `valoreMossa` di `candidate` non
  contano nodi (dalla m3 la Lente ne chiama fino a sei). Su tavoli costruiti al turno 11, con 13–20
  carte in mano, 9 mana e la Luna piena, a istinto 0 un turno intero dura fino a 0,83 s (0,27–0,83;
  prima delle correzioni 0,27–0,66, e senza la m3 0,34–0,89: la differenza sta nel rumore). Nei
  duelli veri non succede: 150 duelli contro il livello 2 a istinto 0, coi mazzi iniziali e dei
  campioni e i quattro eventi, arrivano a mani di 11 carte e il turno più lungo dura 270 ms; 80
  duelli fra due livelli 3 coi limiti del gioco stanno a 15 ms di media e 193 ms al più (misure
  del ricontrollo). La strada: contare nei nodi ogni `valoreMossa` di `candidate` e rifare tempi
  e misure, perché col limite che morde prima cambiano anche le mosse.
- **Passo C (a video): fatto** (sopra). Restano tre cose piccole: il contrassegno della ritirata
  sulla carta col disegno è provato dai test e non a video (nella worktree le carte del duello sono
  tutte provvisorie); i colori dei quattro segni sono fissi nel CSS, come quelli delle vie; fra la
  voce del turno e quella del mana la stella delle Stelle resta col contorno per un attimo, come le
  gemme normali, perché la vista azzera il mana alla voce del turno.
- **I nomi degli attacchi col Branco**, rimandati alla fase 4 insieme ai disegni
  (`docs/arte-creature.md` e `docs/prompt-creature.md`, che la fase 3 non tocca): la fase 4 non li
  ha toccati, e restano aperti (vedi §15, «Cosa resta aperto»). Tre raccontano ancora l'effetto che
  avevano: «Valanga furiosa» (la Furia), «Saetta che trapassa» (lo Sfondamento), «Pioggia di
  filamenti» (le Schegge).

## 15. Cosa è cambiato strada facendo (fase 4)

*La fase 4, del 09–10/12/2026: gli asset del §10.4. Le regole e i numeri del duello non cambiano,
la Spedizione nemmeno (`git diff` su `src/dati` e `src/motore` vuoto), e nessun file tuo in
`asset/` è stato toccato: il lavoro è stato fatto in una copia con i soli file di git, e lì
`nomi.txt` è rimasto com'era. La fase è stata fatta in due sessioni: la prima si è chiusa prima
del commit; la seconda ha riletto tutto contro il §10.4, ha corretto quello che non andava (sotto,
«Le correzioni della ripresa») e ha chiuso. Poi una revisione indipendente ha chiesto sette
correzioni minori («Correzioni della revisione»).*

### Gli asset delle risvegliate e delle forme sparite

- **Le 6 risvegliate sono voci del catalogo** (`asset/carte/<bestia>-risveglio`, con la
  cromatica), subito dopo la loro bestia. Prima il loro disegno era un file sconosciuto («il nome
  non corrisponde a nessuna voce»), il gioco non lo leggeva e la risvegliata ritagliava per sempre
  quello della bestia. Ora, se il file c'è, la carta è il disegno intero, il campo ne ritaglia
  l'illustrazione e la cromatica è la sua, o il suo disegno ricolorato; se non c'è, tutto come
  prima. Le voci passano da 240 a 252, quelle delle carte da 170 a 182.
- **L'elenco delle forme sparite sta in un posto solo**, `src/carte/forme-sparite.ts`: le 54 che il
  passo A della fase 2 ha tolto, cioè tutte le forme delle bestie e le fasi 2 degli spiriti.
  L'elenco viene dalla storia di git: gli `ID_FORME` del commit c7b9a5f, l'ultimo prima del passo
  A, meno quelli di oggi. Rifatto il conto nella ripresa, viene lo stesso elenco nello stesso
  ordine. È scritto e non calcolato perché il codice di oggi quelle forme non le costruisce più.
- **Il disegno di una forma sparita ha un messaggio suo, senza un nome da provare.** Prima
  `npm run asset` e l'Officina gli proponevano il nome più vicino, cioè un'altra forma: dei 54 file
  possibili 34 ricevevano un nome (`cenerino-aggro-2` → `cenerino-aggro-1`, `basaltino-utility-2`
  → `scattino-utility-2`), e chi lo seguiva dava il disegno di una forma a un'altra. Ora 0 su 54:
  «questa forma di cenerino non c'è più dall'08/12/2026, quando ogni base ha cominciato a crescere
  secondo il suo ruolo: il gioco non usa il disegno, e non c'è un nome giusto da dargli». Per le 8
  col nome di prima (tizzonante…) aggiunge che la riga di `nomi.txt` resta buona, perché la
  Spedizione la legge.
- **`nomi.txt`.** Le righe delle risvegliate sono buone, vuote o col nome, e col nome della loro
  bestia non sono un doppione (§4.5: finché è vuota si chiama così). Quelle che mancano stanno
  fra le «righe da aggiungere» del LEGGIMI, ognuna sotto la sua bestia. Le righe delle forme
  sparite senza nome non sono più errori con un «forse …?»: il LEGGIMI le nomina a parte e dice
  che si possono cancellare. Le 8 della Spedizione restano trattate come prima, e il gioco il file
  non lo riscrive.
- **`VALORI.md`.** Ogni risvegliata sta sotto la sua bestia, con i PV e il danno della bestia più
  il Risveglio, la sua debolezza e la sua resistenza, e l'abilità col testo (una riga sotto
  l'attacco). Non ha costo né rarità, e parte «di partenza». Le impronte delle 95 voci che c'erano
  non cambiano: confrontate col file di main, 95 righe su 95 sono uguali, date comprese, e le sole
  righe nuove sono le 6 risvegliate.
- **`LEGGIMI.md` ha due sezioni nuove.** «Le forme che restano e quelle che spariscono» elenca base
  per base le 54 forme e le 6 risvegliate, poi le 54 da non disegnare più. «Da ridisegnare»
  elenca i disegni salvati prima dell'ultimo cambio dei loro numeri, ognuno con le due date: prima
  l'elenco lo stampava solo la console. Quando è vuota dice perché: o ogni disegno è aggiornato, o
  nella cartella non c'è ancora una carta disegnata. Il secondo è il caso del LEGGIMI che sta in
  git, generato in una copia senza i tuoi file, e allora dice di lanciare `npm run asset` dove
  tieni i disegni.
- **L'Officina** mette la risvegliata nel gruppo della sua bestia: «La forma risvegliata di
  tizzone, con la sua cromatica», col filo ambra. «Le 6 forme evolute di favillo» e «Le 3 forme
  evolute di cenerino» contano le forme che il gruppo contiene davvero. L'anteprima è la carta del
  gioco; «Scarica la carta vuota» (`tizzone-risveglio.png`) e «Prova un file…» vanno come per le
  altre voci. La carta vuota è la stessa per tutte: `carta-vuota.ts` non ha varianti per le vie, e
  quindi nemmeno una per il Risveglio.
- **`personaggi.ts`**: Aurelio «gioca Medusalta» e Selene «gioca Quercione», forme che il loro
  mazzo prende davvero, nella via del loro piano. Un test lo controlla per i tre campioni.
- Il README e i commenti in testa (`forme.ts`, `carta-vista.ts`, `nomi.ts`) dicono quello che c'è
  adesso.

### Le correzioni della ripresa

*Riletto contro il §10.4, il lavoro della prima sessione era quasi tutto giusto. Le correzioni:*

- **L'anteprima della risvegliata non seguiva la prova sulla bestia.** Con «Prova un file…» sulla
  bestia l'Officina ridisegnava la bestia e la sua cromatica, ma non la risvegliata, che senza un
  disegno suo ne ritaglia l'illustrazione: restava vuota fino al ricaricamento della pagina. Ora
  quali voci ridisegnare lo dice `vociDaRidisegnare` (`collezione-calcoli.ts`, con un test), e a
  video la risvegliata mostra subito il ritaglio.
- **Il test delle impronte prometteva più di quello che fa.** Rileggeva il `VALORI.md` della
  cartella, che si rigenera insieme al codice, quindi un'impronta cambiata non poteva vederla. Il
  commento ora lo dice, il confronto con main è quello fatto per il commit (sopra), e il test
  guarda l'unico modo in cui questa fase poteva cambiare tutte le impronte: l'abilità passata a
  carte e forme.
- **«Le 8 che hanno un nome»**, nel LEGGIMI, si leggeva come «a cui hai dato un nome»: ora è «col
  nome di prima», come le 13 della sezione dei nomi.
- Le date nei commenti sono quella del commit (10/12), e la sezione dei nomi del LEGGIMI dice «una
  per forma, evoluta o risvegliata».

### Correzioni della revisione

*Una revisione indipendente del commit della fase 4 (08a6e76) l'ha approvato con correzioni minori:
una media, le forme sparite in una cartella sbagliata, e sei basse. Sono in un commit a parte.*

- **Una forma sparita in una cartella che voleva dire `carte/`.** Il messaggio delle forme sparite
  valeva solo dentro `carte/`. Con `asset/carta/cenerino-aggro-2.png` l'Officina proponeva
  `carte/cenerino-aggro-1.png`, con `asset/Carte/tizzonante.png` proponeva `carte/tizzone.png`:
  di nuovo un'altra forma. `npm run asset` proponeva di spostare il file in `carte/`, dove al giro
  dopo avrebbe detto che non serve. Ora, se la cartella più vicina è `carte/`, tutti e due dicono
  «la cartella «carta» non esiste, ma spostarlo in carte/ non serve: questa forma di cenerino non
  c'è più…», senza un nome da provare. Una forma che c'è, nella cartella sbagliata, riceve ancora
  il suo posto. Un test per l'Officina (`diagnosi`) e uno per `npm run asset` (`analizza`).
- **«Da ridisegnare» senza l'elenco diceva che era tutto a posto.** Quando l'elenco mancava
  `leggimi` usava `[]`, e con un disegno nella cartella scriveva «Nessuno: ogni tuo disegno è stato
  salvato dopo l'ultimo cambio…» senza aver guardato niente. Il test fissava proprio questo. Ora
  senza elenco la sezione dice «non controllato», e `[]` vuol dire controllato e vuoto.
  `npm run asset` passa sempre l'elenco, quindi il LEGGIMI generato non cambia.
- **La ricerca «risvegliata» trova le risvegliate.** Prima trovava solo le loro cromatiche («tizzone
  risvegliata — cromatica»). Con «Da fare», che le cromatiche le lascia fuori, diceva «Nessuna voce
  corrisponde» con sei disegni da fare. Ora «risvegliata» e «forma risvegliata», come dice il
  titolo del gruppo, trovano le 6 e le loro cromatiche, anche quando la risvegliata ha un nome suo.
- **Le etichette della risvegliata.** Senza un nome suo diceva «tizzone — Risveglio, da tizzone»; ora
  dice «tizzone risvegliata — Risveglio, da tizzone», e la cromatica «tizzone risvegliata —
  cromatica». Col nome suo in `nomi.txt` dice quello e basta: «Rogo — Risveglio, da tizzone» e
  «Rogo — cromatica». Prima l'etichetta della cromatica era «Rogo risvegliata — cromatica». Il test
  usa un nome finto. Senza un tuo nome resta l'id in minuscolo, come nelle forme con una via
  («favillo-control-1 — Control 1, da favillo»), e non «Tizzone» col maiuscolo.
- **L'aspetto dell'anteprima di una cromatica.** È quello della base, anche per la risvegliata, e
  si vedeva solo a video. `cartaDiVoce` è passata da `officina.ts` a `collezione-calcoli.ts`, con un
  test su tutte le cromatiche delle carte.
- **Testi.**
  - Il LEGGIMI rimanda a «Da sistemare» sotto «A che punto sei». Prima rimandava a «i file che il
    gioco non userà», che non è una sezione.
  - «Il gioco non le legge» è diventato «non le usa», nel LEGGIMI e nella console: `nomi.txt` il
    gioco lo legge, e quelle righe le salta.
  - Per le 8 col nome di prima il messaggio dice «la sua riga in nomi.txt resta buona», perché
    selvarbo e marosone un tuo nome non ce l'hanno.
  - Il test delle impronte ha un titolo che dice quello che controlla.

**I test.** Erano 589, adesso sono 595, in 29 s: sei nuovi e sei ritoccati, uno solo nel titolo.
Fra i ritoccati, quello del LEGGIMI vuoto adesso cerca la sezione «Da sistemare», non la parola,
che ora il testo delle forme sparite cita.

**La prova a video** (Vite sulla 5191, a 1280×800 e a 390×844, nessun file in prova): «risvegliata»
e «forma risvegliata» trovano 12 voci con «Tutte» e le 6 risvegliate con «Da fare», e «Nessuna voce
corrisponde» resta nascosto. Le etichette a video sono «tizzone risvegliata — Risveglio, da tizzone»
e «tizzone risvegliata — cromatica». L'anteprima della cromatica ha ancora il bordo arcobaleno e il
segno ✦. Nessun errore in console.

**Il ricontrollo** di quel commit ha approvato, con due rilievi bassi nuovi. Le forme col nome di
prima in una cartella come «carta» ricevevano un'altra forma (`carta/cenerino-utility-1` →
`scattino-utility-1`, 10 su 13): ora l'Officina dà subito il nome giusto («ceneraccio»), e così
anche `npm run asset`, che prima proponeva `carte/<lo stesso nome>`. E la ricerca trova le
risvegliate anche al plurale («risvegliate», «forme risvegliate»), come scrivono LEGGIMI e VALORI.
I test sono 597.

### Le misure

- **I test**: 571 su main, 589 al commit della fase 4, 595 dopo la revisione, 597 dopo il
  ricontrollo, in 29–33 s. `tsc` pulito, la build pulita.
- **`node scripts/asset.ts`**, lanciato nella copia senza i tuoi disegni, dice «Asset sostituiti: 0
  su 252» (su main 0 su 240), con le carte a 0/182. Dice «Nomi scritti in asset/nomi.txt: 0 su 41
  carte, 0 su 54 forme evolute e 0 su 6 risvegliate» e «Righe da aggiungere: 56» (su main 50: le 6
  in più sono le risvegliate). Poi `VALORI.md` «già aggiornato» e `LEGGIMI.md` rigenerato;
  `asset/nomi.txt` non è cambiato.
- **A video** (Vite sulla 5191, a 1280×800 e a 390×844, con due PNG finti in prova e nessun file
  nella cartella): ci sono 18 gruppi, 6 d'ambra, coi titoli giusti. Il conto «0/2 personalizzati»
  diventa «1/2» con la prova, e il file scaricato si chiama `tizzone-risveglio.png`. Con la prova
  sulla bestia la risvegliata ne mostra il ritaglio; con la prova sulla risvegliata mostra il suo
  disegno intero, e la sua cromatica è il suo disegno ricolorato. Il ritaglio del campo
  (`htmlArte`) viene dal file della risvegliata, non da quello della bestia. Nell'album, nella
  stessa pagina, «Le forme di tizzone» mostrano la risvegliata col suo disegno. Nessun errore in
  console.

### Cosa resta aperto

- **I nomi degli attacchi col Branco** (§14, «Cosa resta aperto»). La fase 4 non rinomina attacchi.
  Il nome dell'attacco sta nei valori della carta: rinominarlo cambia l'impronta, e la carta già
  disegnata finisce in «Da ridisegnare». Conviene deciderlo prima che le forme col Branco abbiano
  un disegno.
- **Il duello con la risvegliata disegnata non l'ho visto giocato.** Il ritaglio del campo è
  provato da un test e, a video, dalla funzione del campo su una pagina vera; un duello vero arriva
  al Risveglio solo dal turno 9.
- **Nell'Officina stretta le cromatiche non si distinguono.** A 390 px l'anteprima di una cromatica
  non mostra il bordo arcobaleno né il segno ✦ (la classe c'è). Succede con tutte le cromatiche, non
  solo con quella della risvegliata, ed era già così: non l'ho toccato.

## 16. Cosa è cambiato strada facendo (fase 5)

*Il passo A della fase 5, del 10/12/2026: il motore della Scalata del §8.1, senza schermo. Una run
si gioca tutta da codice, dalla scelta del compagno alla riscossione, e si salva col duello in
corso. Le regole e i numeri del duello normale non cambiano: senza modifiche il registro di 1000
duelli è identico a quello di main (sotto, «L'impronta»). La Spedizione nemmeno (`git diff` su
`src/dati` e `src/motore` vuoto). Dove il §8.1 lasciava una scelta l'ho fatta io, e le trovi tutte
in «Le scelte fatte al posto tuo». La taratura, con lo script del §9, è il passo B; lo schermo è il
passo C. Dopo la revisione l'utente ha deciso quattro di quelle scelte, e il testo qui sotto è già
aggiornato: il dettaglio è in «Correzioni della revisione del passo A». Il passo B, sotto, ha
misurato la Scalata con lo script del §9 e cambiato due leve, gli aiuti del mazzo modesto e il
primo miniboss. Poi l'utente ha deciso le due cose aperte: la soglia dei duelli normali vale
dalla seconda isola (E1), e adesso tiene; gli sfidanti che crescono di più (E2) non stanno insieme
alle altre soglie, e la scelta è di nuovo tua. Il dettaglio è in «Le decisioni dell'utente dopo
il passo B». Poi E3, meno ninnoli strada facendo: è applicata, e i tre obiettivi non stanno insieme
nemmeno così (in «La decisione E3»). L'utente ha scelto di tenere E3 da sola: la curva degli
sfidanti passa alla fase 6, con le Quote, e alla prova a mano del passo C. Poi la revisione del
passo B ha trovato che lo stesso seme non dava sempre la stessa run (A1), e l'utente ha deciso che
il baratto accetta un ninnolo qualunque (M1): le misure di E3 rifatte dopo le correzioni sono in
«Correzioni della revisione del passo B», e quello che teneva tiene ancora. Poi il passo C ha
messo la Scalata a video, dall'entrata col lucchetto al riepilogo, senza cambiare né le regole
né i numeri: è in «Passo C: la Scalata a video», e le scelte che ho fatto io sono in «Le scelte
fatte al posto tuo (passo C)».*

### Passo A: il motore della Scalata

**Dove sta.** In una cartella nuova, `src/scalata/`, di funzioni pure come `partita.ts`:

- `run.ts`: la run e le sue fasi (mappa, duello, offerte, mercante, sorpresa, fine). Ogni mossa
  restituisce una run nuova.
- `mappa.ts`: le tre isole a bivi. `sfidanti.ts`: chi si sfida e come cresce. `mazzo.ts`: il
  mazzo del compagno e le sue regole.
- `ninnoli.ts` e `modifiche.ts`: i ninnoli, e quello che ninnoli, potenziamenti e stelle cambiano
  nel duello.
- `scalata.ts`: quando si apre, come comincia una run, come si salva e come si riscuote.
- `numeri.ts`: i numeri della Scalata, ognuno col suo «da tarare» e il perché del valore.

**Quando si apre.** `scalataAperta` guarda le vittorie: basta un campione qualunque, Nico compreso.
Prima risponde con la frase per il lucchetto: «Si apre quando batti il tuo primo campione: Gaspare,
Selene o Aurelio.» I nomi vengono da `REGIONI_CON_PALESTRE`, quindi seguono quelli provvisori.

**Il mazzo del compagno** (`mazzoDelCompagno`). Il compagno, una base del suo tipo presa a caso
nell'album (se ce n'è una), altre basi a caso fino a 5, e i 14 aiuti dei mazzi iniziali
(`AIUTI_INIZIALI`, che ora `carte/mazzi.ts` esporta). Le carte stanno nell'ordine del catalogo e il
caso è quello della run: stesso seme, stesso mazzo. Con meno di 6 basi nell'album la run non
comincia, ma chi ha aperto la Scalata ha almeno le 6 del suo mazzo iniziale.

**Le regole del mazzo** (`problemaSostituzione`). Una carta entra solo al posto di un'altra, quindi
il mazzo resta di 20 per costruzione. Il compagno non esce, una carta già nel mazzo non entra, e
il mazzo non scende sotto le 4 basi (`BASI_MINIME`, la stessa dell'editor). La carta che esce perde
il potenziamento. Le offerte di carte vengono dall'album e saltano quelle già nel mazzo.

**La mappa** (`generaMappa`). Tre isole, ognuna con tre righe di tappe collegate a bivi, poi il
boss.
- Le tre righe di un'isola hanno tre ruoli, in un ordine a caso: una è del miniboss (tutte le sue
  tappe lo sono), una è «di sosta» (mercante o sorpresa), una è di duelli normali. Nelle ultime due
  circa una tappa su sette cambia posto (`FUORI_POSTO`), così le isole non hanno tutte la stessa
  forma; in quella del miniboss no.
- Il miniboss è obbligatorio, uno per isola: sta su tutti i percorsi, e `problemaIsola` lo
  controlla (`minibossDellIsola` deve dare 1 e 1). Nella prima isola la prima riga è quella dei
  duelli, senza tappe fuori posto: la run comincia con un duello normale.
- Una sorpresa sta solo nella riga che viene prima di quella dei duelli, e porta solo a duelli
  normali, perché il suo prezzo (per esempio «il duello dopo è col miniboss») ha bisogno di un
  duello dopo. Nella prima isola i duelli vengono per primi, quindi lì la sosta è il mercante.
- La generazione rifà l'isola finché ogni percorso, boss compresi, fa fra 8 e 10 duelli
  (`DUELLI_PER_RUN`). Le misure sono in «Correzioni della revisione del passo A». Un test lo
  controlla su 400 semi, percorso per percorso, e un altro guarda che ogni percorso incontri un
  miniboss per isola.

**Gli sfidanti** (`sfidanti.ts`). All'inizio la run mescola tre ordini: i boss (3 fra i tre
campioni e Nico, senza ripetizioni), i sei maestri per i miniboss, i 12 membri delle palestre per
i duelli normali. Un miniboss oltre il sesto riparte dall'inizio dell'ordine col mazzo diverso
(`mazzoDiverso`): le tre basi del suo tipo restano, le altre sei diventano le basi di due tipi che
il suo mazzo non ha, scelti col caso della run, e gli aiuti restano i suoi. Con le mappe di oggi
non succede: i miniboss della mappa sono tre, e il patto si offre solo finché, coi suoi, restano al
più sei. Serve alla Quota 4.

**La crescita per isola** (`rinforza`). Sulla prima isola gli sfidanti giocano col mazzo e col
livello dell'avventura: i membri al 1, i maestri al 2, i boss al 3, che è già il loro. Poi, a ogni
isola, `RINFORZO_PER_ISOLA` (2) aiuti semplici del loro mazzo lasciano il posto ad aiuti forti,
secondo due liste fisse:
- escono per primi Ancora, Lente, Erbe, Amuleto, Ricordo, Fischietto, Bussola, Taccuino…;
- entrano per primi Tamburo, Esca, Pugno di sabbia, Zaino, Nebbia e Vento nuovo, poi le
  leggendarie, prima quella del loro tipo.

Le basi non cambiano, quindi lo sfidante resta riconoscibile e il suo piano vale ancora. Sulla
seconda isola cambiano 2 carte, sulla terza 4. Lo stesso sfidante sulla stessa isola ha sempre lo
stesso mazzo. Un campione che ha già quasi tutte le carte forti ne cambia meno: il rinforzo si
ferma quando finiscono quelle da togliere o da mettere. Livelli e regole degli sfidanti non si
toccano: quelle sono le Quote.

**Le offerte** (`offerteDopo`). Dopo ogni vittoria se ne sceglie 1 fra 3:
- dopo un duello normale una carta, un potenziamento e la terza a caso fra le due, senza ninnoli
  (decisione E3, sotto; fino a E3 erano una carta, un potenziamento e un ninnolo comune);
- dopo il miniboss carte non comuni o rare e ninnoli rari: la prima è una carta, la seconda un
  ninnolo, la terza l'una o l'altro;
- dopo il boss tre ninnoli rari.

La stessa offerta non compare mai due volte. Se l'album non ha più carte da offrire, la carta
diventa un potenziamento, poi un ninnolo (non dopo un duello normale, dove i ninnoli non ci sono);
se non resta proprio niente, 10 perle (`PERLE_RIPIEGO`), una volta sola. Dopo il miniboss, se l'album non ha carte migliori, offre quelle che ha.

**I potenziamenti** (`AIUTI_POTENZIATI`, `PV_POTENZIAMENTO`) valgono per la run, su una carta del
mazzo:

| Carta | Normale | Potenziata |
|---|---|---|
| ogni creatura (base o leggendaria) | | 20 PV in più, in tutte le sue forme |
| Taccuino | pesca 2 | pesca 3 |
| Borraccia | toglie 40 danni | toglie 60 |
| Rete | 2 mana in più | 3 |
| Lente | guarda 3 carte | 4 |
| Fionda | 20 danni | 30 |
| Zaino | peschi fino a 5 carte | fino a 6 |
| Tamburo | 30 danni in più | 40 |
| Acqua di fonte | 2 mana in meno nel turno dopo | 1 |
| Ricordo, Pugno di sabbia, Vento nuovo, Scudo, Seme, Nebbia, Esca profumata | | costano 1 mana in meno |
| Bussola, Fischietto, Erbe, Ancora, Amuleto | | non si potenziano: costano 1 mana, e lo sconto li renderebbe gratis |

**I ninnoli** (`NINNOLI`, 14), con nomi nuovi e diversi da quelli della Spedizione:

| Ninnolo | Rarità | Cosa fa |
|---|---|---|
| Alba | comune | al primo turno di ogni duello 2 mana invece di 1 |
| Sandali | comune | la ritirata non costa mana (resta una per turno) |
| Sonaglio | comune | all'inizio di ogni duello cerchi una base: è una delle 5 carte della mano iniziale |
| Tizzo, Linfa, Selce, Ambra, Corallo, Ossidiana | comune | le creature Brace, Germoglio, Pietra, Tuono, Marea od Ombra fanno 10 danni in più |
| Corteccia | raro | le forme evolute hanno 20 PV in più |
| Scorza | raro | le basi e le leggendarie hanno 20 PV in più |
| Stendardo | raro | tutte le creature fanno 10 danni in più |
| Cuore del compagno | raro | il compagno ha 30 PV in più, in tutte le sue forme |
| Artiglio del compagno | raro | il compagno fa 20 danni in più, in tutte le sue forme |

Nessuno tocca le regole fisse: 20 carte, 3 premi, i costi dell'evoluzione. I danni in più stanno
dentro il tetto dei bonus (§1), come il Branco e la Carica.

**Le stelle dei veterani** (`stelleDelDuello`, `aggiungiStelle`). Si contano dal registro del
duello vinto. Ogni KO di una creatura dello sfidante fatto con un attacco dà una stella alla carta
che ha colpito, cioè alla sua linea: alla base, anche se a colpire era una sua forma evoluta o
risvegliata. Le stelle arrivano fino a 3 (`STELLE_MASSIME`) e valgono 10 danni l'una
(`DANNO_PER_STELLA`), dentro il tetto. Un attacco che manda KO una creatura in panchina la dà;
veleno, Burrasca e Piove su di te, che fanno i loro KO a fine turno, no.

**La causa del KO nel registro.** La voce `ko` diceva solo chi era caduto. Ora `controllaKO`
riceve la causa (`attacco`, `contraccolpo`, `fionda`, `fine-turno`) e, per un attacco, la carta
che ha colpito, e le scrive nella voce (`causa`, `da`). Lo fa solo nei duelli con le modifiche,
cioè in quelli della Scalata: nell'avventura la voce resta com'era, chiave per chiave. Era il
vincolo duro del passo, e un test lo controlla su un duello intero.

**Le modifiche nel duello** (`Modifiche`, in `regole.ts`). Ninnoli, potenziamenti e stelle
diventano un oggetto per lato (`modificheDi`), che entra da `nuovoDuello({ modifiche })` e vive in
`StatoDuello.modifiche`. Contiene:
- il mana del primo turno;
- i PV in più delle basi, delle evolute e di singole carte;
- i danni in più per tipo e per carta;
- la ritirata gratis e la base da cercare;
- gli aiuti potenziati, con lo sconto o il numero nuovo.

Le regole le leggono con funzioni piccole (`pvMassimi`, `pvInPiuDi`, `costoCarta`, `numeroAiuto`,
e `costoRitirata`, che ora vuole anche il lato). Le IA leggono le stesse, `ia.ts` e `ia3.ts`,
livello 3 compreso, quindi prevedono i colpi e i costi veri. I PV in più si scrivono sulla
creatura in campo (`pvInPiu`) quando entra, evolve o regredisce; con la Regressione e con
l'evoluzione i danni restano sotto i PV nuovi. Delle modifiche dell'avversario l'IA vede solo
quello che sta sul tavolo (`modificheViste`): i numeri di tutto il lato, e quello che riguarda le
carte in campo e negli scarti; non la base cercata, né potenziamenti e stelle di carte ancora nel
mazzo o in mano. Lo sfidante ha modifiche vuote, perché alla Quota 0 per lui non cambia niente.
Ogni ninnolo e ogni potenziamento è provato in un duello vero (`scalata-duello.test.ts`), e tre
duelli interi fra le IA, ai livelli 2 e 3, con le modifiche da tutte e due le parti, controllano
che il colpo previsto dall'IA sia quello che le regole fanno.

**L'impronta.** Uno script nello scratchpad gioca IA contro IA, senza modifiche, 200 e 1000 duelli
fra i mazzi iniziali e quelli degli sfidanti. Varia i livelli e gli eventi, e fa lo SHA-256 dei
registri e degli stati finali. L'ho lanciato su main prima di toccare `regole.ts` e di nuovo
alla fine:

| Duelli | Registri | Stati finali | Voci | Turni |
|---|---|---|---|---|
| 200 | `9d1dad2c09894f8b…` | `dfee2064f4a5f801…` | 23.772 | 2.567 |
| 1000 | `aa1a04fcdd3adabb…` | `3e7ca38fcb31b626…` | 123.011 | 13.244 |

Prima e dopo i numeri coincidono, cifra per cifra.

**Le perle e il mercante.** Le perle si guadagnano vincendo: 15 per un duello, 25 per il miniboss,
40 per il boss (`PERLE`). Finiscono con la run. Il banco del mercante si decide entrando
(`BANCO_MERCANTE`): 3 carte dell'album che non sono nel mazzo, 2 potenziamenti, un ninnolo comune e
uno raro. I prezzi (`PREZZI_MERCANTE`) sono di 20, 30 o 45 perle per una carta, secondo la rarità,
30 per un potenziamento, 40 o 70 per un ninnolo. Una carta comprata prende il posto di un'altra,
come un'offerta.

**Le sorprese** (`sorpresaACaso`, `rispondiSorpresa`). Una scelta a carte scoperte, sì o no, col
prezzo scritto:
- il patto: un ninnolo subito (raro, se ne restano), ma il prossimo duello normale è col miniboss,
  che dà anche le sue perle;
- il baratto: lasci un tuo ninnolo, comune o raro, e ne prendi uno raro che non hai. Fino alla
  revisione del passo B il ninnolo da lasciare doveva essere comune (sotto, «Correzioni della
  revisione del passo B»);
- l'azzardo: 40 perle subito (`PERLE_AZZARDO`), ma il prossimo sfidante ha il rinforzo di
  un'isola in più.

Il caso sceglie quale sorpresa trovi, non come va a finire, e dire di no non costa niente.

**La fine** (`chiudiDuello`, `conchiglieDellaRun`). Alla prima sconfitta la run finisce: si
prendono 15 Conchiglie per duello vinto e 40 per boss battuto (`CONCHIGLIE_SCALATA`), quindi più
lontano si arriva, più se ne prendono. Battuto il terzo boss, agli stessi conti si aggiungono 100
Conchiglie e una busta: la più cara che la Bottega vende in quel momento (`bustaDellaVittoria`,
con la regola del negozio), quindi la Corona solo col Faro aperto. Una run vinta vale fra 340 e
370 Conchiglie. `riscuotiScalata` le dà alla partita con `dai`, come ogni premio (la busta va fra
quelle da aprire), e libera la Scalata; `abbandonaScalata` chiude come persa una run a metà, con
le Conchiglie dei duelli già fatti. Un pareggio si rigioca con lo stesso sfidante e un seme nuovo,
senza perle né stelle; il diario lo ricorda, e `pareggi` conta quelli di fila.

**Il caso.** Tutto viene dal seme della run (`Run extends ConSeme`): il mazzo, la mappa, gli
ordini, il seme di ogni duello, le offerte, il banco e le sorprese. Il seme della run esce dal dado
della partita, come quello dei duelli dell'avventura. Un test gioca due volte la stessa run fino in
fondo e le confronta.

**Il salvataggio** (`Partita.scalata`).
- La run è un campo della partita, `null` se non ce n'è una. Il salvataggio resta uno solo: si
  esporta e si reimporta col resto, e non ce ne sono due che possono andare ognuno per conto suo.
- Dentro c'è tutto: il duello in corso con lo stato intero, seme compreso, e lo sfidante col suo
  mazzo.
- `leggiSalvataggio` dà `null` a una partita di prima. Scarta anche una run che non passa
  `runValida`, che guarda dentro la run tutto quello che le mosse leggono: è meglio perdere una
  run rovinata che bloccare il gioco a ogni apertura.
- `VERSIONE_PARTITA` resta 2, perché il campo nuovo lo completa `campiNuovi`, come le Conchiglie.
- Un test fa passare per `JSON.stringify` e `JSON.parse` la partita con la run a metà duello. La
  ritrova uguale (`toStrictEqual`), poi gioca il duello fino in fondo da tutte e due le copie:
  stesso registro, e dopo la stessa run.

**I dati per la fase 6.** La run ha `quota: 0` e il diario: un `Duellato` per duello, pareggi
compresi, con isola, sfidante, ruolo, esito, turni, perle e stelle.

**I numeri** stanno in `src/scalata/numeri.ts`, non in `src/carte/numeri.ts`. Quelli sono del
duello e valgono in tutto il gioco; questi valgono solo nella run. Tenerli insieme avrebbe messo
i numeri della Scalata fra quelli che le misure dei duelli devono rispettare.

### Le scelte fatte al posto tuo

- **I 14 aiuti li dà il gioco**, e sono quelli dei mazzi iniziali: «fra i più semplici», e uguali
  per tutti (dal passo B, dieci di quelli e quattro rari: sotto). Così la run comincia modesta anche con un album pieno; le carte dell'album arrivano
  con le offerte.
- **Le 5 basi le sceglie il caso della run**, fra quelle dell'album: due run con lo stesso
  compagno non cominciano uguali. Dopo la revisione l'utente l'ha confermato (D4).
- **La causa del KO sta solo nei duelli con le modifiche**, per il vincolo dell'avventura che non
  cambia.
- **Il contraccolpo e la Fionda non danno stelle**: non sono «un KO fatto con un attacco».
- **Le stelle restano alla carta anche se esce dal mazzo e ci torna.** Il potenziamento invece si
  perde, come dice il §8.1.
- **Un pareggio non dà né perle né stelle**: si rigioca, e il premio va al duello vinto.
- **Dopo un duello normale le tre offerte sono una per tipo**, così ogni scelta è fra cose diverse.
  La decisione E3 l'ha cambiato: adesso sono carte e potenziamenti, almeno uno per genere.
- **Il Sonaglio cerca il compagno**, o la base scelta con `scegliBaseCercata`; se quella esce dal
  mazzo, torna il compagno. La base finisce in cima al mazzo dopo il mescolamento, quindi è fra le
  5 carte della mano e il mazzo non si accorcia.
- **«La prima ritirata di ogni turno è gratis» è diventata «la ritirata è gratis»**, perché le
  ritirate sono già una per turno.
- **Le sorprese sono tre**: patto, baratto e azzardo. Dopo una sorpresa c'è sempre un duello
  normale.
- **Una riga di sosta per isola**: c'è sempre almeno un mercante o una sorpresa, e i duelli stanno
  fra 8 e 10 senza tentativi a vuoto.
- **Il rinforzo segue due liste fisse**, non il caso. Lo stesso sfidante sulla stessa isola è
  sempre lo stesso, ed è più facile da tarare.
- **Oltre il sesto, il miniboss torna col mazzo diverso**, con due tipi nuovi scelti dal caso
  della run.
- **La run vive in `Partita.scalata`.**

Due scelte di questo elenco l'utente le ha cambiate dopo la revisione: il miniboss si poteva
evitare, e la busta della vittoria era sempre una Corona (D1 e D2, sotto).

### Provato e scartato

- **La prima mappa tirava a caso ogni tappa** e rifaceva l'isola finché i duelli non tornavano:
  3,3 ms a mappa, 6,6 s per i 2000 semi della prova. Con la riga di sosta i conti tornano quasi
  sempre al primo colpo: 0,07 ms.
- **La causa del KO in tutti i duelli** era più semplice, ma cambiava il registro dell'avventura,
  che invece doveva restare com'era.
- **Le perle del ripiego, ripetute.** Quando non restava niente da offrire uscivano tre offerte
  uguali da 10 perle; ora ne esce una.
- **Una chiave di salvataggio a parte per la run.** I due salvataggi potevano perdere il passo:
  una partita reimportata senza la sua run, o il contrario. L'ho scartata per il campo nella
  partita.

### Le misure

- **I test.** Su main erano 597, in 30,5 s; adesso sono 652, in 31,7 s. Sono nuovi
  `scalata-duello.test.ts` (27) e `scalata-run.test.ts` (28). `tsc` è pulito, e anche la build.
- **Un primo sguardo, non una misura.** Ho fatto giocare 40 run al giocatore automatico, al
  livello 2: prende sempre la prima tappa, e la prima offerta che non è una carta. Ha vinto 82
  duelli normali su 102 (80%) e 18 boss su 36 (50%), contro i 9 su 10 e il 55–75% delle soglie del
  §9. Il miniboss non l'ha incontrato quasi mai, perché la prima tappa lo è di rado (ora è
  obbligatorio: lo sguardo nuovo è nelle correzioni, sotto). Ha vinto 2 run su 40. Sono numeri per
  il passo B, non per questo.

### Correzioni della revisione del passo A

*Una revisione indipendente del passo A l'ha approvato con correzioni minori: due MEDIE e una
decina di piccole, corrette qui. Dopo la revisione l'utente ha deciso quattro scelte che il passo
A aveva fatto al suo posto (10/12/2026). Il testo sopra è già aggiornato; qui c'è cosa è cambiato
e perché.*

**Le scelte dell'utente**

- **D1, il miniboss è obbligatorio, uno per isola.** Prima era una tappa sola, al posto di un
  duello, e un percorso poteva evitarlo: il primo sguardo del passo A non l'aveva incontrato quasi
  mai. Ora una riga di ogni isola è tutta sua, e `problemaIsola` vuole che ogni percorso ne incontri
  esattamente uno (`minibossDellIsola`). Le 8–10 battaglie a run restano, perché il miniboss
  continua a stare al posto di un duello. Su 5000 semi nessuna mappa esce dai limiti: il percorso
  più corto fa 8 duelli 2191 volte e 9 2809 volte, il più lungo ne fa 8 (34 volte), 9 (2085) o 10
  (2881), e tutti i percorsi di tutte le run incontrano 3 miniboss. Ci vogliono 0,02 ms a mappa
  (0,09 al 99° percentile). Una conseguenza: nella prima isola la riga dei duelli viene per prima, e
  la sorpresa sta solo prima di una riga di duelli, quindi lì la sosta è sempre il mercante (in
  592 isole su 15.000 c'è solo la sorpresa).
- **D1, il patto non fa ripetere un miniboss.** Il patto trasforma il prossimo duello normale in
  un miniboss in più, sempre al posto di un duello: il numero dei duelli non cambia. Ora si offre
  solo se i miniboss della run (quelli già fatti, quelli della mappa ancora davanti e un patto già
  preso) restano meno dei sei maestri (`minibossAvanti` in `sorpresaACaso`), così il settimo, che
  tornerebbe col mazzo diverso, non arriva mai. Un test gioca 80 run accettando ogni patto e non
  trova ripetizioni; con tre maestri già incontrati il patto non esce più.
- **D2, la Corona solo col Faro aperto.** La run vinta dà la busta più cara che la Bottega vende
  in quel momento (`bustaDellaVittoria`, con `inVendita` di `economia.ts`): la Sorgente, l'Abisso
  dal primo sigillo, la Corona col Faro. La sceglie la riscossione, non la fine della run, perché
  conta la partita di quando la riscuoti. `BUSTA_VITTORIA` non c'è più, e la fase «fine» non porta
  la busta. I test provano la Sorgente, l'Abisso con uno e con cinque sigilli, e la Corona col Faro.
- **D3, lo sconto solo dai 2 mana in su.** Bussola, Fischietto, Erbe, Ancora e Amuleto costano 1:
  lo sconto li avrebbe resi gratis. Non si potenziano più (`potenziabile` dice no, e
  `testoPotenziamento` lancia), quindi offerte e mercante non li propongono. Restano 15 aiuti
  potenziabili: gli 8 col numero alzato, come prima, e i 7 con lo sconto, che costano tutti almeno
  2. Una run salvata col potenziamento di uno dei cinque non passa più `runValida`, perché
  `modificheDi` non saprebbe applicarlo.
- **D4, le 5 basi restano a caso**, come nel passo A.

**Le correzioni**

- **MEDIA, `runValida` guarda dentro la run.** Guardava solo la forma esterna: una run con la fase
  delle offerte senza l'elenco, la posizione vuota, le isole vuote, gli ordini vuoti o un mazzo da 3
  basi passava. Poi la prima mossa lanciava un errore, e la run restava «in corso» per sempre, con
  la Scalata bloccata (sono le cinque rovine dello script del revisore). Ora `problemaRun`
  controlla:
  - il mazzo con le regole dell'editor (`problemiMazzo`);
  - il compagno e la base cercata dentro il mazzo, e i potenziamenti su carte del mazzo che si
    potenziano;
  - ogni isola con le sue misure, i collegamenti e `problemaIsola`;
  - gli ordini contro gli sfidanti veri, e la posizione dentro la mappa;
  - il contenuto della fase: le offerte, il banco, la sorpresa, il duello con lo sfidante, la
    `fase`, il `registro` e le pile dei due giocatori.

  Una run che non passa si scarta. Un test prova 19 rovine, e un altro che una run giocata passi a
  ogni passo, in tutte e sei le fasi, anche dopo JSON. In più c'è `abbandonaScalata`: chiude come
  persa una run a metà, anche durante un duello, con le Conchiglie dei duelli fatti. Servirà allo
  schermo.
- **MEDIA, il banco dopo un acquisto.** Comprando una carta al posto di X, il potenziamento di X
  restava in vendita, e comprarlo lanciava un errore. Ora, dopo ogni acquisto, il banco perde
  quello che non si può più comprare (`ancoraInVendita`). Un test lo prova su cinque mercanti e poi
  compra tutto quello che resta.
- **Il Sonaglio con una carta che non va** (`cercaBase` in `nuovoDuello`). Con l'indice -1 lo
  `splice` avrebbe preso l'ultima carta del mazzo, base o no. Oggi non succede, perché una base
  c'è sempre, ma ora c'è il controllo (`k >= 0`). Il test di prima guardava solo che in mano ci
  fosse una base, cosa sempre vera; quello nuovo usa un mazzo con una base sola e prova una carta
  che non è nel mazzo, una che non è una base e una che non esiste.
- **Il tetto ai danni nell'evoluzione**, come nella Regressione: mai KO cambiando forma. Oggi non
  scatta, nemmeno nella Scalata: col salto più piccolo (30 PV) e la Scorza restano 10 PV di
  margine. Ma i PV in più di basi ed evolute sono numeri separati, e un ritocco potrebbe
  avvicinarli. L'IA fa lo stesso conto (`conForma`), e un test lo prova con 100 PV in più.
- **`costoRitirata` vuole il lato**, senza ripiegare su chi è di turno: chi lo chiedeva per l'altro
  lato aveva il costo sbagliato coi Sandali, per esempio sulla carta dell'avversario disegnata nel
  tuo turno. Sono cambiati tutti i chiamanti, schermo e test compresi.
- **L'IA non legge più nelle modifiche il mazzo dell'avversario.** `vistaIA` toglie dalle
  modifiche dell'altro la base cercata, e i potenziamenti e le stelle delle carte che non si vedono
  (`modificheViste`). Restano quelli delle linee in campo e delle carte negli scarti, e i numeri di
  tutto il lato. Due test: il colpo che l'IA prevede sulla sua vista è quello che il registro
  scrive, in tre duelli interi ai livelli 2 e 3 (prima quel test controllava solo che i duelli
  finissero); e quello che non si vede non cambia le sue mosse.
- **Il Fischio è diventato il Sonaglio** (`sonaglio`): «Fischio» si confondeva col Fischietto,
  l'aiuto che scambia l'attiva. Il nome non c'è in nessun'altra carta o effetto. L'altra idea,
  «Richiamo», è già un effetto d'attacco.
- **I ninnoli sono 14, non 16**: qui sopra il numero era sbagliato.
- **`iniziaScalata` con una run finita e non riscossa** dice di riscuoterla, invece di «già in
  corso».
- **Le spiegazioni mancanti**, sopra `ninnolo`, `eNinnolo`, `copia`, `controllaFase`,
  `avviaDuello`, `finisci`, `esciDalMercante` e `ordiniDellaRun`.
- **Tre test nuovi**: la base cercata che torna al compagno quando la sua carta esce dal mazzo; le
  stelle di un duello vinto che arrivano nelle modifiche del duello dopo; il giro JSON col boss al
  livello 3 dopo 0, 3 e 8 passi, che deve finire come il duello giocato senza fermarsi.

**Per il passo C**

- **Lo schermo stampa ancora i costi e i PV delle carte.** Nella Scalata non sono più quelli veri:
  vanno letti dalle regole (`costoCarta`, `pvMassimi`, `numeroAiuto`). I punti sono questi:
  - `duello-vista.ts`: la spesa rigiocata di una carta (`carta(...).costo`, `c.costo`), i PV nel
    testo (`forma(ig.carta).pv`) e il motivo «Costa N mana»;
  - `duello-campo.ts`: la barra dei PV (`c.pv`);
  - `duello-fogli.ts`: i PV nel dettaglio della creatura.
- **Il nome del ninnolo**: a video è il Sonaglio. Il Fischietto resta l'aiuto.
- **Il tasto per abbandonare** la run, con `abbandonaScalata`.

**Le misure**

- **I test.** Sono 666, in 27–30 s su due giri (erano 652): `scalata-duello.test.ts` passa da 27
  a 30 e `scalata-run.test.ts` da 28 a 39. `tsc` è pulito, e anche la build.
  `git diff main -- src/dati src/motore` è vuoto.
- **L'impronta senza modifiche** non cambia: la mia dà gli stessi hash di main (200 duelli
  `9d1dad2c…`/`dfee2064…`, 1000 duelli `aa1a04fc…`/`3e7ca38f…`). Anche quella del revisore
  (`impronta-rev.mjs`), che fa l'hash dello stato a ogni passo, dei registri e di sette sonde, dà
  gli stessi hash su main e sul ramo in tutti e tre i giri: 300 duelli (seme 424242), 1000 (seme
  31337) e 40 al livello 3 pieno (6000 nodi, seme 99). Ho usato una copia dello script con
  `costoRitirata(s, s.diTurno)` al posto di `costoRitirata(s)`, su main e sul ramo: con la firma
  nuova il lato si passa sempre.
- **Gli script del revisore**: i colpi previsti dall'IA, con le modifiche, sono quelli fatti (1286
  su 1286); la sonda delle run (30 run, 221 duelli) non trova problemi; le cinque rovine si
  scartano tutte.
- **Un primo sguardo col miniboss obbligatorio, non una misura.** Lo stesso giocatore automatico
  del passo A, sugli stessi 40 semi, al livello 2: prende sempre la prima tappa e la prima offerta
  che non è una carta, e accetta ogni sorpresa. Nessun pareggio. Ha vinto 37 duelli normali su 49
  (76%), 20 miniboss su 40 (50%) e 15 boss su 20 (75%), e 3 run su 40. Il miniboss della prima
  isola è il muro: 13 vinti su 30, e 17 run delle 37 perse finiscono lì. Sono numeri per il passo
  B.

### Passo B: le misure e la taratura

*Il passo B della fase 5, del 10/12/2026: lo script delle soglie della Scalata (§9, l'ultima voce),
la taratura con le leve che il passo permetteva, e i tre rilievi bassi della revisione del passo A
(N1–N3). Le regole e i numeri del duello non cambiano: le tre impronte danno gli stessi hash di
main, e da adesso un test controlla l'impronta da solo (N2). La Spedizione nemmeno. **La soglia
dei duelli normali non si raggiunge con le leve permesse, e i miniboss ci stanno al limite.** Mi
sono fermato lì, come per il livello 3 nella fase 3: cosa ho provato e cosa servirebbe è in «Le
soglie che non tengono». Decidi tu.*

*Nota della revisione del passo B: le misure di qui fino a «La decisione E3» compresa sono di prima
della correzione A1. Ogni run cambiava il primo miniboss di quelle dopo nello stesso processo,
quindi sono letture vere di run vere, ma non si riproducono identiche dai loro semi, e nel
`confronto` i due giocatori non giocavano sempre le stesse run. Le tabelle restano com'erano; le
misure rifatte dopo la correzione sono in «Correzioni della revisione del passo B».*

**Lo script.** `node scripts/misure-scalata.ts [sezione] [run] [veloce] [pieno] [semi=<n>]` gioca
run intere, dalla scelta del compagno alla fine, e conta ogni duello per ruolo (membro, miniboss, boss) e per
isola. Come `misure-vie.ts`: cinque gruppi di semi (0–4), una riga per gruppo, poi la lettura dei
cinque insieme col margine al 95% accanto, e FUORI dove una soglia letta insieme non tiene. Riporta
anche le run vinte, il mazzo vuoto, il turno più lungo, la durata media, i pareggi, il duello dove
finiscono le run perse e quanto dura un duello per ruolo.
- `sezione`: `semplice` (il default), `bravo`, o `confronto`, che gioca tutti e due sugli stessi
  semi e stampa la differenza. Sugli stessi semi, ma fino alla revisione del passo B (A1) non
  sulle stesse run: ogni run cambiava il primo miniboss di quelle dopo, quindi il secondo
  giocatore non incontrava sempre gli stessi miniboss del primo.
- `run`: le run per gruppo, 240 di default (1200 insieme).
- `veloce`: il livello 3 dei boss coi 100 nodi dei test invece dei 6000 del gioco.
- `pieno`: l'album con tutte le carte, invece di quello dei tre mazzi iniziali.
- `semi=<n>` (dalla revisione del passo B, B9): sposta i semi, per una seconda lettura
  indipendente. Con `semi=1` i gruppi sono 5–9, con `semi=2` 10–14; `run` va scritto prima:
  `node scripts/misure-scalata.ts semplice 240 semi=1`. Le seconde letture di prima venivano da
  una copia dello script cambiata a mano, fuori dal repo.

**Il tempo, e perché di default c'è il boss vero.** 1200 run sono 4000–4400 duelli: 111 s su
questa macchina col livello 3 del gioco, il doppio con `confronto`. Un duello col boss costa 63
ms, gli altri 12: il limite di nodi del gioco costa poco, quindi lo script lo usa. Con `veloce` la
misura scende a 74 s e il boss a 26 ms a duello, ma è un altro boss (le giocate e la risposta nel
primo mondo soltanto): vince il 22,8% dei duelli invece del 27,2%, e porta più run alle isole
facili, quindi sposta anche le altre letture (miniboss 72,1%, run vinte 18,1%). Serve per provare
una leva in fretta, non per leggere le soglie, e lo script lo scrive in testa.

**Quante run.** Le soglie sono per duello, ma la run finisce alla prima sconfitta: i duelli della
prima isola sono tre quarti di quelli contati, e i boss sono la soglia con meno duelli. Un gruppo
da 240 run oscilla di 10 punti e più sui boss (su main, dal 51 al 65%). Con 1200 il margine al 95%
è di 1,8 punti sui normali, 2,3 sui miniboss e 2,8 sui boss, e due letture da 1200 su semi diversi
(gli stessi cinque gruppi, coi semi spostati) si sono scostate di 0,3, 2,4 e 2,7 punti: dentro i
2–3 punti. Per scendere a ±2 anche sui boss servirebbero circa 2400 run.

**Il giocatore automatico delle soglie** (`SEMPLICE` in `test/scalata-giocatori.ts`, che usano lo
script e un test). I duelli li gioca l'IA del livello 2, come vuole il §9; fra un duello e l'altro
sceglie con una regola fissa per ogni scelta, senza conti:
- **la strada**: va dal mercante se lo vede e ha almeno 20 perle (una carta comune), se no prende
  la prima tappa da sinistra. Il miniboss è su ogni percorso, quindi non lo sceglie né lo evita;
- **le offerte**: un ninnolo che serve (uno per tipo solo se nel mazzo c'è una creatura di quel
  tipo), se no un potenziamento, se no la carta; fra due dello stesso genere il primo;
- **il mercante**: compra con la stessa preferenza finché le perle bastano, e un ninnolo che non
  serve mai;
- **le sorprese**: le accetta tutte;
- **le sostituzioni**: una carta nuova prende il posto dell'aiuto più debole che il mazzo ha,
  nell'ordine in cui il rinforzo li toglie agli sfidanti (`DA_TOGLIERE`); una base prende il posto
  di una base che non è il compagno, prima quelle di un altro tipo;
- **il Sonaglio** cerca il compagno: la base cercata non la cambia mai.

**Il giocatore che sceglie bene** (`BRAVO`), per il «chi sceglie bene fa di più» del §9: gli stessi
duelli, ma le scelte pesate con una tabella fissa (`valore`). Prima i ninnoli che valgono in ogni
duello (Stendardo, Scorza, Corteccia, Alba, Cuore e Artiglio del compagno), poi il potenziamento
del compagno, poi Tamburo ed Esca; dal mercante solo quello che vale almeno 3. Sulla mappa
preferisce il mercante, se ha le perle, poi la sorpresa, poi il duello. Accetta il patto solo per
un ninnolo che vale almeno 8, il baratto sempre, l'azzardo mai. Dalla revisione del passo B il
baratto può chiedere un ninnolo raro, e lo accetta solo se quello che prende vale più di quello
che lascia.

**Le misure di main** (1200 run, livello 3 del gioco, album dei mazzi iniziali, Quota 0):

| | normali | miniboss | boss | run vinte |
|---|---|---|---|---|
| il §9 | almeno 90% | 70–85% | 55–75% | circa una su dieci |
| semplice | 76,8% ± 2,2 | 58,3% ± 2,9 | 57,7% ± 3,8 | 6,0% |
| sceglie bene | 77,3% | 59,1% | 59,1% | 6,6% |

Per isola, il semplice vinceva il 73,6 / 92,9 / 94,2% dei normali, il 51,7 / 70,0 / 90,4% dei
miniboss e il 48,0 / 74,5 / 80,0% dei boss. Delle 1128 run perse, 985 (l'87%) finivano sulla prima
isola: 421 al miniboss, 331 ai duelli normali, 233 al boss. Mazzo vuoto in 4 duelli su 3358
(0,1%); il più lungo al 23° turno (il limite è il 24°, il 12° di chi gioca per secondo); la durata
media 6,2 giri. Nessun pareggio.

**La taratura: due leve.**
1. **Il mazzo modesto** (`AIUTI_DEL_MAZZO`, nuovo in `scalata/numeri.ts`). Prima: i 14 aiuti dei
   mazzi iniziali (`AIUTI_INIZIALI`). Dopo: Ancora, Lente, Erbe e Amuleto, i quattro che servono di
   meno all'IA (i primi di `DA_TOGLIERE`), lasciano il posto a Tamburo, Esca, Zaino e Sabbia. Da
   sola sposta i normali da 76,8 a 83,5%, i miniboss da 58,3 a 66,8%, i boss da 57,7 a 70,9%, le
   run vinte da 6,0 a 13,3% (1200 run). I quattro usciti restano nell'album e tornano con le
   offerte; Nebbia e Vento nuovo restano soltanto premi della run.
2. **Il primo miniboss** (`MAESTRI_DELLA_PRIMA_ISOLA` in `sfidanti.ts`). Prima: il primo dei sei
   maestri mescolati. Dopo: uno fra Marina, Corvina e Ardesio, gli altri cinque mescolati dietro.
   Sono i tre che il mazzo modesto batte più spesso: 56–58% contro il 37–49% di Brunilde, Folco e
   Silvano (200 duelli per maestro, coi loro mazzi e il loro livello 2). La prima isola resta
   come nell'avventura: stessi mazzi, stessi livelli, cambia solo quale maestro esce per primo. I
   miniboss della prima isola passano dal 57 al 61–65%.

Non ho toccato nient'altro: perle, prezzi, offerte, banco e premio del miniboss, ninnoli,
potenziamenti, `RINFORZO_PER_ISOLA` (2) e le sue liste restano quelli del passo A. Perché, sotto
in «Le soglie che non tengono» e in «Provato e scartato».

**Le misure dopo** (1200 run a lettura; «altri semi» sono gli stessi cinque gruppi coi semi
spostati):

| | normali | miniboss | boss | run vinte |
|---|---|---|---|---|
| semplice | 84,0% ± 1,8 | 71,7% ± 2,3 | 72,8% ± 2,7 | 15,4% |
| semplice, altri semi | 84,3% | 69,3% (FUORI) | 70,1% | 13,9% |
| le due insieme (2400 run) | 84,2% | 70,5% | 71,5% | 14,7% |
| sceglie bene | 83,7% | 69,2% | 71,2% | 13,8% |
| semplice, album pieno | 83,6% | 72,5% | 70,1% | 13,6% |

Per isola, il semplice vince il 79,7 / 93,8 / 97,9% dei normali, il 64,8 / 77,6 / 90,3% dei
miniboss e il 63,1 / 79,9 / 92,5% dei boss. Delle 1015 run perse, 814 (l'80%) finiscono sulla
prima isola: 334 al miniboss, 254 ai duelli normali, 226 al boss. Mazzo vuoto in 4 duelli su 4378
(0,1%), il più lungo al 21° turno, nessun pareggio: queste due soglie tengono, prima e dopo. La
durata media scende da 6,2 a 5,5 giri: Tamburo ed Esca accorciano i duelli. Il §9 vuole 6–10 giri
per i duelli fra mazzi iniziali, non per la Scalata, ma lo segno.

**Le soglie che non tengono.**
- **I duelli normali: 84%, contro almeno il 90%.** Con nessuna combinazione delle leve permesse ci
  si arriva: il massimo visto è l'88,0% (1200 run), coi quattro rari, le 5 basi fra le sei senza
  evoluzioni e i maestri facili. Il muro è il primo duello della run: i membri della prima isola
  giocano come nell'avventura, e il mazzo modesto appena dato li batte il 74,6% delle volte con
  gli aiuti di main, il 79,9% coi quattro rari, l'84,4% al massimo (cinque basi senza evoluzioni e
  quattro rari; 720 duelli contro i dodici membri, senza run intorno). Ed è un muro aritmetico.
  Il primo duello normale lo gioca ogni run, prima di qualunque offerta: dei 1254 normali della
  prima isola (su 1200 run) è quasi tutti, e si vincono il 79,7% delle volte, cioè 254 sconfitte.
  Per il 90% su 1722 normali se ne possono perdere 172 in tutto. Nessuna leva che agisce dopo il primo
  duello (perle, prezzi, offerte, ninnoli, potenziamenti, rinforzo) può arrivarci: conta solo il
  mazzo appena dato contro i membri, e servirebbe che li battesse quasi nove volte su dieci. Sulle
  isole dopo, i normali si vincono già il 94–98% delle volte.
- **I miniboss: 70,5%, sul bordo della banda.** Le due letture da 1200 danno 71,7 e 69,3%: dentro
  la banda di mezzo punto, cioè dentro il margine. Non lo do per raggiunto con sicurezza.
- **Cosa servirebbe**, e tocca a te scegliere:
  - *Leggere i normali da dopo la prima isola*, o per isola: sulle isole 2 e 3 sono il 94–98%, e la
    soglia lì tiene. La prima isola resta il tratto difficile della run.
  - *Abbassare la soglia dei normali all'80–85%* sulla prima isola, che gioca come nell'avventura:
    lì il mazzo modesto è un mazzo appena fatto contro i membri di una palestra.
  - *Un dono all'inizio della run*: non è una leva di questo passo, è una regola nuova. Con lo
    Stendardo dall'inizio (450 run) normali 88,0%, miniboss 76,8%, boss 76,7% (FUORI), run vinte
    21%; con l'Alba 88,7, 71,8 e 73,3%, 17%. I normali restano sotto il 90 anche così.
  - *Sfidanti della prima isola più deboli che nell'avventura*: rompe «come nell'avventura».
  - *Per centrare i miniboss* (77%) servono ninnoli più forti, che alzano anche i boss: escono
    dalla banda (75,8%) quando i miniboss sono al 74,7%. Il boss non si separa col rinforzo: con
    due carte in più su ogni isola, anche la prima, resta al 72,4%, perché un campione ha già
    Tamburo ed Esca e il rinforzo gli dà rari che all'IA servono poco; coi ninnoli più forti va al
    75,5%. Servirebbe una leva sua per il boss, una regola come quelle delle Quote, che non è di
    questo passo.

**La curva al contrario.** Le letture per isola salgono: la prima isola è la più dura e la terza la
più facile (miniboss e boss vinti il 90–93% delle volte, contro il 58–65% della prima). Il mazzo
della run cresce più in fretta degli sfidanti: due carte di rinforzo a isola non tengono il passo
con un'offerta a duello, il premio del miniboss e il ninnolo raro del boss. Alzare
`RINFORZO_PER_ISOLA` raddrizzerebbe la curva, ma abbasserebbe le letture insieme, che per i normali
sono già sotto. Per questo l'ho lasciato a 2: è una decisione sulla forma della run più che un
numero, e la lascio a te insieme a quella sui normali.

**Chi sceglie bene non fa di più.** Sugli stessi semi (ma non sulle stesse run: fino alla
correzione A1 della revisione del passo B ogni run cambiava il primo miniboss di quelle dopo, e il
secondo giocatore non incontrava sempre gli stessi miniboss del primo; la misura rifatta è in
«Correzioni della revisione del passo B») il giocatore che sceglie bene vince quanto il
semplice: su main +0,5, +0,8 e +1,4 punti, dopo la taratura −0,3, −2,5 e −1,6 (1200 run, dentro
il margine). Ho provato anche a fargli preferire il duello alla sorpresa, perché un duello in meno è
un'offerta in meno: 83,8, 70,5 e 71,3%, lo stesso. Fra un duello e l'altro due regole ragionevoli
si equivalgono, e quello che decide è il duello. Il «chi sceglie bene fa di più» del §9 vale per
una persona che sceglie guardando la run, non per una tabella fissa; per misurarlo servirebbe un
giocatore che impara quali scelte fanno vincere l'IA, e non l'ho fatto. Per le soglie vuol dire
che il giocatore semplice non è un giocatore debole: le bande descrivono quello che ottiene chi
sceglie in modo ragionevole.

### Provato e scartato

Le misure sono del giocatore semplice; 450 run (90 a gruppo) dove non è scritto 1200. Con 450 run
il margine è di 3–5 punti, quindi una differenza sotto i 5 punti non dice niente: le leve che
sembravano utili le ho rimisurate a 1200.

| Leva | normali | miniboss | boss | run vinte |
|---|---|---|---|---|
| main (1200) | 76,8 | 58,3 | 57,7 | 6,0 |
| Tamburo ed Esca al posto di Ancora e Lente | 83,1 | 63,7 | 65,2 | 10,2 |
| quattro rari: + Zaino e Sabbia al posto di Erbe e Amuleto (1200) | 83,5 | 66,8 | 70,9 | 13,3 |
| sei rari: + Nebbia e Vento nuovo al posto di Ricordo e Fischietto | 83,2 | 65,1 | 71,0 | 12,4 |
| le 5 basi fra le sei senza evoluzioni | 80,6 | 63,1 | 62,5 | 8,2 |
| quattro rari e le basi senza evoluzioni (1200) | 86,0 | 65,4 | 71,7 | 13,0 |
| + i maestri facili (1200) | 88,0 | 69,1 | 70,1 | 14,1 |
| quattro rari, 3 basi senza evoluzioni e 2 a caso (1200) | 83,8 | 67,2 | 69,6 | 11,5 |
| + i maestri facili (1200) | 82,8 | 67,7 | 67,9 | 11,6 |
| i sei membri «facili» dell'avventura per primi | 80,8 | 60,9 | 65,9 | 8,9 |
| perle 25, 40 e 60 invece di 15, 25 e 40 | 74,7 | 57,9 | 61,5 | 6,2 |
| ninnoli più forti: Corteccia e Scorza +30 PV, per tipo +20 danni | 76,5 | 61,0 | 64,4 | 7,8 |
| **la scelta: quattro rari e maestri facili (1200)** | **84,0** | **71,7** | **72,8** | **15,4** |
| la scelta + perle 25, 40 e 60 (1200) | 84,0 | 71,8 | 73,5 | 15,8 |
| la scelta + ninnoli più forti (1200) | 84,6 | 74,7 | 75,8 (FUORI) | 18,3 |
| la scelta + tutti e due (1200) | 84,9 | 74,7 | 78,8 (FUORI) | 20,8 |
| tutte le leve insieme, coi sei rari | 87,6 | 71,4 | 75,9 (FUORI) | 18,9 |
| la scelta + due carte di rinforzo in più al boss, su ogni isola (1200) | 83,9 | 70,8 | 72,4 | 14,8 |
| la scelta + quel rinforzo e i ninnoli più forti (1200) | 84,6 | 74,4 | 75,5 (FUORI) | 18,3 |
| il giocatore che sceglie bene, col duello prima della sorpresa (1200) | 83,8 | 70,5 | 71,3 | 13,4 |

- **Le basi senza evoluzioni** danno 2–4 punti sui normali, ma le ho scartate: con un compagno
  senza evoluzioni le altre cinque sono sempre le stesse (le sei meno lui), quindi il caso delle
  basi che hai confermato (D4) sparisce, e nel mazzo modesto evolve soltanto il compagno.
- **I membri «facili»** venivano dalle misure dell'avventura, che per membro sono rumorose: contro
  il mazzo modesto i dodici membri stanno tutti fra il 74 e l'85% (200 duelli a membro), e metterne
  sei davanti non sposta niente.
- **Perle e ninnoli**, da soli sul mazzo di main, spostano meno del margine; sopra la scelta, le
  perle quasi niente e i ninnoli alzano insieme miniboss e boss, e i boss escono dalla banda prima
  che i miniboss arrivino al centro.
- **Il rinforzo del boss** non lo rende più duro: i quattro campioni hanno già Tamburo ed Esca e
  tre o quattro dei sei rari, quindi le prime carte che il rinforzo gli dà sono Nebbia, Vento nuovo,
  Zaino o Sabbia, quelle che all'IA servono meno.
- **Sei rari invece di quattro** non fanno meglio di quattro: Nebbia e Vento nuovo all'IA del
  livello 2 servono poco.
- **Prezzi, quante offerte, il premio del miniboss e i potenziamenti** non li ho misurati uno per
  uno. Agiscono dopo il primo duello, quindi non toccano la soglia dei normali; per i miniboss, le
  perle in più (che valgono come prezzi più bassi) quasi non spostano, e il giocatore che sceglie
  bene, che usa meglio offerte e mercante, vince quanto quello semplice: l'economia fra un duello
  e l'altro sposta meno del margine. Restano leve da provare se cambi le soglie.

### Le scelte fatte al posto tuo (passo B)

- **Quattro rari nel mazzo modesto.** Il §8.1 dice «14 aiuti fra i più semplici»: adesso sono dieci
  dei più semplici e quattro rari. È la leva che sposta di più: con gli aiuti di main i miniboss
  erano al 58%. Se preferisci i 14 di prima, basta rimettere `AIUTI_INIZIALI` in `AIUTI_DEL_MAZZO`,
  e le letture tornano a quelle di main.
- **Il primo miniboss fra i tre più facili.** La prima isola gioca come nell'avventura: cambia
  quale maestro esce per primo, non come gioca.
- **Le soglie si leggono per duello, su tutte le isole insieme**, come dice il §9; lo script stampa
  anche le letture per isola, che raccontano un'altra storia (la curva, sopra).
- **Il giocatore delle soglie va dal mercante con 20 perle e accetta tutte le sorprese.** Il §9 dice
  «scelte semplici» e basta; queste sono le più semplici che spendono le perle.
- **Lo script usa il boss del gioco**, non quello dei test: costa poco, e l'altro è un boss diverso.
- **I giocatori stanno in `test/scalata-giocatori.ts`**, come `vie.ts`: li usano lo script e un
  test, e il test non deve importare uno script che misura appena lo si carica.
- **Due test cambiati per il mazzo nuovo, nessuna soglia allentata.** Quello del salvataggio a metà
  duello si ferma dopo il primo passo invece che dopo tre, perché col mazzo nuovo quel seme perde
  al secondo turno; quello della decisione D3 guarda Bussola e Fischietto, i due aiuti da 1 mana
  rimasti nel mazzo modesto, invece di tutti e cinque.

### I rilievi bassi della revisione del passo A

- **N1, `runValida` guarda dentro.** Lasciava passare run incoerenti che poi lanciavano alla prima
  mossa o non si salvavano più. Ora offerte e banco vogliono merce che si può prendere con la run
  com'è (`ancoraInVendita`: niente potenziamenti di carte fuori dal mazzo, carte già nel mazzo,
  ninnoli che hai già); patto e baratto vogliono un ninnolo che non hai; il duello vuole pile di
  carte che esistono (`Object.hasOwn` su `CARTE`, così «toString» non passa) e attiva e panchina
  fatte di creature vere (`inGiocoValido`). Un test per caso, tredici in tutto: dodici falliscono
  sul codice di prima; il primo, «le run di partenza sono valide», passa anche lì, perché controlla
  che le run da rovinare siano buone, cioè che gli altri dodici falliscano per la rovina e non per
  altro (correzione della revisione del passo B, B11). Le 600 run dello script del ricontrollo
  restano valide a ogni passo, prima e dopo la taratura, e le cinque rovine si scartano.
- **N2, l'impronta nel repo.** 20 duelli fra le IA (mazzi iniziali e sfidanti, tutti i livelli e gli
  eventi) e lo SHA-256 dei loro registri (`3d17c441…`), fissato in `scalata-duello.test.ts`; mezzo
  secondo. Il commento sopra dice quando si aggiorna: solo cambiando di proposito il duello (le
  regole, i numeri del tavolo, le carte, l'IA, i mazzi dell'avventura), e scrivendolo nel brief
  nello stesso commit. Provato: col Tramonto a 50 il test diventa rosso.
- **N3, i commenti di `sonoCarte` e `naturale`** dicono perché: cosa si romperebbe più avanti se
  passasse una carta che non esiste o un numero che non è un intero da zero in su.

### Le misure del passo B

- **I test.** Su main erano 666, in 29,8 s; dopo N1–N3 680, in 30,3 s; adesso 682, in 30,2 s. Sono
  nuovi i 13 test di N1 e quello dell'impronta (N2), uno sui 14 aiuti del mazzo modesto e uno che
  fa giocare sei run intere ai due giocatori automatici e controlla a ogni passo che la run resti
  valida.
  `tsc` è pulito, e anche la build. `git diff main -- src/dati src/motore` è vuoto.
- **Le tre impronte senza modifiche** danno gli stessi hash prima e dopo, uguali a quelli di main:
  `impronta.mjs` (200 duelli `9d1dad2c…`/`dfee2064…`, 1000 `aa1a04fc…`/`3e7ca38f…`), e quelle del
  revisore con le sonde, `impronta-rev2.mjs` e `impronta-rev3.mjs` (300 duelli seme 424242
  `6be1dbd3…`, 1000 seme 31337 `ae531d4c…`, 40 al livello 3 pieno seme 99 `ef270eeb…`; le sonde
  `56613671…`, `c79c6893…`, `d1e5f17c…` e `a1d95f51…`, `0f69186a…`, `9737fe10…`).

### Le decisioni dell'utente dopo il passo B (E1 ed E2)

*Il 10/12/2026, letto il passo B, l'utente ha deciso le due cose aperte. E1 è applicata. E2 no: i
tre obiettivi non stanno insieme, e nemmeno il primo da solo si raggiunge con le leve che E2
permette. Mi sono fermato lì, e qui sotto ci sono le misure: la scelta è di nuovo tua. Tutte le
misure sono di 1200 run col giocatore semplice e il boss del gioco; la prima lettura usa i semi del
passo B, la seconda semi diversi.*

**E1, la soglia dei duelli normali vale dalla seconda isola.** La prima isola resta come
nell'avventura: è il rodaggio del mazzo modesto, e il suo valore si riporta senza soglia. Lo
script stampa i normali su due righe, «isola 1» (riportata) e «isole 2–3» (la soglia del 90%, con
FUORI solo lì), e così anche le righe per gruppo e il confronto fra i due giocatori
(`NORMALI_CON_SOGLIA`). Miniboss e boss restano letti su tutte le isole insieme. Il §9 è
aggiornato. E1 cambia la lettura, non il gioco: la taratura del passo B, letta così, dà

| La taratura del passo B, letta con E1 | prima lettura | seconda lettura |
|---|---|---|
| normali, isola 1 (si riporta) | 79,7% | 81,1% |
| normali, isole 2–3 (almeno 90%) | 95,5% ± 1,9 | 93,7% ± 2,4 |
| miniboss, tutte le isole (70–85%) | 71,7% ± 2,3 | 69,3% ± 2,4, FUORI |
| boss, tutte le isole (55–75%) | 72,8% ± 2,7 | 70,1% ± 2,9 |
| normali per isola (1ª / 2ª / 3ª) | 79,7 / 93,8 / 97,9 | 81,1 / 90,7 / 98,2 |
| miniboss per isola | 64,8 / 77,6 / 90,3 | 61,0 / 80,1 / 90,4 |
| boss per isola | 63,1 / 79,9 / 92,5 | 58,4 / 81,7 / 91,3 |
| run vinte | 15,4% (185) | 13,9% (167) |
| mazzo vuoto | 4 su 4378 | 0 su 4208 |

La soglia dei normali adesso tiene in tutte e due le letture. Resta FUORI, nella seconda lettura,
il miniboss di 0,7 punti: è il bordo già detto nel passo B.

**E2, gli sfidanti crescono di più.** Gli obiettivi, in ordine: (1) miniboss e boss non diventano
più facili di isola in isola, cioè la 2ª e la 3ª isola non superano la 1ª oltre il rumore; (2)
le run vinte fra l'8 e il 12%; (3) le bande: normali delle isole 2–3 almeno 90%, miniboss 70–85%
e boss 55–75% su tutte le isole, mazzo vuoto al più 10%. Le leve: solo la run, cioè il rinforzo
(quanto, per ruolo, con quali liste), una leva propria per il boss sulle copie dei mazzi, e
l'ordine con cui si pescano boss e maestri; la prima isola com'è.

Il rumore di (1) è il margine al 95% della **differenza** fra le due isole, quello che lo script
stampa accanto alla curva da E3 in poi: con 1200 run 5–7 punti, perché alla 2ª e alla 3ª isola
arrivano meno run. Fino alla revisione del passo B (B11) qui c'era scritto «2–3 punti», che è il
margine di una quota sola letta su tutte le isole: per la curva è troppo stretto.

*(1) e (3) non stanno insieme, e lo dice l'aritmetica prima delle misure.* La prima isola non si
tocca: lì il giocatore vince il 61–65% dei miniboss e il 58–63% dei boss, a seconda della lettura,
e la prima isola fa sei duelli coi miniboss su dieci (950 su 1561 nella prima lettura del passo
B), perché ci arrivano tutte le run.
- Con (1), cioè con la 2ª e la 3ª isola al più tre punti sopra la prima, i miniboss letti su tutte
  le isole restano fra il 61 e il 66%: **(3) cede di 4–9 punti sui miniboss**, sotto il 70.
- Con (1), la prima isola la passa il 27–32% delle run, e la 2ª e la 3ª, coi normali al 94% e
  miniboss e boss ai valori della prima, fra il 33 e il 42%: le run vinte sarebbero fra il 3 e il
  6%. **(2) cede di 2–5 punti** sotto l'8%.

*E nemmeno (1) da solo si raggiunge con queste leve.* Ho costruito le leve più forti che stanno
nelle copie dei mazzi e nella scelta di chi si pesca, e le ho misurate:
- **l'ordine, i più duri più avanti**: il boss della prima isola resta pescato fra tutti e quattro;
  quelli della 2ª e della 3ª sono i due più duri che restano, nell'ordine Nico, Gaspare, Selene,
  Aurelio; i miniboss della 2ª e della 3ª isola sono due fra Brunilde, Folco e Silvano, i maestri
  che il mazzo modesto batte meno;
- **il rinforzo per ruolo, fino al massimo**: maestri e campioni con sei carte cambiate, o tutte
  quelle che le loro liste permettono, già dalla seconda isola (oggi due, e quattro sulla terza),
  le leggendarie prima dei rari;
- **una leva propria, i tipi contro di te**: sulla 2ª e 3ª isola miniboss e boss cambiano fino a
  sei loro basi con basi del tipo che batte i due tipi più presenti nel tuo mazzo, il compagno per
  primo. Quel tipo colpisce le tue creature una volta e mezza e ne subisce la metà.

| 1200 run, il boss del gioco | passo B, com'è | ordine + 3 basi contro | tutto al massimo | tutto al massimo, seconda lettura |
|---|---|---|---|---|
| miniboss per isola (1ª / 2ª / 3ª) | 64,8 / 77,6 / 90,3 | 60,5 / 74,7 / 84,5 | 60,5 / 72,8 / 82,5 | 60,5 / 71,6 / 85,7 |
| boss per isola | 63,1 / 79,9 / 92,5 | 59,7 / 72,2 / 87,8 | 59,7 / 73,8 / 83,5 | 57,4 / 65,8 / 82,0 |
| miniboss, tutte le isole (70–85%) | 71,7% | 66,6%, FUORI | 65,9%, FUORI | 65,7%, FUORI |
| boss, tutte le isole (55–75%) | 72,8% | 67,0% | 66,6% | 62,7% |
| normali, isole 2–3 (almeno 90%) | 95,5% | 94,9% | 94,3% | 95,8% |
| normali, isola 1 | 79,7% | 78,1% | 78,1% | 78,3% |
| run vinte | 15,4% | 10,2% | 9,3% | 8,3% |
| mazzo vuoto | 4 su 4378 | 0 su 3985 | 0 su 3969 | 1 su 3906 |

«Ordine + 3 basi contro» sono i più duri più avanti e tre basi contro il tipo del compagno; «tutto
al massimo» sono i più duri più avanti, sei basi contro i due tipi, il rinforzo di sei carte e le
leggendarie prima. La prima isola non cambia con nessuna leva: fra le colonne va da 64,8 a 60,5
perché l'ordine nuovo consuma i numeri casuali in un altro modo, e fra le due letture del passo B
va da 64,8 a 61,0. È il caso, non la leva.

- **Quale cede, con la leva più forte.** (2) tiene: 9,3% e 8,3%. (3) cede sui miniboss di circa
  quattro punti (65,9% e 65,7% contro il 70, oltre il margine di 2,5); normali, boss e mazzo vuoto
  tengono. (1) cede di 8–14 punti sulla seconda isola e di 22–25 sulla terza: i miniboss da 60,5
  a 72,8 e 82,5 (seconda lettura 71,6 e 85,7), i boss da 59,7 a 73,8 e 83,5 (57,4, 65,8 e 82,0).
- **Il rinforzo, anche al massimo, sposta poco.** A 450 run, con sei carte dalla seconda isola e
  le leggendarie prima, miniboss e boss della terza isola restavano fra il 90 e il 94%: i mazzi
  dei campioni hanno già Tamburo, Esca e tre o quattro dei sei rari, e le liste finiscono presto.
  L'ordine da solo sposta meno del margine (450 run: miniboss 61,1 / 75,2 / 89,6, boss 64,4 /
  79,0 / 91,0, run vinte 13,6%).
- **I tipi contro di te sono la leva che sposta di più**: con l'ordine dei più duri riportano le
  run vinte al 10%. Ma la seconda isola resta sopra la prima, e la terza è sempre la più facile.
- **Il perché, misurato.** Una sonda fuori dal repo (300 run del giocatore semplice) conta cosa
  porta il giocatore quando arriva a un miniboss o a un boss: sulla prima isola 1,3 ninnoli, 0,3
  carte potenziate e 3,8 stelle; sulla seconda 4,9, 0,8 e 8,8; sulla terza 8,3, 2,0 e 11,9. Sono
  PV e danni in più su molte creature in ogni duello. Uno sfidante può solo cambiare carte del suo
  mazzo, e molte delle carte forti del gioco sono già nei mazzi dei campioni. In più, alla
  terza isola arrivano solo le run che hanno vinto le prime due.

**Cosa servirebbe per (1)**, e tocca a te:
- *una leva sullo sfidante che non sia una carta*: PV o danni in più per gli sfidanti della 2ª e
  della 3ª isola, cioè modifiche dal loro lato come quelle del giocatore. È il meccanismo delle
  Quote (fase 6), e cambia i numeri del duello per lo sfidante, quindi non stava dentro E2;
- *un giocatore che cresce meno*: ninnoli e offerte meno generosi dopo la prima isola (per esempio
  meno ninnoli fra i premi). Sono numeri della run, ma non erano fra le leve di E2;
- *oppure scegliere quale cede*: con la taratura del passo B cedono (1), di 13–23 punti sulla
  seconda isola e di 25–33 sulla terza, e (2), di 2–3,5 punti sopra il 12%; (3) tiene, coi
  miniboss sul bordo. Con «tutto al massimo» tiene (2), (3) cede di quattro punti sui miniboss e
  (1) di 8–14 punti sulla seconda isola e di 22–25 sulla terza.

Nel codice non c'è niente di E2: le prove sono girate su copie della cartella, fuori dal repo. Se
scegli una strada, l'ordine dei più duri e i tipi contro di te sono pronti da scrivere per
davvero, con i loro test.

**Le verifiche dopo E1.** I test sono 682, in 29,8 s (E1 cambia la lettura dello script, non il
gioco, e non tocca i test). `tsc` è pulito, e anche la build. `git diff main -- src/dati src/motore` è
vuoto, e così quello sul duello, su `src/carte/numeri.ts` e su `src/avventura/avversari.ts`. Le
tre impronte senza modifiche danno gli stessi hash di main, gli stessi del passo B: `impronta.mjs`
(200 duelli `9d1dad2c…`/`dfee2064…`, 1000 `aa1a04fc…`/`3e7ca38f…`), `impronta-rev2.mjs` e
`impronta-rev3.mjs` (300 duelli `6be1dbd3…`, 1000 `ae531d4c…`, 40 al livello 3 pieno
`ef270eeb…`; le sonde `56613671…`, `c79c6893…`, `d1e5f17c…` e `a1d95f51…`, `0f69186a…`,
`9737fe10…`).

### La decisione E3: meno ninnoli strada facendo

*Il 10/12/2026, lette le misure di E2, l'utente ha deciso E3: dopo i duelli normali si sceglie fra
carte e potenziamenti, e i ninnoli arrivano soprattutto da miniboss, boss e mercante. Il mazzo deve
crescere più piano, e la difficoltà resta tutta nelle regole della run. E3 è applicata. Gli
obiettivi sono quelli di E2, nello stesso ordine, e nemmeno così stanno insieme: mi sono fermato, e
qui sotto ci sono le misure, la configurazione che si avvicina di più a ognuno e quanto cede il
resto. Tutte le misure sono di 1200 run col giocatore semplice e il boss del gioco; la prima
lettura usa i semi del passo B, la seconda semi diversi. Sono di prima della correzione A1 (la nota
in testa al passo B): rifatte, sono in «Correzioni della revisione del passo B».*

**Cosa è cambiato.** Dopo un duello normale le tre offerte sono una carta, un potenziamento e la
terza a caso fra le due, e nessun ninnolo (`offerteDopo` in `run.ts`). Il ripiego salta i ninnoli:
se l'album non ha carte da offrire la carta diventa un potenziamento, e se non resta nemmeno un
potenziamento si prendono le perle del ripiego (`PERLE_RIPIEGO`), una volta sola, anche se di
ninnoli ce ne sarebbero. Miniboss, boss, mercante e sorprese restano come prima: sono loro a dare i
ninnoli. Le sorprese però sono cambiate dopo, con la revisione del passo B: il baratto voleva un
ninnolo comune, che con E3 non arrivava quasi più, e adesso accetta un ninnolo qualunque (M1, in
«Correzioni della revisione del passo B»). Il §8.1 e il racconto del passo A sono aggiornati. Lo
script stampa due righe in più: cosa porta il giocatore a miniboss e boss, isola per isola (la sonda di E2, che adesso si rifà con la
misura), e la curva di miniboss e boss contro la prima isola, col margine al 95% della differenza,
che è il rumore con cui si legge l'obiettivo (1).

| 1200 run, il boss del gioco | prima, lettura 1 | prima, lettura 2 | E3, lettura 1 | E3, lettura 2 |
|---|---|---|---|---|
| normali, isola 1 (si riporta) | 79,7% | 81,1% | 79,9% | 80,8% |
| normali, isole 2–3 (almeno 90%) | 95,5% ± 1,9 | 93,7% ± 2,4 | 95,7% ± 2,1 | 94,5% ± 2,4 |
| miniboss, tutte le isole (70–85%) | 71,7% ± 2,3 | 69,3% ± 2,4, FUORI | 65,8% ± 2,5, FUORI | 64,8% ± 2,5, FUORI |
| boss, tutte le isole (55–75%) | 72,8% ± 2,7 | 70,1% ± 2,9 | 66,7% ± 3,1 | 68,4% ± 3,1 |
| miniboss per isola (1ª / 2ª / 3ª) | 64,8 / 77,6 / 90,3 | 61,0 / 80,1 / 90,4 | 58,8 / 76,3 / 83,9 | 56,9 / 75,3 / 88,6 |
| boss per isola | 63,1 / 79,9 / 92,5 | 58,4 / 81,7 / 91,3 | 57,1 / 75,8 / 90,0 | 58,4 / 77,6 / 91,3 |
| curva dei miniboss (2ª e 3ª meno 1ª) | +12,8 ± 5,3, +25,5 ± 5,0 | +19,1 ± 5,4, +29,5 ± 5,1 | +17,6 ± 5,7, +25,1 ± 6,3 | +18,4 ± 5,8, +31,7 ± 5,8 |
| curva dei boss | +16,8 ± 6,2, +29,4 ± 5,4 | +23,3 ± 6,3, +32,8 ± 5,8 | +18,7 ± 7,0, +32,9 ± 6,6 | +19,2 ± 7,0, +32,9 ± 6,3 |
| run vinte | 15,4% | 13,9% | 10,5% (126) | 11,3% (136) |
| mazzo vuoto | 4 su 4378 | 0 su 4208 | 3 su 4013 | 0 su 4004 |

**La sonda: cosa porta il giocatore quando arriva a un miniboss o a un boss**, in media, isola per
isola (prima / dopo E3, le due letture):

| | ninnoli | carte potenziate | stelle |
|---|---|---|---|
| prima, lettura 1 | 1,4 / 4,8 / 8,3 | 0,3 / 0,8 / 2,0 | 3,8 / 8,5 / 12,1 |
| prima, lettura 2 | 1,3 / 4,7 / 8,3 | 0,3 / 0,8 / 2,1 | 3,8 / 8,6 / 12,2 |
| E3, lettura 1 | 0,5 / 3,6 / 6,5 | 1,1 / 2,1 / 3,7 | 3,8 / 8,7 / 12,5 |
| E3, lettura 2 | 0,5 / 3,5 / 6,5 | 1,1 / 2,1 / 3,8 | 3,7 / 8,7 / 12,5 |

- **I ninnoli calano di uno sulla prima e sulla seconda isola, di quasi due sulla terza.** Al loro posto il giocatore
  semplice prende un potenziamento, che dopo un duello normale è la prima cosa che sceglie: le carte
  potenziate passano da 2 a 3,7 sulla terza isola. Le stelle non cambiano: vengono dai KO, cioè
  dalle regole del duello. Il mazzo cresce un po' più piano, non molto più piano.
- **La prima isola cambia anche lei**, dal lato del giocatore: i duelli normali prima del miniboss
  non danno più il ninnolo comune, e miniboss e boss della prima isola scendono fino a 6 punti
  (i miniboss da 61–65 a 57–59%, i boss da 58–63 a 57–58%). Gli sfidanti della prima isola restano quelli dell'avventura.
- **E la curva resta com'è.** Le isole 2 e 3 scendono più o meno quanto la prima: la seconda
  isola resta 17–19 punti sopra, la terza 25–33. (2) torna dentro, al 10,5% e all'11,3%; (3)
  perde i miniboss di 4–5 punti in tutte e due le letture.

**Le leve sopra E3.** Le ho misurate dalla più semplice alle più forti, per vedere fin dove si
abbassa la curva e cosa costa (1200 run; la seconda lettura dove c'è):

| | E3 | + mercante con un solo ninnolo raro, niente patto | + le leve di E2 (lett. 1 / 2) | + niente ninnoli da miniboss, mercante e sorprese | tutte e due insieme (lett. 1 / 2) |
|---|---|---|---|---|---|
| curva dei miniboss (2ª, 3ª) | +17,6, +25,1 | +17,5, +23,4 | +11,8, +22,6 / +10,7, +18,0 | +8,7, +18,5 | +8,6, +2,7 / +3,9, +16,4 |
| curva dei boss (2ª, 3ª) | +18,7, +32,9 | +19,1, +22,2 | +13,2, +20,5 / +17,1, +26,4 | +19,7, +22,0 | +1,4, +17,0 / +6,5, +13,3 |
| miniboss, tutte le isole | 65,8% | 66,9% | 63,1% / 65,0% | 64,1% | 60,6% / 64,1% |
| boss, tutte le isole | 66,7% | 65,3% | 63,9% / 61,5% | 57,8% | 56,8% / 56,1% |
| normali, isole 2–3 | 95,7% | 92,0% | 93,8% / 91,7% | 87,8%, FUORI | 91,0% / 90,4% |
| run vinte | 10,5% | 9,3% | 7,3% / 7,0% | 5,7% | 3,7% / 4,5% |
| ninnoli sulla 3ª isola | 6,5 | 5,2 | 6,4 / 6,5 | 2,0 | 2,0 / 2,0 |

Le leve di E2 sono quelle di «tutto al massimo»: i più duri più avanti, sei basi contro i due tipi
più presenti nel tuo mazzo, sei carte di rinforzo dalla seconda isola, le leggendarie prima. «Niente
ninnoli da miniboss, mercante e sorprese» lascia un ninnolo raro dopo ogni boss e basta: due in
tutta la run prima del terzo boss. Il margine della curva è di 6–9 punti sulla seconda isola e di
6–12 sulla terza, perché più le leve sono forti meno run arrivano in fondo.

**Quale cede, e di quanto.** Le tre configurazioni che contano:
- **E3 da sola** (è quella nel codice): (2) tiene, 10,5% e 11,3%; (3) cede sui miniboss di 4–5
  punti (65,8% e 64,8%), il resto tiene; (1) cede di 17–19 punti sulla seconda isola e di 25–33
  sulla terza.
- **E3 con le leve di E2**: (1) cede meno, 11–17 punti sulla seconda isola e 18–26 sulla terza;
  (2) cede di circa un punto (7,3% e 7,0%); (3) cede sui miniboss di 5–7 punti.
- **Tutto insieme**, la più vicina a (1): la curva quasi tiene, ma oltre il rumore restano sopra la
  prima, di 2–8 punti, la terza isola (i boss in tutte e due le letture, +17,0 ± 12,2 e +13,3 ±
  11,3; i miniboss nella seconda, +16,4 ± 8,6) e i miniboss della seconda isola in una lettura
  (+8,6 ± 6,4). Intanto (2) cede di 3,5–4,3 punti (3,7% e 4,5%), e (3) cede sui miniboss di 6–9
  punti (60,6% e 64,1%).

*Perché non stanno insieme.* L'aritmetica di E2 vale ancora di più: la prima isola, dove adesso il
giocatore vince il 57–59% dei miniboss, fa circa due terzi dei duelli coi miniboss, quindi con la
seconda e la terza isola al livello della prima, più il rumore, i miniboss letti insieme stanno fra
il 57 e il 61%, e (3) cede di 9–13 punti. E la curva viene da tre cose, di cui solo una è un ninnolo: le stelle (12 sulla
terza isola, dalle regole del duello), i potenziamenti (che dopo un duello normale E3 offre sempre)
e il fatto che alla terza isola arrivano solo le run che hanno vinto le prime due. Togliendo quasi
tutti i ninnoli, le carte potenziate salgono a 7,6.

**Cosa servirebbe**, e tocca a te:
- *tenere E3 da sola* e accettare che la terza isola sia la più facile: (2) tiene, i miniboss stanno
  4–5 punti sotto la banda;
- *una leva sullo sfidante che non sia una carta* (PV o danni in più dalla seconda isola, come le
  Quote della fase 6): è l'unica che cresce come stelle e potenziamenti, ma cambia i numeri del
  duello per lo sfidante;
- *meno potenziamenti*: per esempio un solo potenziamento fra le tre offerte di un duello normale e
  due carte, o potenziamenti che costano perle dal mercante e basta. Cambierebbe la regola di E3.

Nel codice c'è E3 e basta: le altre leve sono girate su copie della cartella, fuori dal repo.

**La scelta dell'utente (10/12/2026): tenere E3 da sola.** Le run vinte stanno nel bersaglio, i
normali delle isole 2–3 e i boss tengono. I miniboss restano 4–5 punti sotto la banda del §9 e la
terza isola resta la più facile: lo script continua a scriverlo (FUORI sui miniboss, «più facile
oltre il rumore» sulla curva), e le soglie del §9 non cambiano. La curva la riprendono le Quote
della fase 6, che sono la leva sullo sfidante che non è una carta, e la prova a mano del passo C,
che dice più dei giocatori simulati.

**Le verifiche dopo E3.** I test sono 683, in 29,8 s: uno nuovo (dopo un duello normale il ripiego salta
i ninnoli) e due cambiati (le offerte dopo un duello normale, e quelle quando l'album non ha carte:
tre potenziamenti invece di due). `tsc` è pulito, e anche la build. `git diff main` su `src/dati`,
`src/motore`, il duello, `src/carte/numeri.ts` e `src/avventura/avversari.ts` è vuoto. Le tre
impronte senza modifiche danno gli stessi hash di main, quelli elencati sopra dopo E1.

### Correzioni della revisione del passo B

*Una revisione indipendente del passo B, fatta dopo E3, ha trovato un difetto alto (A1) e dodici
rilievi bassi (B1–B12), corretti qui; in più l'utente ha deciso una regola nuova per il baratto
(M1). Le regole e i numeri del duello non cambiano, la Spedizione nemmeno, e nemmeno E3. A1 e M1
cambiano però le run che escono dai semi, quindi le misure di E3 non si riproducono più identiche:
le ho rifatte, e qui sotto ci sono prima e dopo. Il testo sopra è aggiornato dove racconta le
regole (il §8.1, il racconto del passo A, i giocatori automatici); le tabelle restano com'erano,
con la nota in testa al passo B.*

**A1, lo stesso seme dava un'altra run.** `ordiniDellaRun` pescava il primo miniboss con
`mescola(caso, MAESTRI_DELLA_PRIMA_ISOLA)`, e `mescola` mescola sul posto: la costante del modulo
restava permutata, e la run dopo partiva da un altro ordine. Così, nello stesso processo, lo stesso
seme non dava più la stessa run: sul codice di prima, chiedendo due volte di fila le run dei semi da
1 a 20, 14 su 20 cambiano il primo miniboss. Le run salvate non ne soffrivano, perché gli ordini
stanno dentro la run; le misure sì: ogni run dello script dipendeva da quelle giocate prima, e nel
`confronto` il secondo giocatore non incontrava gli stessi miniboss del primo.
- `mescola` riceve una copia (`[...MAESTRI_DELLA_PRIMA_ISOLA]`), e gli elenchi del modulo che le
  run condividono sono `readonly`: `MEMBRI`, `BOSS`, i maestri della prima isola, `DA_TOGLIERE`,
  `DA_METTERE` e `LEGGENDARIE` in `sfidanti.ts`, `AIUTI_DEL_MAZZO` in `numeri.ts`. `tsc` rifiuta di
  passarli a `mescola` (provato: errore TS4104). Le altre chiamate a `mescola` e a `sort` in
  `src/scalata/`, nello script e nei giocatori ricevono già un array nuovo.
- Il test «tutta la run viene dal suo seme» passava per fortuna: col seme 9 i due mescolamenti
  cadevano sullo stesso maestro. Ora chiede due volte di fila le run dei semi da 1 a 20 e le vuole
  identiche, ordini compresi, e gioca fino in fondo la run del seme 9 prima e dopo altre dieci run.
  Sul codice di prima fallisce (seme 1, un altro primo miniboss), dopo passa.

**M1, il baratto accetta un ninnolo qualunque** (decisione dell'utente). Il baratto voleva un
ninnolo comune, e con E3 i comuni non arrivano più dopo i duelli normali: il baratto quasi
spariva. Ora lasci un ninnolo qualunque dei tuoi, comune o raro, per un raro che non hai, e resta
uno per uno: i ninnoli in mano non aumentano. Si offre se hai almeno un ninnolo e resta almeno un
raro che non hai. La forma è quella di prima: il caso della run sceglie cosa lasci e cosa prendi,
la sorpresa li scrive, e tu accetti o lasci stare. Il raro che prendi non è mai uno che hai, quindi
nemmeno quello che lasci. Lasciare il Sonaglio non tocca la base cercata: è una scelta del mazzo,
resta nella run, non vale finché il Sonaglio manca e torna a valere se torna. Il giocatore che
sceglie bene accetta il baratto solo se quello che prende vale più di quello che lascia (`valore`);
il semplice accetta sempre, come ogni sorpresa.
- Tre test, sulle tappe con una sorpresa dei semi da 1 a 60: il baratto col solo Stendardo in mano
  (lo lasci e prendi un altro raro) e con tre ninnoli, comuni e rari (restano tre, senza doppioni),
  rifatto dai semi con altre run nel mezzo; il baratto che non esce senza ninnoli né con tutti i
  rari, ed esce col solo Sandali; il Sonaglio lasciato, col duello dopo che non cerca la base e la
  cerca di nuovo quando il Sonaglio torna. Il primo fallisce sul codice di prima: col solo
  Stendardo il baratto non c'era.
- **Quanto spesso il baratto è possibile.** La misura della revisione (`baratto.mts`), rifatta su
  1200 run col livello 3 coi 100 nodi: i passi di mappa in cui hai un ninnolo da lasciare e resta
  un raro da prendere. «Prima» è la regola di prima sul codice di prima, «dopo» è M1.

  | 1200 run, passi di mappa | prima, isola 1 / 2 / 3 | prima, in tutto | dopo, isola 1 / 2 / 3 | dopo, in tutto |
  |---|---|---|---|---|
  | semplice | 9 / 71 / 23% | 22% | 32 / 95 / 20% | 44% |
  | sceglie bene | 2 / 16 / 2% | 5% | 32 / 88 / 6% | 41% |

  Il baratto torna possibile in quasi metà dei passi, e alla seconda isola quasi sempre. Sulla
  terza non cambia: lì manca il raro da prendere, non il ninnolo da lasciare. Le sorprese però
  restano poche: in 1200 run il semplice ne incontra 40, e i baratti passano da 4 a 10 (accettati
  tutti, 8 lasciando un raro); chi sceglie bene ne incontra 45–47, e i baratti passano da 2 a 11,
  di cui ne accetta 3. Quindi M1 sposta poco le letture.

**I rilievi bassi.**
- **B1.** In `offerta` il ramo dei ninnoli comuni con `meglio` falso non si raggiungeva più (dopo
  un duello normale E3 non offre ninnoli), e un test delle offerte controllava «ninnolo comune»
  dove i ninnoli sono vietati. Tolti tutti e due.
- **B2.** Il test del ripiego sulle perle era diventato uguale a quello prima, perché dopo un duello
  normale i ninnoli non contano. Ora è dopo il boss, dove contano: con l'album finito, tutto
  potenziato e i rari tutti presi, le tre offerte sono tre ninnoli comuni diversi; con tutti i
  ninnoli presi, le perle, una volta sola.
- **B3.** Il salvataggio a metà duello usa il seme 4 invece del 7 e torna a fermarsi dopo tre
  azioni: col mazzo del passo B, col 7 lo sfidante vinceva al secondo turno; col 4 il duello dura
  13 turni.
- **B4.** Il test dei giocatori automatici diceva «valide a ogni passo» ma vedeva il duello solo
  all'inizio, perché `giocaRun` lo gioca in un colpo solo. Ora ogni duello si rigioca fino a metà
  dei suoi turni, e la run con quello stato, salvata, deve passare `runValida`, anche dopo JSON:
  più di 20 duelli a metà in sei run.
- **B5.** I commenti coi numeri vecchi (`MAESTRI_DELLA_PRIMA_ISOLA`, `RUN_PER_GRUPPO`,
  `differenza`, `RINFORZO_PER_ISOLA`) hanno i numeri delle letture qui sotto, e `PERLE_RIPIEGO` e
  il tipo `Offerta` dicono che dopo un duello normale i ninnoli non contano.
- **B6.** Con una quota allo 0 o al 100%, o con pochi duelli, lo script stampava «± 0,0», cioè
  «sicuro» dove si sa di meno. Ora il «± m» resta dove regge (almeno 5 vinti e 5 persi), se no
  stampa l'intervallo di Wilson al 95% («al 95% fra 69,2% e 100,0%») o «nessun duello»; sulla
  curva, se una delle due isole ha troppo pochi duelli, lo scrive al posto del margine. Il FUORI
  guarda la quota come prima.
- **B7.** «fra il 55 e l'75%» è diventato «fra il 55 e il 75%»: l'articolo si sceglie dal numero
  (`articolo`), e «l'85%» resta.
- **B8.** Dopo un pareggio il duello si rigioca. Le quote contavano solo quello che decide, ma
  millisecondi e sonda contavano anche le ripetizioni, e i millisecondi si dividevano per i duelli
  delle quote. Ora millisecondi e sonda guardano solo il duello che decide; i pareggi restano nel
  loro conto, nel mazzo vuoto, nei turni e nei giri. Con 0–2 pareggi su 4000 duelli i numeri non
  si muovono.
- **B9.** `semi=<n>` sposta i semi per una seconda lettura (gruppi 5n…5n+4), scritto
  nell'intestazione dello script e sopra, in «Lo script»: le seconde letture del brief venivano da
  una copia dello script cambiata a mano. `NORMALI_CON_SOGLIA`, le letture per isola, la curva e
  la sonda scorrono le isole di `ISOLE`, non più tre isole scritte a mano.
- **B10.** `AIUTI_DEBOLI` dei giocatori era una copia di `DA_TOGLIERE`: ora `sfidanti.ts` esporta
  l'originale, e i giocatori usano quello.
- **B11.** Nel passo B, «tredici test, falliscono tutti sul codice di prima»: ne falliscono dodici,
  perché il primo controlla le run da rovinare. E l'obiettivo (1) di E2 parlava di un rumore di 2–3
  punti, mentre per la curva vale il margine della differenza, 5–7 punti con 1200 run. Tutti e due
  corretti sopra.
- **B12.** La varianza fra i gruppi, sotto, con le letture.

**Le misure rifatte.** E3 com'è nel codice, con A1 e M1: 1200 run a lettura, il giocatore semplice
e il boss del gioco. La lettura 1 ha i semi di sempre (`semi=0`, gruppi 0–4), la lettura 2
`semi=1` (gruppi 5–9). Accanto, le letture di E3 di prima (sopra, «La decisione E3»).

| 1200 run, il boss del gioco | E3 prima, lettura 1 | E3 prima, lettura 2 | dopo, lettura 1 | dopo, lettura 2 |
|---|---|---|---|---|
| normali, isola 1 (si riporta) | 79,9% | 80,8% | 80,0% | 81,9% |
| normali, isole 2–3 (almeno 90%) | 95,7% ± 2,1 | 94,5% ± 2,4 | 95,3% ± 2,2 | 92,6% ± 2,7 |
| miniboss, tutte le isole (70–85%) | 65,8% ± 2,5, FUORI | 64,8% ± 2,5, FUORI | 67,3% ± 2,5, FUORI | 66,2% ± 2,5, FUORI |
| boss, tutte le isole (55–75%) | 66,7% ± 3,1 | 68,4% ± 3,1 | 66,0% ± 3,1 | 66,7% ± 3,1 |
| normali per isola (1ª / 2ª / 3ª) | non riportati | non riportati | 80,0 / 95,3 / 95,2 | 81,9 / 91,3 / 94,6 |
| miniboss per isola | 58,8 / 76,3 / 83,9 | 56,9 / 75,3 / 88,6 | 60,8 / 76,0 / 86,4 | 59,4 / 75,2 / 87,1 |
| boss per isola | 57,1 / 75,8 / 90,0 | 58,4 / 77,6 / 91,3 | 56,6 / 74,3 / 89,7 | 57,6 / 77,1 / 85,7 |
| curva dei miniboss (2ª e 3ª meno 1ª) | +17,6 ± 5,7, +25,1 ± 6,3 | +18,4 ± 5,8, +31,7 ± 5,8 | +15,2 ± 5,7, +25,7 ± 6,0 | +15,8 ± 5,7, +27,7 ± 5,9 |
| curva dei boss | +18,7 ± 7,0, +32,9 ± 6,6 | +19,2 ± 7,0, +32,9 ± 6,3 | +17,7 ± 7,0, +33,1 ± 6,5 | +19,4 ± 6,9, +28,1 ± 7,1 |
| run vinte | 10,5% (126) | 11,3% (136) | 10,8% (130) | 10,5% (126) |
| mazzo vuoto | 3 su 4013 | 0 su 4004 | 2 su 4049 | 4 su 4076 |

| La sonda, a miniboss e boss (1ª / 2ª / 3ª isola) | ninnoli | carte potenziate | stelle |
|---|---|---|---|
| E3 prima, lettura 1 | 0,5 / 3,6 / 6,5 | 1,1 / 2,1 / 3,7 | 3,8 / 8,7 / 12,5 |
| E3 prima, lettura 2 | 0,5 / 3,5 / 6,5 | 1,1 / 2,1 / 3,8 | 3,7 / 8,7 / 12,5 |
| dopo, lettura 1 | 0,5 / 3,6 / 6,5 | 1,1 / 2,1 / 3,7 | 3,8 / 8,7 / 12,3 |
| dopo, lettura 2 | 0,5 / 3,5 / 6,4 | 1,1 / 2,1 / 3,8 | 3,8 / 8,6 / 12,6 |

- **Nessuna soglia che teneva esce.** Le run vinte sono al 10,8% e al 10,5% (8–12%), i normali
  delle isole 2–3 al 95,3% e al 92,6% (almeno 90; la seconda lettura sta 2,6 punti sopra il 90, col
  margine di 2,7: tiene, ma senza larghezza), i boss al 66,0% e al 66,7% (55–75%), il mazzo vuoto in
  2 e 4 duelli su più di 4000 (al più il 10%). I miniboss restano FUORI, come prima: 67,3% e 66,2%,
  cioè 3–4 punti sotto il 70 invece di 4–5. È lo stesso bordo: fra prima e dopo si spostano di 1,5
  punti, meno del margine.
- **La curva resta al contrario**, come prima: la seconda isola 15–19 punti sopra la prima, la
  terza 26–33, sempre oltre il rumore.
- Il resto: delle 1070 e 1074 run perse, l'81–82% finisce sulla prima isola (miniboss 372 e 396,
  normali 252 e 228, boss 250 e 244); il duello più lungo al 21° e al 22° turno; la durata media
  5,5 giri; 0 e 2 pareggi. Ci vogliono 140–144 s a lettura (le letture giravano insieme ad altre
  misure, quindi i tempi sono un po' gonfiati): 18 ms a duello normale, 17 a miniboss, 86–92 a
  boss.
- Le differenze fra prima e dopo sono quelle fra due letture su run diverse: A1 cambia le run di
  ogni seme tranne la prima di ogni processo, e M1 tocca meno di una run su cento.

**Chi sceglie bene, sugli stessi semi davvero.** La sezione `confronto` (`semi=0`): il semplice rifà
identica la lettura 1, conto per conto, e adesso il secondo giocatore parte dalle stesse run, con le
stesse mappe e gli stessi sfidanti; poi le scelte li separano.

| `confronto`, 1200 run | semplice | sceglie bene | differenza |
|---|---|---|---|
| normali, isola 1 | 80,0% | 80,0% | 0,0 |
| normali, isole 2–3 | 95,3% | 94,8% | −0,5 |
| miniboss | 67,3% | 68,2% | +0,9 |
| boss | 66,0% | 68,6% | +2,6 |
| run vinte | 10,8% | 12,0% | +1,2 |

Chi sceglie bene fa un po' di più su miniboss, boss e run vinte, ma dentro il margine (2,5 punti
sui miniboss, 3 sui boss): come prima, il giocatore a tabella fissa non si stacca dal semplice. Porta
meno ninnoli e più potenziamenti (sulla terza isola 5,6 ninnoli e 4,6 carte potenziate, contro 6,5 e
3,7); da cosa venga lo scambio non l'ho misurato.

**B12, la varianza.** Le soglie si leggono per duello, ma i duelli della stessa run hanno lo stesso
mazzo: una run con un mazzo fortunato vince più duelli insieme. Il margine binomiale tratta ogni
duello come indipendente, quindi può sottostimare un po' la varianza vera. Oggi non si vede: fra i
cinque gruppi di una lettura le quote variano quanto vuole la binomiale (chi quadro di omogeneità,
4 gradi di libertà). Nella lettura 2 tutte le quote hanno p fra 0,12 e 0,69. Nella lettura 1 il
gruppo 4 è sotto in tutto (run vinte 5,0%, 12 su 240; boss 56,3%), e run vinte e boss hanno p 0,01
e 0,05, le altre fra 0,22 e 0,84. Con i dieci gruppi delle due letture insieme (9 gradi di
libertà) il chi quadro diviso per i gradi di libertà sta fra 0,9 e 1,7, e nessuno è sotto il 5%
(normali dell'isola 1 p 0,38, delle isole 2–3 0,19, miniboss 0,53, boss 0,15, run vinte 0,07). Se
un giorno i gruppi si separassero più del dovuto, il margine andrebbe allargato di conseguenza.

**Le verifiche.** I test sono 685, in 30,0 s (erano 683): tre nuovi per M1 al posto del vecchio
test del baratto, e cambiati quelli di A1, B1, B2, B3 e B4. `tsc` è pulito, e anche la build. `git diff
main` su `src/dati`, `src/motore`, `src/duello`, `src/carte` e `src/avventura` è vuoto. La guardia
del registro (`scalata-duello.test.ts`) è verde con lo stesso hash, e le impronte senza modifiche
danno gli hash di main: `impronta.mjs` (200 duelli `9d1dad2c…`/`dfee2064…`, 1000
`aa1a04fc…`/`3e7ca38f…`) e `impronta-rev3.mjs` (300 duelli seme 424242 `6be1dbd3…`/`14100352…`,
1000 seme 31337 `ae531d4c…`/`b54f8952…`, 40 al livello 3 pieno seme 99 `ef270eeb…`/`a631b7a9…`;
le sonde `a1d95f51…`, `0f69186a…`, `9737fe10…`).

### Passo C: la Scalata a video

*Il passo C della fase 5, del 10/12/2026: lo schermo della Scalata. Il motore dei passi A e B non
cambia: `git diff main` su `src/dati`, `src/motore`, `src/duello`, `src/carte`, `src/avventura` e
`src/scalata` è vuoto. Lo schermo legge la run e chiama le funzioni del motore, nient'altro.*

**Dove sta.**

- `src/schermi/scalata.ts`: la schermata `scalata`. Guarda la fase della run e mostra la sua
  vista. Ogni mossa salva la partita e finisce con un `vai("scalata")`, quindi chi riapre il gioco
  ritrova la run dov'era.
- `src/schermi/scalata-calcoli.ts`: i conti dello schermo, senza DOM. Ci sono la voce nella scelta
  della regione, la mappa, le offerte, la merce, le sorprese, chi può lasciare il posto, i segni
  delle carte, l'anteprima dell'abbandono, il riepilogo e il duello salvato a metà. I test li
  provano senza browser.
- `src/schermi/scalata.css`: la veste.
- Il duello della run usa lo schermo del duello di sempre, aperto con `vai("duello", { scalata:
  true })`. I file sono `duello.ts`, `duello-fogli.ts`, `duello-campo.ts` e `duello-vista.ts`, e
  ogni ramo nuovo si accende solo con la run.
- `regioni.ts` ha il riquadro dell'entrata, `carta-vista.ts` i segni sulla carta e `stato.ts` la
  run scartata alla lettura.

**Cosa si vede.**

- **L'entrata.** Un riquadro in fondo alla scelta della regione, dopo il Faro. Finché è chiusa ha
  il lucchetto e la frase di `scalataAperta`, e toccarla la ripete. Aperta, dice cosa c'è da fare:
  cominciare, riprendere la run in corso (con dove sei) o ritirare i premi.
- **Il compagno.** Si sceglie fra le basi della collezione (`compagniPossibili`). La carta si vede
  in grande, si conferma, e subito dopo si vede il mazzo di 20 che ne esce.
- **La mappa.** In alto le tre isole. Le righe salgono dal basso, i bivi sono disegnati, e ogni
  tappa ha il suo tipo (duello, miniboss, mercante, sorpresa, e in cima il boss col suo nome). Si
  vede dove sei, e le tappe dove puoi andare (`prossimeTappe`) sono illuminate. Il pannello
  accanto ha:
  - le perle;
  - il patto e l'azzardo, quando sono in corso;
  - «Il tuo mazzo», con le stelle e il «+» su ogni carta e una riga che dice cosa valgono;
  - il Sonaglio;
  - i ninnoli, ognuno col suo testo;
  - una legenda delle tappe;
  - «Abbandona la run».
- **Il duello della run.** È lo schermo del duello di sempre, con lo sfidante, lo stato e il seme
  della run.
  - Dopo ogni azione, tua o dello sfidante, lo stato va nella run e la run nella partita. La
    mossa si salva prima dell'animazione, quindi chi chiude a metà la ritrova fatta.
  - Riaprendo si riparte dallo stesso punto, e una frase lo dice.
  - Le tue carte hanno stelle e «+» in mano e sul tavolo, e costi e PV sono quelli delle regole.
  - I ninnoli si vedono sempre: c'è un tasto «◆ N» nella barra, e l'elenco coi testi si apre
    anche dalla pausa.
  - Nella pausa, al posto della resa, ci sono «Esci» (il duello resta salvato) e «Abbandona la
    run», con la conferma.
  - Alla fine c'è `chiudiDuello`. La vittoria dà le perle e le stelle. Il pareggio si rigioca con
    un seme nuovo, e lo dicono sia la fine sia la presentazione del duello rigiocato. La
    sconfitta porta al riepilogo.
  - Un guasto (una mossa o un salvataggio che lancia) non lascia lo schermo bianco. Il messaggio
    dice cosa è successo e offre Riprova, «Abbandona la run» e la scelta della regione.
- **Le offerte**, dopo una vittoria. Una carta nuova entra al posto di una che scegli tu dal mazzo
  della run.
  - Le carte che non possono uscire sono spente, col perché (`problemaSostituzione`: il compagno
    resta, e servono almeno 4 basi).
  - Sotto una carta potenziata c'è scritto che perde il potenziamento.
  - Prima di farla uscire, la conferma ripete la frase intera.
- **Il mercante.** I prezzi sono in perle. La merce che non ti puoi permettere è spenta, col
  perché. Una carta passa dalla stessa scelta di chi esce, il resto da una conferma col prezzo.
  Poi «Riparti».
- **Le sorprese.** Patto, baratto e azzardo, con scritto quello che prendi e quello che paghi.
  Accetti o lasci stare.
- **Il Sonaglio.** Un tasto sulla mappa, solo se ce l'hai: le basi del mazzo, con segnate quella
  cercata adesso e il compagno.
- **Il riepilogo.**
  - Run vinta o persa: fin dove sei arrivato, le Conchiglie e la busta. «Ritira» chiama
    `riscuotiScalata`. La busta si apre subito, oppure resta da aprire nella Bottega.
  - Run abbandonata: la conferma dice prima quante Conchiglie prendi (lo stesso conto di
    `abbandonaScalata`), poi arriva il riepilogo.
  - In nessuno dei due casi c'è una frase sulla Quota.
- **I comandi** sono quelli degli altri menu. Le frecce muovono. A (Invio) sceglie. B (Backspace,
  X, K, ed Esc vale B) torna indietro. Funzionano anche mouse e dito. A 390 px c'è una colonna
  sola; a 1280 la mappa e il pannello stanno affiancati.

**La run scartata.** Una run che non passa `runValida` viene scartata da `leggiSalvataggio`, e
prima spariva in silenzio. Adesso `stato.ts` lo dice una volta, con un messaggio nella scelta
della regione, e riscrive subito il salvataggio, come per le copie in più.

**Il tavolo legge le regole.** Adesso leggono `costoCarta`, `pvMassimi` e `numeroAiuto` tutti i
punti elencati in «Per il passo C», sopra:
- la spesa rigiocata e la Rete;
- i PV in più, «Costa N mana» e i costi nei menu;
- Zaino e Lente;
- i PV dei bersagli e la barra dei PV;
- il dettaglio della creatura e la promozione.

Il menu di un aiuto potenziato dice il testo nuovo. Senza modifiche ogni funzione dà il numero
stampato, quindi l'avventura resta identica (sotto, «Le misure del passo C»).

**I commit** sono sei, sul ramo `fase5-scalata-c`. Sono divisi per zona e non per schermata,
perché le schermate stanno tutte in `scalata.ts`:
- `e77d423`: il tavolo legge le regole;
- `233c2a4`: i segni sulle carte;
- `275d831`: i conti e la run scartata;
- `ee0748b`: il duello della run;
- `41ba997`: le schermate;
- `1f862df`: l'entrata.

### Le scelte fatte al posto tuo (passo C)

- **L'entrata è un riquadro a sé dopo il Faro.** La Scalata non è una regione: è quello che si
  apre dopo un campione.
- **Il boss ha il suo nome sulla mappa**, in cima. Lo sfidante del boss è già deciso dalla run,
  quindi tanto vale dire chi aspetta.
- **Nelle offerte non c'è un «salta».** Il motore non ce l'ha: `scegliOfferta` vuole una scelta.
  Se lo vuoi, va prima messo nel motore.
- **Gli acquisti del mercante chiedono conferma**, col prezzo. Le carte no: passano dalla scelta
  di chi esce, che ha già la sua conferma.
- **Il tasto del Sonaglio c'è solo se hai il Sonaglio.**
- **«Indietro», B ed «Esci» del duello portano alla scelta della regione**, da qualunque punto
  della Scalata. La run resta salvata e si riprende dal riquadro.
- **Abbandonare riscuote subito** e poi mostra il riepilogo. Così non esiste un momento in cui la
  run è abbandonata ma non ancora riscossa.
- **La busta di una run vinta si apre subito o dopo**, come le buste vinte altrove: «la apro
  dopo» la lascia fra quelle da aprire nella Bottega.
- **I duelli della Scalata non contano per gli obiettivi e i contatori dell'avventura.** La fine
  passa da `chiudiDuello` e non da `esitoDuello`. Il §8.1 non lo dice, e questo è il modo di non
  toccare `src/avventura`. Se vuoi che contino, è una funzione nuova da aggiungere lì.
- **Dove stanno i segni.** Sulla carta, le stelle e il «+» stanno in una pillola scura in alto al
  centro, dove non c'è nessun'altra pillola. Sul tavolo stanno in basso a sinistra della
  creatura. Il lettore di schermo legge per esempio «veterana, 2 stelle, potenziata».
- **I ninnoli nel duello** stanno in un tasto «◆ N» nella barra, sempre visibile, con l'elenco
  dei testi.
- **Il messaggio della run scartata** compare nella scelta della regione, una volta.
- **Il pareggio** si dice due volte. Alla fine: «si rigioca con lo stesso sfidante e un seme
  nuovo». Poi nella presentazione del duello rigiocato.
- **«Arrenditi» diventa «Abbandona la run»** nel duello della Scalata. Lì arrendersi vuol dire
  perdere la run, quindi si chiama col suo nome, e la conferma dice cosa prendi.
- **La mappa è disegnata in CSS e SVG**: le tappe sono pulsanti, i bivi sono linee. Nessuna
  immagine nuova.
- **La musica.** Il compagno ha quella del mondo. Mappa, offerte, mercante e sorprese hanno
  quella del Faro. La fine ha vittoria o sconfitta. Il duello ha la sua, come sempre.

### Le misure del passo C

- **I test.** Sono 703, in 24,6 s (erano 685): 18 nuovi in `test/scalata-schermo.test.ts`.
  - La vista del duello confrontata con lo stato vero in 40 duelli con tutte le modifiche, PV in
    più compresi; più costi, PV, Zaino e testo del potenziamento, con e senza modifiche.
  - I conti di ogni schermata.
  - Il duello salvato a metà come lo salva lo schermo, riaperto da `stato.ts` con un localStorage
    finto: stesso stato, e da lì va avanti uguale.
  - La chiusura del duello, il salvataggio rotto e la run scartata alla lettura.
  - Nessuna soglia allentata, nessun `.skip`. `tsc` è pulito, e anche la build.
- **Le impronte** danno gli hash di main, e la guardia del registro (`scalata-duello.test.ts`) è
  verde con lo stesso hash.
  - `impronta.mjs`: 200 duelli `9d1dad2c…`/`dfee2064…`, 1000 `aa1a04fc…`/`3e7ca38f…`.
  - `impronta-rev3.mjs`: 300 duelli seme 424242 `6be1dbd3…`/`14100352…`; 1000 seme 31337
    `ae531d4c…`/`b54f8952…`; 40 al livello 3 pieno seme 99 `ef270eeb…`/`a631b7a9…`.
- **Il duello dell'avventura, prima e dopo.** Le foto a 1280 e a 390 di main e del ramo sono
  uguali pixel per pixel. Sono uguali anche i numeri letti dalla pagina (le carte in mano coi loro
  costi e PV, la mano e il mana dello stato).
- **A video**, con Playwright a 1280 e a 390, il giro intero: entrata chiusa e aperta, compagno,
  mazzo, mappa (anche con la tastiera), duello ripreso con le stelle, ninnoli, pausa, salvataggio
  rotto, offerte, chi esce, mercante, sorpresa, Sonaglio, abbandono, i tre riepiloghi, la busta.
  - Il salvataggio a metà duello l'ho provato sullo schermo vero. Dopo una mossa fatta con
    l'interfaccia, lo stato mostrato è quello della partita (il registro passa da 57 a 68 voci).
    È ancora lo stesso dopo aver ricaricato la pagina, e di nuovo dopo la promozione.
  - L'unico errore in console è quello voluto: il salvataggio rotto provocato dallo script.

### Correzioni della revisione del passo C

- **Il testo di un aiuto potenziato, dappertutto.** La voce «Usa …» del menu su una creatura
  mostrava il testo stampato anche per un aiuto potenziato. Ora c'è `testoAiuto(s, lato, id)` in
  `duello-vista.ts`, usato dalla mano e dal menu sulla creatura. Anche la carta in mano di un aiuto
  potenziato porta il testo nuovo (`carta-vista.ts`, solo se ha i segni della Scalata: nell'avventura
  non cambia niente).
- **La pillola dei segni sulle carte in mano** era tagliata di 4 px in alto. Ora `.du-mano:has(.carta-scalata)`
  ha 18 px di aria sopra: la pillola si vede intera a 390 e a 1280 (da -4 a +6 px dal bordo). La mano
  dell'avventura non ha pillole e non cambia (stessa posizione e altezza, foto uguali pixel per pixel).
- **Il doppio tocco sulla conferma.** `conferma` ignora i tocchi per 300 ms dopo l'apertura (vale
  per tutte le conferme, anche quelle dell'avventura: 300 ms non si notano). «Chi lascia il posto»
  ora parte da «No», perché la sostituzione non si disfa.
- **La busta del riepilogo non si perde più.** «Ritira e apri la busta» lascia la busta fra quelle da
  aprire e passa a `buste` con `dalInventario`: la busta esce dall'inventario solo allo strappo, e
  «Apri più tardi» non ne rimette una seconda. Senza il flag `buste` fa quello di prima (Bottega,
  premi). Provato a video: ricaricando prima dello strappo la busta c'è ancora.
- **Il doppio clic che porta via dalla schermata.** «Ritira» disattiva i pulsanti al primo clic, e
  ogni cambio di schermata della Scalata (mosse, ritiro, abbandono, inizio) mette per 300 ms un
  velo trasparente sui tocchi: il secondo clic non cade più sul pulsante che compare sotto il dito.
- **L'avviso della run scartata sta nel salvataggio.** `Partita` è del motore e non si tocca, quindi
  il campo `avvisi` lo scrive e lo legge solo `stato.ts` nel JSON. Si toglie quando il messaggio è
  stato letto (`scalataScartataVista`). Un salvataggio vecchio, senza il campo, si legge come prima.
- **La legenda delle tappe** si raggiunge con la tastiera (un `summary.sc-tasto`; A la apre).
- **Testi.** Il baratto dice «Paghi Cuore del compagno: …», senza «Lasci». I testi dei potenziamenti
  prendono il nome dalla carta (`c.nome`) come gli altri: «sabbia+» minuscolo era un nome che manca
  in questa copia, non un difetto, e «Taccuino+» scritto a mano sarebbe stato diverso dal nome vero.
- **Test.** 710 (erano 703): menu su creatura e carta potenziata, nomi dei potenziamenti, stelle
  disegnate, motivo della merce spenta, busta tolta allo strappo, avvisi nel salvataggio (anche
  vecchio e da file), e il passo `aggiorna(conDuelloSalvato)` di `salvaRun` senza il DOM. Il DOM di
  `SchermoDuello` non si isola: lì la prova è a video. Impronte, `tsc` e build uguali a prima.

### Cosa resta aperto

- **La curva degli sfidanti, alla fase 6.** L'utente ha tenuto E3 da sola. Nelle letture rifatte
  dopo la revisione del passo B le run vinte sono al 10,8% e al 10,5%, i normali delle isole 2–3
  tengono, i miniboss stanno 3–4 punti sotto la banda (67,3% e 66,2%), e la curva resta al
  contrario: sulla terza isola miniboss e boss si vincono 26–33 punti più che sulla prima. Le Quote
  della fase 6 devono raddrizzarla senza far scendere le run vinte sotto l'8%; le leve già provate
  sono in «La decisione E3». Resta da decidere anche se tenere i quattro rari nel mazzo modesto,
  che il §8.1 voleva «fra i più semplici». Lo script rifà ogni misura in due minuti:
  `node scripts/misure-scalata.ts`, con `semi=1` per una seconda lettura e `confronto` per i due
  giocatori.
- **Chi sceglie bene.** Il giocatore a tabella fissa non si stacca da quello semplice: sugli stessi
  semi fa +0,9 punti sui miniboss, +2,6 sui boss e +1,2 sulle run vinte, dentro il margine. Se il
  «chi sceglie bene fa di più» del §9 va misurato, serve un giocatore che impara cosa fa vincere
  l'IA.
- **La prova a mano.** Adesso la Scalata si gioca a video, quindi la curva degli sfidanti si può
  sentire oltre che misurare. Le run giocate per le foto le ha fatte uno script, e uno script non
  dice se una run è divertente.
- **Quello che il passo C ha lasciato fuori.**
  - Una musica sua: la Scalata usa quelle del mondo e del Faro.
  - Il «salta» nelle offerte: andrebbe prima messo nel motore (in «Le scelte fatte al posto tuo
    (passo C)»).
  - I duelli della Scalata non contano per gli obiettivi dell'avventura (stessa sezione). Se
    devono contare, serve una funzione nuova in `src/avventura`.
  - Una run rovinata dentro un file importato (`leggiPartitaDaFile`) si scarta in silenzio. Il
    messaggio della run scartata vale solo per il salvataggio del browser (l'avviso sta nel
    JSON salvato da `stato.ts`, non in `Partita`: se un giorno serve anche al file, va nel motore).
  - Il DOM dello schermo del duello e delle conferme non ha test: si prova a video.
- **La fase 6.** «Si apre la Quota dopo» non c'è ancora. La run ha già `quota: 0` e il diario,
  quello che leggeranno le Quote, la Maestria e il diario. Le Quote si prendono anche la curva
  degli sfidanti (sopra).

## 17. Cosa è cambiato strada facendo (fase 6)

*Il passo A della fase 6, del 10/12/2026: Quote, Maestria, diario e Scalata del giorno del §8.2–8.4,
senza schermo. Tutto si gioca e si riscuote da codice. Le regole e i numeri del duello non cambiano:
le impronte senza modifiche danno gli hash di main, e la guardia del registro è verde con lo stesso
hash. La Spedizione nemmeno (`git diff main` su `src/dati` e `src/motore` vuoto). Alla Quota 0 la
run è quella di main: stesse run, stessi duelli, stesse misure (sotto, «Le misure»). Dove il §8
lasciava una scelta l'ho fatta io, e le trovi tutte in «Le scelte fatte al posto tuo». Le misure
alle Quote 0, 3, 6 e 10 ci sono, più la 4 e la 5: la Quota 10 vince meno di una run su 50, come
vuole il §9, ma la scala è ripida, e il salto è alla 4 e alla 6. La taratura non l'ho fatta: è il
passo B. Lo schermo è il passo C.*

### Passo A: Quote, Maestria, diario e Scalata del giorno

**Dove sta.** Quattro file nuovi in `src/scalata/`, tutti di funzioni pure come il resto:

- `quote.ts`: le regole di ogni Quota (`regoleDellaQuota`) e le loro frasi (`QUOTE`).
- `diario.ts`: la pagina del diario di ogni compagno.
- `maestria.ts`: i punti, i livelli e i premi della Maestria.
- `giorno.ts`: il giorno, il suo compagno e il record della Scalata del giorno.

Cambiano anche `run.ts` (la Quota della run, le imprese e i punti di ogni duello, la run del
giorno), `mappa.ts` (il secondo miniboss, l'isola sola), `scalata.ts` (inizio e riscossione) e
`numeri.ts`, dove ogni numero nuovo ha il suo perché. In `avventura/partita.ts` ci sono quattro
campi nuovi: `quotaAperta`, `diario`, `maestria` e `scalataDelGiorno`.

**Le Quote** (`quote.ts`). La Quota si sceglie all'inizio della run (`iniziaScalata(p, compagno,
quota)`), fino alla più alta aperta, ed è fissa fino alla fine. Vincere alla Quota N apre la N+1,
fino alla 10 (`quotaApertaDopo`); perdere non chiude niente. Le regole si sommano, e
`regoleDellaQuota` le dà già sommate, così la run legge un valore invece di confrontare numeri:

| Quota | Regola in più | Come |
|---|---|---|
| 1 | gli sfidanti partono con 2 mana | `manaPrimoTurno` nelle modifiche del loro lato |
| 2 | dopo i duelli normali scegli 1 fra 2 | la carta e il potenziamento, senza la terza a caso |
| 3 | gli sfidanti hanno 10 PV in più | `pvBasi` e `pvEvolute`: basi, leggendarie, evolute e risvegliate |
| 4 | un miniboss in più per isola | la riga dei duelli normali diventa una seconda riga del miniboss |
| 5 | il mercante costa la metà in più | ×1,5, arrotondato per eccesso a 5 perle |
| 6 | tutti gli sfidanti al livello 3 | membri e maestri compresi |
| 7 | i boss hanno un ninnolo | uno a boss, deciso all'inizio della run |
| 8 | 20 PV in più invece di 10 | come la 3 |
| 9 | veterani al massimo a 2 stelle | il tetto di `aggiungiStelle` |
| 10 | il boss finale ha due ninnoli | i due che restano dei quattro |

Le regole fisse del tuo lato non cambiano: 20 carte, 3 premi, evoluzione 2 / 4 / 6. Alla Quota 0
`regoleDellaQuota` dà i valori di prima e `modificheSfidante` un oggetto vuoto, esattamente quello
che il duello riceveva nella fase 5; e la run consuma il caso come prima (i ninnoli dei boss si
tirano dopo gli ordini e solo dalla Quota 7). Un test tiene l'impronta di quattro run giocate
davvero alla Quota 0, e una run per ogni Quota controlla la sua regola.

**Il diario** (`diario.ts`, `Partita.diario`). Una pagina per compagno:
- la Quota più alta a cui hai vinto con lui;
- la run vinta più veloce, coi meno turni contati in tutti i duelli, pareggi compresi;
- il colpo più forte del compagno;
- i suoi KO.

Colpo e KO si leggono dal registro di ogni duello che la run chiude (vinto, perso o pari) e si
raccolgono in `Run.imprese`: il duello e le righe del diario della run non cambiano. Il colpo è
il danno di un attacco del compagno all'attiva dell'avversario; i KO sono quelli fatti con un
attacco, come per le stelle dei veterani. La pagina si aggiorna quando la run si riscuote: colpo
e KO sempre, Quota e run veloce solo se l'hai vinta.

**La Maestria** (`maestria.ts`, `Partita.maestria`). I punti sono quelli del §8.3, alla lettera:
3 al compagno per un duello vinto e 1 per uno perso, 1 a ogni altra base del mazzo di quel momento
per un duello vinto; un pareggio non ne dà. La run li raccoglie a ogni duello chiuso
(`Run.puntiMaestria`), la partita li somma quando la riscuote, anche persa o abbandonata. I
livelli vanno da 0 a 5 (`SOGLIE_MAESTRIA`: 0, 10, 30, 70, 150, 300 punti). I premi sono dati da
mostrare (`premiDelLivello`): cornice di bronzo, il titolo «Amico di <nome>», cornice d'argento,
il dorso `maestria-<base>`, cornice d'oro. Il livello 5 dà anche la cromatica della base, che
diventa quella mostrata se la base si mostrava normale; se ce l'hai già, `CONCHIGLIE_MAESTRIA`
(150, il prezzo di un Abisso).

**La Scalata del giorno** (`giorno.ts`, `nuovaRunDelGiorno`). Una run di un'isola sola, uguale per
tutto il giorno.
- Dalla data vengono il compagno (fra tutte le 18 basi del gioco, lo stesso per tutti), la mappa
  e gli sfidanti. Le ricompense escono poi dallo stesso caso, quindi due tentativi con le stesse
  scelte vedono le stesse offerte. Ogni cosa del giorno ha il suo seme (`semeDelGiorno(giorno,
  cosa)`, FNV-1a come le sfide del giorno): il compagno non dipende dalla mappa, e la mappa non
  dipende dal tuo album.
- I mescolamenti dei duelli no: il seme di ogni duello viene da un dado suo (`Run.dadoDuelli`),
  che la partita tira a ogni tentativo.
- Il compagno che non hai entra nell'album in prestito (`Run.prestato`).
- La data è sempre un parametro, «AAAA-MM-GG» come la scrive `oggi`: il motore non guarda
  l'orologio.
- La partita la tiene in un posto suo, `Partita.scalataDelGiorno`, accanto alla run normale:
  giorno, tentativi, record, premio già dato, run in corso. Le funzioni sono
  `iniziaScalataDelGiorno`, `salvaScalataDelGiorno`, `riscuotiScalataDelGiorno`,
  `abbandonaScalataDelGiorno` e `scalataDiOggi`, la vista per lo schermo.
- Il record: prima chi vince, poi chi vince più duelli, poi chi ci mette meno turni
  (`recordMigliore`). La prima vittoria del giorno dà `CONCHIGLIE_GIORNO`.

Per l'isola sola, `run.ts` legge il numero delle isole dalla run (`r.isole.length`) invece di
`ISOLE`, e `generaMappa` accetta `isole` e i limiti dei duelli. Senza le due opzioni il caso si
consuma come prima, tentativo per tentativo.

**La riscossione, una volta sola.** `riscuotiScalata` e `abbandonaScalata` aggiornano Quota aperta,
diario e Maestria, e restituiscono, oltre a Conchiglie e busta, quello che serve al riepilogo del
passo C: `quotaNuova` (la Quota aperta dalla run, o null) e `saliti` (le basi salite di livello,
con la cromatica se è arrivata). La partita che esce non ha più la run, quindi una seconda
riscossione lancia invece di contare di nuovo; la partita che entra non cambia, quindi riscuoterla
di nuovo dà la stessa riscossa, non il doppio. Lo stesso vale per la Scalata del giorno, che si
riscuote nel suo posto e non tocca la run normale.

**I salvataggi.** Un salvataggio di prima si legge con Quota aperta 0, diario e Maestria vuoti e
nessuna Scalata del giorno. Una run della fase 5 resta valida e si gioca uguale: le mancano solo
imprese e punti, quindi i duelli già fatti non contano per diario e Maestria. Un diario rovinato
perde le pagine rovinate; una Scalata del giorno rovinata si perde tutta; una run del giorno
rovinata, di un altro giorno o di un altro tentativo si perde da sola e il record resta.
L'ultimo caso conta: una copia finita del primo tentativo, rimessa al posto del secondo, darebbe
di nuovo la sua Maestria, quindi nemmeno `salvaScalataDelGiorno` la accetta. `runValida`
controlla la Quota, i miniboss della mappa, le stelle, i ninnoli dei boss, imprese e punti, e i
campi del giorno: tutti assenti in una run normale, tutti a posto in una run del giorno. In
`partita.ts` i campi nuovi e la loro lettura stanno in un blocco solo, delimitato
(`campiDellaFase6`, `leggiCampiDellaFase6`): il resto del file è quello di main, così chi lavora
alla fase 7 nello stesso file non incrocia queste righe.

**Lo script delle misure.** `node scripts/misure-scalata.ts … quota=<n>` gioca le run alla Quota
n. Le bande del §9 per ruolo valgono alla Quota 0, e solo lì danno FUORI; alle altre si stampano
accanto, per confronto. Alla Quota 10 la soglia è «meno di una run su 50». Mazzo vuoto e duello
più lungo valgono a ogni Quota, perché sono regole del duello. Una riga nuova dice i punti di
Maestria del compagno a run, e quante run con lo stesso compagno servono per ogni livello.

### Le scelte fatte al posto tuo

- **Quota 1: 2 mana al primo turno degli sfidanti**, come l'Alba.
- **Quota 2: 1 fra 2 solo dopo i duelli normali.** Miniboss e boss restano a 3. Le due offerte
  sono la carta e il potenziamento; la terza, quella a caso fra i due, sparisce, e quindi non
  consuma il caso.
- **Quote 3 e 8: i PV in più valgono per ogni creatura degli sfidanti**, basi, leggendarie,
  evolute e risvegliate.
- **Quota 4: la riga dei duelli normali diventa una seconda riga del miniboss.** Le battaglie
  restano fra 8 e 10 (9 o 10: i duelli normali vengono solo dalle tappe fuori posto della riga di
  sosta), la prima isola comincia col miniboss invece che con un duello normale, e i sei miniboss
  della mappa sono tutti diversi. Di conseguenza dalla Quota 4 il patto non esce più: il settimo
  miniboss sarebbe una ripetizione, e la regola del passo A (D1) lo esclude già, senza codice
  nuovo. Una sorpresa può portare a un miniboss: l'azzardo vale anche lì, il baratto è immediato.
- **Quota 5: i prezzi si arrotondano per eccesso a 5 perle**: 30, 45, 70 per le carte comuni, non
  comuni e rare, 45 il potenziamento, 60 e 105 i ninnoli.
- **Quota 6: tutti gli sfidanti al livello 3**, membri compresi. Costa tempo: sotto, nelle misure.
- **Quote 7 e 10: i ninnoli dei boss sono quattro**: Stendardo, Scorza, Corteccia e Sandali.
  Restano fuori l'Alba (gli sfidanti hanno già 2 mana dalla Quota 1), il Sonaglio e i due del
  compagno (lo sfidante non ha un compagno), e quelli per tipo (i boss hanno due tipi, e uno solo
  varrebbe a metà). Si tirano col caso della run, dopo gli ordini, senza ripetizioni.
- **Il giocatore automatico delle misure** entra dal mercante quando ha le perle della cosa più
  economica, e dalla Quota 5 quella soglia sale col rincaro (30 invece di 20): senza, entrerebbe
  per uscire a mani vuote.
- **Il diario.**
  - La Quota più alta e la run più veloce sono di run vinte.
  - La run più veloce conta i turni di tutti i duelli, pareggi compresi; a pari turni resta la
    prima.
  - Colpo e KO sono solo del compagno, in tutte le sue forme, e vengono da tutti i duelli chiusi,
    anche da run perse o abbandonate. Un duello lasciato a metà non conta.
  - La Scalata del giorno non scrive nel diario: non è una run col tuo compagno.
- **La Maestria.**
  - Le soglie sono 0, 10, 30, 70, 150, 300: valori di partenza, da rivedere col passo B.
  - Il titolo è «Amico di <nome>», il dorso `maestria-<base>` (l'immagine è da fare).
  - Se la cromatica ce l'hai già, 150 Conchiglie.
  - I punti arrivano alla riscossione, anche da una run persa o abbandonata.
- **La Scalata del giorno.**
  - L'isola è la prima: niente rinforzo, si comincia con un duello normale, poi miniboss, una
    sosta e il boss, 3 o 4 duelli in tutto (`DUELLI_DEL_GIORNO`).
  - È sempre alla Quota 0.
  - Il compagno viene da tutte le 18 basi del gioco, non dal tuo album: è lo stesso per tutti.
  - Il mazzo viene da un seme suo della data e dalla tua collezione: è lo stesso a ogni tentativo
    finché la collezione non cambia, ma non è lo stesso per tutti.
  - Non dà Conchiglie per i duelli né la busta, perché si riprova quante volte vuoi. Il premio
    piccolo della prima vittoria è di 50 Conchiglie, quanto due rivincite dell'avventura.
  - Abbandonare conta come un tentativo, col record dei duelli già vinti.
  - La Maestria conta solo il primo tentativo, e il compagno prestato non prende punti; le altre
    basi del mazzo, che sono tue, sì.
  - Una run del giorno alla volta, accanto a una run normale. Vale per il giorno in cui è
    cominciata: finita dopo mezzanotte, si riscuote per quel giorno. Il primo tentativo di un
    giorno nuovo azzera tentativi, record e premio.
  - Si apre insieme alla Scalata, dopo il primo campione.

### Le misure

- **I test.** Su main erano 710; adesso 782, in 26–34 s. Sono nuovi `scalata-quote.test.ts` (18),
  `scalata-diario.test.ts` (10), `scalata-maestria.test.ts` (10), `scalata-giorno.test.ts` (27) e
  `scalata-riscossione.test.ts` (7). Nessuna soglia allentata, nessun `.skip`. `tsc` è pulito, e
  anche la build. `git diff main -- src/dati src/motore` è vuoto.
- **I test mordono.** Ho tolto a turno, a mano, 21 comportamenti del passo A (il compagno in
  prestito senza Maestria, la Maestria solo al primo tentativo, le Conchiglie della run del giorno,
  il dado dei duelli, la run svuotata dopo la riscossione, la Quota nuova, il premio e il record
  del giorno, il tentativo e il giorno della run salvata o riletta, la lettura di Quota, diario,
  Maestria e Scalata del giorno nei salvataggi di prima, i campi del giorno in una run normale):
  ogni volta almeno un test è diventato rosso, e il codice è tornato com'era.
- **Le impronte** danno gli hash di main, e la guardia del registro (`scalata-duello.test.ts`) è
  verde con lo stesso hash.
  - `impronta.mjs`: 200 duelli `9d1dad2c…`/`dfee2064…`, 1000 `aa1a04fc…`/`3e7ca38f…`.
  - `impronta-rev3.mjs`: 300 duelli seme 424242 `6be1dbd3…`/`14100352…`; 1000 seme 31337
    `ae531d4c…`/`b54f8952…`; 40 al livello 3 pieno seme 99 `ef270eeb…`/`a631b7a9…`.
- **La Quota 0 è main.**
  - 400 run dei due giocatori automatici, giocate da main e dal ramo: stessi diari (`69f4ab91…`),
    stesse run (`9d257b58…`), stessi duelli (`227fd0d3…`).
  - Lo script, `semplice 40 veloce` e `semplice 240`, stampa le stesse righe di main, numero per
    numero; cambiano solo i tempi, e c'è la riga nuova della Maestria.
- **Le Quote.** 1200 run del giocatore semplice per Quota (`semplice 240 quota=<n>`), album dei tre
  mazzi iniziali, livello 3 del gioco. Le Quote 4 e 5 non erano chieste: le ho misurate per capire
  dove sta il salto. Fra parentesi i duelli, dove sono pochi.

  | Quota | Run vinte | Miniboss | Boss | Normali, isola 1 | Normali, isole 2–3 | Maestria del compagno |
  |---|---|---|---|---|---|---|
  | 0 | 10,8% (130) | 67,3% | 66,0% | 80,0% | 95,3% | 8,3 a run |
  | 3 | 4,4% (53) | 55,4% | 56,2% | 73,4% | 91,7% | 6,3 |
  | 4 | 2,4% (29) | 50,9% | 55,5% | 82,6% (23) | 75,0% (8) | 4,1 |
  | 5 | 2,8% (34) | 51,3% | 60,7% | 80,6% (31) | 4 su 7 | 4,3 |
  | 6 | 0,5% (6) | 30,6% | 60,4% (134) | 5 su 14 | 2 su 2 | 2,5 |
  | 10 | 0,2% (2) | 26,4% | 40,4% (99) | 4 su 14 | 0 su 1 | 2,1 |

  - **Alla Quota 10 la soglia del §9 tiene**: 2 run vinte su 1200, contro «meno di una su 50».
  - **La Quota 0 resta fuori banda sui miniboss** (67,3%), come in main: è la stessa misura.
  - **Il salto sta alla 4 e alla 6.** Dalla Quota 4 la prima isola comincia col miniboss e ne ha
    due, e i duelli normali quasi spariscono (le ultime due colonne). Nove run su dieci finiscono a
    un miniboss della prima isola: 931 su 1200 alla Quota 4, 1081 alla 6, 1100 alla 10. Alla 6,
    col livello 3 per tutti, i miniboss scendono dal 51 al 31%. Dalla 6 in su le run vinte sono
    sotto l'1%, e per questo giocatore le Quote 7–10 quasi non si distinguono.
  - **La 5 vince più della 4**, 2,8% contro 2,4%: è rumore (il margine della differenza è di 1,3
    punti), perché il rincaro del mercante non può aiutare.
  - **La curva degli sfidanti resta al contrario a ogni Quota**: sulla terza isola i miniboss si
    vincono 26 punti più che sulla prima alla Quota 0, 35 alla 3, 44 alla 4, 45 alla 6.
  - **Mazzo vuoto e duello più lungo tengono a ogni Quota**: al più 3 duelli a mazzo vuoto su
    1600–4000, il più lungo al 21°–23° turno come alla Quota 0. I PV in più allungano i duelli:
    10,6 turni in media alla Quota 0, 12,0 alla 3, 12,5 alla 10.
  - **Il tempo.** Dalla Quota 6 ogni sfidante gioca al livello 3, e un duello normale passa da
    16 a 150–180 ms: la misura sale da 2 a 3,5 minuti, anche se le run finiscono prima. Le Quote
    0, 3, 6 e 10 le ho fatte girare insieme, quindi i tempi sono un po' più alti di quelli da sole.
- **La Scalata del giorno, un primo sguardo.** 365 giorni dal 01/12/2026, primo tentativo, il
  giocatore semplice e l'album dei tre mazzi iniziali, che ha tutte le 18 basi (quindi nessun
  prestito). Ha vinto il 25,5% delle run (93 su 365): duelli normali 80,1%, miniboss 62,3%, boss
  52,2%, 2,4 duelli a run. Il compagno ha preso 5,6 punti di Maestria a run. È un giro a mano dei
  giocatori automatici, non una misura dello script: il §9 non ha soglie per la Scalata del giorno.

### Passo B: la taratura delle Quote

*Il passo B della fase 6, dell'11/12/2026: la curva degli sfidanti alla Quota 0 e la scala delle
Quote. **La curva non si raddrizza, e mi sono fermato come chiedeva il passo**: con la prima isola
com'è, la seconda e la terza non possono essere dure come lei senza portare le run vinte sotto
l'8% (il conto è sotto). Ho messo la leva che tiene tutte le soglie di oggi e rende la terza isola
dura come la seconda, non come la prima. La scala delle Quote invece entra: scende a ogni Quota,
fino all'1,1–1,2% della 10, e il livello 3 per tutti non c'è più, quindi nessuna Quota è lenta. Il
duello senza modifiche non cambia (le impronte danno gli hash di main), `src/dati`, `src/motore`,
`src/schermi` e `src/avventura` nemmeno. Le run salvate restano valide.*

**In breve.**

- **La curva, alla Quota 0: cede.** La leva è di 30 PV in più su ogni creatura di miniboss e boss
  della terza isola (`PV_PER_ISOLA` in `numeri.ts`). La terza isola non è più la più facile, ma la
  seconda e la terza restano più facili della prima di 15–25 punti, oltre il rumore.
- **La scala delle Quote: entra.** Le dieci regole sono riordinate, mana e PV divisi per ruolo, il
  livello 3 tolto (il nuovo elenco è nel §8.2). Le run vinte vanno dall'8,4–8,9% della Quota 0
  all'1,1–1,2% della 10, e il riferimento (Quota 3 al 6–7%, Quota 6 al 3–4%, Quota 10 sotto il
  2%) tiene in tutte e due le letture.
- **Il tempo: niente più duelli lenti.** Un duello normale costa 19–26 ms a ogni Quota; col passo
  A, dalla 6, 150–180 ms. Gli unici sfidanti al livello 3 sono i boss, come nella fase 5.
- **Le run salvate.** Restano tutte valide. Quelle nate col passo A dalla Quota 1 in su finiscono
  con le regole di allora; quelle della Quota 0, da qui in avanti, trovano i PV della terza isola.

### La curva degli sfidanti alla Quota 0 (passo B)

**Perché non entra.** Il giocatore automatico passa la prima isola in poco più di una run su
quattro: 27,2% e 27,7% nelle due letture (874 e 868 run su 1200 finiscono lì). Se la seconda e la
terza isola fossero dure come la prima, vincerebbe una run su cinquanta (0,27³ = 2%). Per stare
all'8% con questa prima isola, le altre due insieme vanno passate in tre run su dieci (8 / 27),
cioè ciascuna in più di metà delle run: il doppio della prima. Oggi le passa al 54% e al 57%.
«Seconda e terza isola non più facili della prima» e «run vinte dall'8%» non stanno insieme finché
la prima isola resta questa, e la prima isola è anche la Scalata del giorno.

**Le leve provate.** Una per volta, 1200 run (`semi=0`). La curva è quanto si vince in più che
sulla prima isola, in punti; il margine della differenza è di 6–8 punti. I membri non hanno mai
avuto PV o danni in più: i loro duelli sono la soglia del 90% sulle isole 2–3, che ha 2–5 punti di
spazio.

| Leva su miniboss e boss | Run vinte | Miniboss: isola 2 / 3 | Boss: isola 2 / 3 |
|---|---|---|---|
| nessuna (main) | 10,8% | +15,2 / +25,7 | +17,7 / +33,1 |
| 10 PV per isola dopo la prima (10, poi 20) | 8,9% | +9,7 / +21,5 | +16,2 / +30,4 |
| 20 PV per isola (20, poi 40) | 6,6% | +8,4 / +14,4 | +13,6 / +17,2 |
| 10 danni a ogni attacco per isola (10, poi 20) | 5,9% | +3,6 / +13,2 | +10,6 / +18,1 |
| 10 PV sulla seconda, 30 sulla terza | 8,3% | +9,7 / +20,3 | +16,2 / +25,2 |
| 40 PV sulla terza | 7,7% | +15,2 / +10,4 | +17,7 / +20,7 |
| 10 danni sulla terza | 8,8% | +15,2 / +14,4 | +17,7 / +27,5 |
| **30 PV sulla terza (la scelta)** | **8,4%** | **+15,2 / +15,5** | **+17,7 / +22,9** |

- Le leve che crescono a ogni isola costano troppo: la seconda isola ha molti più duelli della
  terza, e ogni punto tolto lì toglie run vinte. Con 20 PV per isola la curva quasi si dimezza, ma
  le run vinte scendono al 6,6%; coi danni al 5,9%.
- Sulla terza isola sola, 40 PV la rendono più dura della seconda sui miniboss, ma le run vinte
  vanno al 7,7%. 10 danni lasciano i boss della terza 27 punti sopra la prima.
- 10 PV anche sulla seconda e 30 sulla terza danno la seconda più dura, ma la terza resta 10 punti
  più facile della seconda, e le run vinte sono all'8,3%, a un passo dalla soglia.
- **30 PV sulla terza** tiene le run vinte sopra l'8 in tutte e due le letture (8,4% e 8,9%) e
  rende la terza isola dura come la seconda: sui miniboss +15,5 contro +15,2, sui boss +22,9
  contro +17,7, dentro il margine. Le altre due che restano sopra l'8 (10 PV per isola, 10 danni
  sulla terza) lasciano i boss della terza isola 10–14 punti più facili di quelli della seconda.

**La Quota 0, prima e dopo.** Due letture per parte, sugli stessi semi (`semi=0` e `semi=1`). Le
prime due isole sono duello per duello quelle di main: la leva tocca solo la terza.

| | main, semi=0 | main, semi=1 | passo B, semi=0 | passo B, semi=1 |
|---|---|---|---|---|
| Run vinte | 10,8% (130) | 10,5% (126) | 8,4% (101) | 8,9% (107) |
| Normali, isole 2–3 (almeno 90%) | 95,3% | 92,6% | 95,1% | 92,4% |
| Miniboss (70–85%) | 67,3%, FUORI | 66,2%, FUORI | 66,1%, FUORI | 65,0%, FUORI |
| Miniboss, isola 1 / 2 / 3 | 60,8 / 76,0 / 86,4 | 59,4 / 75,2 / 87,1 | 60,8 / 76,0 / 76,3 | 59,4 / 75,2 / 77,3 |
| Boss (55–75%) | 66,0% | 66,7% | 64,1% | 65,8% |
| Boss, isola 1 / 2 / 3 | 56,6 / 74,3 / 89,7 | 57,6 / 77,1 / 85,7 | 56,6 / 74,3 / 79,5 | 57,6 / 77,1 / 82,3 |
| Curva dei miniboss, isola 2 / 3 | +15,2 / +25,7 | +15,8 / +27,7 | +15,2 / +15,5 | +15,8 / +17,9 |
| Curva dei boss, isola 2 / 3 | +17,7 / +33,1 | +19,4 / +28,1 | +17,7 / +22,9 | +19,4 / +24,7 |
| Mazzo vuoto (al più 10%) | 2 su 4049 | 4 su 4076 | 3 su 4016 | 4 su 4048 |
| Maestria del compagno | 8,3 a run | 8,4 | 8,2 | 8,3 |
| Un duello: normale / miniboss / boss | 20 / 19 / 92 ms | 19 / 18 / 98 ms | 21 / 21 / 108 ms | 20 / 20 / 107 ms |

**Cosa cede, e di quanto.**

- **L'obiettivo della curva.** Sulla seconda isola i miniboss si vincono 15–16 punti più che sulla
  prima e i boss 18–19; sulla terza 15–18 e 23–25. Sono tutti oltre il margine, di 8–17 punti.
  Rispetto a main la terza isola perde 10 punti di vantaggio sui miniboss e 3–10 sui boss.
- **La banda dei miniboss resta FUORI**, 66,1% e 65,0%: un punto sotto main, 4–5 sotto il 70%. La
  leva non può correggerla: due duelli coi miniboss su tre sono sulla prima isola (948 su 1450), e
  lì si vincono al 60%.
- **Le run vinte scendono di 1,6–2,4 punti**, all'8,4% e all'8,9%: dentro 8–12, con mezzo punto
  di margine sulla lettura più bassa.
- Le altre soglie tengono: normali delle isole 2–3 al 95,1% e al 92,4%, boss al 64,1% e al 65,8%,
  mazzo vuoto allo 0,1%.

**Dove sta.** `PV_PER_ISOLA` (`[0, 0, 30]`) in `numeri.ts`. `sfidante()` in `sfidanti.ts` dà a
miniboss e boss il campo `pv` (assente dove è 0: sulle prime due isole lo sfidante è quello di
prima, campo per campo), l'azzardo lo sposta di un'isola come il rinforzo, e `modificheSfidante` lo
somma ai PV della Quota. Il duello lo legge come i PV delle Quote (`pvBasi`, `pvEvolute`), senza
codice nuovo in `src/duello`. `runValida` vuole un intero positivo.

### La scala delle Quote (passo B)

| Quota | La regola (passo B) | Run vinte col passo A | Passo B, `semi=0` | Passo B, `semi=1` |
|---|---|---|---|---|
| 0 | — | 10,8% | 8,4% | 8,9% |
| 1 | i veterani a 2 stelle | 6,6% | 7,4% | 8,3% |
| 2 | i miniboss con 2 mana | 6,9% | 6,8% | 8,1% |
| 3 | 1 fra 2 dopo i duelli normali | 4,4% | 6,2% | 6,9% |
| 4 | un ninnolo a ogni boss | 2,4% | 4,8% | 5,3% |
| 5 | il mercante costa la metà in più | 2,8% | 3,8% | 3,8% |
| 6 | 10 PV ai miniboss | 0,5% | 3,0% | 3,2% |
| 7 | due ninnoli al boss finale | 0,3% | 3,2% | 3,1% |
| 8 | 10 PV anche ai boss | 0,3% | 2,1% | 2,1% |
| 9 | 2 mana anche ai membri | 0,2% | 1,7% | 2,0% |
| 10 | un miniboss in più su ogni isola | 0,2% | 1,2% | 1,1% |

La colonna del passo A è main, con le sue regole e senza la curva: le Quote 0, 3–6 e 10 sono
quelle del passo A (la 0 l'ho rimisurata, e dà gli stessi numeri), la 1, la 2 e le 7–9 le ho
misurate adesso, una lettura. Il passo B è il codice di questo commit, 1200 run del giocatore
semplice per Quota e per lettura.

- **Scende a ogni Quota, e non sale mai oltre il rumore.** Sommando le due letture, 2400 run per
  Quota, le run vinte sono 208, 188, 178, 157, 122, 90, 74, 75, 50, 44 e 27: ogni Quota vince meno
  di quella prima, tranne la 7, che vale la 6 (una run in più). I passi vanno da 0,1 a 1,6 punti,
  e quelli sotto il mezzo punto (la 2 e la 9 in una lettura, la 7 in tutte e due) sono dentro il
  rumore, che fra due Quote vicine è di 1–2 punti. I due ninnoli del boss finale cambiano solo il
  duello col boss della terza isola, che arriva in una run su venti: per il giocatore automatico
  la 7 vale la 6.
- **Nessun salto svuota le Quote dopo.** I passi più grandi sono dalla 3 alla 4 e dalla 4 alla 5
  (1,3–1,6 punti), e alla 10 si vincono ancora 13–14 run su 1200.
- **Il riferimento tiene** in tutte e due le letture: Quota 3 al 6,2 e al 6,9%, Quota 6 al 3,0 e
  al 3,2%, Quota 10 all'1,2 e all'1,1% (il §9 vuole meno di una su 50, cioè sotto il 2%).
- **Il resto, Quota per Quota** (`semi=0`): i miniboss scendono dal 66 al 52%, i boss dal 64 al
  45% (alla 8 e alla 9). I normali delle isole 2–3 restano dal 90% in su fino alla 8, in tutte e
  due le letture (alla 9 89,8% in una, alla 10 sono 40–50 duelli in tutto). Il mazzo vuoto resta
  sotto lo 0,2%, il duello più lungo al 21°–23° turno (alla Quota 0 al 21°–22°). La Maestria del
  compagno va da 8,2 punti a run alla Quota 0 a 6,2 alla 9 e 4,3 alla 10, dove le run finiscono
  prima.

**Come ci sono arrivato.** Prima ogni regola da sola sopra la Quota 0 (8,4%), poi cinque scale
intere.

| La regola da sola, sopra la Quota 0 | Run vinte |
|---|---|
| 2 mana a tutti gli sfidanti (la Quota 1 del passo A) | 5,3% |
| 2 mana ai miniboss / ai boss / a miniboss e boss | 8,2% / 5,6% / 6,0% |
| 10 PV a tutti (la 3 del passo A) | 5,2% |
| 10 PV ai miniboss / ai boss / a miniboss e boss | 6,8% / 7,1% / 5,4% |
| un miniboss in più su ogni isola (la 4 del passo A) | 5,8% |
| i maestri al livello 3 | 4,3% |
| i membri al livello 2 | 4,8% |
| i veterani a 2 stelle / 1 fra 2 / il mercante | 7,4% / 8,5% / 7,3% |
| un ninnolo a ogni boss / solo al boss finale | 8,1% / 9,0% |

- La Quota 1 del passo A, da sola, toglieva un terzo delle run vinte: per questo la scala partiva
  ripida. Il mana ai boss pesa quanto quello a tutti, quello ai miniboss quasi niente.
- Le regole non si moltiplicano, si aggravano: il ninnolo dei boss da solo toglie il 4% delle run
  vinte, dopo stelle, mana dei miniboss e offerte il 23%.

| Scala (`semi=0`) | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| A: offerte, stelle, mercante, ninnolo, mana a tutti, due ninnoli, 10 PV a tutti, 20 PV, miniboss in più, maestri al 3 | 8,5 | 7,5 | 7,8 | 5,5 | 2,3 | 2,0 | 1,1 | 0,8 | 0,7 | 0,2 |
| B: stelle, offerte, mercante, mana ai miniboss, ninnolo, PV ai miniboss, due ninnoli, mana ai boss, PV ai boss, maestri al 3 | 7,4 | 7,5 | 7,8 | 6,3 | 3,8 | 3,0 | 3,2 | 1,7 | 1,3 | 0,4 |
| C: come la scelta fino alla 9; alla 10 il mana ai boss | 7,4 | 6,8 | 6,2 | 4,8 | 3,8 | 3,0 | 3,2 | 2,1 | 1,7 | 1,2 |
| D: come la scelta fino alla 8; poi miniboss in più e maestri al 3 | | | | | | | | 2,1 | 1,2 | 0,2 |
| F: come la scelta fino alla 8; poi miniboss in più e mana ai boss | | | | | | | | 2,1 | 1,2 | 0,8 |
| **La scelta** | 7,4 | 6,8 | 6,2 | 4,8 | 3,8 | 3,0 | 3,2 | 2,1 | 1,7 | 1,2 |

- **A** è l'ordine del passo A con le regole forti in fondo: crolla dalla 5 (mana a tutti).
- **B** divide mana e PV per ruolo, ma le prime tre Quote non scendono e la 10, coi maestri al
  livello 3, è allo 0,4%.
- **C** e **la scelta** danno gli stessi numeri. Ho preso quella col miniboss in più alla 10
  invece del mana ai boss: tiene una regola del §8.2 che C perdeva, e con lei la mappa a due
  miniboss del passo A, che altrimenti resterebbe codice senza uso.
- **D** e **F** mettono il miniboss in più alla 9: da solo lì toglie il 43% delle run vinte (dal
  2,1 all'1,2%), e dopo i maestri al livello 3 la 10 va allo 0,2%, come nel passo A.

**Il tempo.** Un duello, in media, a ogni Quota del passo B (`semi=0`, cinque misure insieme): i
normali 19–26 ms, i miniboss 19–28 ms, i boss 98–141 ms. I boss sono al livello 3 a ogni Quota,
come nella fase 5, e coi PV e i ninnoli delle Quote alte i loro duelli durano di più. Col passo A,
dalla Quota 6, un duello normale costava 150–180 ms (223–247 ms nelle mie misure della 7–9, anche
quelle cinque insieme) e la misura passava da 2 a 3,5 minuti; adesso ogni Quota si misura in
1,5–3 minuti. A video conta quanto aspetti la mossa dello sfidante: una sonda del livello 3, fuori
dal repo (sfidanti della prima isola contro il mazzo con cui comincia la run, 60 duelli per ruolo),
dà 11–16 ms a mossa in media, 52–73 ms al 95° percentile e al più 171 ms, cioè 69–117 ms di
pensiero in tutto il duello. **Nessuna Quota rende il gioco lento a video**, nemmeno nelle run del
passo A, che dalla Quota 6 hanno tutti gli sfidanti al livello 3.

### Le scelte fatte al posto tuo (passo B)

- **La leva della curva sono i PV, non i danni**: a parità di run vinte i PV lasciano la curva dei
  boss più bassa (sopra). Valgono per miniboss e boss, mai per i membri, e su tutte le forme delle
  creature, come i PV delle Quote.
- **Il nuovo ordine delle Quote** (§8.2): prima le regole che toccano la run (stelle, offerte,
  mercante) e il mana dei miniboss, che pesano poco; poi ninnoli e PV, prima ai miniboss e poi ai
  boss; il mana dei membri alla 9 e il miniboss in più alla 10. Ogni Quota aggiunge una regola agli
  sfidanti o alla run, e nessuna tocca le tue regole fisse.
- **Il livello 3 non c'è più**, né per tutti né per i soli maestri. I maestri al livello 3 da soli
  tolgono metà delle run vinte, e messi alla 10 la portano allo 0,2–0,4% (scale B e D); tutti al
  livello 3 ancora di più, e costano 150–180 ms a duello. Se lo vuoi in fondo, i maestri al
  livello 3 alla 10 sono già misurati: 0,4% dopo la scala B, 0,2% dopo il miniboss in più (D).
- **Tolti i 20 PV della Quota 8**: i PV in più sono 10, per ruolo.
- **Il boss non ha mai 2 mana in più.** Al loro posto, alla 10, c'è il miniboss in più (sopra).
  Per lo stesso motivo l'Alba resta fuori dai ninnoli dei boss: la lista è quella del passo A, e
  i ninnoli si tirano come prima.
- **Alla 10 il mana dei membri conta poco**: i duelli normali quasi spariscono (43 e 48 in 1200
  run), e la 10 vince quanto la scala F alla 9 (1,2%). Lo lascio: la regola resta vera, e la 9 ne
  ha bisogno.
- **Le run del passo A tengono le loro regole.** Una run nata dalla Quota 1 in su porta con sé
  l'ordine delle Quote (`ordineQuote: 2`, `ORDINE_QUOTE` in `quote.ts`); una run senza, nata col
  passo A, si legge e si finisce con le regole di allora (`regoleDellaQuota(q, 1)`), livello 3
  compreso. Alla Quota 0 i due ordini sono uguali e il campo non c'è. Una sonda fuori dal repo ha
  preso run nuove e run a metà (giocate dal giocatore automatico di main, ferme a ogni passo) dalla
  Quota 0 alla 10, salvate da main: valide tutte, 220 run nuove e 293 a metà. Senza l'ordine nella
  run se ne scartavano molte: tutte quelle dalla Quota 4 alla 9, nuove e a metà, e 60 su 113 a metà
  dalla 1 alla 3.
- **Una run della Quota 0 salvata prima** resta valida e non cambia fino alla terza isola. Il duello
  in corso tiene le modifiche con cui è cominciato; i miniboss e i boss della terza isola che
  incontra dopo hanno i 30 PV. Non tiene i suoi numeri di nascita, quindi.
- **Le frasi delle Quote** (`QUOTE`) sono quelle del nuovo ordine: una run del passo A che lo
  schermo mostra con la frase della sua Quota leggerà la regola nuova, non la sua.

### Le misure del passo B

- **I test.** Su main erano 782; adesso 786, in 27 s. Cambiano `scalata-quote.test.ts` (da 18 a
  21: le dieci regole Quota per Quota nel nuovo ordine, i PV della terza isola alla Quota 0, le run
  nate col passo A) e `scalata-run.test.ts` (uno in più, i PV dell'isola sugli sfidanti). Nessuna
  soglia allentata, nessun `.skip`. `tsc` è pulito, e anche la build.
- **L'impronta della Quota 0 in `scalata-quote.test.ts` è cambiata, apposta.** Fissa quattro run
  della Quota 0 giocate per intero, e i PV della terza isola cambiano la Scalata della Quota 0: le
  prime due isole restano duello per duello quelle di main, dalla terza no. L'hash passa da
  `ddf85330…` a `d0e21ac4…`, e la run 24, che vinceva, adesso perde al primo duello della terza
  isola, col miniboss. Il commento del test lo dice.
- **I test mordono.** Ho tolto o cambiato a turno, a mano, 11 comportamenti del passo B: il mana ai
  boss, i PV ai membri, i PV dell'isola ignorati, i PV dell'isola anche ai membri, il controllo dei
  PV dell'isola nel salvataggio, il miniboss in più alla 9, le run senza ordine lette col nuovo,
  l'ordine non scritto nella run nuova, il livello del passo A non applicato, il passo A senza
  livello 3, l'ordine non controllato nel salvataggio. Ogni volta almeno un test è diventato rosso,
  e il codice è tornato com'era; il giro di controllo, senza cambiare niente, è verde.
- **Le impronte** danno gli hash di main, e la guardia del registro (`scalata-duello.test.ts`) è
  verde con lo stesso hash: il duello senza modifiche non cambia, e `src/duello` nemmeno.
  - `impronta.mjs`: 200 duelli `9d1dad2c…`/`dfee2064…`, 1000 `aa1a04fc…`/`3e7ca38f…`.
  - `impronta-rev3.mjs`: 300 duelli seme 424242 `6be1dbd3…`/`14100352…`; 1000 seme 31337
    `ae531d4c…`/`b54f8952…`; 40 al livello 3 pieno seme 99 `ef270eeb…`/`a631b7a9…`.
- **`git diff`.** Contro il punto da cui è partito il ramo (cfdb0ac), `src/dati`, `src/motore`,
  `src/duello`, `src/schermi` e `src/avventura` sono vuoti. Contro main di adesso `src/dati`,
  `src/motore` e `src/duello` sono vuoti; `src/schermi` e `src/avventura` no, ma solo perché main è
  andato avanti col passo C e con la fase 7, che questo ramo non ha. Lo schermo legge le frasi
  delle Quote da `QUOTE`, che resta un elenco di frasi: il nuovo ordine arriva a video da solo.
- **La Quota 0 del codice finale** stampa, sulle due letture, le stesse righe della prova con la
  leva scelta (sopra), numero per numero; cambiano solo i tempi.
- **Le Quote** sono 1200 run del giocatore semplice per Quota e per lettura (`semplice 240
  quota=<n> semi=<0|1>`), cinque misure insieme, quindi i tempi sono un po' più alti di quelli da
  sole (la Quota 0 da sola, due insieme: 13 ms un duello normale, 67–69 ms uno col boss).

### Cosa resta aperto

- **Le Quote, dopo il passo B.** La scala scende dall'8,4–8,9% della Quota 0 all'1,1–1,2% della
  10 (passo B, sopra). Restano due regole deboli per il giocatore automatico: la 7 (due ninnoli al
  boss finale) vale la 6, e alla 10 il mana dei membri della 9 conta poco, perché i duelli normali
  quasi spariscono. Il livello 3 è fuori; se lo vuoi in fondo, le misure sono in «Le scelte fatte
  al posto tuo (passo B)».
- **La curva degli sfidanti**, dalla fase 5. Col passo B la terza isola è dura come la seconda,
  non come la prima: tutte e due restano 15–25 punti più facili della prima, e i miniboss restano
  4–5 punti sotto la banda. Raddrizzarla davvero con le run vinte dall'8% chiede una prima isola
  più facile: passata in quattro run su dieci (0,43³ = 8%) invece che in meno di tre. Porterebbe
  anche i miniboss nella banda, perché due su tre sono lì. Ma la prima isola è anche la Scalata del
  giorno, e il §8.1 vuole che lì gli sfidanti giochino come nell'avventura: è una decisione tua.
  Servirebbe anche una leva nuova nel duello, perché i PV delle Quote si aggiungono soltanto.
  *L'hai decisa l'11/12, ed è il passo D (sotto): la prima isola passa nel 42–43% delle run, coi PV
  in meno a miniboss e boss. La leva nuova nel duello non è servita: `pvInPiuDi` legge già i PV in
  meno.*
- **Il miniboss oltre il sesto** (`mazzoDiverso`) resta senza uso: alla Quota 10 i sei maestri
  sono già tutti sulla mappa, quindi il patto non esce. Se vuoi il patto anche lì, con un maestro
  che torna col mazzo diverso, è una condizione sola in `sorpresaACaso`.
- **Le soglie della Maestria.** Alla Quota 0 il compagno prende 8,2–8,3 punti a run: la cromatica
  arriva alla 37ª run con lo stesso compagno. Alle Quote alte ne prende meno (3,9–4,3 alla 10),
  perché le run finiscono prima. Il messaggio del commit della Maestria dice ancora «una ventina»
  di run: il numero misurato è questo, e il commento di `SOGLIE_MAESTRIA` lo dice. Se 37 run sono
  troppe, si abbassano le soglie.
- **La Scalata del giorno.**
  - Il premio della prima vittoria (50 Conchiglie) è da tarare con il resto dell'economia.
  - Il giorno viene dall'orologio di chi gioca, come per le sfide del giorno: chi lo sposta in
    avanti trova un giorno nuovo, col suo premio. Vale già per le sfide, e qui non l'ho chiuso.
  - Il mazzo dipende dalla collezione, quindi due giocatori non giocano la stessa run, e il
    record non si confronta fra giocatori. Se un giorno servirà una classifica, anche il mazzo
    dovrà venire dalla data.
  - Con un solo mazzo iniziale, il compagno del giorno è in prestito circa due giorni su tre.
- **Lo schermo, dopo il passo C** (sotto, «Passo C: Quote, diario, Maestria e Scalata del giorno a
  video»).
  - Le immagini. Le tre cornici e il dorso del livello 4 adesso sono disegnati in CSS; i diciotto
    dorsi `maestria-<base>` restano da fare. Dorso e titolo si vedono solo nell'album e nel
    riepilogo: come retro del mazzo nel duello, o accanto al nome, non ci sono ancora.
  - La Scalata del giorno mostra solo oggi: niente archivio dei giorni passati. Il motore non li
    tiene (il primo tentativo di un giorno nuovo azzera tutto), quindi andrebbe fatto prima lì.
  - Il tentativo di un giorno prima, finché è aperto, viene prima di quello di oggi: è la regola
    del passo A. Lo schermo lo dice sull'entrata e sulla mappa; per lasciarlo si passa dalla mappa,
    con «Lascia il tentativo».
  - Il test del trascinamento in `duello-vista.test.ts` (3,1 s da solo) superava i 5 s di Vitest
    con la macchina carica. Adesso ha un tempo limite suo, 20 s, come gli altri test lunghi del
    file. Nello stesso giro `scalata-schermo.test.ts` non legge più i disegni della cartella
    `asset/`: con un disegno della Borraccia lì, la carta diventava un'immagine senza testo e il
    test falliva solo su quel computer.

### Passo C: Quote, diario, Maestria e Scalata del giorno a video

*Il passo C della fase 6, del 10/12/2026: lo schermo di quello che il passo A ha messo nel motore.
Il motore non cambia: `git diff main` su `src/dati`, `src/motore`, `src/duello`, `src/carte`,
`src/scalata`, `src/avventura` e `src/schermi/regioni.ts` è vuoto. Le frasi delle Quote, le soglie
e i premi si leggono dai dati, quindi la taratura del passo B arriva a video da sola. Il duello
dell'avventura è identico, pixel per pixel.*

**Dove sta.**

- `src/schermi/scalata.ts`: le viste nuove (l'entrata, il diario, la pagina del giorno) e quelle
  di prima, che adesso sanno della Quota e del giorno.
- `src/schermi/scalata-calcoli.ts`: i conti, senza DOM, coi loro test in
  `test/scalata-schermo-fase6.test.ts`.
- `src/schermi/duello.ts` e `duello-fogli.ts`: la Quota e il giorno nel duello della run.
- `src/schermi/album.ts`, `collezione-comune.ts` e `collezione.css`: la Maestria nell'album. Il
  foglio delle forme ha un campo nuovo, `extra`; chi non lo passa (l'editor) vede il foglio di
  sempre.
- `scalata.css` e `duello.css`: la veste. Nessuna immagine nuova.

**Cosa si vede.**

- **La scelta della Quota.** Sopra la scelta del compagno c'è la fila delle Quote, dalla 0 alla
  10. Quelle aperte si scelgono, e si parte dalla più alta; le altre sono spente, col lucchetto.
  Sotto ci sono le regole della Quota scelta (`regoleInParole`) e quale vittoria apre la prossima
  (`quotaApertaDopo`). La conferma del compagno dice anche la Quota.
- **La Quota sulla mappa e nel duello.** Sulla mappa sta accanto alle isole, e nel pannello con le
  sue regole. Nel duello sta nel titolo dello sfidante, solo sopra la 0, e nell'elenco dei
  ninnoli (il tasto ◆ e la pausa).
- **Il riepilogo.** Oltre a quello di prima, dice:
  - «Si apre la Quota N!», con la sua regola, se la vittoria ne ha aperta una;
  - le basi salite di Maestria: la carta piccola, il livello di prima e di adesso, i premi presi;
  - il record nuovo del diario del compagno, col valore di prima.

  Lo dice anche la run abbandonata, dalla mappa o dalla pausa. Il riepilogo di una vittoria chiama
  `riscuotiScalata` solo per vedere cosa succederà: la funzione è pura, e il salvataggio vero
  resta al tasto «Ritira». L'abbandono passa da `abbandonaConRiepilogo`, che confronta la partita
  prima e dopo.
- **L'entrata.** Il riquadro della Scalata, nella scelta della regione, apre un'entrata con tre
  voci: la Scalata, la Scalata del giorno e il diario. Ogni voce dice il suo stato (da cominciare,
  in corso, da ritirare), e il cursore parte da una run da riprendere.
- **Il diario.** Una pagina per compagno, nell'ordine dell'album: la Quota più alta, la run più
  veloce (turni e Quota), il colpo più forte, i KO e il livello di Maestria. Ogni pagina è un
  pulsante, così le frecce la raggiungono anche sul telefono, e apre la carta in grande con le sue
  righe. Se il diario è vuoto lo dice, e dice quando si scrive.
- **La Maestria nell'album.** Nella griglia, una base con dei punti ha la cornice del suo metallo
  (bronzo dal livello 1, argento dal 3, oro con un alone al 5), e sotto «Maestria N» con una
  barretta verso il livello dopo. Aprendo la base, il foglio delle forme ha in cima un riquadro:
  livello e punti, la barra, il titolo, i premi presi, il dorso del livello 4, e quanti punti
  mancano al livello dopo, con i suoi premi.
- **La Scalata del giorno.** Dall'entrata si apre la sua pagina:
  - il compagno di oggi in grande, col nastro «in prestito» se non è nella tua collezione;
  - i tentativi di oggi e il record;
  - il premio della prima vittoria, o che l'hai già preso;
  - chi prende Maestria: solo il primo tentativo, e mai il compagno in prestito;
  - «Comincia il tentativo N».

  Il tentativo è una run di un'isola sola, con le schermate di sempre: mazzo, mappa, offerte,
  mercante, sorprese, duello, pausa. Cambiano le parole. La mappa si chiama «La Scalata del
  giorno» e non ha la fila delle isole, lo sfidante è «Ruolo · Scalata del giorno», e al posto di
  «Abbandona la run» c'è «Lascia il tentativo». Il riepilogo dice com'è finito il tentativo, i
  duelli vinti e i turni, se il record è nuovo o resta, se arrivano le 50 Conchiglie della prima
  vittoria, e perché la Maestria non sale. Poi si torna alla pagina del giorno.
  - Se è ancora aperto il tentativo di un giorno prima, l'entrata lo dice («Il tentativo di ieri è
    ancora aperto: finiscilo, poi tocca alla Scalata di oggi.») e la mappa lo ripete in un avviso.
  - Senza una run normale, il riquadro nella scelta della regione racconta la run del giorno.
- **I comandi** sono quelli del resto della Scalata: frecce, A, B (Esc vale B), mouse e dito, a
  390 e a 1280 px.

**Come si naviga.** `vai("scalata")` è l'entrata. `vai("scalata", { posto: "normale" })` e
`{ posto: "giorno" }` sono le due run, `{ pagina: "diario" }` il diario. Il posto viaggia fino al
duello e torna indietro (`runDelPosto`, `salvaNelPosto`): da una pagina del giorno la run normale
non si tocca mai. `regioni.ts` non cambia: chiama ancora `vai("scalata")`.

**I commit** sono cinque, uno per pezzo, sul ramo `fase6-c`, più quello di questo capitolo:
- `835e75c`: la scelta della Quota, e la Quota sulla mappa e nel duello;
- `fdcee59`: il riepilogo, con la Quota nuova, la Maestria e il diario;
- `2c604fe`: l'entrata e il diario;
- `f80c370`: la Maestria nell'album;
- `6a1bbcf`: la Scalata del giorno.

### Le scelte fatte al posto tuo (passo C)

- **La Quota di partenza è la più alta aperta.** Chi ha aperto una Quota di solito vuole giocarla.
- **Le Quote chiuse si vedono**, spente e col lucchetto, così si capisce fin dove si arriva.
- **Nel duello la Quota si vede solo sopra la 0.** Alla Quota 0 il duello della run resta quello
  della fase 5. Nel pannello della mappa, la Quota 0 ha una riga sola.
- **I KO non sono un record.** Si contano e basta, e stanno nella pagina del diario.
- **La prima run vinta con un compagno ha una riga sua** nel riepilogo («La prima run vinta con
  questo compagno: Quota N, T turni.»), invece di tre record nuovi senza un valore di prima.
- **Le Conchiglie della Maestria** (la cromatica che avevi già) stanno nella riga dei premi.
- **Un'entrata con tre voci**, invece di tre riquadri nella scelta della regione. Lì la Scalata
  resta una voce sola, e `regioni.ts` non cambia.
- **B, «Indietro», «Esci» del duello e «Ritira» tornano all'entrata**, non più alla scelta della
  regione come nella fase 5: con tre voci, l'entrata è il posto da cui si riparte. Dall'entrata, B
  torna alla scelta della regione.
- **Il diario mostra anche il livello di Maestria** del compagno, accanto ai suoi record.
- **Nell'album, cornice e numero solo per le basi con punti.** Il riquadro nel foglio delle forme
  compare se la base ha punti, o se è tua e la Scalata è aperta: prima della Scalata un «livello
  0» non direbbe niente.
- **La cromatica del livello 5 si scrive «o 150 Conchiglie se l'avevi già».** Dai punti non si
  sa com'è arrivata; lo dice il riepilogo della run in cui è arrivata.
- **Il dorso del livello 4 è disegnato in CSS**, finché non c'è l'immagine.
- **Il compagno in prestito ha un nastro sulla carta**, di traverso sull'angolo del disegno.
- **Il riepilogo del giorno torna alla pagina del giorno**, dove si vede subito il record e si
  riprova.
- **«Lascia il tentativo»** invece di «Abbandona la run»: lasciare non chiude niente, conta come
  un tentativo.
- **Lo sfidante dice «Scalata del giorno»** invece di «isola 1»: l'isola è una sola.
- **Il tasto alla fine** è «Ritira le Conchiglie» se arrivano, «Chiudi il tentativo» se no: la
  busta non c'è.
- **Le date si scrivono in parole**: «di oggi», «di ieri», «del primo dicembre», «dell'8
  dicembre», e l'anno solo se è un altro.
- **Il tentativo di un giorno prima si dice due volte**, sull'entrata e sulla mappa.
- **Senza una run normale, il riquadro della regione racconta la run del giorno**, così un
  tentativo a metà non resta nascosto.
- **Senza duelli vinti il riepilogo dice «Nessun duello vinto.»**, e con uno solo «Un duello
  vinto, in T turni.».

### Le misure del passo C

- **I test.** Sono 803, erano 782 su main: 21 nuovi in `test/scalata-schermo-fase6.test.ts`
  (Quote, riepilogo, entrata e diario, Maestria nell'album, Scalata del giorno). Il giro intero ci
  mette 40–57 s, con la macchina carica. Nessuna soglia allentata, nessun `.skip`. `tsc` è pulito,
  e anche la build.
  - In 2 giri su 5 il giro intero ha avuto un test rosso per tempo scaduto. Quello che ho
    guardato è il trascinamento di `duello-vista.test.ts` (5,07 s contro un limite di 5): da solo
    ci mette 3,1 s, e né il test né il codice che prova sono toccati dal passo C.
- **Le impronte** danno gli hash di main. `impronta-rev3.mjs`: 300 duelli seme 424242
  `6be1dbd3…`/`14100352…`; 1000 seme 31337 `ae531d4c…`/`b54f8952…`; 40 al livello 3 pieno seme
  99 `ef270eeb…`/`a631b7a9…`.
- **Il duello dell'avventura, prima e dopo.** Le foto a 1280 e a 390 con gli schermi di main e del
  ramo sono uguali pixel per pixel: il duello, il menu di una carta e la pausa. Sono uguali anche
  i numeri letti dalla pagina.
- **A video**, con Playwright a 1280 e a 390, 41 foto per larghezza: la scelta della Quota, la
  mappa e il duello con la Quota, i riepiloghi (Quota nuova e Maestria, abbandono), l'entrata, il
  diario vuoto e pieno, l'album alla Maestria 0, 1, 3 e 5, la Scalata del giorno prima e dopo una
  vittoria col compagno in prestito, un tentativo lasciato, il tentativo di ieri. Nessun errore in
  console.

### Le decisioni dell'11/12/2026 (dopo il passo B)

- **La curva: la prima isola diventa più facile.** Va passata in circa quattro run su dieci
  invece che in meno di tre, così la difficoltà sale isola dopo isola e i miniboss rientrano
  nella loro fascia. Le run vinte restano fra l'8 e il 12%. Diventa più facile anche la Scalata
  del giorno, che è un'isola come la prima: va bene, e va misurata. È il passo D.
- **La Maestria resta com'è:** la cromatica di un compagno alla 37ª run circa, settimane e non
  una sera. `SOGLIE_MAESTRIA` non cambia.
- **Il premio della Scalata del giorno** (50 Conchiglie alla prima vittoria) resta provvisorio:
  si tara col resto delle ricompense.

### Passo D: la prima isola più facile

*Il passo D della fase 6, dell'11/12/2026, dalla tua decisione qui sopra. **La prima isola si
passa nel 42–43% delle run invece che nel 27–28%, e la curva entra**: dalla seconda isola i
miniboss si vincono 2–7 punti meno che sulla prima, i boss quanto sulla prima, e nessuna isola è
più facile della prima oltre il rumore. Le run vinte restano al 9,3–9,6% e i miniboss rientrano
nella loro banda. La leva sono i PV dell'isola del passo B, che adesso possono essere anche in
meno: sulla prima isola 30 in meno ai miniboss e 20 ai boss, poi 20 e 10 in più sulla seconda e 50
e 40 sulla terza. Mazzi, livello e piano degli sfidanti non cambiano, e i membri non hanno PV né in
più né in meno. La scala delle Quote scende fino all'1,3–1,5% della 10, ma per il giocatore
automatico la 3 vale la 2 (sotto). La Scalata del giorno passa dal 26 al 39% di run vinte.
`src/duello` non è toccato, e nemmeno `src/dati`, `src/motore`, `src/avventura` e `src/schermi`. Le
run salvate restano valide.*

**In breve.**

- **La prima isola: dentro.** La passano 41,9 e 43,1 run su cento nelle due letture (`semi=0` e
  `semi=1`), 43,0 e 43,8 in altre due (`semi=2` e `semi=3`). Col passo B erano 27,2 e 27,7. Lo
  script adesso lo stampa: «le isole passate, sulle run che ci arrivano».
- **La curva: entra.** Contro la prima isola, i miniboss della seconda si vincono 6–7 punti meno e
  quelli della terza 2–4 meno; i boss della seconda e della terza stanno fra −0,5 e +2,2 punti,
  dentro un rumore di 6–8. Col passo B erano 15–25 punti più facili.
- **Le soglie della Quota 0 tengono tutte**, e i miniboss non sono più FUORI: 72,5 e 72,7%.
- **La scala delle Quote: scende, tranne alla 3.** Dalla Quota 0 alla 10 le run vinte vanno dal
  9,3–9,6% all'1,3–1,5%, e la 6 sta al 3,4–3,7%. La 3 (1 fra 2 dopo i duelli normali) vince quanto
  la 2, anzi mezzo punto di più su quattro letture: per il giocatore automatico quella regola non
  conta, ed era già così col passo B. Non ho ritoccato le Quote: il perché è sotto.
- **La Scalata del giorno** vince il 38,8% delle run invece del 25,8%.
- **Il tempo.** Un duello costa meno di prima (col boss 83–88 ms invece di 99–103), ma la misura
  della Quota 0 gioca il 16–17% di duelli in più, perché le run arrivano più avanti: ci mette il
  5–8% in più, 163–171 s invece di 155–159.
- **Le run salvate** restano valide. Una run a metà trova i PV nuovi dal prossimo miniboss o boss:
  i suoi numeri cambiano, in meglio sulla prima isola e in peggio dopo.

### La leva e la curva (passo D)

**La leva.** È `PV_PER_ISOLA` in `numeri.ts`, la stessa del passo B: un numero per ruolo e per
isola, che adesso può essere negativo. Vale su ogni creatura dello sfidante, in tutte le sue forme.

| PV su ogni creatura | Isola 1 | Isola 2 | Isola 3 |
|---|---|---|---|
| Membri | 0 | 0 | 0 |
| Miniboss | −30 | +20 | +50 |
| Boss | −20 | +10 | +40 |
| Miniboss e boss, col passo B | 0 | 0 | +30 |

- **Come funziona.** Come col passo B: lo sfidante porta il numero nel campo `pv`,
  `modificheSfidante` lo somma ai PV della Quota, e il duello lo legge da `pvInPiuDi`, che i numeri
  negativi li sapeva già leggere. In `src/duello` non cambia niente. Alla Quota 6 il miniboss della
  prima isola ha 10 − 30, cioè 20 PV in meno; l'azzardo sposta i PV di un'isola, come il rinforzo.
- **Quanti PV in meno, al più.** La creatura più debole del gioco ne ha 50 (una base): coi 30 in
  meno ne ha 20. `pvDellIsolaValidi` in `sfidanti.ts` vuole un intero diverso da 0, e mai tanti PV
  in meno da lasciare a una creatura 10 PV o meno. Il motivo: evolvendo o regredendo, il duello
  lascia a una creatura al più i suoi PV meno 10 («mai KO cambiando forma», `duello/regole.ts`), e
  sotto quel bordo il conto diventerebbe un danno negativo. Oggi il limite è −39. `runValida` lo
  usa per lo sfidante salvato con la run, e accetta ancora quelli senza PV (dalla fase 5) e quelli
  coi 30 del passo B. Il limite guarda il gioco intero e non il mazzo dello sfidante: una carta
  che entra in un mazzo dopo non deve rendere invalida una run salvata.
- **Perché miniboss e boss hanno numeri diversi.** Le loro bande sono due, 70–85% e 55–75%. Con 30
  in meno anche ai boss, la prima isola passava nel 45–48% delle run, sopra il 38–45%, e i boss
  arrivavano al 73–76%, fuori dalla banda in due misure su quattro. Con 20 in meno anche ai
  miniboss, i miniboss restavano al 69% in una lettura su due.
- **Perché i membri restano a 0.** I duelli normali delle isole 2–3 si vincono al 92–94%, poco
  sopra la soglia del 90%. Coi PV in meno ai membri della prima isola, le run vinte salivano al
  12,7% e i boss della seconda e della terza isola restavano più facili della prima oltre il rumore.
- **Perché i PV e non i mazzi.** Tre carte in meno nei mazzi di miniboss e boss della prima isola
  portano la prima isola al 33,8%, e la seconda e la terza restano 7–16 punti più facili, oltre il
  rumore. I PV si dosano 10 alla volta, e pesano uguale su ogni sfidante.

**La Quota 0, prima e dopo.** Due letture per parte, sugli stessi semi. «Passo B» è main.

| | passo B, semi=0 | passo B, semi=1 | passo D, semi=0 | passo D, semi=1 |
|---|---|---|---|---|
| Run vinte | 8,4% (101) | 8,9% (107) | 9,6% (115) | 9,3% (111) |
| Isole passate, 1ª / 2ª / 3ª | 27,2 / 54,0 / 57,4 | 27,7 / 53,6 / 60,1 | 41,9 / 46,3 / 49,4 | 43,1 / 44,9 / 47,8 |
| Normali, isola 1 (senza soglia) | 80,0% | 81,9% | 80,0% | 82,1% |
| Normali, isole 2–3 (almeno 90%) | 95,1% | 92,4% | 93,8% | 92,7% |
| Miniboss (70–85%) | 66,1%, FUORI | 65,0%, FUORI | 72,5% | 72,7% |
| Miniboss, isola 1 / 2 / 3 | 60,8 / 76,0 / 76,3 | 59,4 / 75,2 / 77,3 | 74,9 / 67,7 / 72,6 | 75,1 / 68,7 / 71,6 |
| Boss (55–75%) | 64,1% | 65,8% | 71,6% | 70,8% |
| Boss, isola 1 / 2 / 3 | 56,6 / 74,3 / 79,5 | 57,6 / 77,1 / 82,3 | 70,8 / 73,0 / 71,9 | 70,8 / 70,3 / 72,1 |
| Curva dei miniboss, isola 2 / 3 | +15,2 / +15,5 | +15,8 / +17,9 | −7,2 / −2,3 | −6,4 / −3,5 |
| Curva dei boss, isola 2 / 3 | +17,7 / +22,9 | +19,4 / +24,7 | +2,2 / +1,0 | −0,5 / +1,3 |
| Mazzo vuoto (al più 10%) | 3 su 4016 | 4 su 4048 | 3 su 4646 | 2 su 4731 |
| Maestria del compagno | 8,2 a run | 8,3 | 9,8 | 10,0 |

La curva è quanto si vince in più che sulla prima isola, in punti: col segno meno l'isola è più
dura. Il margine al 95% è di 5–6 punti sulla seconda isola e 6–8 sulla terza. Le isole passate
sono contate sulle run che ci arrivano.

Due letture in più del codice finale, `semi=2` e `semi=3`: run vinte 8,8 e 8,1%, prima isola 43,0
e 43,8%, normali delle isole 2–3 92,6 e 92,9%, miniboss 72,8 e 70,9%, boss 71,2 e 71,9%. La curva
dei miniboss −6,1 / −10,9 e −8,4 / −5,8, quella dei boss +1,8 / −0,8 e −1,3 / −8,7: anche lì
nessuna isola più facile della prima. Sulle quattro letture le run vinte sono l'8,9% (428 su 4800).

**Cosa dice la curva.**

- **I miniboss** sono più duri dopo la prima isola: la seconda è la più dura, 6–7 punti meno della
  prima, al bordo del rumore; la terza sta in mezzo.
- **I boss** si vincono uguali sulle tre isole, al 70–73%, entro 2 punti.
- **Le isole intere.** Chi arriva alla seconda isola la passa nel 45–46% dei casi, chi arriva alla
  terza nel 48–49%: poco più della prima. Non è la curva che torna indietro: sulla prima isola i
  duelli normali si vincono all'80%, dopo al 93%, e i membri non hanno PV dell'isola.
- **Le run vinte** salgono di poco: 4–14 run in più su 1200.

### Provato e scartato (passo D)

Ogni leva è una misura da 1200 run del giocatore semplice; dove ci sono due numeri, sono le due
letture (`semi=0` / `semi=1`). «Oltre il rumore» vuol dire un'isola dopo la prima più facile della
prima di più del margine al 95%.

| PV su ogni creatura, isola 1 / 2 / 3 | Run vinte | Prima isola | Perché no |
|---|---|---|---|
| miniboss e boss −10 / 0 / +30 | 10,2% | 31,8% | la prima isola resta dura; la seconda e la terza 12–18 punti più facili, oltre il rumore |
| miniboss e boss −20 / 0 / +30 | 11,1 / 12,0% | 39,1 / 38,4% | in `semi=1` i miniboss della seconda e della terza isola 11 punti più facili, oltre il rumore |
| miniboss e boss −30 / 0 / +30 | 13,1% | 45,4% | run vinte sopra il 12% e boss al 76,0%: due soglie FUORI |
| membri −20, miniboss e boss −20 / 0 / +30 | 12,7% | 42,4% | run vinte sopra il 12%; boss della seconda e della terza isola 7 e 10 punti più facili, miniboss della terza 6, oltre il rumore |
| tre carte in meno nei mazzi di miniboss e boss della prima isola | 10,8% | 33,8% | prima isola dura; la seconda e la terza 7–16 punti più facili, oltre il rumore |
| miniboss e boss −20 / +10 / +30 | 10,5 / 9,2% | 39,1 / 38,4% | `semi=0`: miniboss della terza isola +10,0, oltre il rumore; `semi=1`: miniboss al 69,0%, FUORI |
| miniboss e boss −20 / +10 / +40 | 9,8 / 8,3% | 39,1 / 38,4% | `semi=0`: miniboss della terza isola +8,7, oltre il rumore; `semi=1`: miniboss al 68,9%, FUORI |
| miniboss e boss −20 / 0 / +40 | 10,3% | 39,1% | dentro in `semi=0`; non l'ho rifatta, perché la sua seconda isola è quella di −20 / 0 / +30, oltre il rumore in `semi=1` |
| miniboss e boss −30 / +10 / +40 | 10,3 / 11,7% | 45,4 / 47,6% | prima isola sopra il 45%; boss al 75,1%, FUORI in `semi=1` |
| miniboss e boss −30 / +20 / +40 | 9,1% | 45,4% | prima isola sopra il 45%, e i boss della prima isola al 76,8% |
| miniboss −30 / +10 / +40, boss −20 / +10 / +40 | 10,4 / 10,3% | 41,9 / 43,1% | tutto dentro, ma la curva è piatta: nessuna isola più dura della prima (miniboss −3 / +3) |
| miniboss −30 / +10 / +40, boss −20 / +10 / +30 | 11,3 / 11,0% | 41,9 / 43,1% | come la riga sopra, e i boss della terza isola 5–6 punti più facili |
| miniboss −30 / +20 / +40, boss −20 / +10 / +40 | 9,8 / 9,2% | 41,9 / 43,1% | la seconda isola è dura (miniboss −7 / −6), ma la terza torna facile come la prima (+2,3 / −1,9) |
| miniboss −30 / +10 / +30, boss −20 / +10 / +40 | 10,6 / 10,8% | 41,9 / 43,1% | curva piatta, miniboss della terza +4,5 in `semi=0` |
| **miniboss −30 / +20 / +50, boss −20 / +10 / +40 (la scelta)** | **9,6 / 9,3%** | **41,9 / 43,1%** | |
| miniboss come la scelta, boss −20 / +20 / +50 | 8,7 / 8,3% | 41,9 / 43,1% | anche i boss crescono (−3 / −7 sulla seconda isola), ma le run vinte stanno a 0,3–0,7 punti dall'8% |
| miniboss −30 / +20 / +60, boss −20 / +10 / +50 | 7,8 / 8,3% | 41,9 / 43,1% | la difficoltà cresce su tutte e due le isole dopo la prima, ma le run vinte vanno sotto l'8% |

- **Le leve che toccano tutti e due i ruoli allo stesso modo** non trovano un punto buono: o la
  prima isola resta sotto il 38%, o la seconda e la terza sono più facili oltre il rumore, o i boss
  escono dalla loro banda.
- **Con 30 in meno ai miniboss e 20 ai boss** la prima isola sta al 41,9 e al 43,1%, in mezzo alla
  banda che chiedevi. Lì ho provato sette combinazioni per la seconda e la terza isola.
- **La scelta** è l'unica, fra quelle con le run vinte sopra il 9% in tutte e due le letture, in cui
  i miniboss sono più duri della prima sia sulla seconda sia sulla terza isola; i boss restano
  uguali. Quella con la terza isola a +40 vince lo stesso numero di run, ma la terza isola torna
  facile come la prima. Far crescere anche i boss costa circa un punto di run vinte, e le porta a
  un passo dall'8% o sotto.

### La scala delle Quote (passo D)

| Quota | La regola | Passo B, `semi=0` | Passo B, `semi=1` | Passo D, `semi=0` | Passo D, `semi=1` |
|---|---|---|---|---|---|
| 0 | — | 8,4% | 8,9% | 9,6% | 9,3% |
| 1 | i veterani a 2 stelle | 7,4% | 8,3% | 8,3% | 8,6% |
| 2 | i miniboss con 2 mana | 6,8% | 8,1% | 7,5% | 6,7% |
| 3 | 1 fra 2 dopo i duelli normali | 6,2% | 6,9% | 8,7% | 7,4% |
| 4 | un ninnolo a ogni boss | 4,8% | 5,3% | 4,5% | 5,2% |
| 5 | il mercante costa la metà in più | 3,8% | 3,8% | 4,1% | 4,0% |
| 6 | 10 PV ai miniboss | 3,0% | 3,2% | 3,4% | 3,7% |
| 7 | due ninnoli al boss finale | 3,2% | 3,1% | 2,9% | 3,3% |
| 8 | 10 PV anche ai boss | 2,1% | 2,1% | 2,1% | 2,5% |
| 9 | 2 mana anche ai membri | 1,7% | 2,0% | 1,8% | 2,4% |
| 10 | un miniboss in più su ogni isola | 1,2% | 1,1% | 1,3% | 1,5% |

1200 run del giocatore semplice per Quota e per lettura, col codice di questo commit; il passo B
sono le misure del suo commit (sopra). Ordine e numeri delle Quote non cambiano.

- **Scende a ogni Quota, tranne alla 3.** Sommando le due letture, 2400 run per Quota, le run vinte
  sono 226, 203, 170, 193, 116, 97, 85, 75, 55, 51 e 33. Dalle Quote 0–4 ho fatto altre due letture
  (`semi=2` e `semi=3`): su 4800 run sono 428, 375, 333, 361 e 242, cioè 8,9, 7,8, 6,9, 7,5 e 5,0%.
  La 3 vince 0,6 punti più della 2, dentro un rumore di un punto.
- **Perché la 3 non scende.** Dare 1 fra 2 invece di 1 fra 3 dopo i duelli normali non toglie
  niente al giocatore automatico: col passo B la regola da sola, sopra la Quota 0, dava 8,5% contro
  8,4% (sopra, «Come ci sono arrivato»). Col passo B le due letture scendevano di 0,6 e 1,2 punti:
  rumore anche quello. Non viene dal passo D, che tocca miniboss e boss e non le offerte.
- **Perché non l'ho ritoccata.** Un numero da toccare non c'è: 1 fra 1 non è più una scelta.
  Cambiare l'ordine sposta il gradino piatto e non lo toglie, perché ogni ordine ha questa regola
  da qualche parte; e chiederebbe un terzo ordine per le run salvate (`ordineQuote`). Una persona
  sceglie meglio del giocatore semplice, e la terza offerta per lei conta di più: non l'ho misurato.
- **Il gradino della 4.** Dalla 3 alla 4 si perdono 2,5 punti (quattro letture), ma dalla 2 alla 4
  1,9: col passo B, dalla 2 alla 4, erano 2,4. Il salto è quello di prima, solo che cade tutto sulla
  4, perché la 3 non scende.
- **Il riferimento.** Quota 6 al 3,4 e al 3,7% (il riferimento è 3–4%), Quota 10 all'1,3 e
  all'1,5% (meno di una su 50, il §9). La Quota 3 sta al 7,5% sulle quattro letture (8,7, 7,4, 7,2
  e 6,8%), poco sopra il 6–7% del passo B: la Quota 0 è più alta di un punto, e la 3 vale la 2.
- **Il resto, Quota per Quota** (`semi=0`): i miniboss scendono dal 72,5% al 62% circa (dalla 6),
  i boss dal 71,6% al 55% (alla 8 e alla 9). I normali delle isole 2–3 restano dal 90% in su fino
  alla 8 in tutte e due le letture (alla 9 89,3–89,4%; alla 10 sono pochi). Il mazzo vuoto resta
  sotto lo 0,2%, il duello più lungo al 21°–23° turno. La Maestria del compagno va da 9,8–10,0 punti
  a run alla Quota 0 a 9,4–9,6 alla 3 e 5,8 alla 10.
- **La curva alle Quote alte.** Alla Quota 10 i miniboss sono due per isola, e quelli della seconda
  isola si vincono 4,9 e 6,1 punti più di quelli della prima (oltre il rumore in una lettura). La
  curva è un obiettivo della Quota 0, e lì tiene; alla 10 la riporto e basta.

### La Scalata del giorno (passo D)

È la prima isola sola, quindi prende la leva della prima isola. Una sonda fuori dal repo: 365
giorni dal 01/12/2026, tre tentativi al giorno, il giocatore semplice e l'album dei tre mazzi
iniziali (nessun prestito). Il seme dei duelli di ogni tentativo viene dal giorno e dal numero del
tentativo, quindi prima e dopo giocano gli stessi duelli.

| | Passo B (main) | Passo D |
|---|---|---|
| Run vinte | 25,8% (283 su 1095) | 38,8% (425 su 1095) |
| Duelli normali | 77,7% | 77,6% |
| Miniboss | 57,9% | 74,5% |
| Boss | 59,0% | 68,8% |
| Duelli a run | 2,27 | 2,40 |
| Punti di Maestria del compagno a run | 5,3 | 6,0 |

Il passo A, col primo tentativo soltanto, aveva misurato il 25,5%. Adesso la Scalata del giorno si
vince in quattro tentativi su dieci. La Maestria conta solo il primo tentativo di un giorno: la riga
dice i punti di ogni tentativo, per confronto.

### Le scelte fatte al posto tuo (passo D)

- **La leva sono i PV, anche sulla prima isola.** I mazzi e il livello degli sfidanti restano
  quelli dell'avventura, il piano dell'IA pure. Sulla prima isola miniboss e boss giocano le carte
  di sempre, con meno PV.
- **Miniboss e boss hanno numeri diversi**, perché hanno bande diverse (sopra).
- **I membri non hanno PV dell'isola**, né in più né in meno.
- **Sulle isole 2 e 3 i PV salgono di più che col passo B**: 20 e 50 ai miniboss, 10 e 40 ai boss,
  invece di 0 e 30. Con 0 e 30, e la prima isola più facile, o le run vinte andavano oltre il 12%
  (30 in meno a tutti e due i ruoli), o i miniboss della seconda e della terza isola restavano 11
  punti più facili della prima, oltre il rumore (20 in meno, `semi=1`).
- **Fra le combinazioni che tengono tutto, quella con la curva che sale**, anche se le run vinte
  scendono di un punto rispetto alla curva piatta (9,3–9,6% invece di 10,3–10,4%).
- **Il limite dei PV in meno è nel codice** (`pvDellIsolaValidi`): mai una creatura a 10 PV o meno.
  Si calcola dalle carte del gioco, e oggi vale −39.
- **Le Quote non cambiano**, né l'ordine né i numeri (sopra, «Perché non l'ho ritoccata»).
- **`SOGLIE_MAESTRIA` non cambia**, come hai deciso. Ma con la prima isola più facile il compagno
  prende 9,8–10,0 punti a run invece di 8,2–8,3: la cromatica arriva alla 30ª–31ª run, non più alla
  37ª. Il commento in `numeri.ts` lo dice.
- **Lo script stampa le isole passate**, ognuna sulle run che ci arrivano, senza FUORI: la banda del
  38–45% è un obiettivo di questo passo, non una soglia del §9.
- **Le run salvate.** Il duello in corso tiene le modifiche con cui è cominciato. Una run a metà,
  anche della Scalata del giorno, incontra i PV nuovi dal prossimo miniboss o boss: più facili sulla
  prima isola, più duri sulla seconda e sulla terza. Come col passo B, una run non tiene i suoi
  numeri di nascita. Uno sfidante salvato senza PV, o coi 30 del passo B, resta valido.

### Le misure del passo D

- **I test.** Su main erano 825; adesso 826, in 35 s. Uno in più in `scalata-run.test.ts` (il
  limite dei PV in meno); `scalata-quote.test.ts` ne ha sempre 21, con le attese nuove. Nessuna
  soglia allentata, nessun `.skip` né `.only`. `tsc` è pulito, e anche la build.
- **L'impronta della Quota 0 in `scalata-quote.test.ts` è cambiata, apposta.** Fissa quattro run
  della Quota 0 giocate per intero, e i PV dell'isola cambiano la Scalata della Quota 0 dalla prima
  isola. Le quattro run vincono e perdono gli stessi duelli di prima, ma nove duelli con miniboss e
  boss, sparsi sulle tre isole, finiscono in altri turni. L'hash passa da `d0e21ac4…` a
  `108bec69…`. Il commento del test lo dice.
- **I test nuovi o cambiati.** In `scalata-run.test.ts`: la forma di `PV_PER_ISOLA` (membri a 0,
  prima isola in meno, poi in più e mai in calo) e lo sfidante di ogni isola; il limite dei PV in
  meno (valido fino a −39, non da −40; 0, numeri con la virgola e testo rifiutati) e ogni forma di
  ogni miniboss e boss della prima isola sopra i 10 PV. In `scalata-quote.test.ts`: i PV di ogni
  isola alla Quota 0, sul tavolo del duello (`pvMassimi` e `pvRimasti`) e nel salvataggio; le Quote
  6 e 8 e le run del passo A coi PV della prima isola.
- **I test mordono.** Una sonda fuori dal repo ha cambiato a turno nove comportamenti del passo D:
  i PV dell'isola solo positivi (la regola del passo B), il limite spostato di uno, i miniboss o i
  boss senza PV in meno sulla prima isola, i PV in meno anche ai membri, i PV che calano sulla
  terza isola, lo sfidante che non porta i PV negativi, il duello che li ignora, la run salvata che
  non li controlla. Ogni volta da 1 a 11 test sono diventati rossi, e il file è tornato com'era; il
  giro di controllo, senza cambiare niente, è verde.
- **Le impronte del duello** non servono: `src/duello` non è toccato. La guardia del registro
  (`scalata-duello.test.ts`) è verde con lo stesso hash.
- **`git diff main`** su `src/dati`, `src/motore`, `src/duello`, `src/avventura` e `src/schermi` è
  vuoto. Il ramo parte da main (`5830742`), che non si è mosso. `git diff --check` è pulito, e i
  file toccati restano tutti con le righe CRLF.
- **La Quota 0 del codice finale** stampa, sulle due letture, le stesse righe della prova con la
  leva scelta, numero per numero; cambiano solo i tempi.
- **Il tempo.** La Quota 0 di prima e di adesso, due misure insieme sulla stessa macchina, due
  volte (`semi=0` e `semi=1`). Un duello normale: 20 e 19 ms prima, 19 e 18 adesso; uno col
  miniboss: 19 prima, 17 e 16 adesso; uno col boss: 99 e 103 prima, 83 e 88 adesso. Sulla prima
  isola miniboss e boss hanno meno PV, e i loro duelli finiscono prima. La misura intera invece ci
  mette 163 e 171 s invece di 155 e 159, il 5–8% in più, perché gioca il 16–17% di duelli in più
  (4646 e 4731 invece di 4016 e 4048): le run arrivano più avanti. Per duello costa l'8–9% in
  meno.
  Le Quote le ho misurate fino a tredici alla volta, e i loro tempi non si confrontano con questi.

### Cosa resta aperto (passo D)

- **La Quota 3.** Per il giocatore automatico vale la 2 (sopra). Se vuoi che la scala scenda anche
  lì per lui, serve un'altra regola alla 3, non un altro numero: è una decisione tua.
- **Le run vinte alla Quota 0** sono l'8,9% sulle quattro letture, la più bassa all'8,1%: dentro
  l'8–12%, ma più vicine all'8 che al 12. La curva piatta (sopra) ne dava un punto in più.
- **La Maestria**: la cromatica alla 30ª–31ª run invece che alla 37ª, con le soglie di adesso.
- **La Scalata del giorno** si vince quattro volte su dieci. Il premio della prima vittoria (50
  Conchiglie) resta da tarare, come avevi deciso.
- **Alla Quota 10** la seconda isola torna più facile della prima sui miniboss (sopra).

### Le decisioni dopo il passo D (11/12/2026)

- **La Quota 3 resta com'è.** Per il giocatore automatico «1 fra 2» non pesa e la Quota 3 si
  vince quanto la 2; per una persona scegliere fra due invece che fra tre pesa davvero, e la
  scala scende comunque dalla 2 alla 4.
- **La Maestria resta con le sue soglie** anche se, con la prima isola più facile, la cromatica
  arriva alla 30ª–31ª run invece che alla 37ª: costa sempre settimane.

## 18. Cosa è cambiato strada facendo (fase 7)

*La fase 7, del 10/12/2026: la Seconda traversata del §8.5, tutta in un giro: regole, schermo e
misure. Dopo Nico l'avventura si rifà con gli stessi sfidanti al loro posto, tutti al livello 3 e
con mazzi nuovi; si vincono sigilli d'argento, più Conchiglie e dieci cornici per l'album. La prima
traversata non cambia: `AVVERSARI` è identico (un test ne fissa l'impronta), e il duello senza
modifiche dà lo stesso registro di main (le impronte, in «Le misure»). `src/dati`, `src/motore` e
`src/scalata` non sono toccati. Dove il §8.5 lasciava una scelta l'ho fatta io: le trovi in «Le
scelte fatte al posto tuo».*

### Cosa c'è

- **Dove sta.** Le regole in un file nuovo, `src/avventura/traversata.ts`, puro come il resto
  dell'avventura; lo stato nella partita (`partita.ts`: un campo, due righe e un blocco delimitato); lo schermo in
  `schermi/regioni.ts`, `duello.ts`, `buste.ts` e `album.ts`, con un foglio di stile suo,
  `schermi/traversata.css`. Le misure in `scripts/misure-traversata.ts`.
- **Quando si apre.** Nella scelta della regione c'è un riquadro nuovo, «Seconda traversata», dopo
  il Faro e prima della Scalata. Finché Nico non è battuto ha il lucchetto e dice «Si apre quando
  batti Nico in cima al Faro.», come la Scalata. Aperto, porta a una scelta della regione tutta sua:
  le stesse tre isole e il Faro, coi sigilli d'argento al posto di quelli d'oro.
- **Com'è.** Gli sfidanti sono gli stessi 22 di `AVVERSARI`, nello stesso ordine, con gli stessi
  id, nomi, posti, piani, sigilli e richieste (`SFIDANTI_TRAVERSATA`, copie fatte da `AVVERSARI`).
  Cambiano il livello, il 3 per tutti, e il mazzo, scritto in `MAZZI` nello stesso file: come sono
  fatti è in «Le scelte fatte al posto tuo», le misure più sotto. Le regole d'accesso sono quelle
  della prima, coi sigilli d'argento: un maestro vuole i suoi due membri, un campione i due sigilli
  d'argento della sua regione, Nico tutti e sei. Le isole invece sono aperte tutte da subito.
- **I premi.**
  - **I sigilli d'argento**, uno per maestro, sei in tutto. Sono il disegno dei sigilli d'oro in
    grigio-argento (`svgSigillo(tipo, "argento")`): li vedi nella scelta della regione, sulla mappa,
    alla fine del duello e nella cerimonia, che dice «Hai ottenuto il Sigillo d'argento Brace!» e
    quanti te ne mancano.
  - **Le Conchiglie** (`GUADAGNI_TRAVERSATA`): 150 per la prima vittoria su un membro, 300 su un
    maestro, un campione o Nico, 50 per una rivincita vinta, 20 per un pareggio, 10 per una
    sconfitta. Nella prima sono 60, 120, 25, 10 e 5. Le buste sono quelle della prima traversata,
    sfidante per sfidante.
  - **Le cornici della traversata** (`CORNICI`), dieci, di madreperla. Le dà alla prima vittoria
    chi le ha: ogni maestro la sua («Cornice della Fucina»…), che va sulle tre basi del tipo della
    palestra; ogni campione la sua («Cornice di Gaspare»…), sulla leggendaria che aveva nella prima
    traversata; Nico la «Cornice del Faro», su tutti gli aiuti. Le dieci insieme vestono tutto
    l'album, e ogni carta una volta sola (lo controlla un test). Sono diverse da quelle della
    Maestria della fase 6, che sono di bronzo, d'argento e d'oro e stanno su una base sola.
  - **Il segno a video**, semplice come chiedeva il brief: nell'album una riga «◈ Cornici della
    Seconda traversata: n su 10» e un bordo di madreperla sulle carte che ne portano una; nella
    carta in grande il nome della cornice. La scheda della palestra dice cosa si vince, cornice
    compresa, e la fine del duello dice chi la porterà.
- **Niente eventi fissi.** I duelli della traversata pescano l'evento dal seme, come tutti gli altri.
- **Il salvataggio.** `Partita` ha un campo nuovo, `traversata`: i sigilli d'argento, le vittorie
  e le sconfitte per sfidante, le cornici riscosse. Un salvataggio vecchio, senza il campo, si
  legge con la traversata vuota (`leggiTraversata` in `leggiSalvataggio`, quindi anche da file).
  Uno rovinato perde solo le parti rovinate: si tengono i sigilli che un maestro dà davvero, i
  conti interi e positivi di sfidanti che esistono e le cornici scritte come testo, senza doppioni.
- **Lo schermo.** La voce nella scelta della regione; la scelta della regione della traversata; la
  regione con la scritta «Seconda traversata» sotto il nome e la mappa più fredda e d'argento; la
  scheda della palestra con le Conchiglie, le buste e la cornice in palio; il duello, che lo dice
  nell'intestazione e nella presentazione («Seconda traversata: Rocco gioca al massimo, con un
  mazzo nuovo.»); la fine del duello col sigillo d'argento e la cornice; la cerimonia d'argento;
  l'album. Tastiera, mouse e dito come nel resto dell'avventura: frecce, A o Invio per entrare, B
  o Esc per tornare, e tornando il cursore riparte da dove eri.

### Le scelte fatte al posto tuo

- **La voce sta dopo il Faro e prima della Scalata**, col lucchetto finché Nico non è battuto,
  come la Scalata finché non batti un campione.
- **Le isole della traversata sono aperte tutte da subito.** Chi ci arriva le ha già fatte tutte
  una volta; il Faro resta chiuso finché non hai i sei sigilli d'argento.
- **Gli stessi id e una copia a livello 3.** La Seconda traversata non è una lista nuova: ogni
  sfidante è quello della prima con un altro mazzo e il livello 3. Così ogni cosa che dipende
  dall'id (la palestra, i sigilli, le richieste, i disegni) resta giusta da sé. Le vittorie della
  Seconda stanno nello stato suo, e non aprono niente nella prima.
- **I mazzi.** Tutti da 20 carte, una copia, almeno 6 basi, coi tipi della palestra e i ruoli in
  parti uguali (tre tipi interi: tre bestie, tre spiriti, tre umanoidi). Lo controlla un test.
  - **I membri** tengono i loro tre tipi, nello stesso ordine; prendono la leggendaria del primo
    dei loro tipi che ne ha una; tolgono i due aiuti più deboli (Ancora e Lente) e prendono un
    raro leggero del loro piano: il Pugno di sabbia l'Aggro, lo Zaino il Control, il Vento nuovo
    l'Utility.
  - **I maestri** tengono i loro tre tipi e prendono due leggendarie: quella del primo dei loro
    tipi che ne ha una e una seconda, scelta perché ognuna delle tre stia in quattro maestri su
    sei. Gli aiuti sono quattro rari, con Tamburo ed Esca sempre dentro, e cinque fra i più utili.
  - **I campioni** tengono i due tipi della loro regione e ne aggiungono un terzo, quello che batte
    la debolezza del primo: Gaspare la Marea, Selene l'Ombra, Aurelio la Pietra. Due leggendarie,
    la loro e una seconda diversa per ognuno; Tamburo, Esca e Pugno di sabbia, e sei aiuti fra
    quelli che avevano.
  - **Nico** tiene Tuono e Ombra e aggiunge il Germoglio, che batte la Pietra, la debolezza del
    Tuono. Ha le tre leggendarie, Tamburo, Esca, Pugno di sabbia e cinque aiuti dei suoi.
- **Le Conchiglie**: due volte e mezzo quelle della prima per una prima vittoria, il doppio per il
  resto. Così niente vale meno che nella prima: la traversata è più dura, e paga di più.
- **Le cornici** le danno maestri, campioni e Nico, alla prima vittoria; i membri danno Conchiglie
  e buste. Le dieci coprono l'album intero, così la traversata finita si vede su ogni carta. Per ora sono un bordo di madreperla disegnato dal
  CSS: le immagini arriveranno con la grafica finale.
- **Il sigillo d'argento** è il disegno di quello d'oro con altri due colori (`METALLO` in
  `grafica/icone.ts`): quello d'oro esce identico a prima.
- **Musica e Conchiglie da maestro le decide lo sfidante della prima.** Nella traversata giocano
  tutti al livello 3, e per `importante` vorrebbe dire tutti maestri: un membro resta un membro.
- **«Continua» riporta alla prima traversata.** La regione della Seconda non si ricorda nella
  partita: si entra dalla voce.
- **Battere Nico nella Seconda non fa partire i titoli di coda**: quelli sono della prima. C'è la
  fine del duello con la Cornice del Faro, e le buste.
- **Gli obiettivi contano anche le vittorie della traversata** («Dieci vittorie», «Veterano»):
  sono duelli vinti nell'avventura. «Giro dell'arcipelago» resta della prima.
- **Il mazzo «da fine avventura» delle misure.** Per ogni mazzo iniziale: le sue sei basi, una
  leggendaria (la Fornace a Favillo, che è di Brace; agli altri due, che non ne hanno una del loro
  tipo, le due che restano), i sei aiuti rari e i sette aiuti dei mazzi iniziali che pesano di
  più. Chi arriva lì ha aperto cinque buste Corona, una leggendaria attesa in tutto, e almeno una
  ventina di rare: tutti i rari sono quasi sicuri. Lo gioca il livello 2, con la via libera.
- **La banda** (è una proposta: si cambia in testa allo script):
  - più dura della prima: in ogni gruppo almeno 10 punti sotto lo stesso gruppo della prima;
  - vincibile: nessuno sfidante sotto il 20% per il giocatore automatico, che sceglie peggio di
    una persona (la prima vuole il campione più duro sopra il 15%, §9), e nessuno sopra il 60%;
  - per gruppo: membri 35–50%, maestri 25–40%, campioni e Nico 20–35%.

### Provato e scartato

Le varianti le ho misurate con script di prova fuori dal repo, sugli stessi mazzi da fine avventura
dello script. Durante la taratura sui gruppi di semi 1 e 2; per scrivere questa sezione le ho
rifatte sul gruppo 0, e i numeri fra parentesi sono quelli. Fra varianti vicine la differenza sta
spesso dentro il caso di un gruppo solo (4–7 punti), e il gruppo 0 a volte rovescia l'ordine: lo
scrivo dove succede.

- **La prima stesura** (gruppo 0, 24 duelli per mazzo):
  - i membri con la leggendaria, e Tamburo ed Esca al posto di tre comuni;
  - i maestri come oggi, o quasi;
  - i campioni e Nico coi due tipi della prima (sei basi), due leggendarie (Nico tre) e tutti e
    sei i rari.

  Membri 29%, maestri 30%, campioni e Nico 38%, e Nico il più facile dei quattro, al 46%: più
  facile dei membri. Da lì due correzioni: i membri senza Tamburo né Esca, e ai campioni un terzo
  tipo, perché al livello 3 nove basi pesano più di tutti i rari.
- **I membri** (12 duelli per mazzo):
  - con la leggendaria e senza l'Ancora: 37,3% (40,7%);
  - **con la leggendaria, senza Ancora e Lente e con un raro leggero del piano, quella tenuta**:
    38,4% (40,5%);
  - come la precedente ma col Tamburo al posto del raro leggero: 31,3% (37,5%). Sul gruppo 1 i
    membri si battevano come i maestri (30%), quindi scartata.

  Fra le prime due la differenza è caso. Ho tenuto la seconda perché dà a ogni membro un aiuto
  migliore, come chiede il §8.5.
- **I maestri** (24 duelli per mazzo; 12 sul gruppo 0):
  - **due leggendarie, quella tenuta**: 29,6% (32,4%);
  - una leggendaria e un aiuto in più: 29,6% (37,0%).

  Uguali sul gruppo 1, e sul gruppo 0 la prima è più dura. Ho tenuto la prima per il «più
  leggendarie» del §8.5. Sul gruppo 1 Brunilde era al 19%; sui cinque gruppi sta al 23%.
- **I campioni e Nico**, tutti col terzo tipo (36 duelli per mazzo sui gruppi 1 e 2; 12 sul 0):
  - due leggendarie (Nico tre) e tutti e sei i rari: 35,2% (28,5%);
  - una leggendaria in meno e tutti i rari: 32,4% (33,3%);
  - due leggendarie, Tamburo ed Esca: 30,8% e 27,3% (32,6%);
  - una leggendaria in meno, Tamburo, Esca e Pugno di sabbia: 29,4% e 31,0% (30,6%);
  - **due leggendarie, Tamburo, Esca e Pugno di sabbia, quella tenuta**: 28,5% e 28,2% (35,4%).

  Sui gruppi 1 e 2 era la più dura e la più ferma; sul gruppo 0 è la più facile. Sono differenze
  dentro il caso, e la lettura vera è quella dei cinque gruppi insieme, sotto: 29%.

### Le misure

- **Lo script**: `node scripts/misure-traversata.ts`. Di default fa la prima e la Seconda sui cinque
  gruppi di semi del §9 (180 duelli per sfidante, 7.920 in tutto, 12 minuti), stampa una riga per
  sfidante con i tre mazzi da fine avventura, le medie dei gruppi di sfidanti, anche gruppo di
  semi per gruppo, e scrive FUORI dove la Seconda esce dalla banda. `livello3` rigioca i mazzi
  della prima con tutti al livello 3, per separare il livello dai mazzi.
- **I numeri** (percentuale di duelli vinti dal giocatore automatico; fra parentesi lo sfidante
  più duro):

  | | Prima, ognuno al suo livello | Prima, tutti al livello 3 | Seconda |
  |---|---|---|---|
  | membri | 76% (Lia, 72%) | 45% (Dante, 38%) | 38% (Zeno, 29%) |
  | maestri | 52% (Folco, 45%) | 36% (Folco, 28%) | 30% (Brunilde, 23%) |
  | campioni e Nico | 41% (Gaspare, 38%) | 41% (Gaspare, 38%) | 29% (Nico, 22%) |
  | tutti e 22 | 64% | 42% | 34% |

  - **Nella banda, senza nessun FUORI.** Ogni sfidante della Seconda sta fra il 22% (Nico) e il
    47% (Nadia), e ogni gruppo sta nella sua fascia. Rispetto alla prima, i membri sono 38,2 punti
    sotto, i maestri 23,0 e i campioni con Nico 12,2. I mazzi non li ho dovuti cambiare dopo la
    taratura.
  - **Gruppo di semi per gruppo** la Seconda dà: membri 41, 38, 36, 38 e 38%; maestri 32, 30, 31,
    32 e 22%; campioni e Nico 35, 24, 29, 34 e 24%. Presi uno per uno, i maestri del gruppo 4
    sarebbero sotto la loro fascia: per questo la banda si legge sui cinque insieme, come le
    soglie del §9.
  - **Il resto del §9 tiene**: un duello su 3.960 finito a mazzo vuoto, il più lungo al 23° turno,
    e chi comincia vince il 42% (nella prima 4 su 3.960, il 22° turno e il 46%).
  - **Le celle più basse sono le debolezze dei tipi.** Col mazzo di Ondina si batte Folco il 13%
    delle volte (Tuono e Germoglio contro Marea e Pietra; nella prima era il 27%); col mazzo di
    Favillo, Nives il 15% e Olga e Ardesio il 17%. Con gli altri due mazzi gli stessi sfidanti si
    battono fra il 25 e il 60%.
  - **Quanto pesa il livello e quanto i mazzi.** Coi mazzi di prima e tutti al livello 3 i membri
    scendono da 76 a 45 e i maestri da 52 a 36; i campioni restano a 41, perché al 3 c'erano già. I
    mazzi nuovi tolgono poi 7, 6 e 12 punti. Per membri e maestri la differenza la fa soprattutto
    il livello, per i campioni il mazzo.
- **I test**: 728 in 35,4 s (su 80177cb erano 710). Sono nuovi i 18 di `test/traversata.test.ts`:
  - l'impronta di `AVVERSARI`, con gli sfidanti della Seconda uguali tranne livello e mazzo;
  - i mazzi validi, coi tipi della palestra e i ruoli pari, e più forti di quelli della prima;
  - l'apertura, i permessi e le regioni;
  - l'esito coi premi, e la prima traversata che non si muove;
  - le Conchiglie, i contatori come quelli di `esitoDuello` e gli obiettivi;
  - le dieci cornici sull'album intero;
  - i salvataggi vecchi, rovinati e da file.

  Nessuna soglia allentata, nessun `.skip` né `.only`. `tsc` è pulito, e anche la build.
- **Le impronte** danno gli hash di main, e la guardia del registro (`scalata-duello.test.ts`,
  `3d17c441…`) è verde:
  - `impronta.mjs`: 200 duelli `9d1dad2c…`/`dfee2064…`, 1000 `aa1a04fc…`/`3e7ca38f…`;
  - `impronta-rev3.mjs`: 300 duelli seme 424242 `6be1dbd3…`/`14100352…`; 1000 seme 31337
    `ae531d4c…`/`b54f8952…`; 40 al livello 3 pieno seme 99 `ef270eeb…`/`a631b7a9…`.
- **Cosa non è cambiato.** `git diff` da 80177cb, dove parte questo ramo, è vuoto su `src/dati`,
  `src/motore`, `src/scalata`, `src/schermi/scalata*` e `src/avventura/avversari.ts`.
- **A video**, con Playwright a 1280 e a 390 (Vite sulla 5192) e salvataggi preparati con le
  funzioni del gioco:
  - la voce col lucchetto e il suo avviso, poi aperta;
  - la scelta della regione della traversata, una regione, e col tasto Esc il cursore che torna
    dove eri;
  - la scheda della palestra, il duello (presentazione e campo), la fine col sigillo d'argento e
    la cornice, la cerimonia;
  - l'album con le cornici e una carta in grande, i sei sigilli d'argento e il Faro.

  La console è pulita.
- **La prima traversata, prima e dopo.** Ho fatto le foto dello stesso punto su 80177cb e sul
  ramo:
  - la regione e la scheda della palestra sono uguali pixel per pixel, a 1280 e a 390;
  - la presentazione del duello è uguale a 390. A 1280 cambiano solo il bagliore della scritta VS
    e la moneta, di 22 livelli su 255 al più: è l'animazione, presa in un altro istante;
  - la scelta della regione è diversa di proposito, per il riquadro nuovo.

### Cosa resta aperto

- **Fra maestri e campioni il distacco non è fermo.** Dall'11/12 Brunilde e Folco stanno sulla
  media degli altri maestri («Brunilde e Folco più leggeri», qui sotto). Adesso i maestri sono più
  facili dei campioni con Nico su tutte e quattro le letture misurate, ma di poco e non sempre
  allo stesso modo: 3,3 punti sulla 0–4, 0,3 sulla 5–9, 4,9 e 2,5 sulle altre due. Sulla 5–9 gli
  altri quattro maestri stanno già quanto i campioni, perché lì Nico è al 36% (sulla 0–4 al 22%).
  Se vuoi 3 punti fermi su ogni lettura, le leve sono:
  - alleggerire anche Ardesio, che sulle due letture dello script è il maestro più duro (30 e 29%);
  - alleggerire ancora Brunilde e Folco, per esempio togliendo anche Tamburo ed Esca: andrebbero
    sopra la media degli altri maestri, e il test «più forti della prima» va cambiato;
  - rinforzare Gaspare, Selene e Aurelio, ma Nico tocca il 22% sulla 0–4;
  - chiedere meno: l'ordine membri, maestri, campioni c'è su ogni lettura.
- **Brunilde e Folco: più forti della prima sulla carta, non al tavolo.** Coi mazzi della prima,
  giocati al livello 3, si battono un paio di punti meno spesso che coi mazzi nuovi (sotto, in
  «Brunilde e Folco più leggeri»). Nella Seconda restano comunque più duri che nella prima, dove
  giocano al livello 2.
- **La banda è una proposta.** Confermala o cambiala: sta in testa allo script (`BANDA`,
  `SFIDANTE`, `DISTACCO`).
- **Le immagini.** Oggi il sigillo d'argento è il disegno di quello d'oro con altri colori, e le
  cornici sono un bordo di madreperla del CSS. Le immagini vere arriveranno con la grafica finale.
- **Le due cornici sulla stessa carta.** Dopo l'unione con la fase 6 una base può portare la
  cornice della Maestria e quella della traversata: la carta prende tutte e due le classi
  (`album-carta--<metallo>` e `album-cornice`). Così come uscivano dalle due fasi la madreperla
  copriva il metallo (filo lilla di 4px sopra un anello di 3px: bronzo e argento sparivano). Ora
  il metallo sta fuori, a 7px (`traversata.css`). Come stanno insieme davvero si decide con la
  grafica finale.
- **Battere Nico nella Seconda** dà la fine del duello con la Cornice del Faro e le buste, e niente
  titoli di coda. Una festa sua, se la vuoi, è da decidere.
- **La prova a mano.** Le misure le fa il giocatore automatico: quanto è dura per una persona si
  sente solo giocando.

### Le decisioni dell'11/12/2026

- **Brunilde e Folco più leggeri nella Seconda.** I due maestri più duri tornano verso la media
  degli altri maestri, così nella Seconda i maestri sono più facili dei campioni. I campioni e Nico
  non cambiano: Nico è già vicino al minimo del 20%.
- **La festa per Nico nella Seconda si fa insieme alla grafica:** una schermata finale sua, che
  nasce già con le immagini definitive.

### Brunilde e Folco più leggeri

*Il lavoro dell'11/12/2026 sulla prima decisione qui sopra. Nella Seconda cambiano solo gli aiuti
dei due maestri Aggro, Brunilde e Folco: tipi, leggendarie, livello e piano restano. Campioni,
Nico, membri e prima traversata non cambiano. Le leve le ho provate su semi diversi da quelli
delle due letture che giudicano la scelta. Gli obiettivi tengono, tranne uno: il distacco fra
maestri e campioni non arriva a 3 punti su tutte e due le letture. Lì mi sono fermato.*

- **Cosa è cambiato.** `AIUTI_MAESTRO.aggro` in `traversata.ts`, che usano soltanto Brunilde e
  Folco. Escono Fionda, Pugno di sabbia, Zaino e Borraccia; entrano Bussola, Fischietto, Nebbia e
  Vento nuovo. È il mazzo dei maestri Utility (Marina e Corvina) con la Rete al posto del Ricordo.
  - Restano Tamburo ed Esca, i due rari che pesano: li chiede il test «più forti della prima», e
    i rari restano quattro, come per gli altri maestri.
  - Resta la Rete, l'attrezzo dell'Aggro: alleggerisce quasi quanto il Ricordo (5,0 punti contro
    5,7, dentro il caso).
  - Restano Taccuino e Seme, le due leggendarie e i tre tipi.
  - Il piano resta l'Aggro: è dello sfidante, non del mazzo, e decide come evolvono.
- **Perché proprio queste carte.** Una alla volta nessuna carta sposta più del caso. Insieme sì:
  escono le carte che l'intelligenza dell'Aggro usa meglio ed entrano quelle che usa peggio (Nebbia
  e Vento nuovo le servono poco, §16). Con queste carte Marina e Corvina erano già i maestri più
  facili.
- **Il test nuovo** in `test/traversata.test.ts` fissa la scelta: gli aiuti di Brunilde e Folco
  sono quelli di Marina con la Rete al posto del Ricordo, e i rari sono Tamburo, Esca, Nebbia e
  Vento nuovo. Se rientrano gli attrezzi di prima, va rifatta la misura.

**Come ho provato.** Con uno script fuori dal repo: gli stessi mazzi da fine avventura e la stessa
formula dei semi di `misure-traversata.ts`, ma sui gruppi di semi dal 10 al 79. Così la scelta non
è tarata sulle due letture che la giudicano (0–4 e 5–9). Misuravo solo Brunilde e Folco, perché
gli altri non cambiano. I numeri sono la media dei due.

- **Prima tornata**, gruppi 10–19, 360 duelli a testa; il caso vale 2–3 punti. Si parte dal
  29,3% (Brunilde 28,6, Folco 30,0).
  - Un aiuto alla volta al posto di Zaino, Pugno di sabbia, Rete, Fionda o Seme (Bussola o
    Fischietto): fra il 27,2 e il 31,1%. Niente.
  - Zaino e Pugno di sabbia insieme: 29,6%. Niente.
  - Vorago come seconda leggendaria: 26,9%, più duri. Una leggendaria sola e un aiuto in più: 30,0%.
  - I tipi: le altre nove terne di ognuno, sempre col tipo della palestra davanti. Brunilde va dal
    25,8 al 32,2%, Folco dal 24,7 al 31,7%. I tipi spostano quale mazzo iniziale soffre, non la
    media: ogni tipo batte un mazzo iniziale e ne teme un altro.
  - Senza Tamburo 33,1%, senza Esca 33,6%: l'unica leva che si vedeva.
- **Seconda tornata**, gruppi 20–79, 2.160 duelli a testa; il caso vale circa un punto sulla media
  dei due.

  | Gli aiuti di Brunilde e Folco | Brunilde | Folco | media | rispetto a prima |
  |---|---|---|---|---|
  | quelli di prima (Aggro: Fionda, Sabbia, Zaino, Borraccia) | 29,8 | 30,4 | 30,1 | |
  | senza Tamburo né Esca (Bussola e Fischietto) | 34,7 | 36,5 | 35,6 | +5,5 |
  | quelli dei maestri Utility | 36,3 | 35,1 | 35,7 | +5,7 |
  | **Utility con la Rete al posto del Ricordo, la scelta** | **35,0** | **35,2** | **35,1** | **+5,0** |
  | Utility con la Fionda al posto del Ricordo | 33,6 | 34,4 | 34,0 | +4,0 |
  | Nebbia e Vento nuovo al posto di Sabbia e Zaino | 32,4 | 32,4 | 32,4 | +2,3 |
  | Tamburo, Esca, Sabbia, Rete, Fionda e quattro deboli (Bussola, Fischietto, Ricordo, Amuleto) | 32,0 | 31,4 | 31,7 | +1,6 |
  | la stessa, col Vento nuovo al posto dell'Amuleto | 31,0 | 31,2 | 31,1 | +1,0 |

  Su un gruppo solo, 20–39 (720 duelli a testa): senza Tamburo +2,3; senza Esca +2,2; cinque rari
  (fuori Borraccia e Zaino, dentro Nebbia e Vento nuovo) +1,9; senza cure +1,2; gli aiuti della
  prima senza Lente e Borraccia +0,9; Vento nuovo al posto dello Zaino +0,2; Nebbia al posto dello
  Zaino −0,2; gli aiuti dei maestri Control −0,8. Sui gruppi 40–79, senza Pugno di sabbia +1,3.
- **Perché ho scartato le altre.**
  - Senza Tamburo né Esca alleggerisce quanto la scelta, ma toglie i due rari che fanno un maestro
    (il test «più forti della prima» li chiede), e un Aggro senza Tamburo non corre più.
  - Gli aiuti Utility interi danno 0,7 punti in più, dentro il caso, e lasciano l'Aggro senza
    nessuno dei suoi attrezzi. Con la Rete ne tiene uno.
  - Le varianti che tengono Pugno di sabbia e Fionda si fermano a 1–2 punti: non arrivano alla
    media degli altri maestri.

**Le misure, prima e dopo.** Con `node scripts/misure-traversata.ts seconda 0-4` e `seconda 5-9`,
180 duelli per sfidante. Le medie sono esatte, ricavate dalle vittorie.

| | 0–4 prima | 0–4 dopo | 5–9 prima | 5–9 dopo |
|---|---|---|---|---|
| Brunilde | 23,3 | 35,0 | 25,6 | 31,1 |
| Folco | 25,0 | 31,1 | 30,0 | 32,8 |
| gli altri quattro maestri | 32,2 | 32,2 | 31,1 | 31,1 |
| maestri | 29,5 | 32,5 | 30,0 | 31,4 |
| campioni e Nico | 29,2 | 29,2 | 31,1 | 31,1 |
| maestri meno campioni | +0,4 | +3,3 | −1,1 | +0,3 |
| membri | 38,2 | 38,2 | 40,3 | 40,3 |
| tutti e 22 | 34,2 | 35,0 | 35,8 | 36,2 |

Due letture in più, con lo script di prova (gli altri otto misurati con lo stesso script):

| | 10–19 prima | 10–19 dopo | 20–39 prima | 20–39 dopo |
|---|---|---|---|---|
| Brunilde | 28,6 | 36,1 | 29,3 | 33,9 |
| Folco | 30,0 | 36,7 | 31,3 | 34,7 |
| gli altri quattro maestri | 34,1 | 34,1 | 31,4 | 31,4 |
| maestri | 32,5 | 34,9 | 31,0 | 32,4 |
| campioni e Nico | 30,0 | 30,0 | 29,9 | 29,9 |
| maestri meno campioni | +2,6 | +4,9 | +1,1 | +2,5 |

- **Brunilde e Folco vicino agli altri maestri: sì**, su tutte e quattro le letture. Dopo stanno
  fra 1,1 punti sotto e 3,3 sopra la media degli altri quattro: sulla 0–4 +2,8 e −1,1, sulla 5–9
  0,0 e +1,7, sulla 10–19 +2,0 e +2,6, sulla 20–39 +2,5 e +3,3. Prima erano fino a 8,9 punti sotto.
- **I maestri più facili dei campioni: sì, ma non di 3 punti fermi.** Lo sono su tutte e quattro
  le letture: di 3,3 punti sulla 0–4, di 0,3 sulla 5–9, di 4,9 e 2,5 sulle altre due. Sui quattro
  gruppi insieme, pesati per i duelli, fanno circa 3 punti.
- **La banda tiene.** Lo sfidante più duro è Nico al 22% (0–4), i più facili sono al 47% (Nadia
  sulla 0–4, Zeno sulla 5–9), e ogni gruppo sta nella sua fascia. L'ordine membri, maestri, campioni tiene su tutte e due le letture
  dello script. La prima traversata non cambia, e sulla 0–4 dà ai maestri il 52%: la Seconda resta
  19,5 punti sotto.
- **Perché mi sono fermato.** Sulla lettura 5–9 gli altri quattro maestri stanno al 31,1%, quanto
  i campioni con Nico. Con Brunilde e Folco a non più di 3 punti da loro, lì i maestri possono
  stare al massimo un punto sopra i campioni. Per avere 3 punti anche sulla 5–9, Brunilde e Folco
  dovrebbero stare intorno al 40%, nove punti più facili degli altri maestri. Ho tenuto la
  soluzione che li mette sulla media degli altri maestri, cioè la decisione. Le alternative sono in
  «Cosa resta aperto», qui sopra.
- **Lo 0–4 esagerava il divario.** I «7–9 punti sotto» venivano dalla lettura 0–4. Prima del
  cambio, sulle altre tre letture Brunilde stava 2–6 punti sotto gli altri maestri, Folco 0–4.
- **I mazzi della prima al livello 3.** Sui gruppi 10–39 i mazzi della prima di Brunilde e Folco,
  giocati al livello 3, si battono il 32,3 e il 32,7% delle volte; i mazzi nuovi il 34,6 e il
  35,4%. Sulla carta i nuovi sono più forti (due leggendarie, Tamburo ed Esca, niente Ancora né
  Lente: il test lo controlla), al tavolo un paio di punti più facili. Nella Seconda restano
  comunque più duri che nella prima, dove giocano al livello 2 (sulla 0–4 i maestri al 52%).
- **I tempi** non cambiano: turni medi 11,3 e 11,7 come prima, il più lungo al 23° e al 22° turno,
  un duello su 3.960 a mazzo vuoto su ogni lettura. Chi comincia vince il 42 e il 50% (prima 42 e
  49). Lo script ha preso 5 minuti per lettura; prima 11, ma allora girava insieme a più misure,
  quindi non è un confronto.
- **I test**: 826 in 24,4 s (825 prima). Il nuovo è «Brunilde e Folco più leggeri», qui sopra.
  `tsc` è pulito, e anche la build.
- **Cosa non è cambiato.** `git diff main` è vuoto su `src/dati`, `src/motore`, `src/duello`,
  `src/scalata`, `src/schermi` e `src/avventura/avversari.ts`. L'impronta di `AVVERSARI` è quella
  di prima, e nella Seconda cambiano solo i mazzi di Brunilde e Folco.

### La decisione dopo Brunilde e Folco (11/12/2026)

- **Basta così.** L'ordine membri, maestri, campioni tiene su ogni lettura, anche se il distacco
  fra maestri e campioni non è di 3 punti fermi: le letture oscillano di più (Nico al 22% su una
  e al 36% sull'altra), e chi gioca non sentirebbe la differenza. Ardesio resta com'è. Con questo
  le fasi 6 e 7 sono chiuse; il prossimo lavoro è la grafica.

## 19. La Scalata a tre scelte (12/12/2026)

*Dal «giro quasi finale» del 12/12/2026: «3 scelte ogni volta invece di 2, con uno step in più da
affrontare, quindi ogni run è più lunga di uno step». Cambia la mappa del §8.1 (là «una mappa a
bivi con tre tappe» e «8–10 duelli») e chi si incontra a ogni tappa. I numeri di bilanciamento (PV,
perle, prezzi, livelli) non sono toccati. Dove il disegno lasciava una scelta l'ho fatta io: le
trovi in «Le scelte fatte al posto tuo».*

### Cosa c'è

- **Tre tappe per riga, tutte raggiungibili.** Ogni riga di ogni isola ha tre tappe
  (`TAPPE_PER_RIGA`) e da ognuna si va a tutte e tre quelle della riga dopo: a ogni passo si
  sceglie fra tre. I bivi non ci sono più, e nemmeno la tappa «fuori posto» (`FUORI_POSTO`). Il boss
  resta una tappa sola in cima.
- **Uno step in più per run, non per isola.** Le righe le dice l'isola: `RIGHE_DELLE_ISOLE` è
  `[3, 3, 4]`, cioè la riga in più sta sulla terza. Lì un duello normale si vince 92–94 volte su
  cento, più che sulla prima, e la salita più lunga è l'ultima. Una run fa 10–13 duelli
  (`DUELLI_PER_RUN`), boss compresi; prima 8–10. La Scalata del giorno resta un'isola da tre righe,
  3–4 duelli.
- **Cosa c'è in una riga.** I ruoli delle righe si mescolano come prima (la prima isola comincia
  coi duelli):
  - riga di duelli: tre duelli normali;
  - riga del miniboss: tre tappe del miniboss, quindi il miniboss resta su ogni strada, una volta;
  - riga di sosta: il mercante, una sorpresa e un duello, mescolati. La sorpresa c'è solo se la
    riga dopo è di duelli normali (alla Quota 10 anche del miniboss); se no al suo posto c'è un
    secondo duello;
  - la quarta riga della terza isola: una seconda riga di duelli normali.

  Alla Quota 10 la prima riga di duelli di ogni isola diventa del miniboss, come prima; sulla terza
  isola la seconda riga di duelli resta.
- **Uno sfidante diverso per tappa.** La scelta è vera: le tre tappe di una riga di duelli portano
  a tre membri diversi, quelle della riga del miniboss a tre maestri diversi, e sulla mappa c'è
  scritto il nome. Si offrono i prossimi della fila (`offerto`); chi scegli passa fra gli
  incontrati, gli altri due tornano in fondo (`incontra`). I maestri non si ripetono finché ce n'è
  uno mai incontrato; oltre il sesto vale la «variante» di prima. Nelle run nuove la prima isola
  offre i tre `MAESTRI_DELLA_PRIMA_ISOLA`, tutti e tre. Col patto la tappa di duello mostra il
  maestro a cui porta («col patto: …»). `sfidanteDellaTappa(r, isola, riga, k)` dice chi aspetta a
  una tappa della riga dove puoi andare.
- **I salvataggi.** `VERSIONE_RUN` non cambia. Una run salvata prima (righe da 2 o 3 tappe, a bivi,
  tre righe ovunque, la fila dei maestri di allora) resta valida e si finisce: le mosse leggono
  righe e collegamenti dall'isola. Un test la gioca fino in fondo per tre strade.
- **Lo schermo.** La mappa ha tre colonne. In un'isola nuova si disegnano solo le linee che
  servono: da dove sei alle tre tappe aperte, e la strada fatta. Un'isola di prima si disegna
  com'era, con tutti i bivi.

### Le scelte fatte al posto tuo

- **La run ricorda la strada fatta nell'isola** (`Run.percorso`, facoltativo): serve allo schermo
  per disegnarla. Una run di prima non ce l'ha e non se la inventa; dall'isola dopo la ricorda.
- **«Il posto fra le offerte».** Conta fra le tappe dello stesso ruolo della riga: nella riga di
  sosta i due duelli sono il primo e il secondo membro della fila.
- **I membri seguono la regola dei maestri.** Tre diversi per riga; un doppione uscirebbe solo
  con meno di tre in fila, e in una run non succede.
- **Anche le run di prima offrono sfidanti diversi**: in una riga da due tappe, due. Con una
  tappa sola la fila si comporta come prima.
- **`generaMappa` non riprova più.** Un'isola è giusta per come è costruita; i controlli di prima
  restano come rete e lanciano se un giorno le regole non tornano.
- **Le righe accettate in un salvataggio** sono da 3 a 4 per isola.
- **Le sorprese.** Con la regola di sopra non escono mai sulla prima isola (come prima), su una
  seconda isola su tre e su una terza su due; prima su una su cinque. Il mercante c'è in ogni
  isola; prima mancava nel 5–6% delle isole 2–3.

### Le misure

Giocatore semplice, Quota 0, 1200 run (240 per gruppo, gruppi 0–4), livello 3 dei boss del gioco:
`node scripts/misure-scalata.ts semplice 240`, prima su main (715dadd) e dopo.

| | prima | dopo | il §9 vuole |
|---|---|---|---|
| run vinte | 115 (9,6%) | 116 (9,7%) | circa una su dieci |
| duelli normali, isola 1 | 80,0% (1009/1261) | 78,6% (1194/1520) | si riporta |
| duelli normali, isole 2–3 | 93,8% (483/515) | 93,5% (779/833) | almeno il 90% |
| miniboss | 72,5% (1218/1681) | 74,5% (1176/1578) | 70–85% |
| boss | 71,6% (851/1189) | 73,8% (852/1154) | 55–75% |
| isole passate, su chi ci arriva | 41,9 / 46,3 / 49,4% | 41,3 / 48,4 / 48,3% | la prima 38–45% |
| duelli giocati | 4646 | 5086 | |
| Maestria del compagno | 9,8 punti a run | 10,9 punti a run | |

- **Le soglie tengono tutte**, e le run vinte non si muovono. Nessun numero ritoccato.
- **I boss al 73,8%** stanno a un punto dal tetto del 75%, con un margine di 2,6: è dentro, ma è
  la soglia più vicina. Se una lettura su altri semi lo porta fuori, la leva è `PV_PER_ISOLA.boss`
  sulla seconda isola (da 10 a 20 PV a creatura), dove il boss cade il 76,9% delle volte.
- **La Maestria sale un po' più in fretta**: 10,9 punti a run invece di 9,8, perché i duelli sono
  di più. Con lo stesso compagno la cromatica arriva alla 28ª run invece che alla 31ª.
- **Sulla prima isola si fanno più duelli normali** (1520 invece di 1261): nella riga di sosta, senza
  perle, il giocatore semplice entra nella prima tappa, che due volte su tre è un duello. Ci finiscono
  326 run invece di 252, e meno ne finiscono su miniboss e boss della prima isola (199 e 179 invece
  di 238 e 207).
- **L'impronta della Quota 0** (`test/scalata-quote.test.ts`) è rifatta di proposito: le quattro
  run sono run nuove dal primo duello, e adesso le perdono tutte e quattro (19 duelli). L'hash
  passa da `108bec69…` a `e961cc13…`.

## 20. L'allenamento e le Monetine della run (12/12/2026, pomeriggio)

*Da due richieste di Giulio dopo aver visto la mappa a tre scelte: «devono esserci monetine nella
scalata, non perle» e «voglio che ci sia un altro elemento oltre a duelli e mini boss, altrimenti
mi sembra troppo banale fare una scelta tra tre opzioni perché sono uguali». Cambia la
composizione delle righe del §19 e il nome a video della valuta della run. I numeri di
bilanciamento (PV, premi, prezzi, livelli) non sono toccati.*

### Le Monetine della run

- **A video le perle non esistono più.** Testi, etichette per chi usa lo screen reader, legenda,
  mercante, offerte, sorprese, ninnoli, riepilogo e diario dicono «Monetine della run», col
  disegno della moneta che il gioco usa già (`ICONA_MONETA`). Un test lo controlla sui testi delle
  tappe, delle offerte e delle sorprese; gli schermi interi li ho letti nel browser, in nove run
  giocate fino in fondo (a 1280×860 e a 390×844), cercando «perl» nei testi e nelle etichette: zero.
- **Nel codice il nome resta `perle`** (`r.perle`, `PERLE`, `PREZZI_MERCANTE`): è quello dei
  salvataggi, e rinominarlo romperebbe le run in corso. Come `conchiglie` per le Monetine vere.
- **Restano un borsellino a parte.** Si guadagnano vincendo i duelli della run, si spendono dal
  mercante, e **a fine run quelle avanzate non restano**: non diventano Monetine vere. Le Monetine
  vere arrivano col riepilogo e si contano dal diario dei duelli (`conchiglieDellaRun`), come
  prima. Il pannello lo dice con queste parole.
- **Nella testata** il numero porta la targhetta «run», perché non sembri il saldo vero sceso a
  zero appena entri nella Scalata.

### L'allenamento

- **Cos'è.** Una tappa nuova, senza duello (`TipoTappa` `"allenamento"`). Entrando si sceglie uno
  fra tre esercizi (`ESERCIZI_PER_ALLENAMENTO`), a carte scoperte: una stella al compagno, una
  stella a un'altra creatura del mazzo, un potenziamento a caso. Una creatura già al tetto delle
  stelle non viene proposta; se mancano esercizi si riempie con altri potenziamenti e altre
  stelle, e se non resta proprio niente esce il ripiego di sempre (`PERLE_RIPIEGO`, 10).
- **Quanto vale.** Meno di un duello vinto, ed è voluto: niente Monetine della run, niente
  Maestria, nessuna offerta di carte, nessuna riga nel diario. In cambio non si rischia la run. È
  fatto di mattoni che c'erano già (`aggiungiStelle`, i potenziamenti del mercante).
- **Dove sta.** Vedi sotto: almeno uno per isola, quasi sempre due.
- **I salvataggi.** `VERSIONE_RUN` non cambia. Il tipo nuovo si aggiunge, quelli di prima non
  cambiano nome. Una run salvata con la mappa di stamattina (righe di tre duelli, nessun
  allenamento) resta valida e si finisce: la regola «niente riga di tre tappe uguali» vale per le
  isole nuove, non è un controllo sul salvataggio. Un test la gioca fino in fondo.

### La composizione delle righe, adesso

| riga | prima (§19) | adesso |
|---|---|---|
| duelli | tre duelli | **due duelli e un allenamento** |
| miniboss | tre miniboss | tre miniboss (invariata) |
| sosta, senza sorpresa | mercante e due duelli | **mercante, un duello e un allenamento** |
| sosta, con la sorpresa | mercante, sorpresa e duello | invariata |
| quarta riga della terza isola | tre duelli | **due duelli e un allenamento** |

- **Nessuna riga ha tre tappe dello stesso tipo, tranne quella del miniboss.** Quella resta
  uniforme per la decisione del 10/12: un miniboss su ogni strada, uno solo.
- **Alla Quota 10**, dove la riga dei duelli diventa del miniboss, la sosta con la sorpresa porta
  l'allenamento al posto del duello: così ogni isola ha il suo, a ogni Quota.
- **Dove due tappe restano dello stesso tipo si distinguono a colpo d'occhio.** Sulla tessera del
  duello c'è il volto di chi aspetta (32 px, mai ingrandito a misure storte), il segno del tipo
  del suo mazzo e, su una targhetta nell'angolo, quante Monetine della run dà. Il boss tiene la corona. Il
  tipo del mazzo si vede per chi ha una palestra; i campioni non ne hanno uno solo.

### Le scelte fatte al posto tuo

- **I duelli di una run sono 6–13**, prima 10–13 (`DUELLI_PER_RUN`); nella Scalata del giorno
  2–4, prima 3–4 (`DUELLI_DEL_GIORNO`). Sono limiti di struttura, non di bilanciamento: adesso si
  può salire un'isola facendo solo miniboss e boss. Chi lo fa arriva al boss più debole e più
  povero, ed è la scelta che Giulio chiedeva.
- **Il prezzo di una sorpresa si paga al duello dopo, e non si scavalca.** Col patto o l'azzardo
  in sospeso, nella riga dopo si aprono solo i duelli; allenamento e mercante sono chiusi, con la
  ragione scritta sulla tessera («chiusa: prima il patto»). La regola delle isole è diventata
  «dopo una sorpresa c'è almeno un duello», prima «solo duelli».
- **I giocatori automatici.** Il semplice prende ancora la prima tappa da sinistra, quindi si
  allena una volta su tre nelle righe dei duelli, e fa sempre il primo esercizio. Il bravo si
  allena al posto del duello solo sulla prima isola, e sceglie l'esercizio che vale di più.

### Le misure

Giocatore semplice, Quota 0, 1200 run (240 per gruppo, gruppi 0–4), livello 3 dei boss del gioco:
`node scripts/misure-scalata.ts semplice 240`. «Prima» è la colonna «dopo» del §19.

| | prima | dopo | il §9 vuole |
|---|---|---|---|
| run vinte | 116 (9,7%) | 91 (7,6%) | circa una su dieci |
| duelli normali, isola 1 | 78,6% (1194/1520) | 80,8% (789/977) | si riporta |
| duelli normali, isole 2–3 | 93,5% (779/833) | 91,4% (478/523) | almeno il 90% |
| miniboss | 74,5% (1176/1578) | 71,7% (1225/1709) | 70–85% |
| boss | 73,8% (852/1154) | 67,6% (818/1210) | 55–75% |
| isole passate, su chi ci arriva | 41,3 / 48,4 / 48,3% | 42,5 / 42,5 / 41,9% | la prima 38–45% |
| duelli giocati | 5086 | 4419 | |
| Maestria del compagno | 10,9 punti a run | 9,2 punti a run | |

- **Le soglie tengono tutte, lette insieme.** Nessun numero di bilanciamento ritoccato.
- **Due soglie sono vicine al bordo**: i duelli normali delle isole 2–3 al 91,4% con un margine di
  2,5 (il fondo è 90), e i miniboss al 71,7% con un margine di 2,2 (il fondo è 70). In due gruppi
  su cinque i duelli normali delle isole 2–3 stanno sotto il 90 (89,8 e 89,2). Se una lettura su
  altri semi li porta fuori, le leve sono quelle del §17 (`PV_PER_ISOLA`).
- **Le run vinte scendono da 9,7% a 7,6%**, e i boss da 73,8% a 67,6%. Il giocatore semplice non
  sceglie: una volta su tre entra nell'allenamento al posto di un duello, e ci lascia le 15
  Monetine della run e l'offerta di carte. Arriva a miniboss e boss con meno roba. Questo
  conferma che l'allenamento vale meno di un duello vinto; quanto pesi su chi sceglie apposta lo
  dirà Giulio giocando.
- **La Maestria rallenta un po'**: 9,2 punti a run invece di 10,9, perché i duelli sono meno. Con
  lo stesso compagno il livello 5 arriva alla 33ª run.
- **L'impronta della Quota 0** (`test/scalata-quote.test.ts`) è rifatta di proposito: la mappa è
  un'altra e le quattro run sono nuove dal primo passo. Le perdono ancora tutte e quattro (24
  duelli). L'hash passa da `e961cc13…` a `3ffbc6ab…`.

## 21. Le correzioni della sera (12/12/2026)

Nove richieste di Giulio dopo la prova online del giro «quasi finale». Nessuna tocca le regole.

- **Anteprima al passaggio del mouse anche nella lista a lato del crea-mazzo**, e **le forme di una
  base dentro l'anteprima** (album, mazzi, buste; non nel duello, dove si evolve dal foglio
  «Evolvi»). Nel crea-mazzo il clic su una base apre subito il foglio delle sue forme, con
  «Metti nel mazzo» / «Togli dal mazzo»; dalle buste il clic su una base fa lo stesso.
- **Nel duello l'anteprima resta aperta** mentre giochi o gioca l'avversario: si chiudeva ogni
  volta che il registro scorreva per una voce nuova, e quando un ridisegno sostituiva la carta.
- **Testi più corti** sotto le buste della Bottega e per l'evento al secondo turno: la scritta
  grande, la barra dei messaggi e il registro dicono l'evento in poche parole (`breveEvento`);
  la regola intera resta nel riquadro che si apre dal segno dell'evento.
- **La Lente ha un foglio suo**: le carte scoperte una accanto all'altra con quello che fanno, da
  numerare col clic (1 = la prossima). Le scelte restano le permutazioni di `bersagliAiuto`.
- **«Guarda il tavolo»** in ogni scelta di bersaglio (il Seme, la Lente, gli attacchi con un
  bersaglio): il foglio si chiude e il tasto «Torna alla scelta», al posto della barra dei
  messaggi, lo riapre com'era.
- **Sfide del giorno**: niente numerino accanto alla voce, e il clic su una sfida chiede conferma.
- **Chi si arrende non prende Monetine** (avventura e Seconda traversata); la sconfitta conta.

**L'impronta del duello senza modifiche è cambiata, apposta** (`test/scalata-duello.test.ts`): il
registro scrive l'annuncio dell'evento con la frase breve. Provato rimettendo la frase di prima:
l'impronta torna quella vecchia, quindi è cambiato solo quel testo. L'hash passa da `3d17c441…` a
`fed025c1…`.

**14/12/2026, testi ancora più corti** (Giulio): l'evento del secondo turno si annuncia con
«Fra un giro: Luna piena» invece di «Alla fine del prossimo giro: …», le frasi brevi e la regola
intera dei quattro eventi sono più asciutte, e così le righe del riquadro del segno. Sotto le
buste della Bottega una riga per fatto («0,3% di trovare una carta cromatica (circa 1 su 333)»,
«Busta Corona: 20% che la rara sia leggendaria», «Cromatica garantita entro N buste»).
L'impronta del duello è cambiata di nuovo, solo per la frase dell'annuncio nel registro: rimessa
la frase di prima, torna `fed025c1…`. Ora è `159b2bfa…`.

**14/12/2026, la panchina gratis è da una sola** (Giulio: «anche l'avversario in ogni duello può
mettere al massimo a inizio partita la creatura attiva e una sola creatura in panchina, anche se ne
ha altre due in mano»; deciso per tutti e due, non solo per l'IA). Nella preparazione si mettono
l'attiva e UNA base in panchina (`PANCHINA_GRATIS` in `carte/numeri.ts`); le altre basi restano in
mano e si evocano pagando, come sempre. I posti della panchina restano 3 (`POSTI_PANCHINA`).
Cambiano `prepara` (rifiuta una seconda base), `preparaIA` (in panchina la base che costerebbe di
più evocare dopo), la preparazione a video (un solo posto tratteggiato, l'invito conta i posti e
non le basi) e le «Regole in breve».

Le impronte cambiano tutte e due, perché cambia il duello: quella dei 20 duelli fra le IA
(`test/scalata-duello.test.ts`) passa da `159b2bfa…` a `f6857424…`, quella delle run della Quota 0
(`test/scalata-quote.test.ts`) da `3ffbc6ab…` a `f2b803c5…`. Le impronte dei mescolamenti
(`test/eventi-duello.test.ts`) sono ricalcolate sul commit 93a421b, l'ultimo senza eventi, con la
panchina da una: là era già legale, e con tre ridava al carattere le impronte di prima.
