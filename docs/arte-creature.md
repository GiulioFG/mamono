# Le creature: ridisegno e direzione artistica

*Versione 3 — 08/12/2026, allineata ai ruoli del brief del gameplay
(`brief-gameplay-e-scalata.md`, §4). Documento di lavoro: cambia insieme ai disegni.*

Questo documento ridisegna tutte le creature dell'avventura e fissa le regole perché 81 disegni
fatti in momenti diversi, magari con strumenti diversi, sembrino una famiglia sola: 18 basi, 54
forme delle vie, 6 forme risvegliate e 3 leggendarie. Le regole valgono qualunque cosa li disegni.

Chi si evolve lo decide il brief del gameplay (§4): la **bestia** non si evolve ma ha un
**Risveglio**, lo **spirito** si evolve una volta, l'**umanoide** due. Le forme che il brief toglie
(le vie delle bestie e le fasi 2 degli spiriti) erano disegnate nella versione 2 di questo
documento: restano nella storia di git, nel commit `c5a705a`.

Nelle tabelle la prima colonna è **l'id, cioè il nome del file** (`asset/carte/<id>.png`). Le 13
forme che hanno tenuto il nome di prima si salvano con quello (`fiammardo.png`, non
`favillo-aggro-1.png`: il controllo degli asset rifiuta il secondo); le forme risvegliate sono
`<base>-risveglio` (`tizzone-risveglio.png`). I nomi veri restano tuoi, in `asset/nomi.txt`.

## In breve

- **Tre famiglie per ogni tipo: una bestia, uno spirito, un umanoide.** I tre di un tipo non si
  somigliano più fra loro, e mostri ed eroi convivono come nello stile che ti piace. Ognuna cresce
  a modo suo: la bestia è forte subito e si risveglia, lo spirito si evolve una volta, l'umanoide
  due, come un eroe.
- **La potenza si vede dalla sagoma**: quanto spazio occupa, proporzioni, quante sporgenze, cosa
  si aggiunge al corpo. Un umanoide parte piccolo e tondo e finisce grande, spigoloso e pieno; una
  bestia è grande già da base. Così il ritmo di una creatura si legge dal disegno.
- **La via si legge dalla forma**: Aggro spigoloso e lanciato in avanti, Control squadrato e
  piantato, Utility tondo e con uno strumento in mano.
- **Ogni linea ha due o tre segni che non perde mai**: è ciò che fa riconoscere un'evoluzione o un
  risveglio al primo sguardo.
- **I materiali vengono dai luoghi dell'arcipelago**: cave e forge delle Isole Ardenti, serre e
  torre di rame delle Isole Verdi, porti nella nebbia e biblioteche senza finestre delle Isole
  Scure. È ciò che rende il mondo tuo e non di un altro gioco.
- **La creatura si disegna da sola, su un fondo di tinta unita che poi si toglie**; misura, linea di
  terra e sfondo li mette uno script. Così la scala della potenza è esatta su tutti gli 81 disegni,
  non affidata al caso.

![La scala della potenza e le tre vie](arte/scala-e-vie.svg)

*Lo schema segue un umanoide, che si evolve due volte. Lo spirito si ferma alla fase 1; la bestia
parte già grande e ha la sua forma risvegliata (§4).*

---

## 1. Com'è adesso: la critica

**Funziona, e resta:**
- I nomi: diminutivi italiani che dicono già la natura della creatura.
- Le descrizioni hanno un comportamento (si dimentica dove pianta i semi, piove solo su di te).
  Nel creature design è la parte più difficile, e c'è già.
- I nomi degli attacchi delle vie sono metà del design delle evoluzioni: *Corona ardente*,
  *Mantello di fiamme*, *Fiamma che guida* dicono già cosa disegnare. Questo documento li usa tutti.

**Non funziona per lo stile che vuoi:**
1. **Oggetti con la faccia.** 14 basi su 18 sono una cosa (goccia, sasso, nuvola, stella,
   ghianda) con due occhi. Per una mascotte va bene, ma non cresce: un sasso più potente è solo un
   sasso più grosso. Lo stile dei giochi di evocazione mostra la potenza con corpo, postura,
   armatura, armi e aura: servono corpi che possano crescere.
2. **Doppioni dentro un tipo.** Pietra sono tre sassi (Grevo, Basaltino, Ciottolo).
3. **Doppioni fra tipi.** Cenerino (cenere), Nembino (nuvola) e Nebbiolo (nebbia) sono tre
   nuvolette grigie di tre tipi diversi. Tuono (ciano) e Marea (blu) si confondono se la forma non
   aiuta.
4. **Evoluzione = base ingrandita + ornamento.** Dice «è un'altra carta», non «è più forte». Con
   tre vie la base deve diventare tre cose diverse fra loro e tutte riconoscibilmente lei.
5. **Nessun umanoide.** Metà del fascino del genere sono gli eroi.

**Come è stato controllato questo ridisegno.** La prima versione è stata rivista da un critico
indipendente, che ha trovato sei somiglianze con creature famose che il primo giro non aveva visto
(fra cui le due iniziali Favillo e Ondina), un errore nella scala (la fase 2 usciva dal riquadro) e
diversi motivi ripetuti. È tutto corretto qui; le somiglianze evitate sono nel §9.

## 2. Lo stile: cosa prendiamo dal genere, cosa no

Dallo stile che ti piace prendiamo **ciò che è del genere** (i giochi di ruolo giapponesi con le
unità da evocare), non ciò che è di quel gioco:

| Prendiamo | Non prendiamo |
|---|---|
| L'unità «pronta alla battaglia»: corpo intero, tre quarti, posa che dice cosa sa fare | Personaggi, nomi, cornici, stelle di rarità, icone e interfaccia di quel gioco |
| La crescita per potenza: stessa identità, più armatura, ornamento e aura | Sagome riconoscibili delle sue unità (anche «ispirate») |
| Il colore che dice l'elemento a colpo d'occhio | I suoi sei elementi: i nostri sono brace, germoglio, pietra, tuono, marea, ombra |
| Contorni scuri colorati (mai neri), ombre a 3–4 toni, luce di taglio forte | |
| Mostri e umanoidi nella stessa collezione | |

Due rese possibili, da scegliere **una per tutte** con la prova del §10.4:

- **A. Pixel art «hi-bit»**, come le unità nelle liste e in battaglia. Tela 224×144 ingrandita ×3;
  lo script aggiunge i pochi pixel di sfondo che mancano ai 678×430 della zona. Si legge benissimo
  anche piccola, va d'accordo coi ritratti a pixel che il gioco ha già, e su 81 disegni le
  differenze fra un'immagine e l'altra si notano meno.
- **B. Illustrazione dipinta anime**, come l'arte grande delle unità. Più spettacolare sulla carta
  intera, più difficile da tenere coerente su 81 disegni.

## 3. I sei tipi

Ogni tipo ha un luogo, dei materiali, delle forme e una tavolozza. La tinta «base» è quella che il
gioco usa già (`COLORE` in `src/ui/ritratto.ts`); le altre le girano intorno, con le ombre che
virano verso il freddo e le luci verso il caldo. La tavola è in
[`arte/tavolozze.png`](arte/tavolozze.png): **si allega** allo strumento che disegna, perché i
codici esadecimali scritti in un prompt di solito vengono ignorati.

| Tipo | Luogo | Materiali | Forme | Energia |
|---|---|---|---|---|
| **Brace** | cave vulcaniche e forge (Isole Ardenti) | esca, brace, carbone, ossidiana, ferro di forgia | fiamme a goccia, punte che salgono | scintille, crepe incandescenti, fumo |
| **Germoglio** | serre e boschi (Isole Verdi) | muschio, foglia, corteccia, vetro delle serre, semi | spirali, lame di foglia, riccioli | spore, petali, rugiada |
| **Pietra** | cave e grotte scolpite (Isole Ardenti) | arenaria, ardesia, granito, basalto, ciottoli, quarzo | blocchi, esagoni, basi larghe | polvere, schegge, crepe |
| **Tuono** | brughiera ventosa e torre di rame (Isole Verdi) | nubi, verderame, isolatori di vetro, rame (solo punte e bobine) | zig-zag, anelli, punte a stella | archi elettrici, bagliori bianchi |
| **Marea** | porti nella nebbia e scogliere (Isole Scure) | acqua profonda, conchiglie, corallo, perle, vele | onde, volute, pinne | spruzzi, bolle, schiuma |
| **Ombra** | biblioteche senza finestre (Isole Scure) | inchiostro, carta, velluto, cera, argento | mezzelune, sfilacci, uncini, vuoti | veli, scie d'inchiostro, lame di luce |

| Tipo | 1 | 2 | 3 | 4 | **base** | 6 | nucleo | accenti |
|---|---|---|---|---|---|---|---|---|
| Brace | `#1f0d0b` | `#5a1a10` | `#a3321a` | `#e2562a` | `#ff7a3d` | `#ffad5a` | `#fff0b8` | ossidiana `#231a24`, ferro `#5b5560` |
| Germoglio | `#0e2416` | `#194a2c` | `#2a7a3f` | `#44a356` | `#5cc46b` | `#a2dd7c` | `#e6ffc8` | corteccia `#6b4a2b`, fiore `#f08ab0` |
| Pietra | `#221b16` | `#4a3c2e` | `#6f5b43` | `#94795a` | `#b89b6c` | `#d8c39a` | `#f2e8cf` | basalto `#262b38`, ocra `#b0532a` |
| Tuono | `#10161f` | `#263446` | `#2f7f8f` | `#48b8bf` | `#5fe0d8` | `#b4fff6` | `#ffffff` | rame `#c8733f`, verderame `#5fb59a` |
| Marea | `#06142b` | `#0c2f63` | `#1a50a8` | `#2d70d6` | `#3f8cf0` | `#8cc4ff` | `#eaf7ff` | corallo `#ff7f6e`, perla `#f3ead8` |
| Ombra | `#0a0814` | `#1c1538` | `#3a2b78` | `#6c52c4` | `#a079f2` | `#cfbcff` | `#f3eeff` | candela `#ffe2a8`, argento `#c9d1e6` |
| Leggendarie | — | — | — | — | il loro tipo | — | — | oro antico `#c9a227`, oro chiaro `#f4d77a` |

**La massa principale** di una creatura usa i toni 4–5 del suo tipo: una Brace è arancio, non un
corpo scuro con un bagliore. Eccezioni volute, perché lo dice la descrizione: Basaltino (nero-blu),
Cenerino (cenere calda), Nembino (nuvola chiara), Nebbiolo (lilla pallido), Fosco (viola
inchiostro).

**Per non confonderli:**
- Il **Tuono** ha gli scuri grigio ardesia (nubi), le forme a zig-zag e il rame solo su punte e
  bobine: rame pieno si legge Brace.
- La **Marea** è blu saturo e pieno, con un accento caldo (corallo); niente bianco-azzurro e niente
  corpi trasparenti, che si leggono Tuono.
- L'**Ombra** ha il viola e la luce calda di candela.
- La **Pietra** non brilla quasi mai: quando c'è lava è ambra tenue, perché il fuoco è della Brace.
- **L'oro è solo delle leggendarie**: per questo la Brace usa il ferro e non l'ottone.

## 4. La scala della potenza

La regola che fa «vedere» la potenza. Le percentuali sono l'altezza della creatura nella zona
dell'illustrazione, e le applica lo script (§10.3), non lo strumento che disegna; una bestia lunga
si ferma prima, quando tocca il 90% della larghezza.

**La misura segue il ruolo.** Le creature non crescono tutte allo stesso modo (brief del gameplay,
§4), e la misura segue i loro PV: l'umanoide parte piccolo e finisce gigante, lo spirito arriva a
metà strada, la bestia è grande da subito.

| | Base | Fase 1 | Fase 2 | Risvegliata |
|---|---|---|---|---|
| **Umanoide** · due evoluzioni | ~40% | ~60% | ~82% | — |
| **Spirito** · una evoluzione | ~50% | ~70% | — | — |
| **Bestia** · solo base | ~60% | — | — | ~82% |
| **Leggendaria** | riempie il riquadro, ma la testa resta dentro | | | |

La linea di terra (dall'alto) scende con la misura: 80% fino a metà altezza, 85% fra il 60 e il
70%, 92% all'82%.

**Come cresce, gradino per gradino.** Il primo gradino sono le basi di umanoidi e spiriti; il
secondo le fasi 1 e le basi delle bestie; il terzo le fasi 2 e le bestie risvegliate. La fase 1
di uno spirito sta fra il secondo e il terzo: è la sua forma finale, e deve sembrarlo.

| | Primo gradino | Secondo gradino | Terzo gradino | Leggendaria |
|---|---|---|---|---|
| **Proporzioni** | testa grande quanto il corpo | testa ¼ dell'altezza; le bestie già adulte e massicce | eroiche, testa piccola; le bestie raddoppiano la massa | monumentale |
| **Sagoma** | cerchi, tutto morbido, 1–2 sporgenze | i primi angoli, 3–4 sporgenze | domina la forma della via, 5 o più sporgenze | tutte, con una simmetria solenne |
| **Cosa si aggiunge — umanoidi** | solo i materiali del tipo | un oggetto fatto a mano (un'arma, un attrezzo, una protezione) | equipaggiamento completo, con bordi di metallo | oro, gemme, incisioni geometriche |
| **Cosa si aggiunge — bestie** | — | armi naturali: corna, piastre, spine, creste | il corpo diventa un pezzo di paesaggio (falò, bosco, frana, scogliera), e si vede l'abilità | |
| **Cosa si aggiunge — spiriti** | un nucleo che brilla appena | il nucleo pieno, una parte in più (un anello, una cresta), il fenomeno che comincia (vortice, onda, banco di nebbia) | | |
| **Energia** | un luccichio | un effetto locale (mani, coda, arma) | aura, particelle, il suolo che reagisce | il luogo diventa l'elemento |
| **Colori** | 2–3 tinte, morbide | 3–4 tinte e un accento | tavolozza piena, contrasto alto | + oro antico |
| **Espressione** | curiosa, buffa | decisa | feroce (Aggro), ferma (Control), sorniona o concentrata (Utility); sicura di sé (bestie) | impassibile |
| **Inquadratura** | ad altezza d'occhi | appena dal basso | dal basso, posa eroica | dal bassissimo |
| **Sfondo** | sfumato, qualche luce sfocata | un accenno del luogo | il luogo, drammatico | un paesaggio epico |

**Prova della sagoma**: riempi di nero il disegno. Se dalla sola macchia nera non si capiscono il
gradino e la via, il disegno non è finito. Per una bestia, la base e la risvegliata messe vicine
devono sembrare la stessa creatura, e la seconda molto più grande.

## 5. Le tre vie

Le vie non hanno un colore loro (il segno della via lo mette già il gioco): si riconoscono dalla
forma e dai materiali. Così una forma Utility di Brace e una di Marea si somigliano nel *modo*, non
nel colore.

Le vie sono di umanoidi e spiriti. La bestia non ne ha: la sua forma risvegliata tiene la sagoma
della base, più grande e più piena, e mostra la sua abilità (§7).

| | Aggro | Control | Utility |
|---|---|---|---|
| **Sagoma** | spigolosa, a punta | squadrata, a blocchi | tonda, con parti che girano o fluttuano |
| **Postura** | in avanti, asimmetrica, in movimento | larga, simmetrica, piantata | leggera, sollevata, un gesto che lancia |
| **Cosa porta** | lame, artigli, punte, rostri | scudi **rettangolari**, gusci, piastre | uno strumento: lanterna, mantice, ampolla, campanaccio, astrolabio |
| **Materiali** | ferro brunito, ossidiana, osso | pietra, corteccia, guscio, piombo | vetro, stoffa, carta, legno lavorato |
| **Effetti** | scie e schegge che vanno **in avanti** | barriere, particelle che si posano (polvere, cenere, brina) | anelli, orbite, nebbie, fili di luce |
| **Luce** | controluce duro, di taglio | frontale, piena | emessa dallo strumento che tengono |

**Tre controlli**: una forma Aggro non è mai calma e non ha niente in orbita (quello che lancia va
in avanti; gli anelli di Volticchio non contano, sono il suo corpo); una forma Control non sembra
mai offensiva (se ha punte, stanno su un muro); una forma Utility ha sempre uno strumento o un
cerchio.

## 6. Il riquadro della carta

- **Zona dell'illustrazione: 678×430** (x 36, y 132 nella carta 750×1050; `ZONA_ILLUSTRAZIONE` in
  `src/grafica/carta-vuota.ts`). Il gioco ne mostra pezzi diversi, e il disegno deve reggerli tutti:

  | Dove | Cosa si vede |
  |---|---|
  | campo del duello (`.cr-arte`, 16:11 e 16:10) | almeno il 92% della larghezza e quasi tutta l'altezza |
  | miniature quadrate | solo il **63% centrale** della larghezza; le più piccole sono di **32 px** |
  | scelta dell'iniziale | un **cerchio di 124 px** dentro il quadrato centrale |

- **Area sicura**: testa e segni che restano stanno nel **55–60% centrale della larghezza**. Le
  bestie tengono la testa sull'asse centrale, non a un'estremità del corpo.
- **Tutte girate verso il bordo sinistro, con la luce che arriva dal lato verso cui guardano.** Così
  un'immagine uscita girata dall'altra parte si specchia e resta giusta.
- **I tratti che stanno da una parte sola si dicono «dal lato di chi guarda» o «dal lato lontano»**,
  mai destra e sinistra (la candela di Penombra, la spalla grossa di Basaltino): così anche
  specchiati restano giusti.
- **Leggibile a 32 px e dentro il cerchio**: forme grandi, figura chiara su fondo scuro o viceversa,
  nessun dettaglio minuscolo che regga da solo il disegno.
- Niente testo, lettere o cornici dentro l'illustrazione: quelle sono della carta.

---

## 7. Le 18 linee

| Tipo | Bestia · solo base, col Risveglio | Spirito · una evoluzione | Umanoide · due evoluzioni |
|---|---|---|---|
| Brace | **Tizzone** — ceppo acceso a quattro zampe | **Cenerino** — ricciolo di fumo che sale | **Favillo** — folletto d'esca a metà salto |
| Germoglio | **Muschietto** — bradipo seduto col ventaglio di mimosa | **Ghiandino** — tronchetto pieno di ghiande | **Felcina** — fatina col ricciolo di felce |
| Pietra | **Grevo** — porcellino di terra ad arco | **Basaltino** — pila di colonne esagonali | **Ciottolo** — bambino di sasso di fiume |
| Tuono | **Nembino** — zebù con la gobba di nuvola | **Volticchio** — sfera con gli anelli | **Scattino** — apprendista coi capelli a stella |
| Marea | **Corallina** — lamantino con la scogliera sul dorso | **Ondina** — onda a virgola con la perla | **Medusella** — bambina con la cresta di caravella |
| Ombra | **Fosco** — lucertola-marionetta d'ombra | **Nebbiolo** — velo di nebbia rasoterra | **Penombra** — viso diviso dalla luce di una candela |

Le tre iniziali sono una per famiglia, e quindi tre ritmi: Favillo è un eroe che cresce due volte,
Muschietto una bestia forte da subito, Ondina uno spirito che arriva a metà partita.

Ogni scheda dà la base, i segni che restano e le forme. Le bestie ne hanno una sola, quella
risvegliata: tiene l'attacco della base e aggiunge un'abilità passiva (brief del gameplay, §4.4),
ed è l'abilità a dire cosa disegnare. Gli spiriti hanno solo la fase 1, che è la loro forma finale.

### Brace

#### Favillo — umanoide, iniziale
*«Nasce dove una scintilla cade sul muschio secco, e da allora non sta ferma un attimo.»*

**Base.** Lui *è* quella scintilla sul muschio: un folletto fatto di esca, un batuffolo di muschio
secco color ruggine coi bordi che covano la brace (arancio vivo che sfuma nel rosso). In testa un
ciuffo di muschio con le punte accese, **non una fiamma**; occhi grandi color ambra; manine con
artigli di brace (*Graffio rovente*). Sempre a metà di un saltello, con due o tre scintille dietro.

**Segni che restano:** il corpo di muschio che cova la brace, il ciuffo dalle punte accese (nella
via Aggro diventa cresta, poi corona; nella Utility le punte brillano bianche), gli occhi d'ambra.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `fiammardo` (aggro 1) | Rogo ardente | Spadaccino d'esca, più alto e asciutto: un attizzatoio di ferro usato come stocco, la punta rovente; bracciali di cuoio bruciacchiato; il ciuffo è una cresta tirata all'indietro. Affondo basso. |
| `fiammagno` (aggro 2) | Corona ardente | Il re della fiamma, l'unica corona del gioco: il corpo d'esca arde a fiamma piena sotto piastre di ferro brunito con i ribattini; una corona di cinque braci vive; un grande attizzatoio-alabarda a uncino, rovente sul filo; spallacci di ferro a punta; schegge di brace che piovono in avanti. |
| `favillo-control-1` | Scorza di brace | Lastre squadrate di crosta di carbone coprono il corpo di muschio come un'armatura, con le giunture accese; il muschio si vede ancora fra le lastre e in testa (tutto carbone sarebbe il bambino di carbone del §9); uno scudo rettangolare di carbone; gambe larghe. |
| `favillo-control-2` | Mantello di fiamme | Alta e squadrata come la porta di un forno: un mantello di fiamme ferme tenuto chiuso davanti come un muro; le lingue puntano in fuori, chi colpisce si brucia. |
| `favillo-utility-1` | Fumo negli occhi | Burlone con un mantice da forgia sotto il braccio: soffia anelli di fumo che girano; sguardo furbo. |
| `favillo-utility-2` | Fiamma che guida | La guida: figura slanciata d'esca con una lanterna di ferro e vetro in cima a un'asta, dentro una fiamma bianca e ferma; le punte del ciuffo brillano bianche e ferme (una fiammella in testa riaprirebbe la trappola del §9). |

#### Tizzone — bestia
*«Un pezzo di legno che ha deciso di non spegnersi mai. Scalda le tasche d'inverno.»*

**Base.** Forte da subito, e si vede: una bestia bassa e massiccia, lunga come un tasso, fatta di
un ceppo che arde senza fiamma. Corteccia rosso brace con le punte annerite, gli anelli
dell'albero sul sedere, zampe corte come rami potati con artigli di radice. Quando apre la bocca,
dentro c'è un focolare (*Morso ardente*). Un filo di fumo dalla schiena; la testa bassa e testarda
di chi non si spegne.

**Segni che restano:** gli anelli del tronco, la corteccia rossa dalle punte nere, la
bocca-focolare, il filo di fumo.

| Id (file) | Abilità | Com'è |
|---|---|---|
| `tizzone-risveglio` | Focolare | Il falò che cammina: sulla schiena una catasta di ceppi che arde a fiamma alta, la corteccia spaccata lungo gli anelli con l'interno bianco-giallo, il fumo diventato un pennacchio corto e denso. Intorno alle zampe un cerchio di braci calde: il focolare a cui si scaldano le altre creature Brace. |

#### Cenerino — spirito
*«Lascia una scia grigia ovunque passi. Le braci sulla pancia si riaccendono quando ride.»*

**Base.** Un ricciolo di fumo e cenere che sale **in verticale**, grigio caldo, senza piedi: nel
mezzo tre braci a triangolo che si accendono quando ride, due occhietti di brace; la punta del
ricciolo si sbriciola in una scia di cenere.

**Segni che restano:** le tre braci a triangolo, gli occhietti di brace, il grigio caldo della cenere.
Il ricciolo che sale e la scia che si sbriciola sono della base: ognuna delle tre forme finali li
trasforma (braccia di fumo, torre, nube).

| Id (file) | Attacco | Com'è |
|---|---|---|
| `cenerino-aggro-1` | Pioggia di scintille | Una colonna di cenere alta e affilata, piegata in avanti come una fiammata: il ricciolo si è aperto in due braccia di fumo che scagliano manciate di scintille in avanti. |
| `cenerino-control-1` | Coltre di cenere | Una carbonaia viva: cenere chiara pressata in un blocco tozzo dai lati squadrati, la crosta sopra, gli occhi in una fessura e le tre braci che brillano dentro, dalle crepe (una torre con le finestre si leggerebbe come un edificio). Pesante e immobile. |
| `ceneraccio` (utility 1) | Nube di cenere | Una nube di cenere assonnata che galleggia, palpebre pesanti, con un anello di fumo che le gira intorno a metà corpo; le braci abbassate come lumini da notte. |

### Germoglio

#### Muschietto — bestia, iniziale
*«Dorme al sole con la foglia aperta. Se lo svegli, la foglia si chiude di scatto.»*

**Base.** Un bradipo adulto, grande e pesante, **seduto**, col pelo di muschio dove crescono
felcine e licheni: mascherina scura intorno agli occhi assonnati, braccia lunghissime con tre
artigli ricurvi per mano, una liana per coda (*Frustata*). Dalla schiena sale un ventaglio di
foglioline di mimosa sensitiva, sopra le spalle e dietro la testa, aperto al sole, che si chiude di scatto quando lo tocchi. Lento,
ma nessuno lo sposta.

**Segni che restano:** il ventaglio di mimosa, la mascherina, i tre artigli, il pelo di muschio,
lo stare seduto.

| Id (file) | Abilità | Com'è |
|---|---|---|
| `muschietto-risveglio` | Fotosintesi | Sveglio, finalmente, ma sempre seduto: gli occhi sono aperti e verdi dentro la mascherina, il ventaglio di mimosa è spalancato dietro di lui, largo quanto lui, come una vela che beve il sole. Il pelo è fiorito di fiorellini bianchi e piumini rosa, ne spuntano germogli, e dal ventaglio salgono fiocchi di luce verde: vanno alle altre creature Germoglio. Visto dal basso, come un gigante sereno. |

#### Felcina — umanoide
*«Leggera come una foglia: il vento la sposta da un bosco all'altro.»*

**Base.** Una fatina che galleggia nel vento: i capelli sono una fronda di felce che finisce in un
ricciolo a spirale (il germoglio che si srotola), gonna di foglie, lentiggini di spore sulle guance;
tiene in mano una piccola nube di spore.

**Segni che restano:** il ricciolo a spirale, le fronde come capelli, le lentiggini di spore, i
piedi che non toccano terra.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `felcina-aggro-1` | Foglia lama | Giovane schermitrice con uno stocco a forma di foglia, fronde tirate indietro, spalline di foglie. |
| `felcina-aggro-2` | Fronda tagliente | Maestra di lama con una grande falce-fronda seghettata dal filo pesante (uno scudo disegnato sarebbe il segno del Control, §5), armatura di fronde a strati, frange di felce; fendente in pieno movimento. |
| `felcina-control-1` | Scudo di felce | Scudiera con un grande scudo rettangolare di fronde intrecciate, una spirale incisa al centro; sospesa appena sopra il suolo, in posizione salda. |
| `felcina-control-2` | Rugiada del mattino | Dietro un pavese alto quanto lei, di fronde intrecciate e coperto di gocce di rugiada che curano; sospesa appena sopra il suolo, larga e salda. |
| `frondosa` (utility 1) | Spore soporifere | Erborista dei boschi dalla chioma di fronde rigogliosa, con un incensiere di vimini che spande spore assonnate; occhi sognanti. |
| `felcina-utility-2` | Polline urticante | Strega del polline: cappello a tesa larga fatto di un fiore e di una fronda; in mano un pennello enorme con le setole di stami, che scuote nell'aria nubi di polline giallo-verde che pungono; sorriso dispettoso. |

#### Ghiandino — spirito
*«Sotterra semi ovunque e si dimentica dove. Metà dei boschi dell'isola li ha piantati lui.»*

**Base.** Un tronchetto vivo, tozzo, bucherellato come gli alberi-granaio dove i picchi nascondono
le ghiande: **in ogni buco è infilata una ghianda**. Due occhi verdi luminosi in un nodo del legno,
braccia di rametto, un germoglio in cima. Cammina sfilandosi ghiande dal corpo e piantandole.

**Segni che restano:** i buchi con le ghiande, gli occhi verdi nel nodo, il germoglio in cima (nella
via Aggro diventa una cresta, nella Control una chioma).

| Id (file) | Attacco | Com'è |
|---|---|---|
| `ghiandino-aggro-1` | Ghianda rabbiosa | Furioso e cresciuto: si strappa una ghianda grossa come un masso e la brandisce come una mazza; il germoglio è diventato una cresta di foglie dentellate. |
| `quercione` (control 1) | Radici profonde | Quercia tozza e larga: tronco per corpo, radici grosse aperte come piedi e tutte in vista, una chioma bassa e piatta; le ghiande nei buchi sembrano borchie. Radici piantate vorrebbero dire terra da ritagliare, e un albero alto con la faccia è l'albero parlante di cento storie. |
| `ghiandino-utility-1` | Ritorno al seme | Regge una ghirlanda di rami che gira al contrario: dentro, le foglie tornano gemme e le gemme semi. |

### Pietra

#### Grevo — bestia
*«Un sasso che ha imparato a camminare. Ci mette un po', ma non si ferma.»*

**Base.** Un porcellino di terra di pietra grande come un cinghiale: dorso **ad arco** fatto di sette
fasce di arenaria color sabbia, bordate d'ardesia e coi segni dello scalpello; la testa sporge
davanti, sopra il guscio, con due antenne corte coi sassolini in punta; tante zampe corte sotto.
Va piano, ma niente lo ferma; per attaccare si chiude a palla e rotola (*Rotola*). Si disegna di lato, col corpo piegato a C
perché la testa arrivi al centro: visto davanti sarebbe la cupola del §9.

**Segni che restano:** le sette fasce, le antenne coi sassolini, la testa davanti al guscio.

| Id (file) | Abilità | Com'è |
|---|---|---|
| `grevo-risveglio` | Roccia madre | Grande come una collina: le sette fasce sono diventate strati di roccia, con vene di quarzo e muschio nelle crepe, e il dorso si inarca come un ponte. Sotto la volta trovano riparo sassolini vivi: le creature Pietra che protegge. Zampe come pilastri, polvere che si posa. |

#### Basaltino — spirito
*«Nato dalla lava raffreddata, conserva un cuore tiepido sotto la crosta nera.»*

**Base.** Uno spiritello fatto di poche colonne esagonali di basalto **nero-blu** impilate; in mezzo
al petto una crepa da cui filtra un bagliore tiepido, ambrato; gli occhi in una fessura più scura;
la spalla dal lato di chi guarda più grossa dell'altra (*Spallata*). Il bagliore resta tenue: qui comanda la crosta.

**Segni che restano:** gli esagoni, il cuore tiepido nella crepa, la spalla grossa.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `basaltino-aggro-1` | Colata improvvisa | Più alto e piegato in avanti: dalla schiena salgono colonne come canne d'organo, quelle delle spalle si aprono e ne colano rivoli di lava. Alla carica. |
| `basaltino-control-1` | Lastra di basalto | Basso e larghissimo, con una lastra di basalto enorme portata sulla schiena come uno scudo; le colonne delle gambe serrate come una palizzata. |
| `basaltone` (utility 1) | Magnete di lava | Schegge di basalto che gli girano intorno, tenute da linee magnetiche color ocra; braccia tese che attirano. |

#### Ciottolo — umanoide
*«Liscio come un sasso di fiume, rimbalza sull'acqua per divertimento.»*

**Base.** Un bambino di sasso di fiume: pelle liscia e lucida come bagnata, color sabbia a chiazze
come i ciottoli di un greto, una vena di quarzo bianco che gli attraversa il viso, una fascia di
giunco in vita. In mano un sasso piatto, pronto per un rimbalzello.

**Segni che restano:** la vena di quarzo, la pelle a chiazze lucida, la fascia di giunco; il sasso
piatto resta nella via Utility, che ci gioca.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `macigno` (aggro 1) | Rabbia di roccia | Lottatore massiccio fatto di massi tondi saldati, pugni enormi, polsi fasciati di giunco intrecciato, faccia arrabbiata; la vena di quarzo si incrina. |
| `ciottolo-aggro-2` | Valanga furiosa | Berserker colossale che scaglia massi in avanti a due mani, crepe di furia su tutto il corpo. |
| `ciottolo-control-1` | Pelle di selce | Corazza a lastre squadrate di selce scheggiata, come un muro di pietre focaie; braccia incrociate in guardia; chi lo colpisce fa scintille. |
| `ciottolo-control-2` | Scorza di fiume | Un bastione: ciottoli levigati fusi in un'armatura squadrata e pesante, l'acqua che gli scorre addosso, giunchi. |
| `ciottolo-utility-1` | Rimbalzo | Acrobata snello a metà di un salto elastico, un sasso piatto per mano, l'acqua che gli gocciola dai piedi. Niente superficie d'acqua: sarebbe un pavimento, e il ritaglio non la regge. |
| `ciottolo-utility-2` | Pietre del guado | Alto e concentrato, fa galleggiare davanti a sé una fila di pietre piatte che girano piano, come un ponte che si costruisce da solo. |

### Tuono

#### Scattino — umanoide
*«Una stellina carica di elettricità: dove passa, i capelli si drizzano.»*

**Base.** Un apprendista della torre di rame: capelli bianco-ciano dritti per l'elettricità statica
in cinque punte a stella, tunica color ciano con l'orlo a zig-zag, occhialoni dal bordo di rame
sulla fronte, guanti isolanti troppo grandi, una scintilla fra le dita (*Scossa*).

**Segni che restano:** i capelli bianco-ciano dritti (cinque punte; nella via Aggro una cresta), gli
occhialoni, lo zig-zag.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `saettone` (aggro 1) | Lampo a zig-zag | Lanciere giovane in corsa con una lancia-parafulmine dalla punta di rame, scie a zig-zag, i capelli come una cresta di lampi. |
| `scattino-aggro-2` | Saetta che trapassa | Campione delle tempeste: armatura di verderame con bobine di rame ai polsi, lancia lunghissima bianca incandescente in affondo, i capelli diventati una cresta a parafulmine, una scia di nube alle spalle. |
| `scattino-control-1` | Scarica che spegne | Ingegnere della messa a terra dietro un grande scudo rettangolare fatto di dischi isolanti impilati, color vetro verde chiaro ma dipinti pieni (§10.3). |
| `scattino-control-2` | Campo statico | Il generatore vivente: armatura a bobine, spallacci a bobina, stivali larghi; fra le bobine degli spallacci e quelle degli stivali, una gabbia squadrata di archi statici che crepitano (una cupola sarebbe tonda, cioè Utility). |
| `scattino-utility-1` | Scossa stordente | Burlone con una dinamo a manovella sulla schiena e una bacchetta che sprizza scintille, occhialoni calati. |
| `scattino-utility-2` | Fulmine e via | Il postino della tempesta: stivali alati, una borsa piena di buste sigillate e senza scritte; corre così veloce che si lascia dietro una scia di luce. |

#### Volticchio — spirito
*«Gira su se stesso per caricarsi. Se gira troppo, gli viene il capogiro.»*

**Base.** Una sfera armillare viva: un nucleo tondo di luce ciano con due occhi, avvolto da due
anelli sottili che girano (rame solo sui perni). Se gira troppo, gli occhi diventano due spirali (si racconta, non si disegna: il disegno lo
prenderebbe alla lettera).

**Segni che restano:** gli anelli (due da base, tre nella forma finale), il nucleo con gli occhi,
le linee di rotazione.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `volticchio-aggro-1` | Anello elettrico | Tre anelli, diventati aureole seghettate ed elettrificate, inclinate in avanti, che girano intorno al nucleo; scintille sparate in avanti. |
| `volticchio-control-1` | Assorbi corrente | Condensatore vivente: tre anelli ispessiti di isolante color vetro verde chiaro, dipinti pieni, con le bobine; archi di fulmine corti gli si avvolgono nel nucleo. |
| `anellampo` (utility 1) | Luce per i viandanti | Sfera armillare elegante a tre anelli incisi con tacche senza scritte, che proietta in avanti, dal nucleo, un cono di luce corto (un fascio lungo uscirebbe dal riquadro). |

#### Nembino — bestia
*«Una nuvoletta che brontola. Se è di cattivo umore, piove solo su di te.»*

**Base.** Uno zebù della tempesta, adulto e pesante: pelle **liscia** come un cumulo, bianca e grigio
chiaro con le ombre color ardesia; muso lungo; sul dorso una gobba tonda che è una nuvoletta che
brontola e piove; corna lunghe con la punta di rame; zoccoli scuri; sopracciglia aggrottate.
Permaloso.

**Segni che restano:** la gobba-nuvola che piove, le corna con la punta di rame, il broncio.

| Id (file) | Abilità | Com'è |
|---|---|---|
| `nembino-risveglio` | Piove su di te | La pelle si è fatta grigio ardesia e le corna sfrigolano. La gobba è un nembo alto dalla cima piatta, e una nuvoletta, legata alla gobba da una scia, pende davanti alle corna: sotto, una colonna corta di pioggia e un fulmine, fino all'altezza degli zoccoli. Piove solo su di te. |

### Marea

#### Ondina — spirito, iniziale
*«Una goccia che non si asciuga mai. Lascia piccole pozzanghere dove dorme.»*

**Base.** Un'onda piccola che si arriccia su se stessa: sagoma **a virgola**, corpo blu pieno; solo
la cresta di schiuma sembra vetro (verde acqua pallido coi riflessi bianchi, ma dipinta piena: §10.3). Nella curva una perla che brilla come un cuore, due
occhi tondi, e sotto, sempre, una pozzanghera coi cerchi. Nessun tratto umano, in nessuna forma.

**Segni che restano:** la perla, i due occhi tondi, la cresta di schiuma, la pozzanghera. La curva
a virgola è della base: la forma finale la trasforma (onda alta, pozza, gorgo).

| Id (file) | Attacco | Com'è |
|---|---|---|
| `ondalta` (aggro 1) | Alta marea | Un'onda alta che si impenna in avanti, la lunga cresta di schiuma tirata all'indietro, la perla più grande e accesa; spruzzi e conchiglie lanciati davanti. |
| `ondina-control-1` | Acqua che ristora | Una pozza di scoglio viva, larga e squadrata, coi bordi di roccia: dentro, acqua luminosa che cura; l'onda riposa. |
| `ondina-utility-1` | Risacca | Un gorgo: l'onda si avvolge in un anello che risucchia all'indietro. |

#### Corallina — bestia
*«I suoi rami ospitano pesciolini minuscoli che la puliscono in cambio di riparo.»*

**Base.** Un lamantino adulto, blu, massiccio e gentile: occhi morbidi, baffi; sul dorso rami di
corallo come una scogliera in miniatura, e tre pesciolini che gli nuotano intorno. Soffia una
bolla (*Bolla*). Lento, ma pesa come uno scoglio.

**Segni che restano:** i rami di corallo, i pesciolini (ci sono sempre), il muso tondo coi baffi.

| Id (file) | Abilità | Com'è |
|---|---|---|
| `corallina-risveglio` | Pesciolini pulitori | Sul dorso una vera barriera corallina, con anemoni e ventagli di mare; intorno un banco di pesciolini pulitori che le gira attorno in un anello stretto: sono loro che vanno a pulire le altre creature Marea, ma nel disegno restano vicini (un nastro lungo uscirebbe dal riquadro). Bolle che salgono. |

#### Medusella — umanoide
*«Trasparente come il vetro: la vedi solo quando la luce la attraversa.»*

**Base.** Una bambina della caravella portoghese: in testa il galleggiante a cresta, una vela
che sembra vetro, verde acqua pallido coi riflessi bianchi e un bagliore dentro, ma dipinta piena (§10.3);
il corpo è pieno, blu profondo; tentacoli a nastro blu e corallo come gonna; un pungiglione color
corallo, sottile come uno spillo.

**Segni che restano:** la cresta-vela color vetro, i tentacoli blu e corallo, il pungiglione.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `medusella-aggro-1` | Tentacolo fulmineo | Schermitrice con un paramano di conchiglia bianca sul braccio, che frusta un tentacolo come una spada-frusta, velocissima. |
| `medusella-aggro-2` | Pioggia di filamenti | La cresta-vela è diventata grande come una vela di barca; da lì scaglia in avanti una pioggia di filamenti urticanti. |
| `medusella-control-1` | Pelle urticante | La cresta si è fatta un elmo-scudo alto e piatto, a forma di pinna, con la frangia urticante solo sul bordo in basso; postura chiusa. |
| `medusella-control-2` | Abbraccio di tentacoli | Piantata, con la cresta alta come uno stendardo e i tentacoli tesi e incrociati in un graticcio largo che trattiene. |
| `medusalta` (utility 1) | Veleno lento | Alchimista della caravella: la cresta come un cappello, tentacoli come vesti, una ciotola larga e bassa di vetro smerigliato dove gira lento un veleno color corallo. |
| `medusella-utility-2` | Abbraccio urticante | Tiene alto sopra la testa un cerchio di tentacoli che gira, come un girotondo urticante. |

### Ombra

#### Fosco — bestia
*«Vive negli angoli delle stanze. Se ti giri di scatto, fa finta di essere un'ombra qualsiasi.»*

**Base.** Una lucertola-marionetta delle ombre cinesi, lunga come un cane, sinuosa: sagoma piatta di
carta viola inchiostro, ritagliata, con i perni d'argento alle giunture; creste di carta strappata
sulla schiena; gli occhi sono due fori a mezzaluna pieni di luce gialla di candela (fori veri verrebbero ritagliati); coda
arricciata. Sempre pronta a balzare da un angolo buio. Si disegna **di profilo e piatta**, con la
testa alzata sopra il centro: di tre quarti smetterebbe di essere una marionetta.

**Segni che restano:** i perni alle giunture, gli occhi-foro di luce, la coda arricciata, la
piattezza da carta.

| Id (file) | Abilità | Com'è |
|---|---|---|
| `fosco-risveglio` | Ombra qualsiasi | La marionetta è cresciuta e le giunture si sono moltiplicate. Dietro di lei, attaccata ai suoi piedi, una sagoma scura enorme e piatta fatta di molte bestie sovrapposte (corna, ali, code, nessuna intera): nessuno sa più dove colpirla, e le creature Ombra non hanno debolezza. |

#### Nebbiolo — spirito
*«Compare all'alba nelle valli e svanisce appena il sole scalda l'aria.»*

**Base.** Un velo di nebbia densa, basso e **orizzontale**, dipinto come una forma piena, lilla pallido che sfuma nel rosa dell'alba, due
occhi calmi a mezzaluna, cristalli di brina sui bordi (*Tocco gelido*); scivola rasoterra.

**Segni che restano:** i cristalli di brina, gli occhi a mezzaluna, il lilla-rosa dell'alba. Il velo
basso e orizzontale è della base e della via Aggro.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `nebbiolo-aggro-1` | Brina rabbiosa | Il velo si rapprende in spuntoni di ghiaccio che puntano in avanti, rasoterra, in un'ondata di brina; occhi arrabbiati, artigli di brina. |
| `nebbiolo-control-1` | Foschia gelida | La nebbia si rapprende in una lastra squadrata di brina, larga quanto alta, con gli occhi calmi al centro (una colonna si leggerebbe come una figura in piedi, §9). |
| `caligine` (utility 1) | Foschia | Lunghi nastri di nebbia, pieni, che girano in ampi cerchi intorno ai due occhi a mezzaluna; dentro, bagliori di brina. |

#### Penombra — umanoide
*«Abita il confine fra luce e buio, dove le cose non sono né l'una né l'altro.»*

**Base.** Una figurina col **viso scoperto**, metà illuminato e metà in ombra: sulla spalla dal lato di chi
guarda porta un mozzicone di candela acceso, e la sua luce cade sulla metà vicina del viso in una mezzaluna sottile. La mano
vicina è normale, quella dal lato lontano più grande, fatta d'ombra (*Mano d'ombra*). Abito metà
giallo candela e metà viola scuro. Niente maschera, niente
cappuccio.

**Segni che restano:** il viso diviso dalla luce, la candela sulla spalla, la mano d'ombra, la
mezzaluna.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `penombra-aggro-1` | Buio improvviso | Soffia sulla candela: la fiamma si piega in avanti e il buio esplode come una macchia d'inchiostro che si fa lama a mezzaluna. |
| `penombra-aggro-2` | Eclissi | Alle spalle un sole nero cerchiato di luce; una falce a doppia mezzaluna; controluce drammatico. |
| `tenebrone` (control 1) | Notte fonda | Cavaliere alto in armatura scura, pesante e squadrata; dalla feritoia a mezzaluna dell'elmo esce la luce della candela; sul braccio lontano un guanto d'ombra enorme. |
| `penombra-control-2` | Catene d'ombra | Il carceriere: ceppi d'ombra e un grande anello di chiavi alla cintura; sulla spalla dal lato di chi guarda il mozzicone è diventato un cero alto e dritto, con la cera colata sull'armatura. |
| `penombra-utility-1` | Tempo all'indietro | Cronomante con un astrolabio dal quadrante a soli puntini, senza numeri; due lunghe lancette gli girano intorno all'indietro. |
| `penombra-utility-2` | Stelle vicine | L'astronomo dell'Osservatorio: un cannocchiale d'argento scuro sottobraccio (l'ottone si leggerebbe come oro, che è delle leggendarie), una carta del cielo arrotolata alla cintura, poche stelline accese raccolte intorno alla mano libera (un cielo pieno di stelle diventerebbe uno sfondo). |

---

## 8. Le leggendarie

Non si evolvono: nascono in cima alla scala. Ognuna dorme nel luogo della Spedizione di cui era il
boss (valle, grotte, vetta), e il suo disegno **è** quel luogo. Sono le sole con l'oro.

#### Vorago — ombra · attacco *Voragine*
*«Un vortice di buio che inghiotte la luce. Si dice dorma sul fondo della valle.»*

Il lupo che inghiotte la luce (dal mito, non da un gioco). Enorme, acciambellato sul fondo della
valle come una collina; il pelo è un vortice lento di notte, a spirale; scie corte di luce rubata (stelle,
i fuochi lontani dei villaggi) gli girano intorno al muso ed entrano nelle fauci; gli occhi sono due pozzi con un anello di
luce pallida. Al collo, come un collare, **il bordo di pietra di un pozzo**, intarsiato d'oro antico.
Inquadratura dal bassissimo, ma la testa resta dentro il riquadro.

**Segni:** la spirale, gli occhi-pozzo, il bordo del pozzo, la luce che curva verso di lui.

#### Fornace — brace · attacco *Eruzione*
*«Il cuore della montagna. Quando respira, le grotte si scaldano per giorni.»*

Il titano della forgia, seduto dentro la montagna: corpo di roccia vulcanica, il petto è una fornace
con una grata di ferro dietro cui pulsa il cuore fuso (**è l'unico petto-focolare del gioco**); sulle
spalle due camini che fumano; barba di lava lenta; mani enormi come incudini. Quando respira, la
grata si accende e le costole si allargano come un mantice. Fasce d'oro antico con incisioni geometriche (le rune verrebbero disegnate come lettere); tutta la
grotta è arancione.

**Segni:** la grata sul petto, i camini sulle spalle, la barba di lava.

#### Tempestra — tuono · attacco *Tempesta perfetta*
*«Si vede solo dalla vetta, nei giorni di temporale: un lampo che non si spegne.»*

Una creatura di tempesta che plana sopra la vetta: un corpo **ad anello** di nube temporalesca
color ardesia, spesso, attorno a **un foro rotondo, l'occhio del ciclone**, riempito da un disco
pieno di azzurro chiaro: il cielo sereno, dipinto (un cielo vero sarebbe uno sfondo);
davanti, una testa piccola con una cresta di nube; quattro ali a falce; venature di fulmine ciano
sempre accese; una coda di fulmine frastagliata che finisce in una forcella. Lungo il bordo
esterno, piastre di verderame filettate d'oro, appuntite come antichi parafulmini. Vista dal basso, quasi
simmetrica.

**Segni:** il foro dell'occhio del ciclone, le quattro ali a falce, le venature sempre accese.

---

## 9. Originalità: le trappole evitate

Ogni sagoma è stata controllata contro le creature famose di altri giochi e film. La colonna di
mezzo dice a cosa somigliava la strada ovvia; è una lista di **cose da non fare**.

| Dove | Strada ovvia, e a cosa somigliava | Scelta fatta |
|---|---|---|
| Favillo, Fiammardo | bambino di carbone con la fiamma in testa che diventa guerriero con lame sulle braccia (Charcadet e Ceruledge) | folletto d'esca color ruggine, ciuffo di muschio; l'arma è un attizzatoio |
| Ondina | goccia blu con la punta arricciata (lo Slime di Dragon Quest) | onda a virgola con la perla nella curva |
| Ghiandino | sacco di ghiande che perde (Totoro), fardello enorme (i Korok di Zelda), barba di muschio (l'Albero Deku) | tronchetto bucherellato con le ghiande nei buchi |
| Muschietto | foglia-ombrello in testa (Totoro) | ventaglio di mimosa sulla schiena |
| Medusella | medusa di vetro a forma di bambina, velenosa, «matriarca» (Nihilego e Lusamine) | caravella portoghese: cresta-vela color vetro ma dipinta piena, corpo pieno, niente matriarca |
| Penombra | figurina scura con maschera bianca e cappuccio (Senza Volto, il Cavaliere di Hollow Knight) | viso scoperto diviso dalla luce di una candela |
| Nembino | lana di nuvola e cornetti, cioè un agnello (Mareep, Wooloo) | pelle liscia di cumulo, muso lungo, gobba-nuvola |
| Tempestra | uccello del tuono (Zapdos); manta volante (Mantine, Celaray) | corpo ad anello con l'occhio del ciclone come foro, quattro ali a falce |
| Nebbiolo | spettro di ghiaccio lilla con la corona (Froslass, Shiva) | resta un velo rasoterra anche quando carica: niente figura in piedi, niente corona |
| Grevo | cupola col musetto che sbuca da sotto (Kabuto) | dorso ad arco, testa davanti al guscio |
| Grevo risvegliato | insetto corazzato gigantesco con tanti occhi blu luminosi (gli Ohmu di Nausicaä) | resta il porcellino di terra: sette fasce, due antenne coi sassolini, la testa davanti |
| Vorago | collare di rune spezzato (Fenrir come lo disegnano Final Fantasy e God of War) | il bordo di pietra di un pozzo |
| Fosco | nero piatto con grandi occhi gialli (gli Heartless di Kingdom Hearts) | marionetta d'ombra viola coi perni, occhi-foro di luce |
| Corallina risvegliata | banco di pesci che compone una figura (Wishiwashi) | i pesci girano in anello e restano pesci |
| `penombra-aggro-2` | una spada bianca e una nera (Kirito) | una falce a doppia mezzaluna |
| Muschietto risvegliato | bradipo pigro che si sveglia e si alza a braccia aperte (la linea di Slakoth); albero sul dorso (Torterra) | resta seduto: si sveglia aprendo gli occhi e il ventaglio; sul dorso solo fiori |
| Scattino | roditore giallo, testa a stella | apprendista coi capelli elettrici e gli occhialoni |
| Cenerino | palline di fuliggine nere con due occhi (Ghibli) | ricciolo di fumo grigio caldo con le tre braci |
| Forme risvegliate | un simbolo sopra la testa, un'aura arcobaleno, un bozzolo di luce (le megaevoluzioni) | nessun simbolo: la stessa creatura, cresciuta, con l'abilità in vista |

**Motivi tenuti a una forma sola**, perché ripetuti indeboliscono la serie: la corona (Fiammagno),
il mantello (`favillo-control-2`), il petto-focolare (Fornace), la lanterna (`favillo-utility-2`),
l'incensiere (Frondosa), le chiavi (`penombra-control-2`), la nuvola assonnata (Ceneraccio). Le
stelle sono di due forme che si rispondono: Vorago le inghiotte, `penombra-utility-2` le tira
vicine. Scudi, anelli e aureole invece si ripetono di proposito: sono la grammatica delle vie (§5).

**Regole per i disegni che verranno:**
- Mai nominare altri giochi, serie o personaggi nei prompt: si descrivono i tratti, non le fonti.
- Se un'immagine generata somiglia a una creatura esistente, **si butta**, non si ritocca: il
  ritocco tiene la sagoma, ed è la sagoma che somiglia.
- Fra le nostre: nessuna base ha la sagoma di un'altra base (tabella del §7).

---

## 10. Produzione

### 10.1 Chi disegna

Il design (questo documento), i prompt, il controllo di ogni immagine, la coerenza fra le forme, il
ritaglio, gli sfondi e l'inserimento nel gioco: li faccio io. **La resa finale al livello che hai in
mente no, non con quello che c'è su questo PC**: qui non ho un generatore d'immagini, e quello che
disegno io è codice (SVG, o pixel fatti di rettangoli). Va benissimo per sagome, sfondi e
segnaposto; per l'arte finale resta chiaramente sotto lo stile che ti piace. Il livello lo
conosci: sono i ritratti di `src/ui/ritratto.ts`.

Con un generatore collegato (una chiave API, o il server MCP di PixelLab o di Retro Diffusion) faccio
io tutto il giro: genero, guardo ogni immagine, correggo il prompt, rigenero, compongo, metto nel
gioco. A te resta approvare.

### 10.2 Prima di produrre: dove va il disegno

Oggi il gioco legge solo **carte intere** 750×1050, testi compresi. Con 81 disegni è questo il collo
di bottiglia: 81 carte da comporre a mano, e da rifare appena cambia un numero. Va deciso **prima**
di disegnare, in uno di due modi:

- **Il gioco accetta la sola illustrazione** (per esempio `asset/illustrazioni/<id>.png`, 678×430)
  e compone da sé la carta provvisoria attorno: i numeri si aggiornano da soli. È una modifica al
  codice delle carte, da fare quando l'altra sessione ha finito di cambiare le creature.
- **Uno script compone le carte intere**: esporta la carta provvisoria (testi e numeri veri) e ci
  incolla l'illustrazione nella zona. Nessuna modifica al gioco; quando cambia un numero si
  rilancia lo script.

### 10.3 Il metodo per restare coerenti

1. **La creatura si genera da sola, su un fondo di tinta unita** (grigio chiaro o antracite, quello
   che stacca di più dalla creatura), e lo script lo toglie. Il fondo trasparente non si chiede:
   ChatGPT spesso disegna una finta scacchiera, e Midjourney non ha un modo per averlo. Misura (§4),
   linea di terra, area sicura (§6), ombra a terra e sfondo li mette lo script: così ogni gradino è
   davvero più grande del precedente in tutti gli 81 disegni, e nessun taglio del gioco li mutila.
   Per la stessa ragione le parti di vetro (la vela di Medusella, la cresta di Ondina, gli isolanti
   di Scattino e di Volticchio, la ciotola di Medusalta) si chiedono **con l'aspetto del vetro ma
   dipinte piene**: una parte davvero trasparente si porta dietro il fondo, e quando lo script lo
   toglie diventa un buco. Lo stesso per fumo, nebbia, nuvole e luce: si chiedono **come forme
   piene, coi bordi netti**, perché una velatura mescola il fondo alla creatura e lo script non sa
   più dove tagliare. E per lo stesso ritaglio: niente pavimenti, acqua o cielo sotto o dietro la
   creatura (la pozzanghera di Ondina è un segno suo, piccola e attaccata al corpo: resta), niente
   ombra a terra, e gli effetti restano vicini al corpo.
2. **Gli sfondi li disegno io in codice**, uno per tipo e per gradino della scala: sfumatura con i
   colori della tavola, particelle del tipo (scintille, spore, polvere, archi, bolle, veli),
   l'accenno del luogo. Sono le parti dove il codice basta, e restano uguali per tutta la serie.
3. **Una linea alla volta, la base per prima.** Si approva la base; ogni evoluzione si genera
   **allegando le immagini già approvate della linea** (la base; per una fase 2 anche la fase 1
   della stessa via, e a Midjourney solo quella) e chiedendo una versione più vecchia e più forte della stessa creatura, da
   sola. La forma risvegliata di una bestia si chiede come la stessa creatura,
   cresciuta e al massimo delle forze, con la sua abilità in vista: mai come una specie nuova.
4. **Lo stesso blocco di stile in ogni prompt**, parola per parola, e così l'inquadratura, il
   gradino (§4) e la via (§5): in [`prompt-creature.md`](prompt-creature.md) li mette lo script, non
   una mano che ricopia. Se il blocco cambia, si rifà la prova.
5. **Le tre fasi approvate di una via diventano il riferimento** per le altre due vie della stessa
   linea.
6. **Controllo prima di accettare:** prova della sagoma (§4), i tre controlli delle vie (§5), area
   sicura e lettura a 32 px (§6), segni che restano (§7), trappole (§9).

### 10.4 I prompt

In inglese: gli strumenti di immagini lo seguono meglio. Cosa evitare nella scrittura, perché i
modelli lo prendono alla lettera:
- *card*: disegnano una carta sotto la creatura; *letters*: disegnano lettere (si scrive
  *envelopes*);
- «alto due teste»: possono disegnare due teste (si scrive *head as big as the body*);
- *imp*: porta corna e coda; *triangles*, *blocks*: li disegnano come decorazioni (si scrive
  *angular, pointed silhouette*);
- *evolve*, *phase 1 form*, *final form*, *legendary*: spingono verso i mostri tascabili famosi
  (si scrive *an older, stronger version of the same creature*, *an ancient guardian creature*);
- *awakened*, *mega*, *ultimate form*: spingono verso le megaevoluzioni (per la forma
  risvegliata si scrive *the same creature, fully grown and at full power*);
- una pelle scura su una figura umana senza dire che non è umana: esce un ragazzino (si scrive
  *elemental creature made of …, not a human*);
- *not*, *no*, *without* nel testo per Midjourney: legge la parola e non la negazione («no mask»
  dà una maschera). Quello che non si vuole va solo nel `--no`, e nel `--no` non va niente che il
  prompt chiede («a baby animal» toglierebbe anche l'animale: si scrive *a cub*);
- similitudini con un nome dentro («come un faro», «i fuochi dei villaggi», «come un branco»): il
  nome si disegna. Si scrive cosa si vede;
- destra e sinistra: non sopravvivono allo specchio (§6). Si scrive *nearer the viewer*, *far
  side*, *ahead*;
- codici esadecimali e percentuali: ignorati, o disegnati come scritte. I colori si dicono a parole;
  la tavola si allega solo se escono sbagliati.

**La resa scelta è il dipinto anime** (08/12/2026). I prompt di tutti gli 81 disegni, uno per
ChatGPT e uno per Midjourney, sono in [`prompt-creature.md`](prompt-creature.md), con la prova da
cui partire e il modo d'uso. Li scrive [`arte/prompt-creature.mjs`](arte/prompt-creature.mjs)
dalle schede di questo documento:

- stile, inquadratura, gradini (§4) e vie (§5) sono scritti lì una volta sola, e ogni prompt li
  ripete parola per parola;
- il gradino e le immagini da allegare si ricavano dal ruolo della forma, non si scrivono a mano;
- dove una scheda dà un'espressione sua (Nebbiolo calmo, Ceneraccio assonnato), vince quella;
- una forma che cambia proprio uno dei segni che restano (il ciuffo di Favillo che diventa corona)
  dice i suoi: a Midjourney «riconoscibile dal ciuffo» e «una corona al posto del ciuffo»
  arriverebbero come due ordini opposti;
- le creature lunghe e basse (quasi tutte le bestie, Nebbiolo, Vorago, Tempestra) si chiedono in
  orizzontale, e le bestie e le leggendarie di tre quarti davanti, così la testa resta al centro
  (area sicura, §6); Fosco di profilo e piatto, Tempestra vista da sotto, Grevo di lato col corpo
  a C (davanti sarebbe la cupola del §9);
- ogni parte si chiede piena e coi bordi netti, fumo e nebbia compresi, e a Midjourney si toglie
  sempre l'ombra a terra (tranne alle creature d'Ombra, dove «shadow» è il loro corpo): sono le
  cose che il ritaglio non regge (§10.3);
- un fondo per linea, uguale per tutte le sue forme: Midjourney si porta dietro il fondo
  dell'immagine allegata;
- le trappole che toccherebbero un tratto voluto (la crosta di carbone di Favillo, i capelli a
  stella di Scattino) si dicono solo a ChatGPT, che capisce «avoid»;
- lo script si ferma, senza scrivere niente, se un prompt contiene una delle parole da evitare
  qui sopra, il nome di un altro gioco, un codice colore o, nel testo per Midjourney, una negazione.

Quando cambia una scheda, si cambia la sua voce nello script e lo si rilancia. Il blocco di stile
della pixel art e i primi prompt di prova sono nel commit `b065018`.

### 10.5 Strumenti

| Strumento | Per cosa | Come lavoriamo | Costo |
|---|---|---|---|
| **ChatGPT (immagini)** | dipinto anime; versioni nuove della stessa creatura partendo da un'immagine | lo usi già (una delle immagini in `asset/carte/` viene da lì): tu generi coi miei prompt, io guardo i risultati, correggo e compongo | già ce l'hai |
| **API OpenAI (gpt-image)** | come sopra, ma automatico | con la chiave in una variabile d'ambiente genero io | a token: circa 0,03–0,30 $ a immagine secondo qualità e misura |
| **PixelLab** | pixel art vera (griglia pulita), personaggi e animazioni | ha un server MCP per Claude Code: lo colleghi una volta e lo guido io | abbonamento a crediti |
| **Retro Diffusion** | pixel art vera, anche scene | API, server MCP o Replicate: lo guido io | a crediti |
| **Midjourney** | dipinto, il più bello a occhio, stile costante coi riferimenti | solo a mano | abbonamento |
| **Aseprite** / **Pixelorama** | ritocco a mano dei pixel | — | ~20 € / gratis |

### 10.6 Dopo il disegno

- **Composizione**: lo script toglie il fondo, gira verso sinistra le immagini uscite al contrario,
  porta la creatura alla misura della sua fase (si misura il corpo: le scintille staccate non
  contano, sennò la rimpicciolirebbero), la mette sulla linea di terra (chi galleggia un po' più
  su, con l'ombra staccata: Felcina e tutte le sue forme, Cenerino, `cenerino-aggro-1` e
  Ceneraccio, Volticchio e le sue forme, `favillo-utility-2`, Tempestra), aggiunge ombra e
  sfondo e salva 678×430 (o la carta intera, secondo il §10.2).
- **Pulizia della pixel art**: le immagini «a pixel» dei modelli generici hanno pixel di grandezze
  diverse; lo script le riporta su una griglia vera e sulla tavolozza del tipo.
- **Nomi dei file**: l'id della prima colonna delle tabelle del §7, col nome di prima per le 13
  forme che l'hanno tenuto, e `<base>-risveglio` per le forme risvegliate.
