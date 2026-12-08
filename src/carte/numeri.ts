import type { Via } from "./modello.ts";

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

/** Una base fino a questi PV costa `COSTO_BASE_LEGGERA`, dai successivi `COSTO_BASE_ROBUSTA`. */
export const PV_BASE_LEGGERA = 60;
export const COSTO_BASE_LEGGERA = 1;
export const COSTO_BASE_ROBUSTA = 2;
/** Le leggendarie si giocano solo dalla mano: con 1 o 2 mana sarebbero un regalo al primo turno. */
export const COSTO_LEGGENDARIA = 6;

// ── Evolvere ───────────────────────────────────────────────────────────────────────────────────

/**
 * Il mana per evolvere (brief delle vie, §3). Il salto costa quanto i due passi insieme: la fretta
 * si paga col mana di un turno quasi intero (6 su 8 al massimo), non con un prezzo più alto. Con
 * gli attacchi a pagamento si pagava con un turno senza attaccare; adesso l'attacco è gratis e il
 * salto toglie invece le evocazioni e gli aiuti di quel turno.
 */
export const COSTO_EVOLUZIONE = { fase1: 2, fase2: 4, salto: 6 } as const;

/**
 * I PV di ogni forma evoluta, [minimo, massimo] per via e fase (brief delle vie, §4). Dove cade
 * una forma dentro la fascia lo decide la sua base: quella da 50 PV sta in fondo, quella da 90 in
 * cima (`pvForma` in `forme.ts`). La fase 0 non c'è: le basi hanno i PV scritti in `carte.ts`.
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
/** I PV delle basi vanno da qui a qui: servono a mettere ogni forma al suo posto nella fascia. */
export const PV_BASI: [number, number] = [50, 90];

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
 */
export const ATTACCHI_FORME: Record<Firma, { 1: number | null; 2: number | null }> = {
  furia: { 1: 40, 2: 90 },
  grazia: { 1: 40, 2: 90 },
  carica: { 1: 50, 2: 120 },
  sfondamento: { 1: 50, 2: 110 },
  schegge: { 1: 50, 2: 100 },
  sovraccarico: { 1: 40, 2: 90 },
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
