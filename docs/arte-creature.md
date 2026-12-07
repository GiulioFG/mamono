# Le creature: ridisegno e direzione artistica

*Versione 2 — 08/12/2026. Documento di lavoro: cambia insieme ai disegni.*

Questo documento ridisegna tutte le creature dell'avventura (18 basi, 3 leggendarie e le forme
delle vie) e fissa le regole perché 129 disegni fatti in momenti diversi, magari con strumenti
diversi, sembrino una famiglia sola. Le regole valgono qualunque cosa li disegni.

Nelle tabelle la prima colonna è **l'id, cioè il nome del file** (`asset/carte/<id>.png`). Le 21
forme che hanno tenuto il nome di prima si salvano con quello (`fiammardo.png`, non
`favillo-aggro-1.png`: il controllo degli asset rifiuta il secondo). I nomi veri restano tuoi, in
`asset/nomi.txt`.

Le forme sono descritte tutte anche se il numero delle evoluzioni sta cambiando: quelle che
spariscono si saltano, le altre restano valide così come sono.

## In breve

- **Tre famiglie per ogni tipo: una bestia, uno spirito, un umanoide.** I tre di un tipo non si
  somigliano più fra loro, e mostri ed eroi convivono come nello stile che ti piace.
- **La potenza si vede dalla sagoma**: quanto spazio occupa, proporzioni, quante sporgenze, cosa
  si aggiunge al corpo. Una base è piccola e tonda; una fase 2 è grande, spigolosa e piena.
- **La via si legge dalla forma**: Aggro spigoloso e lanciato in avanti, Control squadrato e
  piantato, Utility tondo e con uno strumento in mano.
- **Ogni linea ha due o tre segni che non perde mai**: è ciò che fa riconoscere un'evoluzione al
  primo sguardo.
- **I materiali vengono dai luoghi dell'arcipelago**: cave e forge delle Isole Ardenti, serre e
  torre di rame delle Isole Verdi, porti nella nebbia e biblioteche senza finestre delle Isole
  Scure. È ciò che rende il mondo tuo e non di un altro gioco.
- **La creatura si disegna da sola, su fondo trasparente**; misura, linea di terra e sfondo li mette
  uno script. Così la scala della potenza è esatta su tutte le 129 forme, non affidata al caso.

![La scala della potenza e le tre vie](arte/scala-e-vie.svg)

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
  anche piccola, va d'accordo coi ritratti a pixel che il gioco ha già, e su 129 disegni le
  differenze fra un'immagine e l'altra si notano meno.
- **B. Illustrazione dipinta anime**, come l'arte grande delle unità. Più spettacolare sulla carta
  intera, più difficile da tenere coerente su 129 disegni.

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

La regola che fa «vedere» la potenza. Vale per tutte le linee, in tutte le vie. Le percentuali si
riferiscono all'altezza della zona dell'illustrazione e le applica lo script (§10.3), non lo
strumento che disegna.

| | Base | Fase 1 | Fase 2 | Leggendaria |
|---|---|---|---|---|
| **Altezza della creatura** | ~40% | ~60% | ~82% | riempie il riquadro, ma la testa resta dentro |
| **Linea di terra** (dall'alto) | 80% | 85% | 92% | — |
| **Proporzioni** | testa grande quanto il corpo | testa ¼ dell'altezza | eroiche, testa piccola; le bestie triplicano la massa | monumentale |
| **Sagoma** | cerchi, tutto morbido, 1–2 sporgenze | i primi angoli, 3–4 sporgenze | domina la forma della via, 5 o più sporgenze | tutte, con una simmetria solenne |
| **Cosa si aggiunge — umanoidi** | solo i materiali del tipo | un oggetto fatto a mano (un'arma, un attrezzo, una protezione) | equipaggiamento completo, con bordi di metallo | oro, gemme, rune |
| **Cosa si aggiunge — bestie** | solo i materiali del tipo | armi naturali: corna, piastre, spine, creste | il corpo diventa un pezzo di paesaggio (falò, bosco, frana, scogliera) | |
| **Cosa si aggiunge — spiriti** | solo i materiali del tipo | un nucleo o un frammento che brilla, una parte in più (un anello, una cresta) | strutture in orbita, o il fenomeno intero (vortice, mareggiata, tempesta) | |
| **Energia** | un luccichio | un effetto locale (mani, coda, arma) | aura, particelle, il suolo che reagisce | il luogo diventa l'elemento |
| **Colori** | 2–3 tinte, morbide | 3–4 tinte e un accento | tavolozza piena, contrasto alto | + oro antico |
| **Espressione** | curiosa, buffa | decisa | feroce (Aggro), ferma (Control), sorniona o concentrata (Utility) | impassibile |
| **Inquadratura** | ad altezza d'occhi | appena dal basso | dal basso, posa eroica | dal bassissimo |
| **Sfondo** | sfumato, qualche luce sfocata | un accenno del luogo | il luogo, drammatico | un paesaggio epico |

**Prova della sagoma**: riempi di nero il disegno. Se dalla sola macchia nera non si capiscono la
fase e la via, il disegno non è finito.

## 5. Le tre vie

Le vie non hanno un colore loro (il segno della via lo mette già il gioco): si riconoscono dalla
forma e dai materiali. Così una forma Utility di Brace e una di Marea si somigliano nel *modo*, non
nel colore.

| | Aggro | Control | Utility |
|---|---|---|---|
| **Sagoma** | spigolosa, a punta | squadrata, a blocchi | tonda, con parti che girano o fluttuano |
| **Postura** | in avanti, asimmetrica, in movimento | larga, simmetrica, piantata | leggera, sollevata, un gesto che lancia |
| **Cosa porta** | lame, artigli, punte, rostri | scudi **rettangolari**, gusci, piastre | uno strumento: lanterna, mantice, ampolla, campanaccio, astrolabio |
| **Materiali** | ferro brunito, ossidiana, osso | pietra, corteccia, guscio, piombo | vetro, stoffa, carta, legno lavorato |
| **Effetti** | scie e schegge che vanno **in avanti** | barriere, polvere che si posa | anelli, orbite, nebbie, fili di luce |
| **Luce** | controluce duro, di taglio | frontale, piena | emessa dallo strumento che tengono |

**Tre controlli**: una forma Aggro non è mai calma e non ha niente in orbita (quello che lancia va
in avanti); una forma Control non sembra mai offensiva (se ha punte, stanno su un muro); una forma
Utility ha sempre uno strumento o un cerchio.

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
- **Leggibile a 32 px e dentro il cerchio**: forme grandi, figura chiara su fondo scuro o viceversa,
  nessun dettaglio minuscolo che regga da solo il disegno.
- Niente testo, lettere o cornici dentro l'illustrazione: quelle sono della carta.

---

## 7. Le 18 linee

| Tipo | Bestia | Spirito | Umanoide |
|---|---|---|---|
| Brace | **Tizzone** — tizzone rosso a quattro zampe | **Cenerino** — ricciolo di fumo che sale | **Favillo** — folletto d'esca a metà salto |
| Germoglio | **Muschietto** — bradipo seduto col ventaglio di mimosa | **Ghiandino** — tronchetto pieno di ghiande | **Felcina** — fatina col ricciolo di felce |
| Pietra | **Grevo** — porcellino di terra ad arco | **Basaltino** — pila di colonne esagonali | **Ciottolo** — bambino di sasso di fiume |
| Tuono | **Nembino** — vitellino con la gobba di nuvola | **Volticchio** — sfera con gli anelli | **Scattino** — apprendista coi capelli a stella |
| Marea | **Corallina** — cucciolo di lamantino | **Ondina** — onda a virgola con la perla | **Medusella** — bambina con la cresta di caravella |
| Ombra | **Fosco** — geco-marionetta d'ombra | **Nebbiolo** — velo di nebbia rasoterra | **Penombra** — viso diviso dalla luce di una candela |

Le tre iniziali sono una per famiglia: chi sceglie Favillo prende un eroe, chi sceglie Muschietto
una bestia, chi sceglie Ondina uno spirito.

### Brace

#### Favillo — umanoide, iniziale
*«Nasce dove una scintilla cade sul muschio secco, e da allora non sta ferma un attimo.»*

**Base.** Lui *è* quella scintilla sul muschio: un folletto fatto di esca, un batuffolo di muschio
secco color ruggine coi bordi che covano la brace (arancio vivo che sfuma nel rosso). In testa un
ciuffo di muschio con le punte accese, **non una fiamma**; occhi grandi color ambra; manine con
artigli di brace (*Graffio rovente*). Sempre a metà di un saltello, con due o tre scintille dietro.

**Segni che restano:** il corpo di muschio che cova la brace, il ciuffo dalle punte accese (diventa
cresta, poi corona), gli occhi d'ambra.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `fiammardo` (aggro 1) | Rogo ardente | Spadaccino d'esca, più alto e asciutto: un attizzatoio di ferro usato come stocco, la punta rovente; bracciali di cuoio bruciacchiato; il ciuffo è una cresta tirata all'indietro. Affondo basso. |
| `fiammagno` (aggro 2) | Corona ardente | Il re della fiamma, l'unica corona del gioco: il corpo d'esca arde a fiamma piena sotto piastre di ferro brunito con i ribattini; una corona di cinque braci vive; un grande attizzatoio-alabarda a uncino, rovente sul filo; spallacci di ferro a punta; schegge di brace che piovono in avanti. |
| `favillo-control-1` | Scorza di brace | Il muschio si è indurito in una crosta di carbone a lastre squadrate, giunture accese; uno scudo rettangolare di carbone; gambe larghe. |
| `favillo-control-2` | Mantello di fiamme | Alta e squadrata come la porta di un forno: un mantello di fiamme ferme tenuto chiuso davanti come un muro; le lingue puntano in fuori, chi colpisce si brucia. |
| `favillo-utility-1` | Fumo negli occhi | Burlone con un mantice da forgia sotto il braccio: soffia anelli di fumo che girano; sguardo furbo. |
| `favillo-utility-2` | Fiamma che guida | La guida: figura slanciata d'esca con una lanterna di ferro e vetro in cima a un'asta, dentro una fiamma bianca e ferma; il ciuffo si è fatto una fiammella quieta. |

#### Tizzone — bestia
*«Un pezzo di legno che ha deciso di non spegnersi mai. Scalda le tasche d'inverno.»*

**Base.** Un cucciolo a quattro zampe fatto di un tizzone acceso: corteccia rosso brace con le
punte annerite, gli anelli dell'albero sul sedere, zampette a rametto. Quando apre la bocca, dentro
c'è un focolare (*Morso ardente*). Un filo di fumo dalla schiena. Grande come una pantofola.

**Segni che restano:** gli anelli del tronco, la corteccia rossa dalle punte nere, la
bocca-focolare, il filo di fumo.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `tizzonante` (aggro 1) | Venature roventi | Bestia lunga come un lupo: la corteccia si spacca in venature bianche di calore, fiamme lungo la schiena, fauci larghe con denti di brace. |
| `tizzone-aggro-2` | Rogo che divampa | Il falò che cammina: sulla schiena una catasta di ceppi in fiamme alta quanto lui, zampe come tronchi con artigli di radice, crepe che mostrano un interno bianco-giallo. |
| `tizzone-control-1` | Cova la brace | Basso, massiccio e squadrato come un ceppo coperto di cenere per la notte: corteccia spessa a placche, bagliore caldo nelle fessure, occhi miti. |
| `tizzone-control-2` | Ceppo ardente | Un ceppo enorme coi cerchi del tronco in cima accesi come un braciere, radici-zampe piantate nel suolo, corteccia come una muraglia. Larghissimo e immobile. |
| `tizzone-utility-1` | Scintilla e via | Un levriero di ramoscelli che lancia e riprende un boomerang di legno acceso. |
| `tizzone-utility-2` | Fuoco fatuo | Il legno è quasi tutto consumato: resta una filigrana di carbone acceso a forma di bestia, con fuochi fatui verde-azzurri che le girano intorno. |

#### Cenerino — spirito
*«Lascia una scia grigia ovunque passi. Le braci sulla pancia si riaccendono quando ride.»*

**Base.** Un ricciolo di fumo e cenere che sale **in verticale**, grigio caldo, senza piedi: nel
mezzo tre braci a triangolo che si accendono quando ride, due occhietti di brace; la punta del
ricciolo si sbriciola in una scia di cenere.

**Segni che restano:** le tre braci (sempre tre, o fuse in una), il ricciolo che sale, la scia che
si sbriciola.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `cenerino-aggro-1` | Pioggia di scintille | Il ricciolo si apre in due braccia di fumo che scagliano manciate di scintille in avanti. |
| `cenerino-aggro-2` | Ultimo tizzone | Spettro di cenere alto e affilato, piegato in avanti come una fiammata; le tre braci fuse in un cuore bianco incandescente; occhi feroci; brandelli di cenere tagliente che volano in avanti. |
| `cenerino-control-1` | Coltre di cenere | Un cumulo di cenere pressata, squadrato e alto come un mucchio di carbonaia, con la crosta sopra e gli occhi in una fessura; pesante. |
| `cenerino-control-2` | Cielo di cenere | Colosso di cenere a forma di torre che oscura il cielo, braccia larghe come bastioni, braci sparse dentro. |
| `ceneraccio` (utility 1) | Nube di cenere | Una nube di cenere assonnata che galleggia, palpebre pesanti, con un anello di fumo che le gira intorno come un'aureola; le braci abbassate come lumini da notte. |
| `cenerino-utility-2` | Turbine grigio | Un mulinello di cenere senza corpo, un piccolo tornado con due occhi nell'imbuto e le tre braci che gli girano intorno. |

### Germoglio

#### Muschietto — bestia, iniziale
*«Dorme al sole con la foglia aperta. Se lo svegli, la foglia si chiude di scatto.»*

**Base.** Un cucciolo di bradipo **seduto**, col pelo di muschio: mascherina scura intorno agli occhi
assonnati, tre artigli ricurvi per mano, una liana per coda (*Frustata*). Sulla schiena un ventaglio
di foglioline di mimosa sensitiva, aperto al sole, che si chiude di scatto quando lo tocchi.

**Segni che restano:** il ventaglio di mimosa, la mascherina, i tre artigli, il pelo di muschio.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `muschietto-aggro-1` | Scatto di germoglio | Sorprendentemente veloce, lanciato lungo una liana: ventaglio chiuso e appiattito all'indietro, artigli in avanti. |
| `muschietto-aggro-2` | Rovo furioso | Il pelo si è fatto rovo: spine al posto del muschio, artigli lunghi come falci spinose, bacche rosse come accento, sguardo furioso. |
| `muschione` (control 1) | Abbraccio verde | Adulto, grande, squadrato e gentile, muschio fiorito di fiorellini bianchi, braccia aperte; il ventaglio è largo come uno scudo dietro la schiena. |
| `selvarbo` (control 2) | Selva in cammino | Bradipo gigante **in piedi**: il pelo è un bosco vivo (felci, alberelli, una chioma sulle spalle), radici che pendono dalle braccia, artigli come radici antiche, uccellini e farfalle intorno. Sagoma squadrata, enorme. |
| `muschietto-utility-1` | Liana che tira | Appeso a testa in giù a una liana, usa le altre come lazo; i cappi girano. |
| `muschietto-utility-2` | Mille fioriture | Bradipo anziano seduto a gambe incrociate, coperto di mille fiori; sulla schiena una cupola di vetro da serra con un giardino in miniatura; petali che volano. |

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
| `felcina-aggro-2` | Fronda tagliente | Maestra di lama con una grande falce-fronda seghettata che passa gli scudi, armatura di fronde a strati, frange di felce; fendente in pieno movimento. |
| `felcina-control-1` | Scudo di felce | Scudiera con un grande scudo rettangolare di fronde intrecciate, una spirale incisa al centro; postura salda. |
| `felcina-control-2` | Rugiada del mattino | Dietro un pavese alto quanto lei, di fronde intrecciate e coperto di gocce di rugiada che curano; piedi piantati, larga. |
| `frondosa` (utility 1) | Spore soporifere | Erborista dei boschi dalla chioma di fronde rigogliosa, con un incensiere di vimini che spande spore assonnate; occhi sognanti. |
| `felcina-utility-2` | Polline urticante | Strega del polline: cappello a tesa larga fatto di un fiore e di una fronda, un'ampolla di polline che punge, nubi giallo-verdi, sorriso dispettoso. |

#### Ghiandino — spirito
*«Sotterra semi ovunque e si dimentica dove. Metà dei boschi dell'isola li ha piantati lui.»*

**Base.** Un tronchetto vivo, tozzo, bucherellato come gli alberi-granaio dove i picchi nascondono
le ghiande: **in ogni buco è infilata una ghianda**. Due occhi verdi luminosi in un nodo del legno,
braccia di rametto, un germoglio in cima. Cammina sfilandosi ghiande dal corpo e piantandole.

**Segni che restano:** i buchi con le ghiande, gli occhi verdi nel nodo, il germoglio in cima.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `ghiandino-aggro-1` | Ghianda rabbiosa | Furioso: si strappa una ghianda dal corpo e la brandisce come una mazza; il germoglio è diventato una cresta di foglie dentellate. |
| `ghiandino-aggro-2` | Pioggia di ghiande | Più alto, con due braccia-fionda: dai cento buchi spara ghiande in avanti come una pioggia. |
| `quercione` (control 1) | Radici profonde | Quercia tozza e larga: tronco per corpo, radici piantate nel terreno, chioma di foglie; le ghiande nei buchi sembrano borchie. |
| `ghiandino-control-2` | Linfa di quercia | Quercia anziana a forma di torrione: la corteccia lacrima linfa dorata che cura; ghiande d'oro nei buchi. |
| `ghiandino-utility-1` | Ritorno al seme | Regge una ghirlanda di rami che gira al contrario: dentro, le foglie tornano gemme e le gemme semi. |
| `ghiandino-utility-2` | Rotola nel sottobosco | Spinge un grande cerchio di rami intrecciati, alto più di lui, come il gioco del cerchio; dove passa spuntano germogli. |

### Pietra

#### Grevo — bestia
*«Un sasso che ha imparato a camminare. Ci mette un po', ma non si ferma.»*

**Base.** Un porcellino di terra di pietra: dorso **ad arco** fatto di sette fasce di arenaria color
sabbia, bordate d'ardesia; la testa sporge davanti, sopra il guscio, con due antenne corte coi
sassolini in punta; tante zampette sotto. Cammina piano e si chiude a palla (*Rotola*).

**Segni che restano:** le sette fasce, le antenne coi sassolini, la testa davanti al guscio.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `grevo-aggro-1` | Testata di granito | La prima fascia è diventata un ariete di granito con creste a corno; carica a testa bassa. |
| `grevo-aggro-2` | Frana rabbiosa | La frana che cammina: le fasce sono massi, detriti che rotolano davanti a lui, polvere, occhi furiosi. |
| `grevone` (control 1) | Guscio di roccia | Grande come un pony, fasce di granito spesse coi segni dello scalpello, la prima abbassata come una visiera; piantato. |
| `grevo-control-2` | Spuntoni di pietra | La fortezza che rotola: file di spuntoni su ogni fascia; chiuso a palla è un masso irto di punte. Enorme. |
| `grevo-utility-1` | Erosione | Levigato dal tempo, fasce a strisce come un canyon; anelli di sabbia gli girano intorno come gli anelli di un pianeta. |
| `grevo-utility-2` | Rotola e ritorna | Chiuso in una ruota di pietra alta più di un uomo, con una finestra di geode al centro; rimbalza e torna indietro. |

#### Basaltino — spirito
*«Nato dalla lava raffreddata, conserva un cuore tiepido sotto la crosta nera.»*

**Base.** Uno spiritello fatto di poche colonne esagonali di basalto **nero-blu** impilate; in mezzo
al petto una crepa da cui filtra un bagliore tiepido, ambrato; gli occhi in una fessura più scura;
una spalla più grossa dell'altra (*Spallata*). Il bagliore resta tenue: qui comanda la crosta.

**Segni che restano:** gli esagoni, il cuore tiepido nella crepa, la spalla grossa.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `basaltino-aggro-1` | Colata improvvisa | Le colonne delle spalle si aprono e ne colano rivoli di lava; alla carica. |
| `basaltino-aggro-2` | Eruzione di basalto | Titano dalla cui schiena esplodono colonne come canne d'organo e schegge di basalto (pietra, non fiamme), lanciate in avanti. |
| `basaltino-control-1` | Lastra di basalto | Basso e larghissimo, con una lastra di basalto enorme portata sulla schiena come uno scudo. |
| `basaltino-control-2` | Colonne esagonali | Una scogliera che cammina: corpo di colonne alte e serrate, gli occhi in fondo fra le colonne. |
| `basaltone` (utility 1) | Magnete di lava | Schegge di basalto che gli girano intorno, tenute da linee magnetiche color ocra; braccia tese che attirano. |
| `basaltino-utility-2` | Cuore tiepido | Il cuore tiepido brilla attraverso una rete di crepe; dietro di lui, frammenti di colonna sospesi in cerchio come un'aureola. |

#### Ciottolo — umanoide
*«Liscio come un sasso di fiume, rimbalza sull'acqua per divertimento.»*

**Base.** Un bambino di sasso di fiume: pelle liscia e lucida come bagnata, color sabbia a chiazze
come i ciottoli di un greto, una vena di quarzo bianco che gli attraversa il viso, una fascia di
giunco in vita. In mano un sasso piatto, pronto per un rimbalzello.

**Segni che restano:** la vena di quarzo, la pelle a chiazze lucida, la fascia di giunco, il sasso
piatto.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `macigno` (aggro 1) | Rabbia di roccia | Lottatore massiccio fatto di massi tondi saldati, pugni enormi, faccia arrabbiata; la vena di quarzo si incrina. |
| `ciottolo-aggro-2` | Valanga furiosa | Berserker colossale che scaglia massi in avanti a due mani, crepe di furia su tutto il corpo. |
| `ciottolo-control-1` | Pelle di selce | Corazza a lastre squadrate di selce scheggiata, come un muro di pietre focaie; braccia incrociate in guardia; chi lo colpisce fa scintille. |
| `ciottolo-control-2` | Scorza di fiume | Un bastione: ciottoli levigati fusi in un'armatura squadrata e pesante, l'acqua che gli scorre addosso, giunchi. |
| `ciottolo-utility-1` | Rimbalzo | Acrobata snello a metà di un rimbalzello sull'acqua, coi cerchi che si allargano. |
| `ciottolo-utility-2` | Pietre del guado | Alto e concentrato, fa galleggiare davanti a sé una fila di pietre piatte che girano piano, come un ponte che si costruisce da solo. |

### Tuono

#### Scattino — umanoide
*«Una stellina carica di elettricità: dove passa, i capelli si drizzano.»*

**Base.** Un apprendista della torre di rame: capelli bianco-ciano dritti per l'elettricità statica
in cinque punte a stella, tunica color ciano con l'orlo a zig-zag, occhialoni dal bordo di rame
sulla fronte, guanti isolanti troppo grandi, una scintilla fra le dita (*Scossa*).

**Segni che restano:** le cinque punte dei capelli, gli occhialoni, lo zig-zag.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `saettone` (aggro 1) | Lampo a zig-zag | Lanciere giovane in corsa con una lancia-parafulmine dalla punta di rame, scie a zig-zag, i capelli come una cresta di lampi. |
| `scattino-aggro-2` | Saetta che trapassa | Campione delle tempeste: armatura di verderame con bobine di rame ai polsi, lancia lunghissima bianca incandescente in affondo, i capelli diventati una cresta a parafulmine, una scia di nube alle spalle. |
| `scattino-control-1` | Scarica che spegne | Ingegnere della messa a terra dietro un grande scudo rettangolare fatto di isolatori di vetro (i dischi dei tralicci). |
| `scattino-control-2` | Campo statico | Il generatore vivente: armatura a bobine, spallacci a bobina, una cupola d'energia visibile intorno, stivali piantati. |
| `scattino-utility-1` | Scossa stordente | Burlone con una dinamo a manovella sulla schiena e una bacchetta che sprizza scintille, occhialoni calati. |
| `scattino-utility-2` | Fulmine e via | Il postino della tempesta: stivali alati, una borsa piena di buste sigillate, entra ed esce in una scia di luce. |

#### Volticchio — spirito
*«Gira su se stesso per caricarsi. Se gira troppo, gli viene il capogiro.»*

**Base.** Una sfera armillare viva: un nucleo tondo di luce ciano con due occhi, avvolto da due
anelli sottili che girano (rame solo sui perni). Se gira troppo, gli occhi diventano due spirali.

**Segni che restano:** gli anelli (2, poi 3, poi 5 con la potenza), il nucleo con gli occhi, le
linee di rotazione.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `volticchio-aggro-1` | Anello elettrico | Gli anelli diventano aureole seghettate ed elettrificate; scintille sparate in avanti. |
| `volticchio-aggro-2` | Corto circuito | Nucleo in sovraccarico, anelli spezzati che sfrigolano, archi elettrici caotici; asimmetrico e pericoloso. |
| `volticchio-control-1` | Assorbi corrente | Condensatore vivente: anelli ispessiti di vetro isolante e bobine; attira i fulmini dentro di sé. |
| `volticchio-control-2` | Anello ronzante | Giroscopio-fortezza: molti anelli pesanti che chiudono il nucleo in una sfera-scudo che ronza. |
| `anellampo` (utility 1) | Luce per i viandanti | Sfera armillare elegante a tre anelli incisi con le tacche di una bussola, che emette un fascio di luce come un faro. |
| `volticchio-utility-2` | Scarica che fruga | Cinque anelli da cui escono mani di filo elettrico che frugano nel vuoto, come cercassero qualcosa nelle tasche dell'avversario. |

#### Nembino — bestia
*«Una nuvoletta che brontola. Se è di cattivo umore, piove solo su di te.»*

**Base.** Un vitellino di nuvola: pelle **liscia** come un cumulo, bianca e grigio chiaro con le
ombre color ardesia; muso lungo; sul dorso una gobba tonda che è una nuvoletta che brontola e
piove; due cornetti con la punta di rame; zoccoli scuri; sopracciglia aggrottate.

**Segni che restano:** la gobba-nuvola che piove, i cornetti con la punta di rame, il broncio.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `nembino-aggro-1` | Grandine | Torello alla carica: dalla gobba partono chicchi di grandine sparati in avanti; corna più aguzze. |
| `nembino-aggro-2` | Diluvio elettrico | Bisonte della tempesta infuriato: la gobba è un cumulonembo a incudine pieno di fulmini, pioggia torrenziale davanti a lui. |
| `nembone` (control 1) | Cielo grigio | Grande zebù della tempesta: pelle grigio ardesia, gobba enorme come un nembo fermo che copre il cielo, corna lunghe con la punta di rame; cupo. |
| `nembino-control-2` | Nuvola di piombo | La pelle si è fatta grigio piombo e spessa a placche, la gobba una nube compatta come una corazza, corna enormi color ferro. |
| `nembino-utility-1` | Pioggia che culla | Al collo un campanaccio di rame che, insieme alla pioggerellina, suona una ninna nanna; sguardo tranquillo. |
| `nembino-utility-2` | Nebbia temporalesca | Grande e avvolto da un banco di nebbia che gli gira intorno ad anello; dentro la nebbia la gobba lampeggia. |

### Marea

#### Ondina — spirito, iniziale
*«Una goccia che non si asciuga mai. Lascia piccole pozzanghere dove dorme.»*

**Base.** Un'onda piccola che si arriccia su se stessa: sagoma **a virgola**, corpo blu pieno; solo
la cresta di schiuma è trasparente come vetro. Nella curva una perla che brilla come un cuore, due
occhi tondi, e sotto, sempre, una pozzanghera coi cerchi. Nessun tratto umano, in nessuna forma.

**Segni che restano:** la curva a virgola, la perla nella curva, la cresta di schiuma, la
pozzanghera.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `ondalta` (aggro 1) | Alta marea | Un'onda alta che si impenna in avanti, la cresta di schiuma lunga come una criniera, la perla più grande; spruzzi lanciati davanti. |
| `marosone` (aggro 2) | Mareggiata | Un frangente colossale che si abbatte: la cresta si rompe in avanti come un elmo d'onda, conchiglie e corallo trascinati nella massa d'acqua come un'armatura, la perla un nucleo accecante. |
| `ondina-control-1` | Acqua che ristora | Una pozza di scoglio viva, larga e squadrata, coi bordi di roccia: dentro, acqua luminosa che cura; l'onda riposa. |
| `ondina-control-2` | Corrente fredda | Un muro d'acqua profonda blu notte, una diga che scorre lenta; ghiaccio solo sui bordi. |
| `ondina-utility-1` | Risacca | Un gorgo: l'onda si avvolge in un anello che risucchia all'indietro. |
| `ondina-utility-2` | Onda di ritorno | Un'onda grande come una casa che lancia la sua perla legata a un filo d'acqua e la riprende, come uno yo-yo. |

#### Corallina — bestia
*«I suoi rami ospitano pesciolini minuscoli che la puliscono in cambio di riparo.»*

**Base.** Un cucciolo di lamantino blu, tondo e gentile, occhi grandi e morbidi, baffetti; sul dorso
piccoli rami di corallo come una scogliera in miniatura, e tre pesciolini che gli nuotano intorno.
Soffia una bolla (*Bolla*).

**Segni che restano:** i rami di corallo, i pesciolini (ci sono sempre), il muso tondo coi baffi.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `corallina-aggro-1` | Rostro di corallo | Dal muso cresce un rostro di corallo a spirale; carica sott'acqua. |
| `corallina-aggro-2` | Barriera che morde | Il corallo lungo il corpo forma due file di fauci: la scogliera morde; sguardo arrabbiato. |
| `scogliera` (control 1) | Muraglia d'acqua | Lamantino adulto con una vera barriera corallina sul dorso, anemoni, banchi di pesci, muri d'acqua intorno. |
| `corallina-control-2` | Corallo tagliente | Il corallo è cresciuto in un muro fitto di rami dai bordi affilati; si rannicchia dietro come dentro una fortezza. |
| `corallina-utility-1` | Corrente che trascina | Batte la coda e fa partire anelli di bolle che trascinano verso di lei. |
| `corallina-utility-2` | Pesciolini amici | Gigante buono: i pesciolini, in un anello largo intorno a lei, le portano perle e conchiglie. |

#### Medusella — umanoide
*«Trasparente come il vetro: la vedi solo quando la luce la attraversa.»*

**Base.** Una bambina della caravella portoghese: in testa il galleggiante a cresta, una vela
trasparente come vetro che si accende quando la luce la attraversa (da lontano si vede solo quella);
il corpo è pieno, blu profondo; tentacoli a nastro blu e corallo come gonna; un pungiglione color
corallo, sottile come uno spillo.

**Segni che restano:** la cresta-vela trasparente, i tentacoli blu e corallo, il pungiglione.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `medusella-aggro-1` | Tentacolo fulmineo | Schermitrice che frusta un tentacolo come una spada-frusta, velocissima. |
| `medusella-aggro-2` | Pioggia di filamenti | La cresta-vela è diventata grande come una vela di barca; da lì scaglia in avanti una pioggia di filamenti urticanti. |
| `medusella-control-1` | Pelle urticante | La cresta si è fatta spessa come un elmo-scudo, con una frangia urticante tutto intorno; postura chiusa. |
| `medusella-control-2` | Abbraccio di tentacoli | Piantata, con la cresta alta come uno stendardo e i tentacoli tesi come una rete da pesca che trattiene. |
| `medusalta` (utility 1) | Veleno lento | Alchimista della caravella: la cresta come un cappello, tentacoli come vesti, una boccia di vetro dove gira lento un veleno color corallo. |
| `medusella-utility-2` | Abbraccio urticante | Tiene alto sopra la testa un cerchio di tentacoli che gira, come un girotondo urticante. |

### Ombra

#### Fosco — bestia
*«Vive negli angoli delle stanze. Se ti giri di scatto, fa finta di essere un'ombra qualsiasi.»*

**Base.** Un geco-marionetta delle ombre cinesi: sagoma piatta di carta viola inchiostro, ritagliata,
con i perni d'argento alle giunture come le marionette da ombra; gli occhi sono due fori a
mezzaluna da cui passa la luce di candela; coda arricciata.

**Segni che restano:** i perni alle giunture, gli occhi-foro di luce, la coda arricciata, la
piattezza da carta.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `foscuro` (aggro 1) | Agguato | Lucertola-marionetta lunga come un cane, allungata, creste di carta strappata sulla schiena, pronta a balzare da un angolo buio. |
| `fosco-aggro-2` | Ombra che trapassa | Grande predatore di carta nera che esce a metà da un muro passando dalla sua stessa ombra; artigli a mezzaluna, scie d'inchiostro in avanti. |
| `fosco-control-1` | Ombra pesante | Basso e largo come un coccodrillo d'inchiostro; la sua ombra si allarga sotto i nemici e li schiaccia. |
| `fosco-control-2` | Ombra che lega | Grande lucertola i cui nastri d'inchiostro si tendono e legano. |
| `fosco-utility-1` | Mano lesta | Geco ladro con le mani appiccicose piene di chiavi e ninnoli rubati, sorriso furbo. |
| `fosco-utility-2` | Incubo | Sulla sua pelle di carta, come in una lanterna magica, girano in tondo le sagome degli incubi. |

#### Nebbiolo — spirito
*«Compare all'alba nelle valli e svanisce appena il sole scalda l'aria.»*

**Base.** Un velo di nebbia basso e **orizzontale**, lilla pallido che sfuma nel rosa dell'alba, due
occhi calmi a mezzaluna, cristalli di brina sui bordi (*Tocco gelido*); scivola rasoterra.

**Segni che restano:** la forma a velo orizzontale, i cristalli di brina, gli occhi a mezzaluna, il
lilla-rosa dell'alba.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `nebbiolo-aggro-1` | Brina rabbiosa | La nebbia si rapprende in spuntoni di ghiaccio; occhi arrabbiati, artigli di brina. |
| `nebbiolo-aggro-2` | Aghi di brina | Un airone di nebbia gelata, alto e affilato, che scaglia in avanti le piume come aghi di brina. |
| `nebbiolo-control-1` | Foschia gelida | La nebbia si alza in una colonna squadrata di gelo, come una porta di ghiaccio. |
| `nebbiolo-control-2` | Nebbia fitta | Un muro di nebbia colossale, denso e opaco, che non lascia passare niente. |
| `caligine` (utility 1) | Foschia | Lunghi veli che girano in tondo come in una danza; dentro, figure che si confondono. |
| `nebbiolo-utility-2` | Sentiero perduto | Uno spirito di nebbia con un palo di cartelli che gira su se stesso come una banderuola, le frecce che indicano strade sbagliate. |

#### Penombra — umanoide
*«Abita il confine fra luce e buio, dove le cose non sono né l'una né l'altro.»*

**Base.** Una figurina col **viso scoperto**, metà illuminato e metà in ombra: sulla spalla porta un
mozzicone di candela acceso, e la parte in luce disegna una mezzaluna. Una mano normale e l'altra
più grande, fatta d'ombra (*Mano d'ombra*). Abito metà chiaro e metà scuro. Niente maschera, niente
cappuccio.

**Segni che restano:** il viso diviso dalla luce, la candela sulla spalla, la mano d'ombra, la
mezzaluna.

| Id (file) | Attacco | Com'è |
|---|---|---|
| `penombra-aggro-1` | Buio improvviso | Soffia sulla candela: il buio esplode in avanti come una macchia d'inchiostro, e ne esce una lama a mezzaluna. |
| `penombra-aggro-2` | Eclissi | Alle spalle un sole nero con la corona di luce; una falce a doppia mezzaluna; controluce drammatico. |
| `tenebrone` (control 1) | Notte fonda | Cavaliere oscuro alto, armatura pesante e squadrata; dalla feritoia a mezzaluna dell'elmo esce la luce della candela; guanto d'ombra enorme. |
| `penombra-control-2` | Catene d'ombra | Il carceriere: ceppi d'ombra e un grande anello di chiavi alla cintura, la candela in una gabbia di ferro. |
| `penombra-utility-1` | Tempo all'indietro | Cronomante con un astrolabio-orologio, lancette che girano al contrario intorno a lui. |
| `penombra-utility-2` | Stelle vicine | L'astronomo dell'Osservatorio: un cannocchiale d'ottone sottobraccio, mappe del cielo che fluttuano, stelle vicinissime intorno. |

---

## 8. Le leggendarie

Non si evolvono: nascono in cima alla scala. Ognuna dorme nel luogo della Spedizione di cui era il
boss (valle, grotte, vetta), e il suo disegno **è** quel luogo. Sono le sole con l'oro.

#### Vorago — ombra · attacco *Voragine*
*«Un vortice di buio che inghiotte la luce. Si dice dorma sul fondo della valle.»*

Il lupo che inghiotte la luce (dal mito, non da un gioco). Enorme, acciambellato sul fondo della
valle come una collina; il pelo è un vortice lento di notte, a spirale; scie di luce rubata (stelle,
lanterne lontane) si piegano e scorrono verso le fauci; gli occhi sono due pozzi con un anello di
luce pallida. Al collo, come un collare, **il bordo di pietra di un pozzo**, intarsiato d'oro antico.
Inquadratura dal bassissimo, ma la testa resta dentro il riquadro.

**Segni:** la spirale, gli occhi-pozzo, il bordo del pozzo, la luce che curva verso di lui.

#### Fornace — brace · attacco *Eruzione*
*«Il cuore della montagna. Quando respira, le grotte si scaldano per giorni.»*

Il titano della forgia, seduto dentro la montagna: corpo di roccia vulcanica, il petto è una fornace
con una grata di ferro dietro cui pulsa il cuore fuso (**è l'unico petto-focolare del gioco**); sulle
spalle due camini che fumano; barba di lava lenta; mani enormi come incudini. Quando respira, la
grata si accende e le costole si allargano come un mantice. Fasce d'oro antico con rune; tutta la
grotta è arancione.

**Segni:** la grata sul petto, i camini sulle spalle, la barba di lava.

#### Tempestra — tuono · attacco *Tempesta perfetta*
*«Si vede solo dalla vetta, nei giorni di temporale: un lampo che non si spegne.»*

Una creatura di tempesta che plana sopra la vetta: un corpo largo e piatto di nube temporalesca con
al centro **un foro rotondo, l'occhio del ciclone**, da cui si vede il cielo sereno; quattro ali a
falce; venature di fulmine ciano sempre accese; coda a frusta che finisce in una forcella di fulmine.
Lungo la spina, piastre di verderame filettate d'oro, come antichi parafulmini. Vista dal basso,
dalla vetta.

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
| Medusella | medusa di vetro a forma di bambina, velenosa, «matriarca» (Nihilego e Lusamine) | caravella portoghese: cresta-vela trasparente, corpo pieno, niente matriarca |
| Penombra | figurina scura con maschera bianca e cappuccio (Senza Volto, il Cavaliere di Hollow Knight) | viso scoperto diviso dalla luce di una candela |
| Nembino | lana di nuvola e cornetti, cioè un agnello (Mareep, Wooloo) | pelle liscia di cumulo, muso lungo, gobba-nuvola |
| Tempestra | uccello del tuono (Zapdos); manta volante (Mantine, Celaray) | corpo ad anello con l'occhio del ciclone come foro, quattro ali a falce |
| `nebbiolo-aggro-2` | spettro di ghiaccio lilla con la corona (Froslass, Shiva) | airone di nebbia gelata |
| Grevo | cupola col musetto che sbuca da sotto (Kabuto) | dorso ad arco, testa davanti al guscio |
| Vorago | collare di rune spezzato (Fenrir come lo disegnano Final Fantasy e God of War) | il bordo di pietra di un pozzo |
| Fosco | nero piatto con grandi occhi gialli (gli Heartless di Kingdom Hearts) | marionetta d'ombra viola coi perni, occhi-foro di luce |
| `cenerino-utility-2` | genio con il vortice al posto delle gambe (Tornadus) | mulinello senza corpo |
| `corallina-utility-2` | banco di pesci che compone una figura (Wishiwashi) | pesci in anello che portano perle |
| `penombra-aggro-2` | una spada bianca e una nera (Kirito) | una falce a doppia mezzaluna |
| Selvarbo | tartaruga con l'albero sul guscio | bradipo gigante in piedi |
| Scattino | roditore giallo, testa a stella | apprendista coi capelli elettrici e gli occhialoni |
| Cenerino | palline di fuliggine nere con due occhi (Ghibli) | ricciolo di fumo grigio caldo con le tre braci |

**Motivi tenuti a uno solo**, perché ripetuti indeboliscono la serie: la corona (Fiammagno), il
petto-focolare (Fornace), la lanterna (`favillo-utility-2`), l'incensiere (Frondosa), la ruota
(`grevo-utility-2`), il bottino rubato (`fosco-utility-1`), la nuvola assonnata (Ceneraccio), le
stelle (Vorago e `penombra-utility-2`).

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
segnaposto; per l'arte finale è un gradino sotto, non tre. Il livello lo conosci: sono i ritratti di
`src/ui/ritratto.ts`.

Con un generatore collegato (una chiave API, o il server MCP di PixelLab o di Retro Diffusion) faccio
io tutto il giro: genero, guardo ogni immagine, correggo il prompt, rigenero, compongo, metto nel
gioco. A te resta approvare.

### 10.2 Prima di produrre: dove va il disegno

Oggi il gioco legge solo **carte intere** 750×1050, testi compresi. Con 129 forme è questo il collo
di bottiglia: 129 carte da comporre a mano, e da rifare appena cambia un numero. Va deciso **prima**
di disegnare, in uno di due modi:

- **Il gioco accetta la sola illustrazione** (per esempio `asset/illustrazioni/<id>.png`, 678×430)
  e compone da sé la carta provvisoria attorno: i numeri si aggiornano da soli. È una modifica al
  codice delle carte, da fare quando l'altra sessione ha finito di cambiare le creature.
- **Uno script compone le carte intere**: esporta la carta provvisoria (testi e numeri veri) e ci
  incolla l'illustrazione nella zona. Nessuna modifica al gioco; quando cambia un numero si
  rilancia lo script.

### 10.3 Il metodo per restare coerenti

1. **La creatura si genera da sola, su fondo trasparente.** Misura (§4), linea di terra, area sicura
   (§6), ombra a terra e sfondo li mette lo script: così la fase 2 è davvero più grande della fase
   1 in tutte le 129 forme, e nessun taglio del gioco la mutila.
2. **Gli sfondi li disegno io in codice**, uno per tipo e per gradino della scala: sfumatura con i
   colori della tavola, particelle del tipo (scintille, spore, polvere, archi, bolle, veli),
   l'accenno del luogo. Sono le parti dove il codice basta, e restano uguali per tutta la serie.
3. **Una linea alla volta, la base per prima.** Si approva la base; ogni evoluzione si genera
   **allegando l'immagine della base** e chiedendo una versione più vecchia e più forte della stessa
   creatura, da sola.
4. **Lo stesso blocco di stile in testa a ogni prompt**, parola per parola, con la tavola dei colori
   allegata. Se il blocco cambia, si rifà la prova.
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
- *evolve*, *phase 1 form*: spingono verso i mostri tascabili famosi (si scrive *an older,
  stronger version of the same creature*);
- una pelle scura su una figura umana senza dire che non è umana: esce un ragazzino (si scrive
  *elemental creature made of …, not a human*);
- codici esadecimali e percentuali: ignorati, o disegnati come scritte. Si allega la tavola.

**Blocco di stile — dipinto (resa B)**
```text
Fantasy JRPG unit art, anime style: clean confident line art, cel shading with soft painterly
gradients, rich saturated colours, strong rim light, crisp readable silhouette.
Full body, three-quarter view, turned toward the left edge, lit from the side it faces.
Only this creature, centred, on a transparent background.
No text, no letters, no logo, no frame, no border.
```

**Blocco di stile — pixel art (resa A, con un modello generico)**
```text
Detailed 2D pixel art sprite of a fantasy RPG unit: crisp square pixels on a strict grid, limited
palette, dark coloured outlines (not black), 3-4 tone cel shading with hue-shifted shadows,
strong rim light.
Full body, three-quarter view, turned toward the left edge, lit from the side it faces.
Only this creature, centred, on a transparent background.
No text, no letters, no frame, no border, no blur.
```
Con gli strumenti nati per la pixel art (PixelLab, Retro Diffusion) il prompt è più corto: prima il
soggetto, sotto le 70 parole, e quello da evitare nel campo apposito.

**La prova: Favillo, Fiammardo, Fiammagno.** Dopo il blocco di stile della resa da provare, con
`arte/tavolozze.png` allegata. Il secondo e il terzo vogliono allegate le immagini approvate prima.

```text
Fire element. A tiny elemental sprite made of smouldering dry moss: a rust-orange tuft of tinder
shaped like a small two-legged creature, its edges glowing with embers. On top of its head a tuft
of moss with glowing tips, not a flame. Big amber eyes, tiny hands with ember claws. Chibi
proportions, head as big as the body, round soft shapes. Playful, caught mid-hop, a few sparks
trailing behind. Elemental creature, not a human.
Avoid: horns, tail, flame on the head, lizard, fox, monkey.
```

```text
Draw only the new version, alone: an older, stronger version of this same creature. Keep the same
rust-orange smouldering moss body, the same amber eyes, the same tuft with glowing tips, now swept
back like a crest. Slimmer and taller, head about a quarter of its height. It holds an iron fire
poker like a rapier, the tip red-hot, and wears scorched leather bracers. Low lunge, leaning
forward, angular pointed silhouette, sparks flying forward. Determined expression. Elemental
creature, not a human.
```

```text
Draw only the new version, alone: the final, most powerful version of this same creature. The same
smouldering moss body, now burning with full flames under plates of blackened forge iron with
rivets; the same amber eyes. Heroic proportions, small head. A crown of five living embers. A huge
iron fire-hook halberd, red-hot along the edge. Jagged, pointed iron pauldrons. Ember
shards flying forward. Wide attacking stance, angular pointed silhouette, fierce expression, seen
slightly from below. Elemental creature, not a human.
```

Per gli strumenti di pixel art, lo stesso soggetto in breve:
```text
tiny fire sprite made of smouldering rust-orange moss, glowing ember edges, moss tuft with glowing
tips on its head, big amber eyes, ember claws, chibi, mid-hop, sparks
— da evitare: human, horns, tail, flame on head, lizard, fox, text, frame
```

Il pacchetto completo (tutte le forme, nella resa scelta) si genera da queste schede appena è
scelta la strada.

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

- **Composizione**: lo script porta la creatura alla misura della sua fase, la mette sulla linea di
  terra, aggiunge ombra e sfondo e salva 678×430 (o la carta intera, secondo il §10.2).
- **Pulizia della pixel art**: le immagini «a pixel» dei modelli generici hanno pixel di grandezze
  diverse; lo script le riporta su una griglia vera e sulla tavolozza del tipo.
- **Nomi dei file**: l'id della prima colonna delle tabelle del §7, col nome di prima per le 21
  forme che l'hanno tenuto.
