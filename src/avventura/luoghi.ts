import { BUSTE } from "../carte/buste.ts";
import { carta, nomeTipo } from "../carte/carte.ts";
import { TIPI, type Tipo } from "../motore/tipi.ts";
import { TILE_PER_SIMBOLO, type DefTile } from "../grafica/tile-elenco.ts";
import { MAESTRI, avversario, luogo as datiLuogo } from "./avversari.ts";
import { conchiglie, type Premio } from "./economia.ts";
import type { Direzione, Partita } from "./partita.ts";

/**
 * Gli INTERNI dei luoghi: com'è fatta ogni stanza, dove entra chi arriva dalla mappa, chi c'è
 * dentro e cosa dice. Solo dati e funzioni pure (niente pagina): li usa la schermata
 * `schermi/luogo.ts` e li controllano i test (`test/mondo.test.ts`).
 *
 * Le mappe sono scritte a mano con i simboli di `grafica/tile-elenco.ts`, una riga di testo per
 * fila di caselle. La convenzione della vista dall'alto: la prima fila è la cima del muro (W),
 * la seconda la sua faccia (#, finestre, scaffali, forge appoggiati al muro); ai lati e in basso
 * si vede solo la cima. La porta (D) sta nel muro in basso: chi ci cammina sopra esce sulla mappa.
 *
 * Nelle battute `{nome}` diventa il nome di chi gioca. Le battute evitano gli aggettivi riferiti
 * a chi gioca («pronto», «bravo»): il personaggio non ha un genere stabilito.
 */

export interface Battute {
  /** Prima di averlo battuto (o, per chi non duella, sempre). */
  prima: string[];
  /** Dopo averlo battuto almeno una volta (per chi non duella: quando hai il sigillo del circolo). */
  dopo: string[];
  /** Quando non lo puoi ancora sfidare (al posto di `prima`). */
  bloccato?: string[];
  /** Appena l'hai battuto per la prima volta (se manca, `vinci`). */
  primaVittoria?: string[];
  /** Appena l'hai battuto in una rivincita. */
  vinci?: string[];
  /** Appena ti ha battuto. */
  perdi?: string[];
}

export interface Posto {
  x: number;
  y: number;
  direzione: Direzione;
}

export interface Persona extends Posto {
  /** L'id in `personaggi.ts` (lo sprite: «nico-faro» usa quello di «nico»). */
  personaggio: string;
  /** L'id in `avversari.ts`, se ci si duella. */
  avversario?: string;
  battute: Battute;
  /** Dove si sposta dopo averlo battuto: i guardiani del Faro liberano la scala. */
  dopoVittoria?: Posto;
  /** Non c'è più quando la storia ha questa tappa. */
  viaSe?: string;
  /** Non si gira da solo a guardarsi intorno (chi sta lavorando, chi pesca). */
  fermo?: boolean;
  /**
   * Parlandoci si apre una schermata (il mercante: la bottega). Le sue battute: `bloccato` finché
   * non hai un mazzo, `prima` la prima volta, `dopo` le altre.
   */
  azione?: Azione;
}

/**
 * Le schermate che si aprono da dentro un luogo: il terminale dei mazzi, la bottega (dal
 * mercante) e la bacheca delle sfide. Tutte e tre servono solo a chi ha già un mazzo.
 */
export type Azione = "terminale" | "bottega" | "bacheca";

/** Una cosa con cui si interagisce premendo A davanti a lei. */
export interface Oggetto {
  x: number;
  y: number;
  testo?: string[];
  azione?: Azione;
}

/**
 * Qualcosa che luccica per terra: ci si passa sopra e lo si raccoglie, una volta sola per
 * partita (`partita.trovati`). Premi piccoli, sparsi dove vale la pena guardare: un motivo in più
 * per girare le stanze, non un modo di fare Conchiglie (quello sono i duelli).
 */
export interface Luccichio {
  /** Unico in tutto il mondo: è la chiave in `partita.trovati`. */
  id: string;
  x: number;
  y: number;
  premio: Premio;
  /** Dove sta, per la frase: «Fra la cenere» → «Fra la cenere luccica qualcosa…». */
  dove: string;
}

export interface Stanza {
  id: string;
  mappa: string[];
  /** Il pavimento sotto gli oggetti quando intorno non ce n'è uno da copiare. */
  pavimento: string;
  /** Dove compare chi entra dalla mappa (e chi comincia una partita nuova, all'Osservatorio). */
  ingresso: Posto;
  persone: Persona[];
  oggetti: Oggetto[];
  /** Su caselle calpestabili e raggiungibili, mai sotto una persona (lo controllano i test). */
  luccichii?: Luccichio[];
  musica: "osservatorio" | "circolo" | "faro";
}

/** Il nome di una creatura nei consigli: quello di `asset/nomi.txt`, se l'hai cambiato. */
const nome = (id: string): string => carta(id).nome;

const P = (personaggio: string, x: number, y: number, direzione: Direzione, battute: Battute, extra: Partial<Persona> = {}): Persona => ({
  personaggio,
  x,
  y,
  direzione,
  battute,
  ...extra,
});

/** Un duellante: personaggio e avversario hanno lo stesso id (tranne Nico al Faro). */
const D = (id: string, x: number, y: number, direzione: Direzione, battute: Battute, extra: Partial<Persona> = {}): Persona =>
  P(id, x, y, direzione, battute, { avversario: id, ...extra });

export const PAREGGIO = ["Pari! Nessuno dei due la spunta. Rifacciamo?"];

// ── L'Osservatorio ─────────────────────────────────────────────────────────────────────────

const OSSERVATORIO: Stanza = {
  id: "osservatorio",
  musica: "osservatorio",
  pavimento: "pavimento",
  mappa: [
    "WWWWWWWWWWWWWWW",
    "WSS#O#GGG#OBMSW",
    "W.............W",
    "W.tt.........vW",
    "W.....___.....W",
    "Wv....___.....W",
    "W.....___..&..W",
    "Wl....___....lW",
    "W......_......W",
    "Wv....._.....vW",
    "WWWWWWWDWWWWWWW",
  ],
  ingresso: { x: 7, y: 9, direzione: "su" },
  persone: [
    // Iride ha un dialogo tutto suo (benvenuto, regole, consigli): lo guida la schermata.
    P("iride", 4, 3, "giu", { prima: ["Ciao, {nome}! Ti serve qualcosa?"], dopo: ["Ciao, {nome}! Ti serve qualcosa?"] }),
    D("teo", 8, 2, "su", {
      prima: ["Ciao! Io sono Teo: do una mano alla professoressa con le carte e con i conti.", "Ti va un duello di prova? Gioco Germoglio e Marea, e vado piano, promesso."],
      dopo: ["Ehi, {nome}! Una rivincita? Stavolta ho mescolato meglio."],
      primaVittoria: ["Bel duello! Hai già capito come funziona.", "Le buste che hai vinto sono piene di carte nuove: il terminale qui accanto ti aiuta a metterle nel mazzo."],
      vinci: ["Di nuovo! Fra un po' sarò io a chiederti consiglio."],
      perdi: ["Ho vinto io, ma non vale: gioco tutti i giorni!", "Riprova quando vuoi. E se ti serve un consiglio, chiedi alla prof."],
    }, { fermo: true }),
    D("nico", 10, 8, "sinistra", {
      prima: ["Ah, sei {nome}? La prof non parla d'altro da giorni.", "Io sono Nico. Ho già un mazzo, ho già un piano, e fra poco avrò anche tutti i sigilli.", "Vuoi vedere come si gioca sul serio?"],
      dopo: ["Ancora tu? Va bene, va bene: rivincita!"],
      primaVittoria: ["Cosa?! Ho pescato male, ecco tutto.", "...Però sei in gamba, lo ammetto. Ci vediamo in cima al Faro: lì non ti lascio scampo!"],
      vinci: ["Un'altra volta?! Devo rivedere il mazzo da capo."],
      perdi: ["Visto? Tuono e Ombra: veloci e imprevedibili.", "Allenati un po' e torna. Ti aspetto!"],
    }, { viaSe: "faro-aperto" }),
    // Il mercante sta nell'angolo in fondo a destra: il terminale (12,1) resta libero, e la
    // casella davanti al terminale (12,2) è proprio quella da cui gli si parla.
    P("baldo", 13, 2, "sinistra", {
      bloccato: [
        "Buste, buste fresche! ...Ah, ma un mazzo non ce l'hai ancora.",
        "Passa prima dalla professoressa: senza un mazzo, le carte nuove non sapresti dove metterle.",
      ],
      prima: [
        "Ciao, {nome}! Io sono Baldo: le buste che vendo arrivano col battello, ogni mattina.",
        "Qui si paga in Conchiglie. Le guadagni nei duelli, anche quando perdi, e qualcuna la trovi per terra: dove luccica qualcosa, guarda bene.",
        "E le buste che vinci, o che trovi in giro, le tengo io: quando vuoi, le apriamo insieme.",
      ],
      dopo: ["Ehi, {nome}! Buste fresche, appena arrivate. Diamo un'occhiata?"],
    }, { azione: "bottega" }),
  ],
  oggetti: [
    { x: 12, y: 1, azione: "terminale" },
    { x: 11, y: 1, azione: "bacheca" },
    { x: 6, y: 1, testo: ["Gli ingranaggi del grande cannocchiale. Di giorno riposano: di notte girano verso le stelle."] },
    { x: 7, y: 1, testo: ["Gli ingranaggi del grande cannocchiale. Di giorno riposano: di notte girano verso le stelle."] },
    { x: 8, y: 1, testo: ["Gli ingranaggi del grande cannocchiale. Di giorno riposano: di notte girano verso le stelle."] },
    { x: 1, y: 1, testo: ["Mappe del cielo, atlanti dell'arcipelago e un quaderno con scritto «Osservazioni, volume XII»."] },
    { x: 2, y: 1, testo: ["Mappe del cielo, atlanti dell'arcipelago e un quaderno con scritto «Osservazioni, volume XII»."] },
    { x: 11, y: 6, testo: ["Una vecchia stele con una stella incisa. Sotto si legge: «Chi guarda in alto non si perde»."] },
    { x: 2, y: 3, testo: ["Sulla scrivania della professoressa: appunti, una tazza di tè ormai fredda e tre mazzi già pronti."] },
    { x: 3, y: 3, testo: ["Sulla scrivania della professoressa: appunti, una tazza di tè ormai fredda e tre mazzi già pronti."] },
  ],
  luccichii: [
    { id: "osservatorio-1", x: 1, y: 4, dove: "Accanto al vaso", premio: { conchiglie: 30 } },
    { id: "osservatorio-2", x: 13, y: 8, dove: "Sotto la lampada", premio: { buste: ["sorgente"] } },
  ],
};

// ── La Fucina (Brace) ──────────────────────────────────────────────────────────────────────

const FUCINA: Stanza = {
  id: "fucina",
  musica: "circolo",
  pavimento: "pietra",
  mappa: [
    "WWWWWWWWWWWWWWWW",
    "WF#F##O##O##F#FW",
    "W,i,,,,++,,,,i,W",
    "W,,,,,,++,,,,,,W",
    "W,,LLL,,,,LLL,,W",
    "Wo,LLL,,,,LLL,oW",
    "W,,,,,,,,,,,,,,W",
    "Wx,,,,,,,,,,,,xW",
    "W,,,,,,,,,,,,,,W",
    "W,,,,,,,,,,,,,,W",
    "Wxo,,,,,,,,,,oxW",
    "WWWWWWWDWWWWWWWW",
  ],
  ingresso: { x: 7, y: 10, direzione: "su" },
  persone: [
    P("fabbro", 2, 3, "su", {
      prima: [
        "Qui le forge non si spengono mai, e nemmeno i duelli. È il circolo della Brace.",
        "Un consiglio da chi ci lavora: la Brace soffre l'Ombra. Un colpo d'Ombra le fa il doppio dei danni.",
        "E la Brace è forte contro il Germoglio: se il tuo mazzo è tutto verde, stai alla larga dalle fiamme.",
        `Brunilde, la maestra, gioca ${nome("fiammardo")} e ${nome("tizzonante")}: colpiscono forte, ma bruciano le loro stesse energie. E ${nome("ceneraccio")} addormenta: tieni a portata di mano le Erbe amare.`,
      ],
      dopo: ["Il sigillo della Brace! Brunilde dice che non perdeva così da anni.", "Torna quando vuoi: qui le rivincite non si negano a nessuno."],
    }, { fermo: true }),
    D("rocco", 3, 7, "destra", {
      prima: ["Senti che caldo? È il mio mazzo che si scalda.", "Brace e basta: niente trucchi, solo fiamme. Ci stai?"],
      dopo: ["Le fiamme si sono riaccese. Rivincita?"],
      vinci: ["Spento come un fiammifero bagnato... Complimenti, davvero."],
      perdi: ["Ah! Scottava troppo, eh? Bevi un sorso d'acqua e torna."],
    }),
    D("lia", 12, 8, "sinistra", {
      prima: ["Io mescolo la Brace con la Pietra: il fuoco scalda, la roccia para i colpi.", "Vediamo se trovi il punto debole!"],
      dopo: ["Ho cambiato l'ordine delle carte. Riproviamo?"],
      vinci: ["Il punto debole l'hai trovato, eccome. Complimenti!"],
      perdi: ["Roccia rovente: difficile da prendere a mani nude, vero?"],
    }),
    D("brunilde", 7, 2, "giu", {
      bloccato: ["Sono Brunilde, maestra della Fucina.", "Prima batti Rocco e Lia. Poi torna da me, e vedremo cosa sai fare."],
      prima: ["Sono Brunilde, maestra della Fucina.", "Qui il fuoco non si spegne mai. Vediamo se il tuo regge il confronto!"],
      dopo: ["Il sigillo è tuo, ma la forgia è sempre accesa. Rivincita?"],
      primaVittoria: ["Che duello! Mi hai spenta come una candela.", "Questo è il sigillo della Brace. Portalo con orgoglio!"],
      vinci: ["Di nuovo tu! Il fuoco riconosce chi lo sa domare."],
      perdi: ["Troppo caldo, eh? Le mie fiamme non perdonano.", "Pensa a cosa soffre la Brace, e torna."],
    }),
  ],
  oggetti: [],
  luccichii: [
    { id: "fucina-1", x: 14, y: 3, dove: "Fra la cenere, accanto alla forgia,", premio: { conchiglie: 40 } },
    { id: "fucina-2", x: 1, y: 9, dove: "Dietro le casse", premio: { conchiglie: 25 } },
  ],
};

// ── La Serra (Germoglio) ───────────────────────────────────────────────────────────────────

const SERRA: Stanza = {
  id: "serra",
  musica: "circolo",
  pavimento: "erba",
  mappa: [
    "WWWWWWWWWWWWWWWW",
    "WOOvOOOOOOOOvOOW",
    'WT""**""""**""TW',
    'W"""",,,,,,""""W',
    'W"~~"",,,,""~~"W',
    'W"~~"",,,,""~~"W',
    'W""""",,,,"""""W',
    'W*v""",,,,"""v*W',
    'W"""""",,""""""W',
    'WT""*"",,""*""TW',
    'W"""""",,""""""W',
    'Wv""""",,"""""vW',
    "WWWWWWWDWWWWWWWW",
  ],
  ingresso: { x: 7, y: 11, direzione: "su" },
  persone: [
    P("giardiniera", 2, 10, "su", {
      prima: [
        "Attenzione ai germogli! Questa è la Serra, il circolo del Germoglio.",
        "Le piante qui temono una cosa sola: il fuoco. La Brace fa il doppio dei danni al Germoglio.",
        "In compenso il Germoglio è forte contro la Pietra: le radici spaccano anche i sassi.",
        `Silvano, il maestro, ha creature che si curano da sole, come ${nome("muschione")} e ${nome("quercione")}. Colpisci forte e chiudi in fretta!`,
      ],
      dopo: ["Il sigillo del Germoglio! Silvano dice che gli ricordi lui da giovane.", "Passa a trovarci: le piante crescono meglio con un po' di compagnia."],
    }, { fermo: true }),
    D("gemma", 3, 7, "destra", {
      prima: ["Shh, non calpestare il muschio! Io sono Gemma.", "Il mio mazzo è tutto Germoglio: cresce piano, ma cresce sempre. Giochiamo?"],
      dopo: ["Il muschio è ricresciuto. Rivincita?"],
      vinci: ["Mi hai potata per bene! Complimenti."],
      perdi: ["Le radici tengono duro, visto? Torna quando vuoi."],
    }),
    D("ugo", 12, 9, "sinistra", {
      prima: ["Ugo, per servirti! Pianto semi e faccio scintille.", "Germoglio e Tuono: crescono col temporale. Vuoi vedere?"],
      dopo: ["Ho piantato carte nuove. Riproviamo?"],
      vinci: ["Grandinata! Il mio raccolto è andato. Bel colpo!"],
      perdi: ["Fulmini e germogli: una coppia che funziona!"],
    }),
    D("silvano", 7, 2, "giu", {
      bloccato: ["Sono Silvano, maestro della Serra.", "Hai fretta, eh? Ma le piante insegnano la pazienza: prima Gemma e Ugo."],
      prima: ["Sono Silvano, maestro della Serra.", "Le mie creature crescono, si curano, resistono. Vediamo quanto resisti tu."],
      dopo: ["Che piacere rivederti fra le foglie. Un'altra partita?"],
      primaVittoria: ["Ah, che vento fresco! Mi hai battuto.", "Ecco il sigillo del Germoglio. Fallo fiorire."],
      vinci: ["Hai il pollice verde, non c'è dubbio. Bel duello!"],
      perdi: ["Le radici vanno in profondità. Torna quando avrai trovato il fuoco giusto."],
    }),
  ],
  oggetti: [],
  luccichii: [
    { id: "serra-1", x: 14, y: 8, dove: "Fra l'erba alta", premio: { conchiglie: 30 } },
    { id: "serra-2", x: 1, y: 3, dove: "Fra le radici dell'albero", premio: { conchiglie: 50 } },
  ],
};

// ── La Cava (Pietra) ───────────────────────────────────────────────────────────────────────

const CAVA: Stanza = {
  id: "cava",
  musica: "circolo",
  pavimento: "pietra",
  mappa: [
    "WWWWWWWWWWWWWWWW",
    "WRR##C####C##RRW",
    "WR,,,,,==,,,,,RW",
    "W,,RR,,==,,CC,,W",
    "W,,RR,,==,,CC,,W",
    "W,,,,,,==,,,,,,W",
    "WC,,,,,==,,,,RRW",
    "W,,,x,,==,,,,,,W",
    "Wo,,x,,==,,R,,,W",
    "W,,,,,,==,,,,,CW",
    "WRR,,,,==,,,,RRW",
    "WWWWWWWDWWWWWWWW",
  ],
  ingresso: { x: 7, y: 10, direzione: "su" },
  persone: [
    P("minatore", 13, 8, "sinistra", {
      prima: [
        "Occhio alla testa, qui si scava! Questa è la Cava, il circolo della Pietra.",
        "La pietra è dura, ma ha un punto debole: il Germoglio. Le radici la spaccano e le fanno il doppio dei danni.",
        "E la Pietra batte il Tuono: i fulmini ci si scaricano sopra e spariscono.",
        `Ardesio, il maestro, ha creature enormi come ${nome("grevone")} e ${nome("basaltone")}: tanti PV, e ${nome("macigno")} si arrabbia più lo colpisci. Ci vuole pazienza.`,
      ],
      dopo: ["Il sigillo della Pietra! L'ho sempre detto che eri una roccia.", "Torna quando vuoi: il piccone è sempre qui."],
    }),
    D("dante", 3, 6, "destra", {
      prima: ["Io sono Dante. Scavo da quando avevo sei anni.", "Le mie carte pesano come macigni. Te la senti?"],
      dopo: ["Ho trovato un'altra vena di carte. Rivincita?"],
      vinci: ["Frana! Mi hai seppellito. Bel duello."],
      perdi: ["La pietra non si sposta, eh? Torna con qualcosa di verde."],
    }),
    D("olga", 11, 5, "sinistra", {
      prima: ["Olga. Pietra e Brace: la lava, in pratica.", "Se ti scotti, non dire che non ti avevo avvisato. Si gioca?"],
      dopo: ["La lava si è raffreddata, ma io no. Rivincita?"],
      vinci: ["Mi hai spento il vulcano! Tanto di cappello."],
      perdi: ["Lava che scorre: nessuno la ferma!"],
    }),
    D("ardesio", 7, 2, "giu", {
      bloccato: ["Ardesio, maestro della Cava.", "La roccia si scalfisce un colpo alla volta. Prima Dante e Olga."],
      prima: ["Ardesio, maestro della Cava.", "Le mie creature non cadono facilmente. Hai la pazienza di uno scalpellino?"],
      dopo: ["La montagna è ancora qui. E anche io. Un'altra?"],
      primaVittoria: ["...Incredibile. Hai scalfito la roccia.", "Ecco il sigillo della Pietra. Pesa poco, ma vale tanto."],
      vinci: ["Di nuovo a terra. La tua costanza mi piace."],
      perdi: ["La pietra resta. Torna quando avrai radici più forti."],
    }),
  ],
  oggetti: [],
  luccichii: [
    { id: "cava-1", x: 14, y: 3, dove: "Fra i sassi", premio: { conchiglie: 40 } },
    { id: "cava-2", x: 1, y: 9, dove: "In una crepa della roccia", premio: { conchiglie: 20, buste: ["sorgente"] } },
  ],
};

// ── La Torre dei Venti (Tuono) ─────────────────────────────────────────────────────────────

const TORRE: Stanza = {
  id: "torre",
  musica: "circolo",
  pavimento: "metallo",
  mappa: [
    "WWWWWWWWWWWWW",
    "W#O#G###G#O#W",
    "W+++++++++++W",
    "W++l+++++l++W",
    "W####^^^####W",
    "W+++++++++++W",
    "WG+++++++++GW",
    "W+++++++++++W",
    "W+l+++++++l+W",
    "W+++++++++++W",
    "WG+++++++++GW",
    "W+++++++++++W",
    "WWWWWWDWWWWWW",
  ],
  ingresso: { x: 6, y: 11, direzione: "su" },
  persone: [
    P("custode", 2, 11, "destra", {
      prima: [
        "Che vento, eh? Questa è la Torre dei Venti, il circolo del Tuono.",
        "Il Tuono ha paura della Pietra: i fulmini ci si scaricano sopra, e la Pietra gli fa il doppio dei danni.",
        "Contro la Marea, invece, il Tuono è fortissimo: nell'acqua la scossa arriva dappertutto!",
        "Folco, il maestro, paralizza le creature con le sue scariche. Tieni sempre qualcuno pronto in panchina.",
      ],
      dopo: ["Il sigillo del Tuono! Folco è rimasto senza parole, ed è la prima volta.", "Torna quando vuoi: la torre ronza sempre."],
    }),
    D("zeno", 3, 6, "destra", {
      prima: ["Zeno, piacere! Sono carico come una batteria.", "Il mio mazzo è tutto Tuono: veloce, velocissimo. Ci stai?"],
      dopo: ["Ricaricato al cento per cento! Rivincita?"],
      vinci: ["Scarico... completamente scarico. Bel colpo!"],
      perdi: ["Zap! Troppo veloce, eh?"],
    }),
    D("vera", 9, 9, "sinistra", {
      prima: ["Io sono Vera. Tuono e Marea: il temporale sul mare.", "È bellissimo da guardare... da lontano. Vuoi provarlo da vicino?"],
      dopo: ["Il temporale è tornato. Rivincita?"],
      vinci: ["Il cielo si è schiarito. Complimenti, davvero."],
      perdi: ["Pioggia e fulmini insieme: dura, eh? Riprova!"],
    }),
    D("folco", 6, 2, "giu", {
      bloccato: ["Folco, maestro della Torre dei Venti.", "In cima alla torre si sale un gradino alla volta: prima Zeno e Vera."],
      prima: ["Folco, maestro della Torre dei Venti.", "Le mie scariche paralizzano. Vediamo se riesci ancora a muoverti!"],
      dopo: ["Il vento è cambiato. Un'altra sfida?"],
      primaVittoria: ["Un lampo a ciel sereno! Hai vinto tu.", "Ecco il sigillo del Tuono. Che il vento ti sia sempre favorevole."],
      vinci: ["Hai di nuovo la meglio. Il cielo è dalla tua parte."],
      perdi: ["Tutto fermo, eh? Porta più Pietra, la prossima volta."],
    }),
  ],
  oggetti: [],
  luccichii: [
    { id: "torre-1", x: 11, y: 2, dove: "Nell'angolo dove il vento ammucchia le foglie", premio: { conchiglie: 50 } },
    { id: "torre-2", x: 11, y: 7, dove: "Sotto una griglia del pavimento", premio: { conchiglie: 25 } },
  ],
};

// ── Il Porto (Marea) ───────────────────────────────────────────────────────────────────────

const PORTO: Stanza = {
  id: "porto",
  musica: "circolo",
  pavimento: "pontile",
  mappa: [
    "WWWWWWWWWWWWWWWWWW",
    "W#O#xx#O##O#oo#O#W",
    "W----------------W",
    "Wox------------xoW",
    "W~~~--~~~~~~--~~~W",
    "W~~~--~~~~~~--~~~W",
    "W~~~--~~~~~~--~~~W",
    "W~~~----------~~~W",
    "W~~~--~~~~~~--~~~W",
    "W::::::::::::::::W",
    "W:o::::::::::::x:W",
    "W::::::::::::::::W",
    "WWWWWWWWDWWWWWWWWW",
  ],
  ingresso: { x: 8, y: 11, direzione: "su" },
  persone: [
    P("pescatore", 9, 7, "giu", {
      prima: [
        "Ah, una visita! Siediti, ti racconto di quella volta che quasi presi un pesce enorme...",
        "...No? Va bene. Questo è il Porto, il circolo della Marea.",
        "La Marea teme il Tuono: un fulmine sull'acqua fa il doppio dei danni.",
        "E la Marea batte l'Ombra: l'acqua scioglie la nebbia.",
        "Marina, la maestra, ha creature che colpiscono più forte quante più energie hanno. Non lasciarle caricare!",
      ],
      dopo: ["Il sigillo della Marea! Lo racconterò a tutti i pesci. Appena ne prendo uno."],
    }, { fermo: true }),
    D("nadia", 4, 5, "destra", {
      prima: ["Io sono Nadia. Nuoto da prima di camminare.", "Il mio mazzo è tutto Marea: onde su onde. Ti tuffi?"],
      dopo: ["La marea è risalita. Rivincita?"],
      vinci: ["Mi hai lasciata in secca! Bel duello."],
      perdi: ["Le onde vincono sempre, prima o poi. Riprova!"],
    }),
    D("remo", 13, 5, "sinistra", {
      prima: ["Remo. Marea e Ombra: la nebbia sul porto, di notte.", "Non si vede niente, ed è proprio questo il bello. Giochiamo?"],
      dopo: ["È calata di nuovo la nebbia. Rivincita?"],
      vinci: ["La nebbia si è alzata, e c'eri tu. Complimenti."],
      perdi: ["Persa la rotta, eh? Succede, con questa nebbia."],
    }),
    D("marina", 8, 2, "giu", {
      bloccato: ["Sono Marina, maestra del Porto.", "Il mare non si attraversa con un salto. Prima Nadia e Remo."],
      prima: ["Sono Marina, maestra del Porto.", "Le mie onde crescono a ogni energia. Vediamo se tieni la rotta."],
      dopo: ["Il mare è calmo, ma non per molto. Un'altra?"],
      primaVittoria: ["Mi hai portata via con la corrente! Che duello.", "Ecco il sigillo della Marea. Che il mare ti sia amico."],
      vinci: ["Di nuovo tu al timone. Che mano, la tua."],
      perdi: ["L'onda è stata più alta. Porta qualche fulmine, la prossima volta."],
    }),
  ],
  oggetti: [],
  luccichii: [
    { id: "porto-1", x: 1, y: 2, dove: "Fra le assi del pontile", premio: { conchiglie: 40 } },
    { id: "porto-2", x: 16, y: 11, dove: "Mezzo sepolto nella sabbia", premio: { buste: ["sorgente"] } },
  ],
};

// ── La Biblioteca (Ombra) ──────────────────────────────────────────────────────────────────

const BIBLIOTECA: Stanza = {
  id: "biblioteca",
  musica: "circolo",
  pavimento: "pavimento",
  mappa: [
    "WWWWWWWWWWWWWWWWW",
    "WSSSSSS#O#SSSSSSW",
    "W...............W",
    "W.SSS.l___l.SSS.W",
    "W......___......W",
    "W.SSS..___..SSS.W",
    "W......___......W",
    "W.SSS..___..SSS.W",
    "W......___......W",
    "Wt.t...___...t.tW",
    "Wl.....___.....lW",
    "W......._.......W",
    "WWWWWWWWDWWWWWWWW",
  ],
  ingresso: { x: 8, y: 11, direzione: "su" },
  persone: [
    P("lettrice", 2, 9, "su", {
      prima: [
        "Shh... Questa è la Biblioteca, il circolo dell'Ombra. Qui si parla piano.",
        "Un segreto, sottovoce: l'Ombra teme la Marea. L'acqua la dissolve e le fa il doppio dei danni.",
        "E l'Ombra batte la Brace: la soffoca, come una coperta sul fuoco.",
        "Corvina, la maestra, addormenta e confonde le creature, e con la Sabbia ti toglie le energie. Tieni pronte le Erbe amare e un Fischietto.",
      ],
      dopo: ["Il sigillo dell'Ombra... Lo sapevo che ce l'avresti fatta. Era scritto da qualche parte."],
    }, { fermo: true }),
    D("ettore", 5, 6, "destra", {
      prima: ["Ettore. Sto leggendo... ma per un duello faccio una pausa.", "Il mio mazzo è tutto Ombra. Non spaventarti se qualcosa sparisce."],
      dopo: ["Ho finito il capitolo. Rivincita?"],
      vinci: ["Fine della storia... per me. Ben giocato."],
      perdi: ["Le ombre si allungano sempre, prima o poi. Riprova!"],
    }),
    D("nives", 12, 8, "sinistra", {
      prima: ["Ciao, io sono Nives. Ombra e Germoglio: il sottobosco, dove la luce non arriva.", "Ti va di perderti un po'?"],
      dopo: ["Il sottobosco è ricresciuto. Rivincita?"],
      vinci: ["Hai trovato il sentiero giusto. Complimenti!"],
      perdi: ["Perdersi nel bosco è facile. Uscirne, un po' meno!"],
    }),
    D("corvina", 8, 2, "giu", {
      bloccato: ["Corvina, maestra della Biblioteca.", "Ogni libro si legge dall'inizio. Prima Ettore e Nives."],
      prima: ["Corvina, maestra della Biblioteca.", "Nel buio le creature dormono, si confondono, dimenticano. Vuoi provare?"],
      dopo: ["Un altro capitolo? Mi piacciono le storie con la rivincita."],
      primaVittoria: ["La luce ha vinto, stavolta. Che duello.", "Ecco il sigillo dell'Ombra. Conservalo fra le pagine migliori."],
      vinci: ["Di nuovo tu. Questa storia la conosci a memoria."],
      perdi: ["Il buio ha l'ultima parola, stavolta. Porta dell'acqua, la prossima volta."],
    }),
  ],
  oggetti: [],
  luccichii: [
    { id: "biblioteca-1", x: 15, y: 4, dove: "Fra due libri caduti", premio: { conchiglie: 30 } },
    { id: "biblioteca-2", x: 1, y: 6, dove: "Sotto uno scaffale", premio: { conchiglie: 45 } },
  ],
};

// ── Il Faro ────────────────────────────────────────────────────────────────────────────────
// Una stanza sola, alta: quattro piani uniti da scale strette. Ogni guardiano sta in cima alla
// sua scala e la libera (`dopoVittoria`) solo quando lo batti.

const FARO: Stanza = {
  id: "faro",
  musica: "faro",
  pavimento: "pietra",
  mappa: [
    "WWWWWWWWWWW",
    "W##OYYYO##W",
    "W+++++++++W",
    "W+++++++++W",
    "W####^####W",
    "W,,,,,,,,,W",
    "Wo,,,,,,,xW",
    "W####^####W",
    "W.........W",
    "Wl.......lW",
    "W####^####W",
    "W_________W",
    "W&_______&W",
    "W####^####W",
    "W,,,,,,,,,W",
    "Wx,,,,,,,oW",
    "W,,,,,,,,,W",
    "WWWWWDWWWWW",
  ],
  ingresso: { x: 5, y: 16, direzione: "su" },
  persone: [
    D("aurelio", 5, 12, "giu", {
      prima: ["Sono Aurelio, primo guardiano del Faro.", "Sei sigilli: si vede da come cammini.", "Ma per salire devi passare da me. Mare e tempesta: in guardia!"],
      dopo: ["La scala è libera. Ma se vuoi, una rivincita te la concedo."],
      primaVittoria: ["Il mare si è calmato. Puoi salire.", "Selene ti aspetta al piano di sopra. È più paziente di me, e più pericolosa."],
      vinci: ["Ancora tu. Il mare ti rispetta."],
      perdi: ["La tempesta ti ha respinto. Riposati, e torna."],
    }, { dopoVittoria: { x: 7, y: 12, direzione: "giu" } }),
    D("selene", 5, 9, "giu", {
      prima: ["Sono Selene, seconda guardiana.", "Il buio e il bosco: due cose che crescono senza fare rumore.", "Vediamo se le senti arrivare."],
      dopo: ["La scala è tua. Ma una partita fra noi resta sempre un piacere."],
      primaVittoria: ["Hai visto nel buio. Non succede spesso.", "Sali pure. Gaspare è l'ultimo guardiano: burbero, ma giusto."],
      vinci: ["Di nuovo tu. Le ombre ormai ti conoscono."],
      perdi: ["Il buio ti ha sorpreso. Succede ai migliori."],
    }, { dopoVittoria: { x: 3, y: 9, direzione: "giu" } }),
    D("gaspare", 5, 6, "giu", {
      prima: ["Gaspare. Terzo guardiano.", "Fuoco e roccia. Niente chiacchiere: fammi vedere."],
      dopo: ["Hmpf. La scala è tua. Vuoi un'altra lezione? Per me, intendo."],
      primaVittoria: ["...Hmpf. Ben fatto.", "Lassù, in cima, c'è qualcuno che ti aspetta da tempo. Va'."],
      vinci: ["Di nuovo. Hai la testa dura, come me."],
      perdi: ["Il fuoco brucia, la roccia schiaccia. Torna più forte."],
    }, { dopoVittoria: { x: 7, y: 6, direzione: "giu" } }),
    P("nico", 5, 2, "giu", {
      prima: [
        "Lo sapevo che ce l'avresti fatta ad arrivare fin quassù.",
        "Anch'io ho i miei sei sigilli. E nel mazzo ho qualcosa che non hai mai visto.",
        "La lanterna è spenta da anni. Chi vince stasera la riaccende. Si comincia!",
      ],
      dopo: ["Il Faro l'hai acceso tu. Ma una rivincita, ogni tanto, me la concedi?"],
      primaVittoria: ["...Ho perso. Davvero.", "Sai una cosa? Se dovevo perdere, sono contento che sia successo contro di te.", "Guarda: la lanterna... si sta accendendo!"],
      vinci: ["Di nuovo! Va bene: nessuno nell'arcipelago gioca come te."],
      perdi: ["Ah! Stavolta tocca a me. Ma è stato bellissimo.", "Riprova! In cima al Faro si sale anche due volte."],
    }, { avversario: "nico-faro" }),
  ],
  oggetti: [],
  luccichii: [
    { id: "faro-1", x: 8, y: 15, dove: "Dietro un barile", premio: { conchiglie: 60 } },
    { id: "faro-2", x: 8, y: 3, dove: "Accanto alla grande lanterna", premio: { buste: ["corona"] } },
  ],
};

export const STANZE: Record<string, Stanza> = Object.fromEntries(
  [OSSERVATORIO, FUCINA, SERRA, CAVA, TORRE, PORTO, BIBLIOTECA, FARO].map((s) => [s.id, s]),
);

export function stanza(id: string): Stanza {
  const s = STANZE[id];
  if (!s) throw new Error(`Stanza sconosciuta: ${id}`);
  return s;
}

// ── Geometria della stanza ─────────────────────────────────────────────────────────────────

export const DELTA: Record<Direzione, [number, number]> = { giu: [0, 1], su: [0, -1], sinistra: [-1, 0], destra: [1, 0] };

export function opposta(d: Direzione): Direzione {
  return ({ giu: "su", su: "giu", sinistra: "destra", destra: "sinistra" } as const)[d];
}

/** La direzione per guardare da (x, y) verso (a, b), se sono vicini in linea. */
export function versoDi(x: number, y: number, a: number, b: number): Direzione {
  if (Math.abs(a - x) >= Math.abs(b - y)) return a > x ? "destra" : "sinistra";
  return b > y ? "giu" : "su";
}

export function tessera(st: Stanza, x: number, y: number): DefTile | null {
  const riga = st.mappa[y];
  if (!riga || x < 0 || x >= riga.length) return null;
  return TILE_PER_SIMBOLO[riga[x]] ?? null;
}

export function calpestabile(st: Stanza, x: number, y: number): boolean {
  const t = tessera(st, x, y);
  return !!t && !t.solido;
}

export function ePorta(st: Stanza, x: number, y: number): boolean {
  return tessera(st, x, y)?.id === "porta";
}

const chiave = (x: number, y: number) => `${x},${y}`;

/** Chi c'è nella stanza adesso (chi se n'è andato per la storia no). */
export function presenti(st: Stanza, p: Pick<Partita, "storia">): Persona[] {
  return st.persone.filter((x) => !x.viaSe || !p.storia[x.viaSe]);
}

/** Dove sta una persona: quella di partenza, o quella dopo la vittoria. */
export function postoDi(persona: Persona, p: Pick<Partita, "vittorie">): Posto {
  if (persona.dopoVittoria && persona.avversario && (p.vittorie[persona.avversario] ?? 0) > 0) return persona.dopoVittoria;
  return persona;
}

/**
 * Le caselle raggiungibili a piedi da `da` senza passare da tessere solide, porte (si esce) o
 * caselle in `bloccate`.
 */
export function raggiungibili(st: Stanza, da: { x: number; y: number }, bloccate: Set<string>): Set<string> {
  const visti = new Set<string>([chiave(da.x, da.y)]);
  const coda = [da];
  while (coda.length) {
    const q = coda.shift()!;
    for (const [dx, dy] of Object.values(DELTA)) {
      const x = q.x + dx;
      const y = q.y + dy;
      const k = chiave(x, y);
      if (visti.has(k) || bloccate.has(k) || !calpestabile(st, x, y) || ePorta(st, x, y)) continue;
      visti.add(k);
      coda.push({ x, y });
    }
  }
  return visti;
}

/** La strada più corta da `da` ad `a` (le direzioni dei passi), o null se non c'è. */
export function percorso(st: Stanza, da: { x: number; y: number }, a: { x: number; y: number }, bloccate: Set<string>): Direzione[] | null {
  const prima = new Map<string, { k: string; d: Direzione } | null>([[chiave(da.x, da.y), null]]);
  const coda = [da];
  const arrivo = chiave(a.x, a.y);
  while (coda.length) {
    const q = coda.shift()!;
    if (chiave(q.x, q.y) === arrivo) break;
    for (const [d, [dx, dy]] of Object.entries(DELTA) as Array<[Direzione, [number, number]]>) {
      const x = q.x + dx;
      const y = q.y + dy;
      const k = chiave(x, y);
      if (prima.has(k) || (bloccate.has(k) && k !== arrivo) || !calpestabile(st, x, y) || ePorta(st, x, y)) continue;
      prima.set(k, { k: chiave(q.x, q.y), d });
      coda.push({ x, y });
    }
  }
  if (!prima.has(arrivo)) return null;
  const passi: Direzione[] = [];
  let k = arrivo;
  for (let n = prima.get(k); n; n = prima.get(k)) {
    passi.unshift(n.d);
    k = n.k;
  }
  return passi;
}

// ── Testi delle cose ───────────────────────────────────────────────────────────────────────

/** Cosa si legge davanti a una tessera, quando la stanza non dice niente di più preciso. */
export const TESTI_TILE: Record<string, string[]> = {
  scaffale: ["Scaffali pieni di libri. Uno, sul dorso, dice: «Manuale del buon duellante»."],
  finestra: ["Fuori, il mare luccica fino all'orizzonte."],
  forgia: ["La forgia ruggisce. Meglio tenere le carte a distanza."],
  incudine: ["Un'incudine ancora tiepida."],
  lava: ["La lava borbotta piano. Fa caldo solo a guardarla."],
  acqua: ["L'acqua è limpida: si vedono i pesci guizzare."],
  albero: ["Le foglie frusciano anche senza vento."],
  vaso: ["Una pianta curata con amore. Qualcuno le parla, si vede."],
  roccia: ["Una roccia. Solida, grigia, molto sicura di sé."],
  cristallo: ["Un cristallo che brilla di luce propria."],
  tavolo: ["Sul tavolo, appunti e carte sparse."],
  ingranaggio: ["Ingranaggi che girano piano, con un ronzio da alveare."],
  lampada: ["Una lampada calda e gialla."],
  statua: ["Una vecchia stele con una stella incisa."],
  bancone: ["Il bancone è lucido: qualcuno lo pulisce ogni mattina."],
  barile: ["Un barile. Dentro sciaborda qualcosa."],
  cassa: ["Una cassa chiusa. Sopra c'è scritto «CARTE: MANEGGIARE CON CURA»."],
  lanterna: ["La grande lanterna del Faro. Il vetro è freddo: è spenta da anni."],
};

/** Cosa succede premendo A davanti alla casella (x, y), se non c'è nessuno. */
export function cosaC(st: Stanza, x: number, y: number, p: Pick<Partita, "storia">): Oggetto | null {
  const o = st.oggetti.find((k) => k.x === x && k.y === y);
  if (o) return o;
  const t = tessera(st, x, y);
  if (!t) return null;
  if (t.id === "terminale") return { x, y, azione: "terminale" };
  if (t.id === "bacheca") return { x, y, azione: "bacheca" };
  if (t.id === "lanterna" && p.storia["finale"]) return { x, y, testo: ["La lanterna brilla: la sua luce arriva fino all'ultima isola."] };
  const testo = TESTI_TILE[t.id];
  return testo ? { x, y, testo } : null;
}

// ── I luccichii ────────────────────────────────────────────────────────────────────────────

/** Quelli di una stanza ancora da raccogliere in questa partita. */
export function daTrovare(st: Stanza, p: Pick<Partita, "trovati">): Luccichio[] {
  return (st.luccichii ?? []).filter((l) => !p.trovati[l.id]);
}

/** «40 Conchiglie», «una Busta Sorgente», «20 Conchiglie e una Busta Sorgente». */
export function descriviPremio(premio: Premio): string {
  const cose: string[] = [];
  if (premio.conchiglie) cose.push(conchiglie(premio.conchiglie));
  for (const s of premio.buste ?? []) cose.push(`una ${BUSTE[s].nome}`);
  return cose.length > 1 ? `${cose.slice(0, -1).join(", ")} e ${cose[cose.length - 1]}` : (cose[0] ?? "niente");
}

/**
 * Cosa si legge raccogliendo un luccichio. Le buste non si aprono lì per terra: vanno fra quelle
 * da aprire, che tiene il mercante (Baldo, all'Osservatorio), e la frase lo dice.
 */
export function righeLuccichio(l: Luccichio): string[] {
  const righe = [`${l.dove} luccica qualcosa...`, `Hai trovato ${descriviPremio(l.premio)}!`];
  const buste = l.premio.buste?.length ?? 0;
  if (buste) righe.push(`${buste === 1 ? "La busta ti aspetta" : "Le buste ti aspettano"} da Baldo, all'Osservatorio: lì la trovi fra quelle da aprire.`);
  return righe;
}

// ── La professoressa ───────────────────────────────────────────────────────────────────────

export const BENVENUTO = [
  "Io sono Iride, e questo è il mio Osservatorio. Di notte guardo le stelle, di giorno... le carte!",
  "Qui nell'Arcipelago tutti giocano con le carte delle creature. E i più appassionati si ritrovano nei circoli.",
  "I circoli sono sei, uno per tipo: Brace, Germoglio, Pietra, Tuono, Marea e Ombra.",
  "In ognuno ci sono due membri e un maestro. Batti i membri, poi il maestro: se vinci, ti dà il sigillo del circolo.",
  "Con tutti e sei i sigilli si apre il Faro, in cima all'arcipelago. Lassù ti aspettano tre guardiani...",
  "...e chissà chi altro. Ma andiamo con ordine!",
  "Per cominciare ti serve un mazzo. Ne ho preparati tre: scegli quello che ti somiglia di più.",
];

export const DOPO_IL_MAZZO = [
  "Ottima scelta! Quel mazzo ti darà soddisfazioni.",
  "Vedi il terminale lassù, accanto agli scaffali? Lì sistemi i tuoi mazzi con le carte che trovi nelle buste.",
  "Accanto c'è la bacheca con le sfide del giorno. E Baldo, nell'angolo, vende buste in cambio di Conchiglie.",
  "Le buste si vincono nei duelli. Più forte è l'avversario, più belle sono le carte.",
  "Per scaldarti, prova un duello con Teo: è il mio assistente, e gioca con calma.",
  "Quando ti serve una mano, vieni a parlarmi. E quando te la senti, la porta è là in fondo.",
];

/** Come si gioca, in pagine brevi: le stesse regole dell'intestazione di `duello/regole.ts`. */
export const REGOLE = [
  "Ogni duellante ha un mazzo di 40 carte. All'inizio si pescano 7 carte.",
  "Se in mano non hai creature Base, rimescoli e ripeschi; e l'altro, per ogni volta, pesca una carta in più.",
  "Poi si mettono da parte i premi, si sceglie la creatura attiva e fino a 5 creature in panchina.",
  "Nel tuo turno peschi una carta. Se non puoi pescare, hai perso.",
  "Poi, nell'ordine che vuoi: metti creature Base in panchina, fai evolvere, attacchi UNA energia, giochi gli aiuti che vuoi e al massimo una ritirata.",
  "Il turno finisce quando attacchi, o quando passi.",
  "Un'evoluzione non si gioca nel primo turno di nessuno dei due, né su una creatura entrata in campo in quel turno.",
  "Debolezza: il danno raddoppia. Resistenza: 20 danni in meno. Contano solo sulla creatura attiva.",
  "Le condizioni toccano solo l'attiva, e passare in panchina o evolvere le toglie.",
  "Avvelenata: 10 danni a ogni fine turno. Addormentata: non attacca né si ritira, finché una moneta non la sveglia a fine turno.",
  "Paralizzata: non attacca né si ritira fino alla fine del suo prossimo turno. Confusa: quando attacca lancia una moneta, e con croce si fa 20 danni e l'attacco salta.",
  "Ogni creatura avversaria messa KO vale un premio.",
  "Vinci se prendi l'ultimo premio, se l'avversario resta senza creature in campo, o se non può più pescare.",
  "Un'ultima cosa: i tipi girano in cerchio. Brace batte Germoglio, Germoglio batte Pietra, Pietra batte Tuono, Tuono batte Marea, Marea batte Ombra e Ombra batte Brace.",
];

/** «il circolo della Brace», «del Germoglio»…: la preposizione giusta per ogni tipo. */
export const DEL_CIRCOLO: Record<Tipo, string> = {
  brace: "della Brace",
  germoglio: "del Germoglio",
  pietra: "della Pietra",
  tuono: "del Tuono",
  marea: "della Marea",
  ombra: "dell'Ombra",
};

/** Il tipo che `t` batte nel ciclo. */
export function battutoDa(t: Tipo): Tipo {
  return TIPI[(TIPI.indexOf(t) + 1) % TIPI.length];
}

/** I tipi del mazzo in uso, dai più presenti (contando le energie, che dicono cosa serve davvero). */
export function tipiDelMazzo(p: Pick<Partita, "mazzi" | "mazzoAttivo">): Tipo[] {
  const conta = new Map<Tipo, number>();
  for (const id of p.mazzi[p.mazzoAttivo]?.carte ?? []) {
    const c = carta(id);
    if (c.genere === "energia") conta.set(c.tipo, (conta.get(c.tipo) ?? 0) + 1);
  }
  return [...conta.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t);
}

/**
 * Il consiglio di Iride, secondo come va la partita: prima Teo, poi un circolo che il tuo mazzo
 * batte, e alla fine il Faro.
 */
export function consiglioDiIride(p: Partita): string[] {
  if (!p.storia["mazzo-scelto"]) return ["Prima di tutto ti serve un mazzo! Parliamone: ne ho tre pronti per te."];
  if (!p.vittorie["teo"]) return ["Comincia da Teo: è un avversario gentile, perfetto per prendere la mano.", "Poi esci dalla porta e scegli un circolo sulla mappa."];
  const mancanti = MAESTRI.filter((m) => !p.sigilli.includes(m.sigillo!));
  if (!mancanti.length) {
    if (p.storia["finale"]) return ["Hai acceso il Faro! Ormai sono io che dovrei chiedere consigli a te.", "Puoi rifare tutti i duelli che vuoi e completare l'album: ogni rivincita vale una busta."];
    return ["Tutti e sei i sigilli! Il Faro ti aspetta, in cima all'arcipelago.", "Lassù ci sono tre guardiani, uno dopo l'altro, con mazzi a due tipi. Porta un mazzo vario."];
  }
  const n = p.sigilli.length;
  const righe = [n ? `Hai ${n} ${n === 1 ? "sigillo" : "sigilli"} su 6. Continua così!` : "Ancora nessun sigillo: è il momento di visitare un circolo."];
  const miei = tipiDelMazzo(p);
  let scelto = mancanti[0];
  let mio: Tipo | null = null;
  for (const t of miei) {
    const m = mancanti.find((x) => battutoDa(t) === x.sigillo);
    if (m) {
      scelto = m;
      mio = t;
      break;
    }
  }
  const tipo = scelto.sigillo!;
  const nomeLuogo = datiLuogo(scelto.luogo).nome;
  if (mio) righe.push(`Con il tuo mazzo proverei ${nomeLuogo}, il circolo ${DEL_CIRCOLO[tipo]}: ${nomeTipo(mio)} batte ${nomeTipo(tipo)}.`);
  else {
    const forte = TIPI[(TIPI.indexOf(tipo) + TIPI.length - 1) % TIPI.length];
    righe.push(`Prova ${nomeLuogo}, il circolo ${DEL_CIRCOLO[tipo]}. Se puoi, porta creature ${nomeTipo(forte)}: lì fanno il doppio dei danni.`);
  }
  const membri = (scelto.richiede ?? []).filter((r) => !p.vittorie[r]);
  if (membri.length) righe.push(`Ricorda: ${avversario(scelto.id).nome} ti sfida solo dopo che hai battuto ${membri.map((r) => avversario(r).nome).join(" e ")}.`);
  return righe;
}
