import { haAspetti } from "../carte/aspetti.ts";
import { ID_CARTE, carta, nomeTipo } from "../carte/carte.ts";
import { BUSTE } from "../carte/buste.ts";
import { FORME, NOMI_VIA, RISVEGLIATE, formeDellaLinea, idRisveglio } from "../carte/forme.ts";
import { ID_DI_PRIMA } from "../carte/id-di-prima.ts";
import { DORSI_DA_SBLOCCARE, dorso } from "../avventura/dorsi.ts";
import { PERSONAGGI } from "../avventura/personaggi.ts";
import { MISURA_MAPPA, REGIONI } from "../avventura/regioni.ts";
import { MUSICHE, SUONI } from "../audio/elenco.ts";
import { TIPI } from "../motore/tipi.ts";

/**
 * IL CATALOGO DEGLI ASSET: ogni immagine, suono, musica e carattere che il gioco sa usare.
 *
 * Il gioco ha un ripiego per tutto (la carta provvisoria coi numeri, ritratti a pixel, suoni
 * sintetizzati), quindi la cartella `asset/` può restare vuota. Per sostituire una cosa basta
 * mettere un file con il nome giusto nella cartella giusta:
 *
 *     asset/carte/favillo.png         → la carta di favillo, intera: su album, mano e duelli
 *     asset/carte/favillo-control-1.png → una sua forma evoluta: nel duello, quando si evolve
 *     asset/carte/tizzone-risveglio.png → la forma risvegliata di tizzone, una bestia
 *     asset/carte/Neris-aggro-1.png → lo stesso file col nome della creatura (`nomiDeiFile`)
 *     asset/regioni/ardenti.png       → la mappa delle Isole Ardenti
 *     asset/musica/duello.mp3         → la musica dei duelli
 *
 * L'estensione è libera fra quelle elencate in ESTENSIONI. L'elenco completo, con misure e
 * consigli, è in `asset/LEGGIMI.md` (lo rigenera `npm run asset`, che controlla anche i nomi
 * sbagliati), e dentro il gioco nell'«Officina degli asset».
 *
 * Questo file è PURO (niente browser): lo legge anche lo script `scripts/asset.ts` da Node.
 */

export type Formato = "immagine" | "suono" | "musica" | "carattere";

export interface Asset {
  /** «cartella/nome»: è anche il percorso dentro `asset/`, senza estensione. */
  id: string;
  cartella: string;
  nome: string;
  /** Il nome leggibile («Favillo», «Pavimento di legno»). */
  etichetta: string;
  formato: Formato;
}

export interface Cartella {
  id: string;
  titolo: string;
  /** Cosa sono e dove si vedono. */
  descrizione: string;
  formato: Formato;
  /** Misura consigliata (il gioco scala comunque, ma così viene nitido). */
  misura: string;
  consiglio: string;
}

/**
 * Le estensioni ammesse, nell'ordine in cui si SUGGERISCONO: la prima è quella del nome da dare a
 * un file nuovo (LEGGIMI, Archivio degli Assets), quindi per un disegno resta `.png`. Quale file
 * vince se ce n'è più d'uno lo dice `PRECEDENZA`.
 */
export const ESTENSIONI: Record<Formato, string[]> = {
  immagine: ["png", "webp", "gif", "jpg", "jpeg", "svg", "avif"],
  suono: ["wav", "mp3", "ogg", "m4a"],
  musica: ["mp3", "ogg", "m4a", "wav"],
  carattere: ["woff2", "woff", "ttf", "otf"],
};

/**
 * Se per lo stesso nome ci sono più file vince il primo di qui: le stesse estensioni di
 * `ESTENSIONI`, ma per le immagini il WebP prima del PNG (dall'11/12/2026). Nel repo e sul sito ci
 * sono solo i WebP (`npm run webp`, vedi `webp.ts`) e i PNG originali restano sul computer di chi
 * disegna: così in locale si vede lo stesso file che vede chi gioca online.
 */
export const PRECEDENZA: Record<Formato, string[]> = {
  ...ESTENSIONI,
  immagine: ["webp", ...ESTENSIONI.immagine.filter((e) => e !== "webp")],
};

export const CARTELLE: Cartella[] = [
  {
    id: "carte",
    titolo: "Carte",
    descrizione:
      "Ogni carta è un'immagine intera disegnata da te: illustrazione, nome, costo, PV, attacco. Il gioco la mostra così com'è e ci aggiunge sopra solo quello che cambia nel duello (danni, condizioni, la luce sulle carte che puoi pagare). Finché manca, si gioca con la carta provvisoria: la carta vuota coi numeri. «<id>-cromatico» è la versione cromatica (solo creature), facoltativa: se manca, la cromatica è la carta normale coi suoi colori, col bordo arcobaleno e il velo olografico.",
    formato: "immagine",
    misura: "750×1050 (5:7, 63×88 mm a 300 dpi)",
    consiglio:
      "Parti da asset/modelli/carta-vuota.png, o da quella con le guide: testi e numeri dentro il margine di sicurezza (36 px dal bordo), dove il gioco non copre niente; la fascia fuori è dove mette i suoi segni durante il duello. I numeri giusti sono in asset/VALORI.md. Sul campo del duello si vede solo la zona dell'illustrazione suggerita dalle guide. PNG o WebP; il JPG va bene ma perde gli angoli trasparenti.",
  },
  {
    id: "ritratti",
    titolo: "Ritratti",
    descrizione: "Il volto degli sfidanti nelle schede delle palestre e nella presentazione dei duelli (il tuo, «giocatore», solo nella presentazione). Senza ritratto il gioco disegna un mezzo busto a pixel.",
    formato: "immagine",
    misura: "128×128, quadrata",
    consiglio: "Mezzo busto, sfondo trasparente o pieno.",
  },
  {
    id: "regioni",
    titolo: "Mappe delle regioni",
    descrizione: "La mappa di ogni regione, con sopra le etichette delle palestre e del campione. Senza mappa il gioco disegna il mare di notte e un'isola per palestra, col colore e l'edificio del suo tipo.",
    formato: "immagine",
    misura: `${MISURA_MAPPA.larghezza}×${MISURA_MAPPA.altezza} (16:9)`,
    consiglio:
      "Le etichette stanno sempre negli stessi punti, sotto le isole: le due palestre in basso a sinistra e a destra, il campione in alto al centro, al Faro una sola isola al centro (dall'Officina scarichi il modello con le etichette segnate). Disegna le isole appena sopra le etichette. Con la tua mappa la regione resta orizzontale anche sul telefono in piedi.",
  },
  {
    id: "interfaccia",
    titolo: "Interfaccia",
    descrizione: "Logo, retro delle carte, buste, sigilli, sfondi.",
    formato: "immagine",
    misura: "vedi la tabella",
    consiglio: "Il retro delle carte e le buste in verticale (5:7); i sigilli quadrati; gli sfondi 16:9 o più grandi.",
  },
  {
    id: "suoni",
    titolo: "Effetti sonori",
    descrizione: "I suoni brevi: menu, carte, colpi, monete…",
    formato: "suono",
    misura: "meno di un secondo (la vittoria qualcosa di più)",
    consiglio: "WAV o OGG partono senza ritardo; MP3 va bene ma alcuni browser aggiungono un attimo di silenzio all'inizio.",
  },
  {
    id: "musica",
    titolo: "Musica",
    descrizione: "I brani di sottofondo, che ripartono da capo quando finiscono (tranne vittoria e sconfitta, che suonano una volta).",
    formato: "musica",
    misura: "1–3 minuti, pensati per ripetersi",
    consiglio: "MP3 o OGG. Se il brano ha un'introduzione, il gioco la ripete comunque: meglio un brano che chiude dove riparte.",
  },
  {
    id: "font",
    titolo: "Carattere",
    descrizione: "«testo» è il carattere di tutto il gioco (un font pixel ci sta benissimo).",
    formato: "carattere",
    misura: "—",
    consiglio: "WOFF2 è il più leggero. Controlla che abbia le lettere accentate (à è é ì ò ù).",
  },
];

/** Misure particolari, quando la voce non segue quella della cartella. */
const MISURA: Record<string, string> = {
  "interfaccia/titolo": "480×160 (logo, sfondo trasparente)",
  "interfaccia/dorso": "250×350 (5:7)",
  "interfaccia/sfondo-titolo": "1280×720 o più",
  "interfaccia/sfondo-duello": "1280×720 o più",
};

export function misuraDi(a: Asset): string {
  if (MISURA[a.id]) return MISURA[a.id];
  if (a.id.startsWith("interfaccia/busta-") || a.id.startsWith("interfaccia/dorso-")) return "250×350 (5:7)";
  if (a.id.startsWith("interfaccia/sigillo-")) return "256×256 (nella consegna si vede grande)";
  return CARTELLE.find((c) => c.id === a.cartella)?.misura ?? "";
}

/**
 * Cosa dice di una forma evoluta la colonna «Cosa»: il nome, la via con la fase e da quale base
 * nasce. La base serve: finché il nome non è scritto in `nomi.txt` l'etichetta è l'id, e quelli
 * delle evolute di prima («fiammardo») non dicono di chi sono.
 */
function etichettaForma(id: string): string {
  const f = FORME[id];
  return `${f.nome} — ${NOMI_VIA[f.via!]} ${f.fase}, da ${carta(f.linea).nome}`;
}

/**
 * Come si chiama una forma risvegliata nell'Officina e nel LEGGIMI. Finché la sua riga di
 * `nomi.txt` è vuota si chiama come la bestia (brief del gameplay nuovo, §4.5), e «tizzone» da
 * solo direbbe la bestia: allora «tizzone risvegliata». Col nome suo, quello e basta. Il confronto
 * è sul nome e non sulla riga, così vale anche per chi le dà lo stesso nome della bestia.
 */
function nomeRisveglio(id: string): string {
  const r = RISVEGLIATE[id];
  return r.nome === carta(r.linea).nome ? `${r.nome} risvegliata` : r.nome;
}

/** La stessa cosa di `etichettaForma` per una forma risvegliata: al posto di via e fase, «Risveglio». */
function etichettaRisveglio(id: string): string {
  return `${nomeRisveglio(id)} — Risveglio, da ${carta(RISVEGLIATE[id].linea).nome}`;
}

/** Cosa dice di una carta la colonna «Cosa»: il nome (o l'id) e che carta è. */
function etichettaCarta(id: string): string {
  const c = carta(id);
  if (c.genere === "aiuto") return `${c.nome} — aiuto`;
  return `${c.nome} — ${nomeTipo(c.tipo).toLowerCase()}, ${c.leggendaria ? "leggendaria" : "base"}`;
}

function voce(cartella: string, nome: string, etichetta: string): Asset {
  const formato = CARTELLE.find((c) => c.id === cartella)!.formato;
  return { id: `${cartella}/${nome}`, cartella, nome, etichetta, formato };
}

/**
 * La voce di una carta o di una forma, seguita dalla sua cromatica se ce l'ha. La regola è una
 * sola: ha la cromatica chi è una creatura (`haAspetti`), carta o forma che sia; una forma, con
 * la via o risvegliata, è creatura come la sua base, gli aiuti non lo sono. La cromatica è sempre
 * facoltativa: se manca, la cromatica è il disegno normale, col bordo arcobaleno e il velo olografico.
 */
function conCromatica(id: string, etichetta: string, nome: string): Asset[] {
  const creatura = haAspetti((FORME[id] ?? RISVEGLIATE[id])?.linea ?? id);
  return [voce("carte", id, etichetta), ...(creatura ? [voce("carte", `${id}-cromatico`, `${nome} — cromatica`)] : [])];
}

/** Tutti gli asset sostituibili, nell'ordine delle cartelle. */
export function catalogo(): Asset[] {
  return [
    // Nell'ordine dell'album, ogni creatura seguita dalla sua cromatica e poi dalle sue forme
    // evolute (brief delle vie, §9), ognuna con la sua cromatica. Le forme non sono carte, ma un
    // disegno ce l'hanno: senza una voce qui il loro file finiva fra quelli sconosciuti e il gioco
    // non lo leggeva (fino al 07/12/2026). Lo stesso per la forma risvegliata di una bestia (brief
    // del gameplay nuovo, §4.5), che una via non ce l'ha: fino al 10/12/2026 il suo disegno finiva
    // fra gli sconosciuti, e il gioco le dava per sempre il ritaglio di quello della base.
    ...ID_CARTE.flatMap((id) => {
      const risveglio = idRisveglio(id);
      return [
        ...conCromatica(id, etichettaCarta(id), carta(id).nome),
        ...formeDellaLinea(id).flatMap((f) => conCromatica(f, etichettaForma(f), FORME[f].nome)),
        // Col nome della bestia da solo, «tizzone — cromatica» sarebbe la stessa scritta della
        // cromatica della bestia: `nomeRisveglio` ci aggiunge «risvegliata» finché serve.
        ...(RISVEGLIATE[risveglio] ? conCromatica(risveglio, etichettaRisveglio(risveglio), nomeRisveglio(risveglio)) : []),
      ];
    }),
    ...PERSONAGGI.map((p) => voce("ritratti", p.id, p.nome)),
    ...REGIONI.map((r) => voce("regioni", r.id, r.nome)),
    voce("interfaccia", "titolo", "Logo del titolo"),
    voce("interfaccia", "sfondo-titolo", "Sfondo della schermata iniziale"),
    voce("interfaccia", "sfondo-duello", "Sfondo del tavolo da duello"),
    voce("interfaccia", "dorso", "Retro delle carte"),
    // I dorsi da sbloccare (`avventura/dorsi.ts`): senza una voce qui il gioco non ne legge il file.
    ...DORSI_DA_SBLOCCARE.map((id) => voce("interfaccia", `dorso-${id}`, `Retro delle carte: ${dorso(id).nome}`)),
    ...Object.values(BUSTE).map((b) => voce("interfaccia", `busta-${b.id}`, b.nome)),
    ...TIPI.map((t) => voce("interfaccia", `sigillo-${t}`, `Sigillo ${nomeTipo(t)}`)),
    ...Object.keys(SUONI).map((id) => voce("suoni", id, SUONI[id as keyof typeof SUONI])),
    ...Object.keys(MUSICHE).map((id) => voce("musica", id, MUSICHE[id as keyof typeof MUSICHE])),
    voce("font", "testo", "Carattere del testo"),
  ];
}

/** Da un percorso dentro `asset/` («carte/favillo.png») all'id («carte/favillo»), o null. */
export function idDaPercorso(percorso: string): { id: string; estensione: string } | null {
  const pulito = percorso.replace(/\\/g, "/").replace(/^\/?asset\//, "");
  const m = /^([^/]+)\/([^/]+)\.([a-z0-9]+)$/i.exec(pulito);
  if (!m) return null;
  return { id: `${m[1]}/${m[2]}`, estensione: m[3].toLowerCase() };
}

/**
 * I FILE COL NOME DELLA CREATURA (11/12/2026, scelta di Giulio: nella cartella i disegni si
 * chiamano «Neris», non «medusella»). Il file di una carta vale anche col nome che la sua BASE ha
 * in `nomi.txt` al posto del suo id; la coda resta quella dell'id «a schema»: `Neris.webp` per
 * medusella, `Neris-aggro-1.webp`, `Neris-utility-1.webp` per medusalta (che è la utility 1 di
 * medusella e ha tenuto l'id di prima, `ID_DI_PRIMA`), `Varkhan-risveglio.webp`,
 * `Neris-cromatico.webp`.
 *
 * Il nome della base e non quello della forma: Giulio chiama ogni forma come la sua base (Neris in
 * tutte e sei), quindi a distinguere i file resta solo la coda. Maiuscole e accenti non contano
 * (`chiaveFile`): «Varkhan.png» è il file di Varkhân, e un nome di file senza accenti è più sicuro.
 * L'id continua a valere, così un file già nella cartella col nome di prima non si perde.
 *
 * Il prezzo, da sapere: il file segue il nome. Se il nome in `nomi.txt` cambia, i file col nome
 * vecchio non corrispondono più a niente, e `npm run asset` propone il nome nuovo.
 */
export interface NomiDeiFile {
  /** La voce di un file dal suo percorso senza estensione («carte/Neris-aggro-1»), id o nome che sia. */
  voce(id: string): Asset | undefined;
  /** Il nome da dare al file di una voce, senza estensione: col nome della creatura se vale, se no l'id. */
  nome(a: Asset): string;
  /** I nomi col nome della creatura che valgono («carte/Neris-aggro-1»), per indovinare un nome scritto male. */
  colNome: string[];
}

/** «Varkhân» → «Varkhan»: le lettere restano, gli accenti (i segni che NFD stacca dalla lettera) no. */
function senzaAccenti(testo: string): string {
  return testo.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/** Maiuscole e accenti non contano nel nome di un file: «Varkhân», «VARKHAN» e «varkhan» sono lo stesso. */
export function chiaveFile(nome: string): string {
  return senzaAccenti(nome).toLowerCase();
}

/** I segni che Windows non vuole nel nome di un file: una creatura che ne ha uno nel nome tiene l'id. */
const NON_NEI_FILE = /[\\/:*?"<>|]/;

/** Il contrario di `ID_DI_PRIMA`: `medusalta` → `medusella-utility-1`. */
const SCHEMA_DI: Readonly<Record<string, string>> = Object.fromEntries(Object.entries(ID_DI_PRIMA).map(([schema, id]) => [id, schema]));

/**
 * Il file di una voce di `carte/` col nome della sua creatura, senza estensione
 * («carte/Neris-utility-1»), o null se la base un nome scritto non ce l'ha. Senza accenti
 * («carte/Varkhan» per Varkhân): il file si trova lo stesso (`chiaveFile`), e un nome di file
 * con una lettera accentata è quello che git e gli indirizzi web scrivono ognuno a modo suo. `nomeDi` deve dare il
 * nome SCRITTO in `nomi.txt`, non quello di ripiego del codice: nel gioco è `nomeTuo`, in
 * `npm run asset` quello che lo script legge dal file (in Node `nomeTuo` è vuoto).
 */
export function fileColNome(a: Asset, nomeDi: (id: string) => string | undefined): string | null {
  if (a.cartella !== "carte") return null;
  const m = /^(.+?)(-cromatico)?$/.exec(a.nome)!;
  const linea = (FORME[m[1]] ?? RISVEGLIATE[m[1]])?.linea ?? m[1];
  const schema = SCHEMA_DI[m[1]] ?? m[1];
  const nome = senzaAccenti(nomeDi(linea)?.trim() ?? "");
  if (!nome || NON_NEI_FILE.test(nome) || !schema.startsWith(linea)) return null;
  return `carte/${nome}${schema.slice(linea.length)}${m[2] ?? ""}`;
}

/**
 * I nomi dei file di tutte le voci, quelli con l'id e quelli col nome della creatura. Un nome che
 * è già l'id di un'ALTRA voce non vale (l'id vince: una base chiamata «Grevone» non ruba il file
 * della forma grevone), e nemmeno uno che due voci si contendono (due basi con lo stesso nome,
 * che `nomi.txt` segnala già): il gioco non saprebbe a chi dare il disegno.
 */
export function nomiDeiFile(voci: readonly Asset[], nomeDi: (id: string) => string | undefined): NomiDeiFile {
  const perId = new Map(voci.map((a) => [a.id, a]));
  const daNome = new Map<string, { a: Asset; file: string }>();
  const contesi = new Set<string>();
  for (const a of voci) {
    const file = fileColNome(a, nomeDi);
    if (!file) continue;
    const chiave = chiaveFile(file);
    if (chiave === a.id || perId.has(chiave)) continue;
    const prima = daNome.get(chiave);
    if (prima && prima.a !== a) contesi.add(chiave);
    else daNome.set(chiave, { a, file });
  }
  for (const c of contesi) daNome.delete(c);
  const perVoce = new Map([...daNome.values()].map((x) => [x.a.id, x.file]));
  return {
    voce: (id) => perId.get(id) ?? daNome.get(chiaveFile(id))?.a,
    nome: (a) => perVoce.get(a.id) ?? a.id,
    colNome: [...perVoce.values()],
  };
}

// `piuVicino` sta in vicino.ts (lo usano anche i nomi delle creature, che il catalogo lo importano
// a loro volta): qui si riesporta perché chi lo prendeva da qui continui a trovarlo.
export { piuVicino } from "./vicino.ts";
