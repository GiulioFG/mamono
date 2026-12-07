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
| Preparazione | l'attiva **e fino a 3 basi in panchina**, gratis e coperte; si scoprono insieme a quelle dell'avversario |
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
  - il mana è 1 al primo turno, cresce di uno a ogni turno, fino a 8.
- Dalle carte e dal campo sparisce il costo dell'attacco.

**Due effetti cambiano**, perché parlavano del costo dell'attacco:

| Effetto | Prima | Adesso |
|---|---|---|
| Carica (Aggro) | l'attacco costa 1 mana in meno se la creatura è entrata o si è evoluta in questo turno | **+20 danni** se la creatura è entrata o si è evoluta in questo turno |
| Peso (Control) | il prossimo attacco avversario costa 1 mana in più | nel suo prossimo turno l'avversario paga **1 mana in più per ogni evoluzione** |

**Gli altri effetti sul mana:**
- Gelo, Sovraccarico, Pugno di sabbia e Acqua di fonte tolgono ancora mana: adesso rallentano la
  crescita invece del colpo.
- La regola «niente catene» vale anche per il Peso nuovo.
- Il Tamburo resta così.
- La Rete da pesca (2 mana in più, ma non per evolvere) resta così. Se le misure dicono che non
  serve più a niente, si cambia.

**I danni si ritarano.** Prima un attacco che costava poco faceva meno danni proprio perché
costava poco; adesso costano tutti uguale. La tabella degli attacchi (`ATTACCHI_FORME` in
`numeri.ts`) perde la colonna del mana e riparte dai danni di oggi. Le misure (sezione 9) dicono
dove spostarli.

## 2. La preparazione: la panchina gratis

- Prima si pescano le 5 carte, con i rimescolamenti di adesso.
- Poi ognuno sceglie **l'attiva e fino a 3 basi** per la panchina, **coperte**. Le leggendarie
  no: non sono basi.
- Quando tutti e due sono pronti, le carte si girano **insieme**.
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
ogni volta.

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
- **Il Risveglio** costa 4, come il passo alla fase 2. Il numero è da tarare.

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
| | fase 1 | come oggi: Aggro 80–110, Control 130–160, Utility 100–130 | come oggi |
| | fase 2 | come oggi: Aggro 140–170, Control 190–230, Utility 170–200 | come oggi |
| Una evoluzione | base | 70–80 | 20–30 |
| | fase 1 | Aggro 110–140, Control 160–190, Utility 130–160 | a metà fra la fase 1 e la fase 2 di oggi |
| Solo base | base | 100–120 | 40–50 |
| | risvegliata | quelli della base più 70 | quelli della base più 40 |
| Leggendaria | | 180–200, come oggi | 100–120 più il Sovraccarico, come oggi |

Le vie, le fasce e i colpi per KO del brief delle vie (§4) valgono per le forme che restano. Come
adesso, tutti i numeri stanno in `numeri.ts`.

### 4.4 Il Risveglio

- **Come si fa.** Come un'evoluzione: tocchi la creatura e scegli **Evolvi**. Nel foglio c'è la
  forma risvegliata, unica scelta: niente vie.
- **La creatura resta lei.** Ha lo stesso tipo, la stessa debolezza e la stessa resistenza. Il suo
  attacco è lo stesso, con lo stesso nome e lo stesso effetto, ma fa più danni. Ha anche più PV.
- **Danni e condizioni.** Come in ogni evoluzione, i danni restano e le condizioni si tolgono. La
  Regressione la riporta base.
- **L'abilità passiva.** In più la forma risvegliata ha un'abilità passiva, che vale finché è in campo,
  **anche in panchina**. Sulla carta è una riga sotto l'attacco.

| Risvegliata | Abilità | Cosa fa |
|---|---|---|
| tizzone | Focolare | le tue creature Brace fanno 10 danni in più |
| muschietto | Fotosintesi | alla fine del tuo turno ognuna delle tue creature Germoglio recupera 10 PV |
| grevo | Roccia madre | le tue creature Pietra subiscono 10 danni in meno (dentro il tetto di 30) |
| nembino | Piove su di te | alla fine di ogni tuo turno l'attiva avversaria prende 10 danni |
| corallina | Pesciolini pulitori | le tue creature Marea non prendono condizioni |
| fosco | Ombra qualsiasi | le tue creature Ombra non hanno debolezza |

Ogni abilità viene dalla descrizione della creatura. Quelle che parlano del tipo valgono anche per
la forma risvegliata stessa.

**Il nome.** Nel gioco si chiama **Risveglio**: «Tizzone si risveglia». «Megaevoluzione» è il nome
di una meccanica dei Pokémon, e un nome tuo tiene il gioco originale.

### 4.5 Le forme che restano e quelle che spariscono

- **Quante.** Le forme evolute passano da **108 a 54**, più **6 forme risvegliate**: 60 in tutto.
- **Quali spariscono.** Tutte le forme delle sei «solo base» (36) e le fasi 2 delle sei «una
  evoluzione» (18).
- **I tuoi disegni restano tutti**: sono della linea di Favillo, che resta intera.
- **Sei forme col tuo nome spariscono**: tizzonante, muschione, grevone, nembone, scogliera,
  foscuro. Spariscono anche selvarbo e marosone, che un nome non ce l'hanno.
  - Ogni linea ha un'evoluta di prima col tuo nome, quindi qualunque base diventi «solo base» ne
    perde una.
  - Le righe restano in `nomi.txt`, perché il gioco non lo riscrive mai, e il LEGGIMI le segnala
    come non più usate.
  - Se vuoi, quel nome lo dai alla forma risvegliata. Ha la sua riga (per esempio
    `tizzone-risveglio`), e finché è vuota si chiama come la base.
- **Il disegno della forma risvegliata.** Può avere il suo (`asset/carte/tizzone-risveglio.svg`);
  finché non c'è, usa quello della base con una cornice sua.
- **I salvataggi non si rompono**: le forme non sono carte, e nella collezione non ci sono.
- **Obiettivi e sfide** che parlano di fasi e vie restano validi; se ne aggiunge uno per il primo
  Risveglio.

## 5. Gli eventi

- **Quale.** Uno per duello fra i quattro, tutti con la stessa probabilità. Lo sceglie il seme del
  duello all'inizio, come i mescolamenti: stesso seme, stesso evento.
- **Quando.** Si annuncia **alla fine del turno 2**, cioè alla fine del 1° giro. Arriva **alla
  fine del turno 4**, cioè alla fine del 2° giro, e vale dal 3° giro fino alla fine, per tutti e
  due.
- **Col Tramonto.** Dall'8° giro i due si sommano.
- **Se intendevi un'altra cosa.** Se per «turno 4» intendevi il tuo 4° turno, cioè il 4° giro,
  l'evento arriverebbe dal 5° giro: si cambia un numero solo.
- **Niente eventi fissi**: né per isola, né per sfidante, né nella Scalata.

| Evento | Cosa fa |
|---|---|
| **Luna piena** | 1 mana in più a ogni turno, per tutti e due, anche oltre l'8 |
| **Burrasca** | la ritirata è gratis e senza limite (Radici e Sonno la bloccano ancora); alla fine di ogni turno l'attiva di chi ha giocato prende 10 danni |
| **Arsura** | niente cure: Borraccia, Acqua di fonte, Rigenera e Fotosintesi non tolgono danni. Le Erbe funzionano, perché tolgono condizioni |
| **Stelle cadenti** | chi subisce un KO pesca 1 carta e nel suo turno dopo ha 1 mana in più |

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
  dell'attaccante, al massimo +30.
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

Deve restare veloce: un suo turno dura meno di mezzo secondo su un PC normale. Campioni e Nico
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
  - 14 aiuti fra i più semplici.
- **Il mazzo resta di 20**, perché è l'orologio del duello. Un mazzo da 12 che cresce, come in
  altri giochi a run, perderebbe a mazzo vuoto al 4°–5° turno. Ogni carta nuova **prende il
  posto** di una che scegli tu: la run è il tuo mazzo che migliora pezzo per pezzo.
- **Tre isole.** Ogni isola è una mappa a bivi con tre tappe, poi il boss. Le tappe possono essere:
  - un duello;
  - un duello duro, col **miniboss** e un premio migliore;
  - il mercante;
  - una sorpresa, cioè una scelta con un rischio.

  Una run fa 8–10 duelli e dura circa tre quarti d'ora. Si interrompe e si riprende quando vuoi.
- **Boss e miniboss si rimescolano a ogni run**, senza ripetersi nella stessa run:
  - i boss si pescano a caso fra i tre campioni e Nico;
  - i miniboss fra i sei maestri;
  - i duelli normali sono con i membri delle palestre.
- **Gli sfidanti crescono a ogni isola.** Sulla prima giocano come nell'avventura, poi passano al
  livello 3 e a mazzi più forti. Di quanto, lo dicono le misure.
- **Le regole dei duelli** sono quelle di sempre, eventi casuali compresi.

**Dopo ogni vittoria scegli 1 fra 3** offerte. Ogni offerta è una di queste tre cose:
- una **carta** del tuo album, da mettere al posto di una del mazzo;
- un **potenziamento** di una carta del mazzo, per questa run. Per esempio: Borraccia+ toglie 60
  danni, Taccuino+ pesca 3, una base+ ha 20 PV in più in tutte le sue forme;
- un **ninnolo**: una regola che cambia il duello per tutta la run. Per esempio:
  - inizi ogni duello con 2 mana invece di 1;
  - la prima evoluzione di ogni turno costa 1 mana in meno;
  - le tue creature Brace fanno 10 danni in più (ce n'è uno per tipo);
  - la prima ritirata di ogni turno è gratis;
  - all'inizio del duello cerchi una base nel mazzo e la prendi in mano.

I ninnoli sono quello che rende diversa ogni run, perché le combinazioni cambiano sempre. Dopo il
miniboss scegli fra tre carte o ninnoli migliori; il boss dà un ninnolo raro.

**I veterani.** Ogni KO dà una **stella** alla creatura che l'ha fatto, fino a 3. Ogni stella vale
**+10 danni** per il resto della run, in tutte le sue forme, e si vede sulla carta.

**Il mercante** vende carte, potenziamenti e ninnoli. Si paga in **perle**, che si guadagnano nei
duelli della run e finiscono con lei.

**Come finisce.**
- Alla prima sconfitta la run finisce, e prendi Conchiglie in proporzione a quanto sei arrivato.
- Se batti il terzo boss, prendi Conchiglie, una busta, e si apre la Quota dopo.
- In tutti e due i casi crescono Maestria e diario.

### 8.2 Le Quote

- Vincere una Scalata alla Quota N apre la Quota N+1, fino a 10.
- All'inizio della run scegli la Quota, fino alla più alta che hai aperto.
- Ogni Quota aggiunge una regola a quelle di prima. Per esempio:
  1. gli sfidanti partono con 2 mana al primo turno;
  2. dopo i duelli normali scegli 1 fra 2, non fra 3;
  3. gli sfidanti hanno 10 PV in più su ogni creatura;
  4. c'è un miniboss in più su ogni isola;
  5. il mercante costa la metà in più;
  6. tutti gli sfidanti giocano al livello 3;
  7. i boss hanno un ninnolo;
  8. gli sfidanti hanno 20 PV in più invece di 10;
  9. i veterani arrivano al massimo a 2 stelle;
  10. il boss finale ha due ninnoli.
- Nessuna Quota tocca le tue regole fisse: 20 carte, 3 premi, evoluzione 2 / 4 / 6 e le altre.

### 8.3 La Maestria

- **Il livello.** Ogni base ha un livello di **maestria da 0 a 5**.
- **Come sale.** Sale con le run in cui porti la base, anche quando perdi:
  - il compagno prende 3 punti per ogni duello vinto e 1 per ogni duello perso;
  - le altre basi del mazzo prendono 1 punto per ogni duello vinto.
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
  - compagno, mappa, sfidanti e ricompense vengono dalla data;
  - se il compagno non ce l'hai, il gioco te lo presta;
  - la riprovi quante volte vuoi, e conta il record;
  - la prima volta che la vinci c'è un premio piccolo.

### 8.5 La Seconda traversata

- **Quando si apre.** Dopo Nico: nella scelta della regione compare la **Seconda traversata**.
- **Com'è.** Stesse isole, stesse palestre e stessi sfidanti, ognuno al suo posto (qui niente
  rimescolamento: ogni palestra tiene il suo tipo e il suo maestro), ma con **mazzi rifatti più forti**
  (più fasi 2, forme risvegliate e leggendarie) e **tutti al livello 3**.
- **I premi.** I sigilli sono d'argento, e i premi sono nuovi: più Conchiglie e le cornici.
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
- **chi comincia** vince fra il 40 e il 60% delle volte. Con gli attacchi gratis chi gioca per
  secondo attacca subito, e ha già una carta in più;
- **i tre ruoli a confronto**, con mazzi di soli ruoli uguali e degli stessi tipi: nessun ruolo
  vince fuori dal 40–60%;
- **la durata**: un duello fra mazzi iniziali dura in media fra 6 e 10 giri;
- **gli eventi**: con ognuno dei quattro le soglie qui sopra restano vere, e nessun evento sposta
  la durata media di più di due giri;
- **il livello 3** vince almeno il 60% delle volte contro il livello 2, con lo stesso mazzo da tutte
  e due le parti;
- **la Scalata**: il giocatore automatico (livello 2, scelte semplici) vince una run alla Quota 0
  fra il 25 e il 60% delle volte, alla Quota 10 meno del 10%.

Come adesso, i test guardano pochi semi e stanno sotto il minuto. Le misure lunghe le fanno gli
script in `scripts/`.

## 10. Ordine dei lavori

Ogni fase finisce col gioco giocabile, i test verdi e una revisione fatta da un agente separato.

1. **Le regole.**
   - Attacchi gratis, preparazione con la panchina coperta, almeno 4 basi, Carica e Peso nuovi.
   - L'IA aggiornata: non spende più mana per attaccare.
   - A video, il campo senza i costi d'attacco e la preparazione nuova.
   - Le misure.
2. **Le creature.**
   - I tre ruoli, i costi per ruolo, le forme che restano, il Risveglio con le abilità, i numeri.
   - I mazzi iniziali e quelli degli sfidanti rifatti per i ruoli nuovi.
   - L'IA che sa usare il Risveglio e le abilità.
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

Le scelte sono fatte (tabella in cima). Restano i numeri, da tarare giocando e con le misure: il
costo del Risveglio (4) e tutti i numeri delle sezioni 1, 4, 5, 6 e 8. Come adesso, stanno in
`numeri.ts`.
