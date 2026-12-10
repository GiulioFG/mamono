import { CARTE, ID_AIUTI, ID_CREATURE_CARTE, carta, cartaCreatura, nomeAbilita, nomeTipo, scrittaDanno, testoAbilita, testoAttacco } from "../carte/carte.ts";
import {
  FORME,
  ID_DI_PRIMA,
  ID_FORME,
  ID_RISVEGLIATE,
  NOMI_VIA,
  RISVEGLIATE,
  costoEvoluzione,
  formeDellaLinea,
  idForma,
  idRisveglio,
} from "../carte/forme.ts";
import type { Creatura } from "../carte/modello.ts";
import { COSTO_RITIRATA, SCONTO_RESISTENZA } from "../duello/regole.ts";
import { TIPI } from "../motore/tipi.ts";

/**
 * `asset/VALORI.md`: i numeri che il gioco usa davvero, carta per carta e forma per forma. Le
 * carte sono immagini disegnate da chi gioca, numeri compresi (brief delle partite veloci, §5):
 * questo è l'elenco da copiare sulle carte, e quello che dice QUALI ridisegnare quando un numero si
 * tara.
 *
 * Come fa a saperlo senza un archivio a parte: in fondo a ogni carta c'è un commento invisibile
 * con l'IMPRONTA dei suoi valori e il momento in cui sono cambiati l'ultima volta. A ogni
 * `npm run asset` si rilegge il file di prima (`leggiImpronte`): impronta uguale, momento uguale;
 * impronta diversa, adesso. Se un'immagine di quella carta è stata salvata PRIMA di quel momento,
 * va ridisegnata.
 *
 * Un istante, non un giorno: i numeri si tarano giocando, cioè proprio nei giorni in cui si
 * disegna. Col giorno, una carta disegnata alle 10 e tarata alle 18 non finiva mai fra quelle da
 * ridisegnare (era il caso per cui tutto questo esiste).
 *
 * Una carta che il file di prima non conosce (il primo giro, o dopo averlo cancellato) ha i valori
 * «di partenza» (`mai`): non sono mai cambiati, quindi nessuna immagine è indietro, comunque sia
 * datata. Le date dei file non si possono prendere sul serio da sole: una copia da Esplora
 * risorse, da uno zip o dal cloud tiene la data dell'originale.
 *
 * Il nome NON fa parte dei valori: lo scrive chi gioca, sulla carta e in `nomi.txt`. I nomi degli
 * attacchi sì, perché li scrive il gioco nei messaggi del duello.
 *
 * Dal 07/12/2026 (brief delle vie, §9) ci sono tutte le 129 forme di creatura, divise per creatura:
 * ogni base con sotto le sue forme evolute (dalla fase 2 del brief del gameplay nuovo 6, 3 o
 * nessuna, secondo il ruolo), poi le leggendarie; e i 20 aiuti come prima. Una
 * forma che il file di prima non conosce (il primo giro dopo l'aggiornamento) ha i valori «di
 * partenza», come una carta al primo giro: nessun disegno già fatto risulta da ridisegnare, e le
 * impronte delle carte non cambiano, perché `valoriDi` per le carte è quello di sempre. Fanno
 * eccezione le 21 forme che hanno tenuto l'id di prima: i loro numeri sono cambiati con le vie, e
 * partono da quel momento (`CAMBIO_DELLE_VIE`).
 *
 * Dal 10/12/2026 (fase 4 del brief del gameplay nuovo) ci sono anche le 6 forme risvegliate, ognuna
 * sotto la sua bestia. Entrano allo stesso modo: valori «di partenza», nessun disegno da rifare, e
 * le impronte delle carte e delle forme che c'erano già non cambiano (un test le confronta con
 * quelle di `asset/VALORI.md`).
 *
 * Puro: riceve il file di prima, l'istante e le immagini, restituisce il testo. L'I/O lo fa
 * `scripts/asset.ts`.
 */

export const FILE_VALORI = "VALORI.md";

/**
 * Quello che conta di una carta o di una forma per disegnarla: se cambia, il disegno va rifatto.
 *
 * Una forma non ha costo da evocare né rarità; sulla carta, al loro posto, vanno la via e la fase.
 * Il COSTO PER ARRIVARCI (2 dalla base alla fase 1, 4 dalla fase 1 alla fase 2, 6 col salto) non
 * va sulla carta e quindi non è nell'impronta, per tre ragioni:
 * - per una fase 2 sono due numeri (4 o 6, dipende da dove parte): scritti sulla carta, si
 *   leggerebbero come un prezzo solo;
 * - il gioco lo mostra già dove si paga, accanto alla carta: nel foglio «Evolvi» e nell'album;
 * - è lo stesso per tutte le forme: se fosse nell'impronta, ritoccare `COSTO_EVOLUZIONE`
 *   manderebbe a ridisegnare ogni forma per un numero che la carta non ha bisogno di dire.
 * `VALORI.md` lo dice una volta sola, in testa.
 *
 * L'ordine delle chiavi conta (l'impronta è sul JSON): quelle delle carte non si toccano, se no
 * ogni carta già disegnata risulterebbe cambiata. È successo una volta di proposito, l'08/12/2026:
 * con gli attacchi gratis (brief del gameplay nuovo, §1) il costo dell'attacco, che era scritto su
 * ogni carta e su ogni forma, è uscito dai valori, e tutte le impronte sono cambiate insieme.
 *
 * La risvegliata ha un ramo suo, e per questo non tocca le impronte di nessun altro: niente via e
 * fase (non ne ha), niente costo né rarità (non si evoca), e in più l'abilità, nome e testo, che
 * sulla carta è una riga sotto l'attacco. Se l'abilità cambia, il disegno va rifatto come per un
 * attacco.
 */
export function valoriDi(id: string): Record<string, unknown> {
  const r = RISVEGLIATE[id];
  if (r) {
    const a = r.attacco;
    return {
      genere: "risvegliata",
      tipo: r.tipo,
      pv: r.pv,
      attacco: { nome: a.nome, danno: scrittaDanno(a), effetto: testoAttacco(a) },
      abilita: r.abilita ? { nome: nomeAbilita(r.abilita), testo: testoAbilita(r.abilita) } : null,
      debolezza: r.debolezza,
      resistenza: r.resistenza,
      ritirata: COSTO_RITIRATA,
    };
  }
  const f = FORME[id];
  if (f) {
    const a = f.attacco;
    return {
      genere: "forma",
      tipo: f.tipo,
      via: f.via,
      fase: f.fase,
      pv: f.pv,
      attacco: { nome: a.nome, danno: scrittaDanno(a), effetto: testoAttacco(a) },
      debolezza: f.debolezza,
      resistenza: f.resistenza,
      ritirata: COSTO_RITIRATA,
    };
  }
  const c = carta(id);
  if (c.genere === "aiuto") return { genere: "aiuto", costo: c.costo, rarita: c.rarita, effetto: c.testo };
  const a = c.attacco;
  return {
    genere: "creatura",
    tipo: c.tipo,
    leggendaria: c.leggendaria,
    costo: c.costo,
    pv: c.pv,
    attacco: { nome: a.nome, danno: scrittaDanno(a), effetto: testoAttacco(a) },
    debolezza: c.debolezza,
    resistenza: c.resistenza,
    ritirata: COSTO_RITIRATA,
    rarita: c.rarita,
  };
}

/** Otto cifre esadecimali (FNV-1a sul JSON dei valori): uguali se e solo se i valori lo sono, in pratica. */
export function impronta(valori: unknown): string {
  let h = 0x811c9dc5;
  for (const ch of JSON.stringify(valori)) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

export interface Impronta {
  impronta: string;
  /**
   * Quando i valori sono cambiati l'ultima volta, come sta scritto nel file: un istante ISO
   * (`2026-12-06T17:42:10.000Z`), o `mai` (sono quelli di partenza). Fino al 06/12/2026 era un
   * giorno (AAAA-MM-GG): si legge ancora, e vale dalla sua mezzanotte.
   */
  cambio: string;
  /**
   * Il commento c'è ma non si legge (impronta o data rovinate, per esempio da una modifica a
   * mano): la voce vale come se il file di prima non l'avesse, e lo script lo dice.
   */
  illeggibile?: true;
}

/** Il commento di una voce, preso largo: quello che non è come `BUONO` è illeggibile, non sparisce. */
const COMMENTO = /<!-- valori (\S+) (\S+) (\S+) -->/g;
const BUONO = /^([a-z0-9-]+) ([0-9a-f]{8}) (mai|\d{4}-\d{2}-\d{2}(?:T[0-9:.]+Z)?)$/;

/**
 * Le impronte scritte in un `VALORI.md` di prima (vuoto se il file non c'era). Un commento
 * rovinato resta nell'elenco, segnato `illeggibile`: prima spariva in silenzio, e la voce perdeva
 * la sua data senza che nessuno lo sapesse.
 */
export function leggiImpronte(testo: string): Map<string, Impronta> {
  const fuori = new Map<string, Impronta>();
  for (const m of testo.matchAll(COMMENTO)) {
    const b = BUONO.exec(`${m[1]} ${m[2]} ${m[3]}`);
    if (b && istante(b[3]) !== null) fuori.set(b[1], { impronta: b[2], cambio: b[3] });
    else if (b && b[3] === "mai") fuori.set(b[1], { impronta: b[2], cambio: "mai" });
    else fuori.set(m[1], { impronta: m[2], cambio: "mai", illeggibile: true });
  }
  return fuori;
}

/**
 * Quando sono cambiati i numeri delle carte con le vie (la fase 1 del brief, il 06/12/2026): è il
 * cambio che le carte hanno preso allora in `VALORI.md`.
 */
const CAMBIO_DELLE_VIE = "2026-12-06T18:15:40.949Z";
/**
 * Gli id che le evolute e le supreme di prima delle vie hanno tenuto. Sono 21, ma dalla fase 2 del
 * brief del gameplay nuovo forme ne restano 13: le altre 8 qui non si incontrano più.
 */
const DI_PRIMA = new Set(Object.values(ID_DI_PRIMA));

/** L'istante (ms) di un `cambio`, o null per `mai` (e per un testo che non si legge). */
export function istante(cambio: string): number | null {
  const giorno = /^(\d{4})-(\d{2})-(\d{2})$/.exec(cambio);
  if (giorno) return new Date(Number(giorno[1]), Number(giorno[2]) - 1, Number(giorno[3])).getTime();
  const t = Date.parse(cambio);
  return Number.isFinite(t) ? t : null;
}

/** «2026-12-06 alle 18:42», nel fuso di chi lancia lo script: è l'ora del suo orologio. */
export function leggibile(ms: number): string {
  const d = new Date(ms);
  const due = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())} alle ${due(d.getHours())}:${due(d.getMinutes())}`;
}

/** Un file di `asset/carte/` che il gioco usa per una carta o una forma. */
export interface FileCarta {
  file: string;
  /** La cromatica (`carte/<id>-cromatico`): non conta per dire se la carta ha un'immagine. */
  cromatica: boolean;
}

/**
 * Le immagini di ogni carta e di ogni forma, da `analizza(...).usati` (voce → file che il gioco
 * usa). Si parte da lì e non dalla cartella: un file che il gioco ignora (estensione sbagliata, la
 * cromatica di un aiuto, il secondo di due formati) non va ridisegnato, e un formato che il gioco
 * accetta conta anche se non è un PNG.
 */
export function fileDelleCarte(usati: ReadonlyMap<string, string>): Map<string, FileCarta[]> {
  const fuori = new Map<string, FileCarta[]>();
  for (const [voce, file] of usati) {
    const m = /^carte\/(.+?)(-cromatico)?$/.exec(voce);
    if (!m || !(CARTE[m[1]] || FORME[m[1]] || RISVEGLIATE[m[1]])) continue;
    const elenco = fuori.get(m[1]) ?? [];
    elenco.push({ file, cromatica: !!m[2] });
    fuori.set(m[1], elenco);
  }
  return fuori;
}

/** Un file di una carta e quando è stato salvato l'ultima volta (ms, `mtimeMs`). */
export interface ImmagineCarta extends FileCarta {
  quando: number;
}

export interface EsitoValori {
  testo: string;
  /** Le carte e le forme i cui valori sono cambiati rispetto al file di prima. */
  cambiate: string[];
  /** Le immagini salvate prima dell'ultimo cambio dei valori della loro carta o forma (istanti in ms). */
  daRidisegnare: Array<{ id: string; file: string; immagine: number; valori: number }>;
}

const RARITA: Record<string, string> = { comune: "comune", noncomune: "non comune", rara: "rara" };

/** Le righe di una carta o di una forma: la riga dei numeri, l'attacco in tabella, debolezza e resistenza. */
function righeCarta(id: string): string[] {
  const f = FORME[id];
  const r = RISVEGLIATE[id];
  let cr: Creatura;
  let testa: string;
  if (r) {
    // Né costo né rarità, né via né fase: il segno del Risveglio, e da quale bestia viene.
    cr = r;
    testa = `Forma risvegliata · ${nomeTipo(r.tipo)} · **Risveglio, da ${r.linea}** · PV **${r.pv}** · ritirata ${COSTO_RITIRATA}`;
  } else if (f) {
    // Al posto di costo e rarità, la via e la fase: è quello che la carta di una forma dice.
    cr = f;
    testa = `Forma evoluta · ${nomeTipo(f.tipo)} · **${NOMI_VIA[f.via!]}, fase ${f.fase}** · PV **${f.pv}** · ritirata ${COSTO_RITIRATA}`;
  } else {
    const c = carta(id);
    if (c.genere === "aiuto") {
      return [`Aiuto · ${RARITA[c.rarita]} · costo **${c.costo}**`, "", `> ${c.testo}`];
    }
    cr = c;
    testa = `${c.leggendaria ? "Leggendaria" : "Base"} · ${nomeTipo(c.tipo)} · ${RARITA[c.rarita]} · costo **${c.costo}** · PV **${c.pv}** · ritirata ${COSTO_RITIRATA}`;
  }
  const a = cr.attacco;
  return [
    testa,
    "",
    "| Attacco | Danno | Effetto |",
    "|---|---|---|",
    `| ${a.nome} | ${scrittaDanno(a)} | ${a.effetto ? testoAttacco(a) : "—"} |`,
    "",
    ...(cr.abilita ? [`Abilità (una riga sotto l'attacco): **${nomeAbilita(cr.abilita)}**. ${testoAbilita(cr.abilita)}`, ""] : []),
    `Debolezza: ${nomeTipo(cr.debolezza)} (×2) · Resistenza: ${cr.resistenza ? `${nomeTipo(cr.resistenza)} (−${SCONTO_RESISTENZA})` : "nessuna"}`,
  ];
}

/**
 * Quanto costa arrivare a una forma, coi numeri veri di `costoEvoluzione` (presi dalla prima base:
 * sono uguali per tutte). Va in testa a `VALORI.md`, una volta sola: sulla carta non si scrive
 * (vedi `valoriDi`).
 */
function costiDelleForme(): { fase1: number; fase2: number; salto: number } {
  const base = ID_CREATURE_CARTE.find((id) => !cartaCreatura(id).leggendaria)!;
  const uno = idForma(base, "aggro", 1);
  const due = idForma(base, "aggro", 2);
  return { fase1: costoEvoluzione(base, uno), fase2: costoEvoluzione(uno, due), salto: costoEvoluzione(base, due) };
}

/**
 * Il testo di `VALORI.md`. `prima`: le impronte del file di prima. `adesso`: l'istante del giro
 * (ms), che diventa il cambio delle carte e delle forme i cui numeri sono diversi. `immagini`: id
 * della carta o della forma → i suoi file (vedi `fileDelleCarte`) con l'istante del salvataggio.
 *
 * Divise per creatura: in ogni tipo, ogni base (`###`) è seguita dalle sue forme (`####`), la
 * bestia dalla sua risvegliata, poi vengono le leggendarie; gli aiuti in fondo. Chi disegna una
 * creatura ha le sue carte una sotto l'altra.
 *
 * Quante forme ha una base dipende dal ruolo (brief del gameplay nuovo, §4.2): la testa le conta
 * dal codice invece di dividere il totale per le basi, che dava «3» quando sono 6, 3 o nessuna.
 *
 * Una voce senza cambi resta identica, commento compreso: lanciato due volte senza toccare niente,
 * il file non cambia (e lo script non lo riscrive).
 */
export function testoValori(prima: ReadonlyMap<string, Impronta>, adesso: number, immagini: ReadonlyMap<string, ImmagineCarta[]>): EsitoValori {
  const cambiate: string[] = [];
  const daRidisegnare: EsitoValori["daRidisegnare"] = [];
  const corpo: string[] = [];
  const conDisegno = (id: string) => (immagini.get(id) ?? []).some((im) => !im.cromatica);

  const voce = (id: string, titolo: string) => {
    const ora = impronta(valoriDi(id));
    const letta = prima.get(id);
    const vecchia = letta?.illeggibile ? undefined : letta;
    const cambiata = !!vecchia && vecchia.impronta !== ora;
    if (cambiata) cambiate.push(id);
    // Un id che il file di prima non ha (una forma, al primo giro dopo il passo degli asset) parte
    // da «mai»: nessuna immagine è indietro rispetto a valori che non sono mai cambiati. Tranne le
    // 21 forme con l'id di prima: erano carte, coi loro numeri, e le vie li hanno cambiati. Nel
    // file di prima delle vie c'erano, in quello dopo no (non erano più carte) e in quello del
    // 07/12 avevano «mai»: per loro «mai» non è vero, e vale il cambio delle vie. Così un disegno
    // di `fiammardo` fatto coi numeri di prima risulta da ridisegnare, come una carta.
    const partenza = DI_PRIMA.has(id) ? CAMBIO_DELLE_VIE : "mai";
    const cambio = cambiata ? new Date(adesso).toISOString() : vecchia && vecchia.cambio !== "mai" ? vecchia.cambio : partenza;
    const quando = istante(cambio);
    const sue = immagini.get(id) ?? [];
    const indietro = quando === null ? [] : sue.filter((im) => im.quando < quando);
    for (const im of indietro) daRidisegnare.push({ id, file: im.file, immagine: im.quando, valori: quando! });
    // Una forma può avere la sola cromatica: allora non è «senza immagine», e da ridisegnare c'è
    // la cromatica.
    const daRifare = !indietro.length ? "" : indietro.every((im) => im.cromatica) ? "✏️ cromatica da ridisegnare" : "✏️ da ridisegnare";
    const disegno = conDisegno(id) ? "" : sue.length ? "solo la cromatica" : "senza immagine";
    const segni = [daRifare, disegno].filter(Boolean);
    corpo.push(
      `${titolo} \`${id}\`${segni.length ? ` — ${segni.join(", ")}` : ""}`,
      "",
      ...righeCarta(id),
      "",
      `<!-- valori ${id} ${ora} ${cambio} -->`,
      quando === null ? "<sub>valori di partenza</sub>" : `<sub>valori cambiati il ${leggibile(quando)}</sub>`,
      "",
    );
  };

  for (const t of TIPI) {
    corpo.push(`## ${nomeTipo(t)}`, "");
    for (const id of ID_CREATURE_CARTE.filter((x) => cartaCreatura(x).tipo === t)) {
      voce(id, "###");
      for (const f of formeDellaLinea(id)) voce(f, "####");
      if (RISVEGLIATE[idRisveglio(id)]) voce(idRisveglio(id), "####");
    }
  }
  corpo.push("## Aiuti", "");
  for (const id of ID_AIUTI) voce(id, "###");

  const carte = [...ID_CREATURE_CARTE, ...ID_AIUTI];
  const basi = ID_CREATURE_CARTE.filter((id) => !cartaCreatura(id).leggendaria).length;
  const leggendarie = ID_CREATURE_CARTE.length - basi;
  const quante = [
    ...new Set(ID_CREATURE_CARTE.filter((id) => !cartaCreatura(id).leggendaria).map((id) => formeDellaLinea(id).length)),
  ].sort((a, b) => b - a);
  const quanteTesto = quante.length > 1 ? `${quante.slice(0, -1).join(", ")} o ${quante.at(-1)}` : `${quante[0]}`;
  const costi = costiDelleForme();
  const testa = [
    "# I valori delle carte e delle forme",
    "",
    "> Questo file lo riscrive `npm run asset` ogni volta che lo lanci: le modifiche a mano si perdono.",
    "",
    "I numeri che il gioco usa davvero: sono quelli da scrivere sulle tue carte (`asset/carte/<id>.png`,",
    `750×1050). Ci sono tutte le ${ID_CREATURE_CARTE.length + ID_FORME.length + ID_RISVEGLIATE.length} forme di creatura, divise per creatura: le ${basi} basi, ognuna`,
    `con sotto le sue forme evolute (${quanteTesto}, secondo il ruolo) e, per le ${ID_RISVEGLIATE.length} bestie, la forma`,
    `risvegliata; poi le ${leggendarie} leggendarie. In fondo i ${ID_AIUTI.length} aiuti. Il nome non c'è perché lo decidi tu, in`,
    "`asset/nomi.txt`.",
    "",
    "Una **forma evoluta** non ha costo né rarità: sulla carta, al loro posto, vanno la via e la fase.",
    `Quanto costa arrivarci (${costi.fase1} mana dalla base alla fase 1, ${costi.fase2} dalla fase 1 alla fase 2, ${costi.salto} col salto`,
    "dalla base alla fase 2) non si scrive: lo dice il gioco accanto alla carta, nel foglio «Evolvi»",
    "e nell'album.",
    "",
    "Una **forma risvegliata** non ha costo, rarità, via né fase: al loro posto il segno del Risveglio.",
    "Ha l'attacco della sua bestia con più danno, più PV, e un'abilità che va in una riga sotto",
    "l'attacco. Anche quanto costa risvegliarsi lo dice il gioco, non la carta.",
    "",
    "Gli **attacchi** non hanno un costo: dall'08/12/2026 sono gratis, e accanto all'attacco vanno solo",
    "il nome, il danno e l'effetto. Le carte disegnate prima, col mana dell'attacco, sono da rifare.",
    "",
    "Quando un numero cambia perché lo si tara, qui la carta prende il giorno e l'ora del cambio, e",
    "se una sua immagine è stata salvata prima finisce nell'elenco «Da ridisegnare» qui sotto.",
    "",
    `Carte con un'immagine: **${carte.filter(conDisegno).length}** su ${carte.length}. Forme evolute con un'immagine: **${ID_FORME.filter(conDisegno).length}** su ${ID_FORME.length}. Forme risvegliate con un'immagine: **${ID_RISVEGLIATE.filter(conDisegno).length}** su ${ID_RISVEGLIATE.length}.`,
    "",
    `## Da ridisegnare: ${daRidisegnare.length}`,
    "",
  ];
  if (daRidisegnare.length) {
    for (const d of daRidisegnare) testa.push(`- \`${d.file}\`: i valori sono cambiati il ${leggibile(d.valori)}, l'immagine è del ${leggibile(d.immagine)}.`);
  } else {
    testa.push("Nessuna: ogni immagine è stata salvata dopo l'ultimo cambio dei valori della sua carta o forma.");
  }
  testa.push("");
  return { testo: [...testa, ...corpo].join("\n"), cambiate, daRidisegnare };
}
