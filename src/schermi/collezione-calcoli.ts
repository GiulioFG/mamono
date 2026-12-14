import { CARTELLE, ESTENSIONI, chiaveFile, idDaPercorso, piuVicino, type Asset, type Formato, type NomiDeiFile } from "../asset/catalogo.ts";
import { conchiglie } from "../avventura/economia.ts";
import { legameAppena, livelloDi, prossimaSogliaDi, testoCopie } from "../avventura/legami.ts";
import { testoLegameCarta } from "../scalata/modifiche.ts";
import type { Aspetto } from "../carte/aspetti.ts";
import { BUSTE, carteDellaBusta, type SerieBusta } from "../carte/buste.ts";
import { CARTE, ID_CARTE, carta, eBase } from "../carte/carte.ts";
import { FORME, RISVEGLIATE, idRisveglio } from "../carte/forme.ts";
import { percheSparita } from "../carte/forme-sparite.ts";
import { idDiPrima } from "../carte/id-di-prima.ts";
import { CARTE_PER_MAZZO, COPIE_MASSIME, TIPI_BASE, conteggi } from "../carte/mazzi.ts";
import type { Carta, Serie } from "../carte/modello.ts";
import { TIPI, type Tipo } from "../motore/tipi.ts";

/**
 * I conti PURI delle schermate della collezione (editor dei mazzi, album, buste) e dell'Officina:
 * niente DOM qui, così si provano in `test/collezione.test.ts` senza browser.
 */

const POSIZIONE = new Map(ID_CARTE.map((id, i) => [id, i]));
const ordineAlbum = (a: string, b: string) => (POSIZIONE.get(a) ?? 1e9) - (POSIZIONE.get(b) ?? 1e9);

// ── Editor dei mazzi ────────────────────────────────────────────────────────────────────────

/** Le copie di una carta ancora libere per il mazzo: possedute meno quelle già dentro. */
export function copieLibere(id: string, collezione: Record<string, number>, mazzo: string[]): number {
  let dentro = 0;
  for (const x of mazzo) if (x === id) dentro++;
  return Math.max(0, (collezione[id] ?? 0) - dentro);
}

export type PermessoCarta = { si: true } | { si: false; perche: string };

/** Si può aggiungere una copia di `id`? Il «perché no» è una frase da mostrare così com'è. */
export function puoAggiungere(id: string, collezione: Record<string, number>, mazzo: string[]): PermessoCarta {
  const c = carta(id);
  if (mazzo.length >= CARTE_PER_MAZZO) return { si: false, perche: `Il mazzo è pieno: ${CARTE_PER_MAZZO} carte. Togline una prima.` };
  const dentro = mazzo.filter((x) => x === id).length;
  if (dentro >= COPIE_MASSIME) return { si: false, perche: `${c.nome} è già nel mazzo: una copia sola per carta.` };
  if (copieLibere(id, collezione, mazzo) <= 0) return { si: false, perche: `${c.nome} non ce l'hai ancora: arriva dalle buste.` };
  return { si: true };
}

/** Toglie UNA copia (l'ultima aggiunta), senza toccare l'ordine delle altre. */
export function togliUna(mazzo: string[], id: string): string[] {
  const i = mazzo.lastIndexOf(id);
  if (i < 0) return mazzo;
  return [...mazzo.slice(0, i), ...mazzo.slice(i + 1)];
}

export interface RigaMazzo {
  id: string;
  n: number;
}

export interface GruppoMazzo {
  genere: Carta["genere"];
  titolo: string;
  totale: number;
  righe: RigaMazzo[];
}

/** Le carte del mazzo come le legge una persona: creature, poi aiuti; dentro, l'ordine dell'album. */
export function raggruppaMazzo(mazzo: string[]): GruppoMazzo[] {
  const gruppi: GruppoMazzo[] = [
    { genere: "creatura", titolo: "Creature", totale: 0, righe: [] },
    { genere: "aiuto", titolo: "Aiuti", totale: 0, righe: [] },
  ];
  const ids = [...conteggi(mazzo).entries()].sort(([a], [b]) => ordineAlbum(a, b));
  for (const [id, n] of ids) {
    const c = CARTE[id];
    if (!c) continue;
    const g = gruppi.find((x) => x.genere === c.genere)!;
    g.righe.push({ id, n });
    g.totale += n;
  }
  return gruppi;
}

/** I tipi delle creature del mazzo, nell'ordine del ciclo. */
export function tipiPresenti(mazzo: string[]): Tipo[] {
  const visti = new Set<Tipo>();
  for (const id of mazzo) {
    const c = CARTE[id];
    if (c?.genere === "creatura") visti.add(c.tipo);
  }
  return TIPI.filter((t) => visti.has(t));
}

/**
 * Le basi del mazzo per tipo, nell'ordine del cerchio dei tipi e solo i tipi che ci sono (brief del
 * gameplay nuovo, §6: l'editor lo mostra accanto alle regole). Le leggendarie non contano: non sono
 * basi, anche se in campo fanno branco come le altre. Le carte che non esistono più (un mazzo
 * salvato prima di un cambio delle carte) si saltano, come in `raggruppaMazzo`.
 */
export function basiPerTipo(mazzo: string[]): Array<{ tipo: Tipo; n: number }> {
  const conto = new Map<Tipo, number>();
  for (const id of mazzo) {
    const c = CARTE[id];
    if (c?.genere === "creatura" && eBase(id)) conto.set(c.tipo, (conto.get(c.tipo) ?? 0) + 1);
  }
  return TIPI.flatMap((tipo) => (conto.has(tipo) ? [{ tipo, n: conto.get(tipo)! }] : []));
}

const PESO_RARITA = { comune: 0, noncomune: 1, rara: 2 } as const;

/**
 * La creatura «in copertina» di un mazzo: quella con più copie; a parità una leggendaria, poi un
 * umano (due evoluzioni), meglio se di un elemento base (brace, germoglio, marea), poi la più
 * rara, poi la prima dell'album. null se il mazzo non ha creature.
 *
 * Gli umani davanti dal 12/12/2026: con una copia per carta la regola di prima finiva quasi sempre
 * sull'ordine dell'album, e i mazzi iniziali di Viren e di Neris mostravano Silvar e Rokan. Così la
 * copertina dei tre mazzi iniziali è la stessa della scelta del primo mazzo (`MAZZI_INIZIALI`).
 */
export function copertinaMazzo(mazzo: string[]): string | null {
  let meglio: string | null = null;
  let punti = -1;
  const ids = [...conteggi(mazzo).entries()].sort(([a], [b]) => ordineAlbum(a, b));
  for (const [id, n] of ids) {
    const c = CARTE[id];
    if (c?.genere !== "creatura") continue;
    const umano = c.ruolo === "due-evoluzioni" ? (TIPI_BASE.includes(c.tipo) ? 20 : 10) : 0;
    const p = n * 100 + (c.leggendaria ? 30 : 0) + umano + PESO_RARITA[c.rarita];
    if (p > punti) {
      punti = p;
      meglio = id;
    }
  }
  return meglio;
}

export type GenereFiltro = "tutte" | Carta["genere"];

/**
 * Le carte da mostrare nel riquadro della collezione: le possedute e quelle già nel mazzo (anche
 * se per qualche ragione non le possiedi più: così si vedono e si possono togliere). Ordine
 * dell'album.
 */
export function carteDellaCollezione(collezione: Record<string, number>, mazzo: string[]): string[] {
  const nelMazzo = new Set(mazzo);
  return ID_CARTE.filter((id) => (collezione[id] ?? 0) > 0 || nelMazzo.has(id));
}

/** Filtra per genere e per tipo. Con un tipo scelto gli aiuti spariscono: non ne hanno uno. */
export function filtraCarte(ids: string[], genere: GenereFiltro, tipo: Tipo | null): string[] {
  return ids.filter((id) => {
    const c = CARTE[id];
    if (!c) return false;
    if (genere !== "tutte" && c.genere !== genere) return false;
    if (tipo && (c.genere === "aiuto" || c.tipo !== tipo)) return false;
    return true;
  });
}

/** Stesse carte nelle stesse quantità, in qualunque ordine (per «hai modifiche non salvate?»). */
export function stesseCarte(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const ca = conteggi(a);
  const cb = conteggi(b);
  if (ca.size !== cb.size) return false;
  for (const [id, n] of ca) if (cb.get(id) !== n) return false;
  return true;
}

// ── Album e buste ───────────────────────────────────────────────────────────────────────────

export const SERIE_ALBUM: Array<{ serie: Serie; titolo: string; descrizione: string }> = [
  { serie: "sorgente", titolo: "Sorgente", descrizione: "Le creature delle isole e gli aiuti di tutti i giorni." },
  { serie: "abisso", titolo: "Abisso", descrizione: "Fondali, grotte e aiuti per chi gioca d'astuzia." },
  { serie: "corona", titolo: "Corona", descrizione: "Le leggendarie." },
];

/** Tutte le carte divise per serie, ciascuna nell'ordine dell'album. */
export function gruppiAlbum(): Array<{ serie: Serie; titolo: string; descrizione: string; ids: string[] }> {
  return SERIE_ALBUM.map((s) => ({ ...s, ids: ID_CARTE.filter((id) => CARTE[id].serie === s.serie) }));
}

export type StatoAlbum = "posseduta" | "vista" | "ignota";

export function statoAlbum(id: string, collezione: Record<string, number>, viste: Record<string, true> | undefined): StatoAlbum {
  if ((collezione[id] ?? 0) > 0) return "posseduta";
  return viste?.[id] ? "vista" : "ignota";
}

/** Quante carte diverse escono da una busta, per genere, e quali posti della busta sono sempre aiuti. */
export interface DentroBusta {
  basi: number;
  leggendarie: number;
  aiuti: number;
  /** I posti della busta che non hanno mai una creatura (le leggendarie della Corona a parte). */
  soloAiuti: Array<"comuni" | "noncomuni" | "rare">;
  /** Tutto questo in una frase: «12 basi e 12 aiuti; la non comune e la rara sono sempre aiuti.» */
  testo: string;
}

const PICCOLI = ["zero", "una", "due", "tre", "quattro", "cinque"];

/**
 * Cosa c'è in una busta, contato dalle sue liste (`buste.ts`): mai scritto a mano, così una carta
 * spostata da una lista all'altra cambia anche la Bottega. Le forme evolute non ci sono: non sono
 * carte. Una leggendaria esce solo al posto di una rara (`apriBusta`), e lo dice la frase.
 */
export function dentroBusta(serie: SerieBusta): DentroBusta {
  const b = BUSTE[serie];
  const ids = carteDellaBusta(serie);
  const creatura = (id: string) => CARTE[id].genere === "creatura";
  const leggendarie = ids.filter((id) => creatura(id) && !eBase(id)).length;
  const basi = ids.filter(eBase).length;
  const aiuti = ids.length - basi - leggendarie;
  const posti = [
    { k: "comuni" as const, lista: b.comuni, n: b.schema.comuni, uno: "la comune", tanti: "comuni" },
    { k: "noncomuni" as const, lista: b.noncomuni, n: b.schema.noncomuni, uno: "la non comune", tanti: "non comuni" },
    { k: "rare" as const, lista: b.rare, n: b.schema.rare, uno: "la rara", tanti: "rare" },
    // Le rare della Corona sono aiuti, ma una può diventare una leggendaria: non «sempre aiuti».
  ].filter((x) => x.n > 0 && !x.lista.some(creatura) && !(x.k === "rare" && b.leggendarie?.carte.length));
  const conti = [
    basi ? `${basi} ${basi === 1 ? "base" : "basi"}` : "",
    leggendarie ? `${leggendarie} ${leggendarie === 1 ? "leggendaria" : "leggendarie"}` : "",
    aiuti ? `${aiuti} ${aiuti === 1 ? "aiuto" : "aiuti"}` : "",
  ].filter(Boolean);
  const elenco = (v: string[]) => (v.length > 1 ? `${v.slice(0, -1).join(", ")} e ${v.at(-1)}` : (v[0] ?? ""));
  let testo = elenco(conti);
  if (posti.length) {
    const nomi = posti.map((x) => (x.n === 1 ? x.uno : `le ${PICCOLI[x.n] ?? x.n} ${x.tanti}`));
    const tanti = posti.length > 1 || posti[0].n > 1;
    testo += `; ${elenco(nomi)} ${tanti ? "sono sempre aiuti" : "è sempre un aiuto"}`;
  }
  if (leggendarie) testo += `${posti.length ? ", e" : ";"} le leggendarie escono solo al posto di una rara`;
  return { basi, leggendarie, aiuti, soloAiuti: posti.map((x) => x.k), testo: `${testo}.` };
}

/** Quante carte di una busta non hai ancora, su quante ne escono. */
export function mancantiBusta(serie: SerieBusta, collezione: Record<string, number>): { mancano: number; totale: number } {
  const ids = carteDellaBusta(serie);
  return { mancano: ids.filter((id) => !((collezione[id] ?? 0) > 0)).length, totale: ids.length };
}

/**
 * Quali carte di una busta sono «nuove»: non le avevi prima di aprirla. Se nella stessa busta
 * ne escono due copie, solo la prima è nuova.
 */
export function segnaNuove(carte: string[], primaDellaBusta: Record<string, number>): boolean[] {
  const gia = new Set(Object.keys(primaDellaBusta).filter((id) => (primaDellaBusta[id] ?? 0) > 0));
  return carte.map((id) => {
    if (gia.has(id)) return false;
    gia.add(id);
    return true;
  });
}

// ── Officina degli asset ────────────────────────────────────────────────────────────────────

/** Minuscole e senza accenti: «città» trova «Citta» e viceversa. */
export function normalizza(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

/**
 * La voce corrisponde alla ricerca? Ogni parola cercata deve comparire da qualche parte. Una forma
 * evoluta, e la sua cromatica, si trova anche dalla sua base, per id e per nome, e dalla sua via.
 * L'etichetta della forma dice solo il NOME della base («— Control 1, da Braciere»), che non è
 * l'id appena la base ha un nome in `nomi.txt`; quella della cromatica non dice nemmeno quello
 * («— cromatica»); e le evolute di prima («muschione-cromatico») non dicono né base né via. Così
 * «favillo», o il nome che gli hai dato, trova sempre tutte e quattordici le sue voci: la base, le
 * sei forme e le loro sette cromatiche. La forma risvegliata si trova dalla sua bestia, da
 * «risveglio» e da «forma risvegliata», come la chiama il titolo del suo gruppo, o al plurale,
 * come la chiamano LEGGIMI e VALORI («forme risvegliate»; la ricerca confronta pezzi di testo, e
 * «risvegliate» non è dentro «risvegliata»): anche la cromatica, e anche quando ha un nome suo,
 * che nell'etichetta non lascia «risvegliata».
 */
export function corrisponde(a: Asset, ricerca: string): boolean {
  const parole = normalizza(ricerca).split(/\s+/).filter(Boolean);
  if (!parole.length) return true;
  const id = a.nome.replace(/-cromatico$/, "");
  const f = a.cartella === "carte" ? (FORME[id] ?? RISVEGLIATE[id]) : undefined;
  const forma = f ? ` ${f.linea} ${carta(f.linea).nome} ${f.via ? `${f.via} ${f.fase}` : "risveglio forma risvegliata forme risvegliate"}` : "";
  const dove = normalizza(`${a.etichetta} ${a.nome} ${a.cartella} ${a.id}${forma}`);
  return parole.every((p) => dove.includes(p));
}

/**
 * Di quale base è una voce di `carte/` che appartiene a una forma evoluta o risvegliata (la forma o
 * la sua cromatica), o null per tutte le altre voci. Nessun id di carta finisce in «-cromatico»,
 * quindi togliere il suffisso non confonde mai una carta con l'altra.
 */
export function baseDellaVoce(a: Asset): string | null {
  if (a.cartella !== "carte") return null;
  const id = a.nome.replace(/-cromatico$/, "");
  return (FORME[id] ?? RISVEGLIATE[id])?.linea ?? null;
}

/**
 * L'anteprima dell'Officina per una voce di `carte/` (il nome, «favillo-cromatico»): di quale carta
 * è e con che aspetto disegnarla. Nessun id di carta finisce in «-cromatico», quindi il nome non è
 * mai ambiguo.
 *
 * L'aspetto di una forma è quello della sua BASE, come nel gioco (l'aspetto lo sceglie chi gioca
 * per la carta, e la forma lo eredita): conta per la risvegliata senza disegno suo, che ritaglia
 * quello della bestia e quindi ne cerca la cromatica (`carte/tizzone-cromatico`). Con l'id della
 * forma cercava `tizzone-risveglio-cromatico`, che non c'è, e mostrava la bestia (allora
 * ricolorata) anche quando la sua cromatica disegnata c'era. Sta qui e non in officina.ts perché lì si vedeva
 * solo a video: qui la prova un test.
 */
export function cartaDiVoce(nome: string): { id: string; aspetto: Aspetto | null } {
  const id = nome.replace(/-cromatico$/, "");
  const base = (FORME[id] ?? RISVEGLIATE[id])?.linea ?? id;
  return { id, aspetto: id !== nome ? { carta: base, cromatico: true } : null };
}

/** Le forme di una base, nell'Officina: un gruppo che si apre e si chiude. */
export interface GruppoForme {
  linea: string;
  voci: Asset[];
}

/**
 * Le voci di una cartella dell'Officina, con le forme evolute raccolte in un gruppo per base
 * subito dopo la base e la sua cromatica, nell'ordine del catalogo. Le carte sono 62 voci; con
 * le forme e le risvegliate 182, e in fila non si trovava più niente: chiuse sotto la loro base
 * restano 62 voci e 18 gruppi (6 umanoidi, 6 spiriti, 6 bestie con la sola risvegliata).
 */
export function vociInGruppi(voci: readonly Asset[]): Array<Asset | GruppoForme> {
  const fuori: Array<Asset | GruppoForme> = [];
  for (const a of voci) {
    const linea = baseDellaVoce(a);
    const ultimo = fuori.at(-1);
    if (!linea) fuori.push(a);
    else if (ultimo && "linea" in ultimo && ultimo.linea === linea) ultimo.voci.push(a);
    else fuori.push({ linea, voci: [a] });
  }
  return fuori;
}

/**
 * Il titolo di un gruppo dell'Officina, con `nome` (già pronto per l'HTML) al posto della base. Le
 * forme si contano dalle voci del gruppo, cromatiche escluse: il titolo dice quello che c'è
 * dentro. La bestia ha la sola risvegliata, e «Le 1 forme evolute» sarebbe falso due volte (è una,
 * e non è un'evoluzione con una via): la si chiama col suo nome.
 */
export function titoloGruppo(g: GruppoForme, nome: string): string {
  const disegni = g.voci.filter((a) => !eCromatica(a));
  const forme = disegni.filter((a) => FORME[a.nome]).length;
  const risvegliate = disegni.filter((a) => RISVEGLIATE[a.nome]).length;
  if (!forme) return `La forma risvegliata di ${nome}, con la sua cromatica`;
  if (!risvegliate) return `Le ${forme} forme evolute di ${nome}, con le loro cromatiche`;
  return `Le ${forme} forme evolute e la forma risvegliata di ${nome}, con le loro cromatiche`;
}

/** Un gruppo che contiene la forma risvegliata: l'Officina lo veste d'ambra, come la sua carta. */
export function gruppoDelRisveglio(g: GruppoForme): boolean {
  return g.voci.some((a) => RISVEGLIATE[a.nome]);
}

/**
 * Le voci dell'Officina da ridisegnare quando cambia la prova di `a` (`perId`: le voci che ci
 * sono). La voce stessa e la sua cromatica, che senza un file suo è la carta normale col velo. E
 * per una bestia, o la sua cromatica, anche la risvegliata con la sua cromatica: senza un disegno
 * suo, la provvisoria della risvegliata ritaglia quello della bestia (`carta-vista.ts`), e provando
 * un file sulla bestia l'anteprima della risvegliata restava vuota finché non si ricaricava la
 * pagina.
 */
export function vociDaRidisegnare(a: Asset, perId: ReadonlyMap<string, Asset>): string[] {
  const fuori = [a.id];
  if (a.cartella !== "carte") return fuori;
  const risveglio = `carte/${idRisveglio(a.nome.replace(/-cromatico$/, ""))}`;
  for (const id of [`${a.id}-cromatico`, risveglio, `${risveglio}-cromatico`]) if (perId.has(id)) fuori.push(id);
  return fuori;
}

/**
 * I gruppi delle forme si aprono da soli quando si cerca qualcosa o si guardano solo le voci
 * personalizzate: lì chi cerca vuole vedere le voci trovate, non un titolo chiuso. Con «Da fare»
 * no: è quasi tutto, e aprire diciotto gruppi da dodici voci riempirebbe la pagina.
 */
export function gruppiApertiDaSoli(ricerca: string, mostra: "tutte" | "personalizzate" | "da-fare"): boolean {
  return normalizza(ricerca).trim() !== "" || mostra === "personalizzate";
}

/** Una cromatica (di una carta o di una forma): facoltativa, se manca è il disegno normale col bordo arcobaleno. */
export function eCromatica(a: Asset): boolean {
  return a.cartella === "carte" && a.nome.endsWith("-cromatico");
}

/**
 * La voce passa il filtro dell'Officina? `tua`: il gioco usa un file tuo (dalla cartella o in
 * prova). «Da fare» lascia fuori le cromatiche: sono facoltative, e con le forme sono 81 su 182
 * voci delle carte, cioè quasi metà di un elenco che deve dire cosa manca. Restano in «Tutte», e
 * in «Personalizzate» quando ne hai fatta una.
 */
export function passaIlFiltro(a: Asset, tua: boolean, mostra: "tutte" | "personalizzate" | "da-fare"): boolean {
  if (mostra === "tutte") return true;
  if (mostra === "personalizzate") return tua;
  return !tua && !eCromatica(a);
}

/**
 * Il percorso da usare per il file, con l'estensione consigliata per quel formato. `file` è il nome
 * senza estensione: l'Archivio passa quello col nome della creatura (`nomiDeiFile`), se no è l'id.
 */
export function percorsoAsset(a: Asset, file: string = a.id): string {
  return `asset/${file}.${ESTENSIONI[a.formato][0]}`;
}

export interface Diagnosi {
  /** Il file com'è nella cartella (senza «asset/»). */
  percorso: string;
  problema: string;
  /** Il percorso giusto, se si riesce a indovinarlo. */
  suggerimento: string | null;
}

/**
 * Perché un file in `asset/` non viene usato, e come si chiamerebbe se fosse giusto. I casi:
 * posto sbagliato (non è «cartella/nome.estensione»), formato che quella voce non accetta, nome
 * scritto male (il più vicino del catalogo, con la stessa distanza massima di `npm run asset`).
 */
export function diagnosi(percorso: string, voci: Asset[], nomiFile?: NomiDeiFile): Diagnosi {
  const trovato = idDaPercorso(percorso);
  if (!trovato) {
    return { percorso, problema: "non è nella forma cartella/nome.estensione (niente sottocartelle in più)", suggerimento: null };
  }
  const per = new Map(voci.map((a) => [a.id, a]));
  // Anche col nome della creatura («carte/Neris.txt»): il nome è giusto, è il formato che non va,
  // e il suggerimento tiene il nome che hai scelto tu.
  const esatto = per.get(trovato.id) ?? nomiFile?.voce(trovato.id);
  if (esatto) {
    const ammesse = ESTENSIONI[esatto.formato];
    return {
      percorso,
      problema: `il formato .${trovato.estensione} non va per questa voce (vanno: ${ammesse.join(", ")})`,
      suggerimento: `asset/${trovato.id}.${ammesse[0]}`,
    };
  }
  // Le forme che hanno tenuto l'id di prima e quelle sparite si riconoscono anche in una cartella
  // che voleva dire carte/ («carta», «Carte»): lì il più vicino fra tutti gli id manderebbe il file
  // a un'altra forma (`carta/cenerino-utility-1` → `carte/scattino-utility-1`,
  // `carta/cenerino-aggro-2` → `carte/cenerino-aggro-1`).
  const [cartella, nome] = trovato.id.split("/");
  const inCarte = piuVicino(cartella.toLowerCase(), CARTELLE.map((c) => c.id)) === "carte";
  const altrove = cartella === "carte" ? "" : `la cartella «${cartella}» non esiste, e `;
  // Una forma che ha tenuto l'id di prima, scritta a schema: come in `npm run asset` (vedi
  // `analizza`), il nome giusto e il perché, non il più vicino, che sbaglierebbe forma.
  const prima = inCarte ? idDiPrima(nome.toLowerCase()) : null;
  const diPrima = prima ? per.get(`carte/${prima}`) : undefined;
  if (diPrima) {
    const ammesse = ESTENSIONI[diPrima.formato];
    const estensione = ammesse.includes(trovato.estensione) ? trovato.estensione : ammesse[0];
    return { percorso, problema: `${altrove}questa forma ha tenuto il nome di prima: il file si chiama «${prima}»`, suggerimento: `asset/${diPrima.id}.${estensione}` };
  }
  // Una forma sparita con la fase 2: il perché e nessun suggerimento, come in `npm run asset`.
  const sparita = inCarte ? percheSparita(nome.toLowerCase()) : null;
  if (sparita) {
    const problema = cartella === "carte" ? sparita : `la cartella «${cartella}» non esiste, ma spostarlo in carte/ non serve: ${sparita}`;
    return { percorso, problema, suggerimento: null };
  }
  // Fra i più vicini anche i nomi delle creature, e si propone il nome col nome, come `npm run asset`.
  const vicino = piuVicino(chiaveFile(trovato.id), [...per.keys(), ...(nomiFile?.colNome ?? []).map(chiaveFile)]);
  const voce = vicino ? (per.get(vicino) ?? nomiFile?.voce(vicino)) : undefined;
  if (!voce) return { percorso, problema: "nessuna voce del catalogo ha questo nome", suggerimento: null };
  const ammesse = ESTENSIONI[voce.formato];
  const estensione = ammesse.includes(trovato.estensione) ? trovato.estensione : ammesse[0];
  return { percorso, problema: "il nome non corrisponde a nessuna voce", suggerimento: `asset/${nomiFile ? nomiFile.nome(voce) : voce.id}.${estensione}` };
}

/**
 * Le proporzioni (larghezza / altezza) che una voce si aspetta, per avvisare chi mette
 * un'immagine storta. null = nessuna attesa (suoni, caratteri, logo).
 */
export function proporzioneAttesa(a: Asset): number | null {
  if (a.formato !== "immagine") return null;
  if (a.cartella === "regioni") return 16 / 9;
  if (a.cartella === "carte") return 5 / 7;
  if (a.cartella === "interfaccia") {
    if (a.nome === "dorso" || a.nome.startsWith("busta-")) return 5 / 7;
    if (a.nome.startsWith("sfondo-")) return 16 / 9;
    if (a.nome.startsWith("sigillo-")) return 1;
    return null;
  }
  return 1;
}

/** Le proporzioni di un'immagine vanno bene? Il 4% di scarto non si vede. */
export function proporzioniGiuste(a: Asset, larghezza: number, altezza: number): boolean {
  const attesa = proporzioneAttesa(a);
  if (attesa === null || !larghezza || !altezza) return true;
  return Math.abs(larghezza / altezza / attesa - 1) <= 0.04;
}

/** Il file scelto ha un'estensione che quel formato accetta? */
export function estensioneAccettata(nomeFile: string, formato: Formato): boolean {
  const m = /\.([a-z0-9]+)$/i.exec(nomeFile);
  return !!m && ESTENSIONI[formato].includes(m[1].toLowerCase());
}

/**
 * Il riepilogo di una busta in una riga (HTML): «2 nuove per la collezione · 3 doppioni: +20
 * Monetine · ✦ una cromatica.». `aspetti` conta solo se c'è (null = carta normale).
 */
export function testoRiepilogo(b: {
  nuove: boolean[];
  aspetti: ReadonlyArray<unknown>;
  doppioni: number[];
  legami?: ReadonlyArray<{ id: string; livello: number }>;
}): string {
  const nuove = b.nuove.filter(Boolean).length;
  const doppie = b.doppioni.filter((d) => d > 0).length;
  const valore = b.doppioni.reduce((a, d) => a + d, 0);
  const cromatiche = b.aspetti.filter(Boolean).length;
  const pezzi = [nuove ? `<b>${nuove} ${nuove === 1 ? "nuova" : "nuove"}</b> per la collezione` : "Nessuna carta nuova"];
  if (doppie) pezzi.push(`${doppie === 1 ? "un doppione" : `${doppie} doppioni`}: <b>+${conchiglie(valore)}</b>`);
  if (cromatiche) pezzi.push(`<b>✦ ${cromatiche === 1 ? "una cromatica" : `${cromatiche} cromatiche`}</b>`);
  // Un Legame è il traguardo di decine di buste: si nomina, carta per carta.
  for (const l of b.legami ?? []) pezzi.push(`<b>✦ ${nomeLegame(l.id, l.livello)} con ${carta(l.id).nome}</b>`);
  return `${pezzi.join(" · ")}.`;
}

/**
 * Il nome di un Legame: «Legame 1», «Legame 2» per una creatura, «Legame» e basta per un aiuto, che
 * ne ha uno solo (un «Legame 1» farebbe aspettare un 2 che non arriva).
 */
export function nomeLegame(id: string, livello: number): string {
  return carta(id).genere === "aiuto" ? "Legame" : `Legame ${livello}`;
}

/**
 * L'etichetta sotto la carta girata. Un doppione dice le Monetine e quante copie ne hai trovato
 * verso il prossimo Legame («7/8 copie»): è l'unico momento in cui il doppione si vede, e senza il
 * conto sembrerebbe solo spiccioli. Se con questa copia si stringe un Legame, l'etichetta diventa
 * rosa e lo dice al posto del conto. Una carta nuova non ne ha (sarebbe sempre «1/8»), a meno che
 * il Legame non arrivi con una cromatica, che conta come copia anche se si tiene.
 */
export function rigaSotto(monetine: number, copie: number, id: string): string {
  const legame = legameAppena(copie, id);
  if (!monetine && !legame) return "";
  const pezzi = monetine ? ["Già tua", `+${conchiglie(monetine)}`] : [];
  // Senza copie contate (0) resta «Già tua · +5 Monetine», senza un «0/8» che non porta da nessuna parte.
  if (legame) pezzi.push(`✦ ${nomeLegame(id, legame)}!`);
  else if (copie) pezzi.push(testoCopie(copie, id));
  return `<p class="buste-doppione${legame ? " legame" : ""}" role="status">${pezzi.join(" · ")}</p>`;
}

/** Il pezzo di nota sulle copie, nella carta grande aperta dal riepilogo (vuoto senza copie contate). */
export function notaCopie(copie: number, id: string): string {
  if (!copie) return "";
  const legame = legameAppena(copie, id);
  if (legame) return ` <b>✦ ${nomeLegame(id, legame)}</b>: ${testoLegameCarta(id, legame)}, nella Scalata.`;
  return ` ${testoCopie(copie, id)}${prossimaSogliaDi(id, copie) === null ? "" : " verso il prossimo Legame"}.`;
}

/**
 * Il pezzo di nota sui Legami nel foglio di una carta dell'album, da attaccare a «N. 4 · è tua»:
 * le copie verso il prossimo Legame e, se ce n'è uno, cosa dà. Vuoto senza copie (un aiuto, o una
 * creatura solo vista in un duello).
 */
export function notaLegameAlbum(copie: number, id: string): string {
  if (!copie) return "";
  const l = livelloDi(id, copie);
  if (!l) return ` · ${testoCopie(copie, id)} per il ${nomeLegame(id, 1)}`;
  return ` · <b>✦ ${nomeLegame(id, l)}</b> (${testoCopie(copie, id)}): ${testoLegameCarta(id, l)}, nella Scalata`;
}

/** Quante buste della stessa serie si possono prendere con un acquisto solo, in Bottega. */
export const BUSTE_IN_UN_COLPO = [1, 5, 10] as const;

/**
 * Le quantità da offrire a chi compra: 1 sempre, 5 e 10 solo se le Monetine bastano. Una sola
 * voce vuol dire niente scelta da fare: resta la conferma di sempre. Con 1 che non basta lo dice
 * `compraBusta`, con la sua frase, come prima.
 */
export function quanteComprare(conchiglie: number, prezzo: number): number[] {
  return BUSTE_IN_UN_COLPO.filter((n) => n === 1 || n * prezzo <= conchiglie);
}

/**
 * In che ordine mostrare le carte di più buste aperte insieme (gli indici di `carte`): prima le
 * cromatiche, poi le nuove, poi le rare, poi il resto; a pari merito, nell'ordine in cui sono
 * uscite. Dieci buste sono cinquanta carte: quello per cui si apre deve stare in cima, senza
 * scorrere.
 */
export function ordineRiepilogo(b: { carte: readonly string[]; nuove: readonly boolean[]; aspetti: ReadonlyArray<unknown> }): number[] {
  const peso = (i: number) => (b.aspetti[i] ? 0 : b.nuove[i] ? 1 : carta(b.carte[i]).rarita === "rara" ? 2 : 3);
  return b.carte.map((_, i) => i).sort((x, y) => peso(x) - peso(y) || x - y);
}

/** «3 Busta Sorgente · 2 Busta Abisso»: cosa c'era fra le buste aperte insieme, serie per serie. */
export function busteInsieme(elenco: readonly SerieBusta[]): string {
  const quante = new Map<SerieBusta, number>();
  for (const s of elenco) quante.set(s, (quante.get(s) ?? 0) + 1);
  return [...quante].map(([s, n]) => `${n} ${BUSTE[s].nome}`).join(" · ");
}
