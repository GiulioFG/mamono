import type { Ruolo, Via } from "./modello.ts";

/**
 * I numeri del gioco di carte, tutti qui (brief delle vie, §15: «stanno in un solo file di
 * numeri»). Sono valori di partenza del 06/12/2026, da tarare giocando: chi li tara cambia questo
 * file e basta, perché carte, forme, regole e aiuti li leggono da qui invece di ricopiarli.
 *
 * Restano fuori di proposito i numeri che non si tarano: il ciclo dei tipi e le liste delle buste.
 */

// ── Il tavolo ──────────────────────────────────────────────────────────────────────────────────

export const MANO_INIZIALE = 5;
/**
 * Le carte premio di ognuno, uguali in ogni duello (brief delle partite veloci, §16). Escono dal
 * mazzo: di 20 carte se ne pescano 17, e il mazzo fa da orologio (brief delle vie, §7).
 */
export const PREMI = 3;
export const POSTI_PANCHINA = 3;
/**
 * Quante basi si mettono in panchina GRATIS nella preparazione, oltre all'attiva. Era
 * `POSTI_PANCHINA` (fino a 3): dal 14/12/2026 è una sola, per tutti e due (Giulio: «l'avversario
 * può mettere al massimo la creatura attiva e una sola in panchina, anche se ne ha altre in mano»;
 * e la stessa regola vale per chi gioca). Le altre basi restano in mano e si evocano pagando.
 */
export const PANCHINA_GRATIS = 1;
/** Il mana non cresce oltre questo. Il brief diceva 6: Giulio l'ha portato a 8 (06/12/2026). */
export const MANA_MASSIMO = 8;
/**
 * Il mana di chi gioca per secondo al suo primo turno, invece di 1, una volta sola: dal turno dopo
 * segue la curva come chi comincia (brief del gameplay nuovo, §9, scelto l'08/12/2026). Con gli
 * attacchi gratis chi comincia arrivava per primo ai 2 mana della prima evoluzione, faceva il primo
 * KO quasi tre volte su quattro e vinceva il 66% dei duelli fra i mazzi iniziali e il 77% nelle
 * coppie di vie. «Nessuno attacca nel 1° giro» lo portava al 76% e all'82%: toglieva a chi gioca
 * per secondo proprio il colpo che gli restava. Con 2 mana subito evolve anche lui al primo turno.
 *
 * Così, con l'Utility a 10 PV in più (`PV_FORME`), chi comincia vince il 46% fra i mazzi iniziali,
 * il 60% nelle coppie di vie e il 53% nelle palestre (semi dei test). Nelle vie resta sul bordo: ai
 * 4 mana della fase 2 chi comincia arriva ancora per primo, e lì i duelli durano quasi 8 giri.
 */
export const MANA_PRIMO_TURNO_SECONDO = 2;
export const COSTO_RITIRATA = 1;
export const MOLTIPLICATORE_DEBOLEZZA = 2;
/** Quanto toglie la resistenza. Il brief (§15) pensa a 30 se coi PV nuovi 20 si sente poco. */
export const SCONTO_RESISTENZA = 20;
/** A ogni fine turno, cioè 20 a giro. Corazza e Scudo non lo riducono. */
export const DANNO_VELENO = 10;

// ── Il mazzo ───────────────────────────────────────────────────────────────────────────────────

export const CARTE_PER_MAZZO = 20;
export const COPIE_MASSIME = 1;
/**
 * Basi minime (non creature: le leggendarie non contano). Erano 6; dal brief del gameplay nuovo
 * (§3) sono 4, e il rischio è di chi gioca: con 4 basi su 20 una mano di 5 ne ha almeno una il 72%
 * delle volte (con 6 l'87%, con 8 il 95%), quindi una mano su quattro si rimescola, e ogni
 * rimescolamento regala una carta all'avversario. In più, con una creatura sola in campo un KO fa
 * perdere. Per questo l'editor dice la regola e consiglia 7–8 basi.
 */
export const BASI_MINIME = 4;

// ── Evocare ────────────────────────────────────────────────────────────────────────────────────

/**
 * Il mana per evocare una base dipende dal ruolo, non più dai PV (brief del gameplay nuovo, §4.1;
 * prima era 1 fino a 60 PV e 2 da 70 in su). Nella preparazione le basi entrano gratis, quindi
 * questo prezzo lo paga solo chi evoca dopo: se la bestia esce troppo forte la leva non è qui ma
 * nel Risveglio (§4.1): dal passo B della fase 2 è `RISVEGLIO_DAL_TURNO`.
 */
export const COSTO_EVOCARE: Record<Ruolo, number> = { "due-evoluzioni": 1, "una-evoluzione": 2, "solo-base": 3 };
/** Le leggendarie si giocano solo dalla mano: con 1 o 2 mana sarebbero un regalo al primo turno. */
export const COSTO_LEGGENDARIA = 6;

/**
 * I numeri delle basi per ruolo (§4.3), [minimo, massimo]. Dove cade una base dentro la fascia lo
 * scrive la carta (`carte.ts`, una posizione da 0 a 1 per i PV); il danno sta in fondo se
 * l'attacco ha un effetto e in cima se non ne ha. Così chi tara sposta una fascia e tutte le basi
 * di quel ruolo si muovono insieme.
 *
 * La bestia sta in cima alla fascia dei PV (120) e in fondo a quella dei danni (40) dal passo B
 * della fase 2 (08/12/2026, brief del gameplay nuovo §13): un numero solo, quindi la robustezza
 * delle bestie in `carte.ts` non sposta più niente. È la leva più forte sulla durata: a 50 danni la
 * bestia chiude i duelli in fretta, a 40 ci vuole un colpo in più, e i 120 PV la tengono in campo
 * quanto basta a non uscire troppo debole. Misurato con tutti gli altri numeri di oggi (il
 * Risveglio dal 5° turno a 2 mana), su cinque gruppi di semi: coi danni a 50 i duelli fra i mazzi
 * iniziali durano 5,8–5,9 giri (5,6–5,7 con la bestia com'era, 100–120 PV), sotto i 6–10 del §9,
 * e la bestia batte l'umanoide fino al 66% dei duelli a parità di tipi e lo spirito fino al 68%;
 * a 40 durano 6,1–6,3 giri, e l'umanoide e lo spirito vincono il 47–55% e il 48–55% contro di lei.
 */
export const BASI_PER_RUOLO: Record<Ruolo, { pv: [number, number]; danno: [number, number] }> = {
  "due-evoluzioni": { pv: [50, 60], danno: [10, 20] },
  "una-evoluzione": { pv: [70, 80], danno: [20, 30] },
  "solo-base": { pv: [120, 120], danno: [40, 40] },
};

// ── Evolvere ───────────────────────────────────────────────────────────────────────────────────

/**
 * Il mana per evolvere (brief delle vie, §3). Il salto costa quanto i due passi insieme: la fretta
 * si paga col mana di un turno quasi intero (6 su 8 al massimo), non con un prezzo più alto. Con
 * gli attacchi a pagamento si pagava con un turno senza attaccare; adesso l'attacco è gratis e il
 * salto toglie invece le evocazioni e gli aiuti di quel turno.
 */
export const COSTO_EVOLUZIONE = { fase1: 2, fase2: 4, salto: 6 } as const;

/**
 * I PV di ogni forma evoluta dell'umanoide (il ruolo con due evoluzioni), [minimo, massimo] per
 * via e fase (brief delle vie, §4; brief del gameplay nuovo, §4.3). Dove cade una forma dentro la
 * fascia lo decide la sua base: la più leggera del ruolo in fondo, la più robusta in cima (`pvForma`
 * in `forme.ts`). La fase 0 non c'è: le basi stanno in `BASI_PER_RUOLO`.
 *
 * La Control 2 è scesa da 210–250 a 190–230 nel passo B: con 250 PV la via Control vinceva il 65%
 * dei duelli contro l'Aggro e contro l'Utility (stesso mazzo, IA a via fissa, brief §14), e i
 * duelli fra due muri arrivavano a mazzo vuoto. La Corazza e il Rigenera a 20 invece di 30 non
 * spostavano quasi niente: il vantaggio era nei PV.
 *
 * L'Utility è salita di 10 in tutte e due le fasi (da 100–130 e 170–200) coi 2 mana al primo turno
 * di chi gioca per secondo (brief del gameplay nuovo, §9). Finché chi comincia vinceva il 77% delle
 * coppie di vie, chi cominciava contava più della via; sceso al 58%, l'Utility perdeva il 64%
 * contro l'Aggro e il 63% contro il Control. I suoi danni erano già in cima alla fascia, e coi danni
 * del Control più bassi Brunilde scendeva sotto il 15% del test dell'avventura, perché a perdere
 * colpi erano anche i mazzi iniziali. Coi PV le coppie stanno fra il 49 e il 54% e l'avventura non
 * si sposta. L'Utility resta a metà fra Aggro e Control, come vuole il brief delle vie.
 */
export const PV_FORME: Record<Via, { 1: [number, number]; 2: [number, number] }> = {
  aggro: { 1: [80, 110], 2: [140, 170] },
  control: { 1: [130, 160], 2: [190, 230] },
  utility: { 1: [110, 140], 2: [180, 210] },
};

/**
 * La fase 1 dello spirito, che non ha una fase 2 (brief del gameplay nuovo, §4.3): sta fra la fase
 * 1 e la fase 2 dell'umanoide, perché deve reggere da sola la seconda metà del duello. Dentro la
 * fascia la forma si mette come quelle dell'umanoide: la base più robusta del suo ruolo in cima.
 */
export const PV_FORME_SPIRITO: Record<Via, [number, number]> = {
  aggro: [110, 140],
  control: [160, 190],
  utility: [130, 160],
};
/**
 * Il danno dell'attacco dello spirito: a che punto sta fra quello di fase 1 e quello di fase 2
 * della stessa firma in `ATTACCHI_FORME` (0 = come la fase 1, 1 = come la fase 2), alla decina.
 * Richiamo e Regressione una fase 2 non ce l'hanno e restano ai 30 della fase 1, il tetto del brief
 * delle vie (§5): il loro valore è l'effetto, che con gli attacchi gratis si ripeterebbe ogni turno.
 *
 * Il brief (§4.3) diceva a metà, 0,5: la Furia a 70, la Carica a 90. Misurato l'08/12/2026 (passo A
 * della fase 2), a metà l'Aggro vinceva il 59–63% contro l'Utility a via fissa (quattro gruppi di
 * semi, fuori dal 40–60% in tre), e col mazzo di Ondina il 72–78%: i suoi due spiriti Utility
 * colpiscono con Richiamo e Regressione, cioè per 30 tutta la partita, e quelli Aggro con la Carica
 * per 90 (110 nel turno in cui evolvono). A un terzo (0,3) le coppie stanno al 57–58% e i mazzi
 * iniziali fra il 50 e il 55%. Scartati: 0,4 (Aggro-Utility 58–59%, Control-Utility fino al 60%),
 * l'Utility dello spirito a 160–190 PV (quasi niente: il guaio non sono i suoi PV) e la Carica di
 * fase 2 a 90, che nessun umanoide usa (58–60%).
 */
export const DANNO_SPIRITO_FRA_LE_FASI = 0.3;

/**
 * Il Risveglio (§4.4): la forma risvegliata ha i PV e il danno della base più `RISVEGLIO`. Con la
 * base a 120 PV e 40 danni diventa 190 e 80, cioè quasi una fase 2 dell'umanoide.
 *
 * Il prezzo è sceso da 4 (quanto il passo alla fase 2) a 2 nel passo B della fase 2 (08/12/2026,
 * brief del gameplay nuovo §13), insieme a `RISVEGLIO_DAL_TURNO`: da lì la bestia la frena il
 * turno, non il mana. Al 5° turno hai 5 mana, e a 4 il Risveglio si mangiava quasi tutto il turno.
 * Misurato con gli altri numeri di oggi (la bestia a 40 danni, `BASI_PER_RUOLO`; la Carica di fase
 * 1 a 40, Sfondamento e Schegge a 50), su cinque gruppi di semi (`scripts/misure-vie.ts ruoli`):
 * l'umanoide batte la bestia a parità di tipi il 54–61% dei duelli a 4 mana, il 48–57% a 3, il
 * 47–55% a 2. Il 2 dal 5° turno l'ha scelto l'utente l'08/12 (§4.1 del brief), sapendo che così
 * il Risveglio arriva quasi sempre appena si apre: su 203 duelli con un Risveglio, in 173 il primo
 * è al turno 9 o al 10.
 */
export const COSTO_RISVEGLIO = 2;
export const RISVEGLIO = { pv: 70, danno: 40 } as const;
/**
 * Il Risveglio non si fa prima del tuo 5° turno: la prima leva del §4.1 contro la bestia troppo
 * forte (`risveglioAperto` in `duello/regole.ts`). Prima del passo B della fase 2 la bestia batteva
 * l'umanoide il 61–65% dei duelli a parità di tipi. L'altra metà della leva, il Risveglio a 5 mana,
 * la frenava troppo: con gli stessi altri numeri perdeva fino al 63% contro l'umanoide, perché 5
 * mana non li hai prima del 4°–5° turno comunque, e lì il Risveglio si mangia il turno intero.
 */
export const RISVEGLIO_DAL_TURNO = 5;

/**
 * Il segno di un attacco di una forma evoluta: quale effetto ha. Ogni via ha la sua famiglia
 * (brief delle vie, §5); Richiamo e Regressione esistono solo in fase 1, dove i danni sono bassi.
 */
export type Firma =
  | "furia"
  | "grazia"
  | "carica"
  | "sfondamento"
  | "schegge"
  | "sovraccarico"
  | "branco"
  | "corazza"
  | "rigenera"
  | "gelo"
  | "radici"
  | "contraccolpo"
  | "peso"
  | "richiamo"
  | "regressione"
  | "colpisci-e-torna"
  | "furto"
  | "studio"
  | "veleno"
  | "sonno"
  | "confusione";

/**
 * Il danno dell'attacco per ogni effetto, in fase 1 e in fase 2 (null = in quella fase non
 * esiste). Sono i danni SCRITTI, senza i bonus: chi ha un bonus grosso (Furia, Grazia,
 * Sovraccarico) sta in basso nella fascia. La Carica no, di proposito: il suo bonus vale solo nel
 * turno in cui la creatura entra in campo o si evolve, e negli altri turni colpisce coi danni
 * scritti, che quindi restano alti (in fase 2 120, il più alto dell'Aggro). Le fasce del brief
 * delle vie (§4) le rispetta un test; la tabella dei colpi per KO la rispetta un altro.
 *
 * Fino al brief del gameplay nuovo (§1) ogni attacco aveva anche un costo in mana, e un attacco
 * che costava poco faceva meno danni proprio per quello. Con gli attacchi gratis la colonna del
 * mana è sparita e i danni sono ripartiti da quelli di prima.
 *
 * Gli attacchi Utility (tranne Richiamo e Regressione, che il brief tiene a 30 al massimo) fanno
 * 10 in più dal passo B delle vie, in cima alla fascia: a via fissa l'Utility perdeva il 59%
 * contro l'Aggro, e l'IA libera la sceglieva una volta su cinque, al limite del brief (§14).
 *
 * Con gli attacchi gratis (brief del gameplay nuovo, fase 1, 08/12/2026) l'Utility ha perso il suo
 * vantaggio, che era colpire spendendo poco: a via fissa perdeva il 72% contro l'Aggro e il 71%
 * contro il Control. Le sue fasi 2 sono salite a 90, in cima alla fascia (Studio da 70, le altre
 * da 80), e Richiamo e Regressione a 30, il tetto del brief. Con l'Utility più forte l'Aggro
 * restava al 59% contro le altre due, e su altri semi passava il 60%: Carica e Sfondamento in
 * fase 1 sono scesi da 60 a 50, perché sono i colpi che chiudono i duelli nei primi turni.
 *
 * La Carica di fase 1 è scesa ancora, a 40, in fondo alla fascia dell'Aggro (40–70), nel passo B
 * della fase 2 (08/12/2026, brief del gameplay nuovo §13). Ce l'hanno Scattino e due spiriti,
 * Basaltino e Ondina, e lo spirito la prende a un terzo verso la fase 2
 * (`DANNO_SPIRITO_FRA_LE_FASI`): a 50 colpiva per 70, 90 nel turno in cui evolve, cioè subito per
 * chi gioca per secondo coi suoi 2 mana. L'umanoide perdeva il 56–60% contro lo spirito a parità
 * di tipi, in duelli di 4,2–4,5 giri; a 40 lo spirito colpisce per 60 (80) e l'umanoide sta al
 * 47–51%, in 5 giri (cinque gruppi di semi). Provati e scartati: anche Sfondamento e Schegge a 40
 * (i ruoli restavano nella banda, l'umanoide al 50–55% contro lo spirito, ma nelle coppie di vie
 * chi comincia arrivava al 60,1%, sopra il 40–60% del §9), e la Carica a 50 con quei due a 40
 * (l'umanoide al 44–45%, chi comincia fino al 60,5%).
 */
export const ATTACCHI_FORME: Record<Firma, { 1: number | null; 2: number | null }> = {
  furia: { 1: 40, 2: 90 },
  grazia: { 1: 40, 2: 90 },
  carica: { 1: 40, 2: 120 },
  sfondamento: { 1: 50, 2: 110 },
  schegge: { 1: 50, 2: 100 },
  sovraccarico: { 1: 40, 2: 90 },
  branco: { 1: 40, 2: 90 },
  corazza: { 1: 30, 2: 60 },
  rigenera: { 1: 30, 2: 60 },
  gelo: { 1: 30, 2: 70 },
  radici: { 1: 40, 2: 80 },
  contraccolpo: { 1: 30, 2: 70 },
  peso: { 1: 30, 2: 70 },
  richiamo: { 1: 30, 2: null },
  regressione: { 1: 30, 2: null },
  "colpisci-e-torna": { 1: 40, 2: 90 },
  furto: { 1: 40, 2: 90 },
  studio: { 1: 40, 2: 90 },
  veleno: { 1: 40, 2: 90 },
  sonno: { 1: 40, 2: 90 },
  confusione: { 1: 40, 2: 90 },
};

// ── Gli effetti degli attacchi ─────────────────────────────────────────────────────────────────

/** Basi: Pesca e Schizzo. */
export const PESCA_BASE = 1;
export const SCHIZZO = 10;
/** Aggro. */
export const FURIA = 30;
export const GRAZIA = 40;
export const SCHEGGE = 20;
export const SOVRACCARICO = { danno: 40, mana: 1 } as const;
/**
 * I danni in più della Carica, nel turno in cui l'attaccante entra in campo o si evolve. Prima
 * l'attacco costava un mana in meno; con gli attacchi gratis lo sconto non vuol dire più niente,
 * e il premio per chi entra e colpisce subito è diventato un colpo più forte (brief del gameplay
 * nuovo, §1).
 */
export const CARICA = 20;
/**
 * Il Branco (brief del gameplay nuovo, §6): tanto in più per ogni ALTRA tua creatura in campo dello
 * stesso tipo dell'attaccante, panchina compresa, fino a `TETTO_BRANCO`. Non viene dalla mossa
 * (dipende dal campo, come il Focolare), quindi sta dentro `TETTO_BONUS` con Carica e Focolare.
 * Il danno scritto delle forme col Branco è quello della Furia (`ATTACCHI_FORME`), in fondo alla
 * fascia: come la Furia il bonus non c'è sempre, e con due compagne in campo (+20) colpisce quanto
 * una Furia ferita. Con 10 a compagna il tetto di 30 è anche il massimo del campo (l'attaccante
 * più tre, perché la panchina ne tiene tre), quindi oggi non taglia niente: c'è perché il brief lo
 * chiede, e taglia se il Branco sale (`test/branco-tetto.test.ts` lo prova a 20). Ci arriva solo
 * chi ha quattro creature del tipo in campo, cioè una leggendaria in più delle tre del mazzo: nei
 * mazzi di oggi solo i campioni. Numeri da tarare (§11), lasciati come il brief li scrive: le
 * misure della fase 3 non hanno chiesto di spostarli (brief §14).
 */
export const BRANCO = 10;
export const TETTO_BRANCO = 30;
/**
 * Control. Il Gelo vale un mana: la Sabbia, che è una carta, ne toglie due. Il Peso fa pagare
 * all'avversario un mana in più per ogni evoluzione del suo prossimo turno: prima rendeva più
 * caro il suo attacco, che adesso è gratis, quindi rallenta la crescita invece del colpo.
 */
export const CORAZZA = 30;
export const RIGENERA = 30;
export const GELO = 1;
export const CONTRACCOLPO = 20;
export const PESO = 1;
/** Utility: Studio pesca finché la mano arriva a tanto. */
export const STUDIO = 4;

// ── Le abilità delle forme risvegliate (brief del gameplay nuovo, §4.4) ───────────────────────

/** Focolare: le tue creature Brace fanno tanto in più. Sta coi bonus che non vengono dalla mossa. */
export const FOCOLARE = 10;
/** Fotosintesi: alla fine del tuo turno ognuna delle tue creature Germoglio recupera tanto. */
export const FOTOSINTESI = 10;
/** Roccia madre: le tue creature Pietra subiscono tanto in meno, dentro `TETTO_RIDUZIONI`. */
export const ROCCIA_MADRE = 10;
/**
 * Piove su di te: alla fine di ogni tuo turno l'attiva avversaria prende tanto. Come il veleno,
 * sempre questo: niente riduzioni, niente minimo, niente Tramonto (§1).
 */
export const PIOVE_SU_DI_TE = 10;
/**
 * I bonus che non vengono dalla mossa, tutti insieme, non fanno più di così (§1): oggi la Carica e
 * il Focolare, dalla fase 3 anche Branco, ninnoli e stelle. Il tetto non scatta ancora: la Carica
 * non sta mai sullo stesso attacco del Branco, e il colpo più gonfio che si può fare è una Brace
 * col Branco e tre compagne Brace, una delle quali il Tizzone risvegliato col Focolare: 30 più 10,
 * cioè 40 giusti. C'è perché ogni bonus nuovo che si aggiunge lo trovi già lì, invece di scoprire
 * dopo un colpo da 150.
 */
export const TETTO_BONUS = 40;

// ── Le difese e la fine della partita ──────────────────────────────────────────────────────────

/** Corazza, Scudo e resistenza insieme non tolgono più di così (brief delle vie, §6). */
export const TETTO_RIDUZIONI = 30;
/** Un colpo all'attiva fa sempre almeno tanto, anche contro un muro. */
export const COLPO_MINIMO = 10;
/**
 * Il Tramonto: dal giro indicato ogni attacco all'attiva fa tanto in più, e poi ancora a ogni giro.
 * Dal passo B comincia all'8° giro e sale di 40 (+40, +80, +120…): partendo dal 9° con +30 un
 * duello su quattro fra i mazzi iniziali, e più di uno su tre nelle palestre, finiva a mazzo
 * vuoto, e il brief (§14) ne vuole meno di uno su dieci. Dal 7° con +30 bastava per i mazzi
 * iniziali ma non per le palestre, e regalava di più alla via Control: un bonus fisso aiuta chi
 * fa pochi danni e ha tanti PV.
 */
export const TRAMONTO_DAL_GIRO = 8;
export const TRAMONTO_PER_GIRO = 40;

// ── Gli eventi (brief del gameplay nuovo, §5) ──────────────────────────────────────────────────

/**
 * Quando: l'evento si annuncia alla fine del turno 2 (la fine del 1° giro) e arriva alla fine del
 * turno 4 (la fine del 2° giro), quindi vale dal turno 5 alla fine. Non sono numeri da tarare: li
 * ha decisi l'utente l'08/12, come «uno per duello fra quattro, con lo stesso peso».
 */
export const TURNO_ANNUNCIO_EVENTO = 2;
export const TURNO_ARRIVO_EVENTO = 4;
/**
 * Luna piena e Stelle cadenti danno mana sopra il massimo normale (`MANA_MASSIMO`), fino a qui e
 * non oltre: con la curva al massimo il mana in più vale ancora qualcosa, ma solo uno.
 */
export const MANA_MASSIMO_EVENTI = 9;
/** Luna piena: il mana in più a ogni turno, per tutti e due, dopo le penalità. */
export const MANA_LUNA_PIENA = 1;
/**
 * Burrasca: i danni all'attiva di chi ha appena giocato, a ogni fine turno. Sempre questi, come il
 * veleno e la pioggia (§1): niente riduzioni, niente minimo, niente Tramonto.
 */
export const DANNO_BURRASCA = 10;
/**
 * Stelle cadenti: il mana in più nel prossimo turno di chi subisce un KO, uno solo anche se i KO
 * sono stati due. Solo il mana, per scelta dell'utente dell'08/12 dopo le misure: con una carta
 * pescata per KO fra le coppie di vie fino a tre duelli su dieci finivano a mazzo vuoto (brief §14).
 */
export const MANA_STELLE = 1;

// ── Gli aiuti ──────────────────────────────────────────────────────────────────────────────────

/**
 * Il mana di ogni aiuto (brief delle vie, §8): dipende da cosa fa, non più dalla rarità. Il
 * Taccuino resta a 1 anche se pesca 2, perché pescare avvicina la fine del mazzo.
 */
export const COSTO_AIUTO: Record<string, number> = {
  taccuino: 1,
  bussola: 1,
  fischietto: 1,
  erbe: 1,
  borraccia: 1,
  rete: 1,
  lente: 1,
  ancora: 1,
  amuleto: 1,
  fionda: 1,
  ricordo: 2,
  sabbia: 2,
  "vento-nuovo": 2,
  scudo: 2,
  seme: 2,
  tamburo: 2,
  zaino: 2,
  nebbia: 2,
  fonte: 3,
  esca: 3,
};
export const PESCA_TACCUINO = 2;
export const CURA_BORRACCIA = 40;
/** Il mana in più della Rete da pesca, solo nel turno in cui la giochi e mai per evolvere. */
export const MANA_RETE = 2;
export const CARTE_LENTE = 3;
export const DANNO_FIONDA = 20;
/** Due, perché costa due: con uno sarebbe stato uno scambio in perdita. */
export const MANA_TOLTO_SABBIA = 2;
export const RIDUZIONE_SCUDO = 30;
export const BONUS_TAMBURO = 30;
/** Lo Zaino pesca finché la mano arriva a tanto. */
export const MANO_ZAINO = 5;
/** Quanto mana in meno al prossimo turno costa l'Acqua di fonte. */
export const SOVRACCARICO_FONTE = 2;
export const SCARTI_NEBBIA = 2;
