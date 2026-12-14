import type { AiutoPotenziato } from "../duello/regole.ts";

/**
 * I numeri della Scalata (brief del gameplay nuovo, §8.1), tutti qui. Stanno in un file loro e non
 * in `carte/numeri.ts` perché quello è il file del tavolo: lo leggono le regole del duello e i testi
 * delle carte, e chi lo apre per tarare un duello dell'avventura non deve trovarci le perle. Questi
 * invece li legge solo la Scalata, e chi tara una run (il passo B della fase 5, con lo script delle
 * misure) cambia questo file e basta.
 *
 * Tutti valori di partenza del 10/12/2026: accanto a ognuno, perché si parte da lì. Il passo B,
 * con lo script delle misure, qui ha cambiato soltanto gli aiuti del mazzo modesto
 * (`AIUTI_DEL_MAZZO`; in `sfidanti.ts` anche il primo miniboss). Perle e ninnoli più generosi
 * alzavano insieme miniboss e boss, e i boss uscivano dalla loro banda prima che i miniboss
 * arrivassero al centro; gli altri numeri agiscono dopo il primo duello della run, che è dove la
 * soglia dei duelli normali si perde (brief §16, passo B).
 * Restano fuori le regole fisse del brief, che non si tarano: tre isole, una stella al più per KO.
 * Dal 12/12/2026 (il giro «quasi finale») la mappa è cambiata per scelta dell'utente: tre scelte a
 * ogni passo e uno step in più per run, quindi 10–13 duelli invece di 8–10 (sotto).
 */

// ── La mappa ───────────────────────────────────────────────────────────────────────────────────

/** Tre isole, ognuna col suo boss: il brief (§8.1). Non si tara. */
export const ISOLE = 3;
/**
 * Le tappe di una riga: a ogni passo si sceglie fra tre, e da ogni tappa si raggiungono tutte e
 * tre quelle della riga dopo (richiesta dell'utente del 12/12/2026: «3 scelte ogni volta invece di
 * 2»). Prima una riga ne aveva 2 o 3 e da una tappa se ne raggiungevano una o due.
 */
export const TAPPE_PER_RIGA = 3;
/**
 * Le righe di un'isola prima del boss, di base: il brief (§8.1). È anche il minimo di un'isola
 * salvata, e quelle della Scalata del giorno. Quante ne ha davvero un'isola lo dice l'isola
 * (`righe.length`): dal 12/12/2026 non sono più tutte uguali (`RIGHE_DELLE_ISOLE`).
 */
export const RIGHE_PER_ISOLA = 3;
/**
 * Le righe di ogni isola di una run nuova, in ordine: la terza ne ha una in più, una seconda riga
 * di duelli normali. È lo «step in più per ogni run» chiesto dall'utente il 12/12/2026: uno per
 * run, non uno per isola. Sta sulla terza perché lì un duello normale si vince il 92–94% delle
 * volte, più che sulla prima (le misure del brief, §16–17), quindi un duello in più pesa meno
 * sulle run vinte; e perché l'ultima salita più lunga è quella che ci si aspetta. La Scalata del
 * giorno prende la prima voce: resta un'isola da tre righe.
 */
export const RIGHE_DELLE_ISOLE: readonly number[] = [3, 3, 4];
/**
 * I duelli di una run, boss compresi, su qualunque percorso. Vengono da come è fatta la mappa
 * (`mappa.ts`): ogni isola ha il boss e il miniboss, che si fanno per forza, e due righe (la terza
 * isola tre) dove il duello normale è una delle scelte. Quindi 6 senza mai scegliere un duello
 * normale, 13 scegliendolo sempre. Fino all'11/12 erano 8–10 (il brief, §8.1); la mattina del
 * 12/12, con le tre scelte e lo step in più, 10–13, perché la riga dei duelli erano tre duelli.
 * Dal pomeriggio del 12/12 in ogni riga dei duelli c'è un allenamento (richiesta dell'utente:
 * un elemento in più, e scelte diverse fra loro), quindi i duelli normali li sceglie tutti chi
 * gioca: chi li salta arriva al miniboss e al boss col mazzo quasi com'era, senza perle né
 * offerte. Non è un numero di taratura: è il conto delle righe. Il limite c'è per dirlo e perché
 * `generaMappa` lo controlli.
 */
export const DUELLI_PER_RUN = { minimo: 6, massimo: 13 } as const;

// ── Il mazzo modesto ───────────────────────────────────────────────────────────────────────────

/**
 * I 14 aiuti del mazzo con cui comincia la run, accanto al compagno e alle sue 5 basi
 * (`mazzoDelCompagno`). Li dà il gioco e non l'album, così il mazzo è sempre di 20.
 *
 * Erano i 14 dei mazzi iniziali (tutti i comuni e i non comuni). Con quelli il giocatore
 * automatico del §9 vinceva il 76,8% dei duelli normali, il 58,3% dei miniboss e il 57,7% dei
 * boss, e una run su 17 (passo B, 1200 run): il mazzo appena dato perdeva contro i membri della
 * prima isola un duello su quattro, e col miniboss della prima isola uno su due. Ancora, Lente, Erbe e
 * Amuleto, i quattro che servono di meno all'IA (i primi di `DA_TOGLIERE` in `sfidanti.ts`),
 * lasciano il posto a Tamburo, Esca, Zaino e Sabbia: è la leva che sposta di più, circa 7 punti
 * sui normali, 9 sui miniboss e 13 sui boss (brief §16, passo B). Nebbia e Vento nuovo restano
 * soltanto premi della run; i quattro usciti restano nell'album e tornano con le offerte.
 * `readonly`, come gli elenchi di `sfidanti.ts`: lo condividono tutte le run, e `tsc` rifiuta di
 * passarlo a chi lo cambia sul posto, come `mescola` (revisione del passo B, A1).
 */
export const AIUTI_DEL_MAZZO: readonly string[] = ["taccuino", "borraccia", "bussola", "fischietto", "rete", "fionda", "ricordo", "scudo", "seme", "fonte", "tamburo", "esca", "zaino", "sabbia"];

// ── Gli sfidanti ───────────────────────────────────────────────────────────────────────────────

/**
 * Quanti aiuti deboli lo sfidante cambia con aiuti forti a ogni isola dopo la prima: 0 sulla
 * prima (come nell'avventura), 2 sulla seconda, 4 sulla terza. Si è partiti da 2 perché Tamburo
 * ed Esca, i primi due della lista, sono quelli misurati il 06/12 a 6–7 punti di vittorie l'uno:
 * due carte a isola dovrebbero spostare un duello di una decina di punti, cioè quanto separa un
 * membro da un maestro. Il passo B l'ha lasciato a 2, ma ha misurato che non basta: il mazzo della
 * run cresce più in fretta degli sfidanti, e la terza isola è la più facile (miniboss e boss vinti
 * il 90% delle volte, contro il 58–65% della prima). Anche dopo E3, senza ninnoli dopo i duelli
 * normali, la terza isola li dà vinti l'86–90% delle volte contro il 57–61% della prima (le due
 * letture rifatte dopo la revisione del passo B). Alzarlo,
 * anche a sei carte dalla seconda isola, non abbassa la terza isola oltre il rumore: le misure sono
 * nel brief (§16, decisioni E2 ed E3).
 */
export const RINFORZO_PER_ISOLA = 2;
/**
 * La crescita degli sfidanti che non è una carta (fase 6, passi B e D): i PV in più, o in meno se
 * negativi, di ogni creatura dello sfidante, in tutte le sue forme, per ruolo e isola.
 * `PV_PER_ISOLA[ruolo][i]` vale sull'isola i (da 0) a ogni Quota, anche alla 0, e si somma ai PV
 * delle Quote (`modificheSfidante` in `quote.ts`); l'azzardo lo sposta di un'isola come il rinforzo,
 * e oltre l'ultima isola vale l'ultimo numero. Vale anche nella Scalata del giorno, che è la prima
 * isola.
 *
 * Perché c'è. Il mazzo della run cresce più in fretta degli sfidanti (ninnoli, potenziamenti e
 * stelle sono PV e danni in più su tutte le tue creature), e con le sole carte del rinforzo la terza
 * isola era la più facile: miniboss e boss vinti l'86–90% delle volte, contro il 57–61% della prima
 * (brief §16). Il passo B ha dato 30 PV a miniboss e boss della terza isola e si è fermato lì: con
 * la prima isola passata in poco più di una run su quattro, le altre due non potevano essere dure
 * come lei senza portare le run vinte sotto l'8% (§9).
 *
 * Il passo D (decisione dell'utente dell'11/12/2026) rende più facile la prima isola, coi mazzi e
 * il livello dell'avventura ma con meno PV: 30 in meno ai miniboss e 20 ai boss. Il giocatore
 * automatico la passa nel 42–43% delle run invece del 27–28%, e i miniboss tornano nella banda del
 * 70–85% (§9), perché più di metà dei loro duelli è lì. Dopo, i PV salgono (20 e 50 ai miniboss, 10
 * e 40 ai boss) finché nessuna isola è più facile della prima oltre il rumore: i miniboss si
 * vincono 6–7 punti meno che sulla prima dalla seconda isola e 2–4 meno sulla terza, i boss quanto
 * sulla prima, e le run vinte restano al 9,3–9,6%. Miniboss e boss hanno numeri diversi perché le
 * bande sono due: con 30 in meno anche ai boss la prima isola passava nel 45–48% delle run e i boss
 * arrivavano al 73–76%, fuori dalla banda del 55–75% in due misure su quattro; con 20 in meno
 * anche ai miniboss, i miniboss restavano al 69% in una lettura su due. Tutte le misure, e le leve
 * scartate, nel brief (§17, passo D).
 *
 * I membri non ne hanno: i duelli normali delle isole 2–3 si vincono il 92–94% delle volte, poco
 * sopra la soglia del 90%, e sulla prima isola PV in meno ai membri alzavano le run vinte senza
 * raddrizzare la curva. Mai tanti in meno da lasciare a una creatura 10 PV o meno
 * (`pvDellIsolaValidi` in `sfidanti.ts`): coi 30 in meno la più debole del gioco ne ha 20.
 */
export const PV_PER_ISOLA: Readonly<Record<"membro" | "miniboss" | "boss", readonly number[]>> = {
  membro: [0, 0, 0],
  miniboss: [-30, 20, 50],
  boss: [-20, 10, 40],
};

// ── Le perle ───────────────────────────────────────────────────────────────────────────────────

/**
 * Le perle di un duello vinto (un pareggio, che si rigioca, non ne dà). Da tarare col mercante:
 * si parte da circa due duelli normali per una carta comune e tre per un ninnolo comune, così un
 * mercante a metà isola compra una cosa e mezza, e il miniboss e il boss valgono di più perché
 * costano di più.
 */
export const PERLE: Record<"duello" | "miniboss" | "boss", number> = { duello: 15, miniboss: 25, boss: 40 };
/**
 * Le perle che si prendono quando un'offerta non trova niente da offrire: album finito e tutto
 * potenziato, e dopo miniboss e boss anche tutti i ninnoli presi. Dopo un duello normale i ninnoli
 * non contano, perché lì non se ne offrono (decisione E3, brief §16). Mezza carta comune: un
 * ripiego, non un premio.
 */
export const PERLE_RIPIEGO = 10;

// ── Le offerte e il mercante ───────────────────────────────────────────────────────────────────

/**
 * 1 fra 3 dopo ogni vittoria: il brief (§8.1). Dalla Quota 3, dopo i duelli normali, 1 fra
 * `OFFERTE_QUOTA` (`quote.ts`).
 */
export const OFFERTE_PER_SCELTA = 3;
/**
 * Gli esercizi fra cui si sceglie all'allenamento (la tappa del 12/12/2026, `eserciziACaso` in
 * `run.ts`), uno solo. Tre come le offerte: una stella al compagno, una a un'altra creatura, un
 * potenziamento. L'allenamento vale meno di un duello vinto per come è fatto, non per un numero:
 * dà una cosa sola, e niente perle, niente Maestria, niente stelle dei KO, niente offerte.
 */
export const ESERCIZI_PER_ALLENAMENTO = 3;
/** Cosa ha il mercante sul banco: tre carte, due potenziamenti, due ninnoli (uno comune, uno raro). */
export const BANCO_MERCANTE = { carte: 3, potenziamenti: 2, ninnoli: 2 } as const;
/**
 * I prezzi del mercante, in perle. Una carta costa secondo la rarità (le basi sono tutte comuni,
 * le leggendarie rare); il potenziamento come una non comune; un ninnolo più di una carta, perché
 * vale in ogni duello e non occupa un posto nel mazzo. Da tarare con `PERLE`.
 */
export const PREZZI_MERCANTE = {
  carta: { comune: 20, noncomune: 30, rara: 45 },
  potenziamento: 30,
  ninnolo: { comune: 40, raro: 70 },
} as const;

// ── I potenziamenti ────────────────────────────────────────────────────────────────────────────

/**
 * I PV in più di una creatura potenziata (base o leggendaria), in tutte le sue forme: l'esempio
 * del brief (§8.1). 20 è una decina di PV meno del Tramonto di un giro: tiene in piedi una creatura
 * per un colpo di poco, non per un turno in più.
 */
export const PV_POTENZIAMENTO = 20;
/**
 * Gli aiuti potenziati. Dove l'aiuto ha un numero che fa il suo lavoro, il potenziamento lo alza
 * (Taccuino+ e Borraccia+ sono gli esempi del brief); dove il numero non c'è (Esca, Seme, Ricordo…)
 * o alzarlo non servirebbe (lo Scudo toglie già `TETTO_RIDUZIONI`), o renderebbe una carta da
 * blocco troppo forte (Sabbia e Nebbia, che tolgono all'avversario), costa un mana in meno. Mai una
 * carta gratis che pesca: il Taccuino resta a 1.
 *
 * Lo sconto vale solo per gli aiuti da 2 mana in su: decisione dell'utente dopo la revisione del
 * passo A. Bussola, Fischietto, Erbe, Ancora e Amuleto costano 1 e uno sconto li renderebbe
 * gratis, quindi non si potenziano: non sono in questo elenco, e offerte e mercante non li
 * propongono mai (`potenziabile`). Gli aiuti da 1 mana che restano hanno un numero da alzare.
 */
export const AIUTI_POTENZIATI: Record<string, AiutoPotenziato> = {
  taccuino: { numero: 3 },
  borraccia: { numero: 60 },
  rete: { numero: 3 },
  lente: { numero: 4 },
  fionda: { numero: 30 },
  zaino: { numero: 6 },
  tamburo: { numero: 40 },
  /** Il mana in meno nel turno dopo: 1 invece di 2. */
  fonte: { numero: 1 },
  ricordo: { sconto: 1 },
  sabbia: { sconto: 1 },
  "vento-nuovo": { sconto: 1 },
  scudo: { sconto: 1 },
  seme: { sconto: 1 },
  nebbia: { sconto: 1 },
  esca: { sconto: 1 },
};

/**
 * Il + dei cinque aiuti da 1 mana senza un numero da alzare, che il mercante non potenzia (vedi
 * sopra): si ha SOLO col loro Legame (15 copie, `legami.ts`; Giulio, 14/12/2026, «parte già
 * potenziato»). Fuori da `AIUTI_POTENZIATI` di proposito: lì `potenziabile` li farebbe offrire.
 * - Bussola+: la creatura scelta e anche la prima dall'alto del mazzo (2 in tutto).
 * - Fischietto+ ed Erbe amare+: anche 20 PV curati (a chi esce, all'attiva), non «la cura del turno».
 * - Ancora+ e Amuleto+: anche 10 danni in meno fino al prossimo turno, dentro il tetto delle riduzioni.
 */
export const AIUTI_LEGAME: Record<string, AiutoPotenziato> = {
  bussola: { numero: 2 },
  fischietto: { numero: 20 },
  erbe: { numero: 20 },
  ancora: { numero: 10 },
  amuleto: { numero: 10 },
};

// ── I ninnoli ──────────────────────────────────────────────────────────────────────────────────

/** Il mana del tuo primo turno con l'Alba: il brief (§8.1), «2 mana invece di 1». */
export const MANA_ALBA = 2;
/** I PV in più della Corteccia (forme evolute, il brief) e della Scorza (basi e leggendarie). */
export const PV_NINNOLO = 20;
/** I danni in più dei sei ninnoli per tipo: il brief (§8.1), «10 danni in più». */
export const DANNO_NINNOLO_TIPO = 10;
/**
 * I due ninnoli rari del compagno: i suoi PV e i suoi danni in più. Più di un potenziamento (20 PV)
 * perché valgono per una carta sola, che però non esce mai dal mazzo.
 */
export const PV_CUORE = 30;
export const DANNO_ARTIGLIO = 20;

// ── I veterani ─────────────────────────────────────────────────────────────────────────────────

/** Il brief (§8.1): fino a 3 stelle per carta, 10 danni l'una, dentro il tetto dei bonus. */
export const STELLE_MASSIME = 3;
export const DANNO_PER_STELLA = 10;

// ── Le sorprese ────────────────────────────────────────────────────────────────────────────────

/**
 * Le perle dell'azzardo, in cambio di uno sfidante col rinforzo di un'isola in più: due duelli e
 * mezzo di perle. Abbastanza da comprare un ninnolo comune, perché il prezzo è un duello più duro.
 */
export const PERLE_AZZARDO = 40;

// ── La fine ────────────────────────────────────────────────────────────────────────────────────

/**
 * Le Monetine di una run: per ogni duello vinto, in più per ogni boss battuto, e in più se la
 * vinci tutta. Da tarare col resto dell'economia (`avventura/economia.ts`): una rivincita
 * nell'avventura dà 25 Monetine, e una run vinta (9 duelli, 3 boss) ne dà 355 più la busta,
 * circa quanto 15 rivincite, per tre quarti d'ora di gioco più duro. Una run persa al secondo boss
 * ne dà un centinaio. Quale busta, non è un numero: la più alta che la Bottega vende in quel
 * momento (`bustaDellaVittoria` in `scalata.ts`), quindi la Corona solo col Faro aperto.
 */
export const CONCHIGLIE_SCALATA = { perDuello: 15, perBoss: 40, vittoria: 100 } as const;

// ── Le Quote (fase 6, brief §8.2) ──────────────────────────────────────────────────────────────

/**
 * La Quota più alta: il brief (§8.2), «fino a 10». Non si tara. La Quota 0 è la Scalata della fase
 * 5, senza regole in più; vincere alla Quota N apre la N+1. Le regole di ogni Quota stanno in
 * `quote.ts`, i loro numeri qui sotto: presi dagli esempi del brief, e rimessi in fila col passo B
 * della fase 6 (brief §17), che li ha misurati Quota per Quota (lo script ha `quota=<n>`).
 */
export const QUOTA_MASSIMA = 10;
/** Quote 2 e 9: il mana di miniboss e membri al loro primo turno, come l'Alba («2 mana», il brief). */
export const MANA_SFIDANTI_QUOTA = 2;
/** Quota 3: dopo i duelli normali si sceglie fra queste offerte, non fra `OFFERTE_PER_SCELTA`. */
export const OFFERTE_QUOTA = 2;
/**
 * Quote 6 e 8: i PV in più di ogni creatura di miniboss e boss, in tutte le sue forme (basi,
 * leggendarie, evolute e risvegliate), oltre a quelli dell'isola (`PV_PER_ISOLA`). Il passo A ne
 * dava 10 a tutti dalla Quota 3 e 20 dalla 8: col passo B restano 10, prima ai miniboss e poi ai
 * boss, e i membri non ne hanno mai (brief §17).
 */
export const PV_SFIDANTI_QUOTA = 10;
/** I PV in più della Quota 8 del passo A, «20 invece di 10»: solo per le run nate allora (`quote.ts`). */
export const PV_SFIDANTI_QUOTA_ALTA = 20;
/**
 * Quota 5: i prezzi del mercante per «la metà in più», arrotondati per eccesso a 5 perle, come
 * tutte le perle della run: una carta rara passa da 45 a 70 (non 67,5), un ninnolo raro da 70 a 105.
 */
export const RINCARO_MERCANTE = 1.5;
/** Quota 1: le stelle massime di un veterano, «al massimo 2» invece di `STELLE_MASSIME`. */
export const STELLE_MASSIME_QUOTA = 2;
/**
 * Quote 4 e 7: i ninnoli fra cui si scelgono quelli dei boss. Sono quelli che valgono per un
 * mazzo qualunque e aggiungono qualcosa a uno sfidante con le Quote di prima:
 * - non l'Alba: i 2 mana al primo turno sono una regola delle Quote (dei miniboss dalla 2, dei
 *   membri dalla 9), non un ninnolo. Nel passo A valevano per tutti dalla Quota 1, e l'Alba non
 *   avrebbe aggiunto niente; col passo B i boss non li hanno, e la lista è rimasta questa;
 * - non il Sonaglio né i due del compagno: lo sfidante non ha un compagno, e la base cercata è
 *   un segreto che l'IA dell'avversario non vede;
 * - non quelli per tipo: i campioni hanno due tipi e Nico pure, e uno solo varrebbe a metà.
 * Sono quattro, quanti ne servono dalla Quota 7 (uno al primo boss, uno al secondo, due al
 * terzo) senza ripeterne uno nella stessa run. L'ordine non conta: li mescola il seme della run.
 */
export const NINNOLI_DEI_BOSS: readonly string[] = ["stendardo", "scorza", "corteccia", "sandali"];

// ── La Maestria (fase 6, brief §8.3) ───────────────────────────────────────────────────────────

/**
 * I punti di Maestria di un duello della Scalata (brief §8.3, alla lettera): il compagno 3 per
 * ogni duello vinto e 1 per ogni duello perso, le altre basi del mazzo 1 per ogni duello vinto. Un
 * pareggio non dà punti (si rigioca, e conta il duello che lo chiude).
 */
export const PUNTI_MAESTRIA = { compagnoVinto: 3, compagnoPerso: 1, altraBaseVinto: 1 } as const;
/**
 * I punti che servono per ogni livello di Maestria, dal livello 0 al 5: valori di partenza, non
 * ancora tarati. Misurati dopo (`scripts/misure-scalata.ts`, la riga della Maestria, 1200 run alla
 * Quota 0): il compagno del giocatore automatico prende 9,8–10,0 punti a run (passo D, con la
 * prima isola più facile; col passo B erano 8,2–8,3), quindi il livello 1 arriva dopo una o due
 * run, il 3 alla settima o all'ottava e il 5, la cromatica, alla trentesima o alla trentunesima con
 * lo stesso compagno: settimane, non una sera (il brief). Col passo B era la trentasettesima, e la
 * decisione dell'utente dell'11/12/2026 tiene le soglie come sono (brief §17). Alle Quote alte,
 * dove si vince meno, i punti scendono: 9,4–9,6 a run alla 3, 5,8 alla 10.
 */
export const SOGLIE_MAESTRIA: readonly number[] = [0, 10, 30, 70, 150, 300];
/**
 * Le Monetine del livello 5 al posto della cromatica, se quella cromatica ce l'hai già: il prezzo
 * di un Abisso (`PREZZI` in `avventura/economia.ts`), cioè una busta buona, non una cromatica.
 */
export const CONCHIGLIE_MAESTRIA = 150;

// ── La Scalata del giorno (fase 6, brief §8.4) ─────────────────────────────────────────────────

/**
 * I duelli della Scalata del giorno, boss compreso, il più corto e il più lungo dei percorsi: una
 * sola isola, la prima (`generaMappa` con `isole: 1`), quindi il miniboss, il boss e due righe
 * dove il duello normale è una delle scelte (dal 12/12/2026: prima il duello della prima riga era
 * obbligato, e i duelli erano 3 o 4). Il conto viene da come è fatta la prima isola; il limite c'è
 * per dirlo e perché `generaMappa` lo controlli, come `DUELLI_PER_RUN` per la run intera.
 */
export const DUELLI_DEL_GIORNO = { minimo: 2, massimo: 4 } as const;
/**
 * Il premio piccolo della prima vittoria del giorno (il brief): le Monetine di due rivincite
 * dell'avventura. È l'unico: la run del giorno non dà Monetine per i duelli né la busta, perché
 * si riprova quante volte vuoi, e con le Monetine di ogni tentativo si comprerebbe tutto
 * rigiocando la stessa isola facile.
 */
export const CONCHIGLIE_GIORNO = 50;
