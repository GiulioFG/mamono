import { CARTE, ID_AIUTI, ID_CREATURE_CARTE, carta, cartaCreatura, costoEvoluzione, nomeTipo, scrittaDanno, testoAttacco } from "../carte/carte.ts";
import { COSTO_RITIRATA } from "../duello/regole.ts";
import { TIPI } from "../motore/tipi.ts";

/**
 * `asset/VALORI.md`: i numeri che il gioco usa davvero, carta per carta. Le carte sono immagini
 * disegnate da chi gioca, numeri compresi (brief delle partite veloci, §5): questo è l'elenco da
 * copiare sulle carte, e quello che dice QUALI ridisegnare quando un numero si tara.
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
 * Puro: riceve il file di prima, l'istante e le immagini, restituisce il testo. L'I/O lo fa
 * `scripts/asset.ts`.
 */

export const FILE_VALORI = "VALORI.md";

/** Quello che conta di una carta per disegnarla: se cambia, la carta va ridisegnata. */
export function valoriDi(id: string): Record<string, unknown> {
  const c = carta(id);
  if (c.genere === "aiuto") return { genere: "aiuto", costo: c.costo, rarita: c.rarita, effetto: c.testo };
  return {
    genere: "creatura",
    tipo: c.tipo,
    stadio: c.stadio,
    leggendaria: c.leggendaria,
    evolveDa: c.evolveDa ?? null,
    costo: c.costo,
    costoEvoluzione: c.evolveDa ? costoEvoluzione(id) : null,
    pv: c.pv,
    attacchi: c.attacchi.map((a) => ({ nome: a.nome, costo: a.costo, danno: scrittaDanno(a), effetto: testoAttacco(a) })),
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
}

const COMMENTO = /<!-- valori ([a-z0-9-]+) ([0-9a-f]{8}) (mai|\d{4}-\d{2}-\d{2}(?:T[0-9:.]+Z)?) -->/g;

/** Le impronte scritte in un `VALORI.md` di prima (vuoto se il file non c'era). */
export function leggiImpronte(testo: string): Map<string, Impronta> {
  const fuori = new Map<string, Impronta>();
  for (const m of testo.matchAll(COMMENTO)) fuori.set(m[1], { impronta: m[2], cambio: m[3] });
  return fuori;
}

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

/** Un file di `asset/carte/` che il gioco usa per una carta. */
export interface FileCarta {
  file: string;
  /** La cromatica (`carte/<id>-cromatico`): non conta per dire se la carta ha un'immagine. */
  cromatica: boolean;
}

/**
 * Le immagini di ogni carta, da `analizza(...).usati` (voce → file che il gioco usa). Si parte da
 * lì e non dalla cartella: un file che il gioco ignora (estensione sbagliata, la cromatica di un
 * aiuto, il secondo di due formati) non va ridisegnato, e un formato che il gioco accetta conta
 * anche se non è un PNG.
 */
export function fileDelleCarte(usati: ReadonlyMap<string, string>): Map<string, FileCarta[]> {
  const fuori = new Map<string, FileCarta[]>();
  for (const [voce, file] of usati) {
    const m = /^carte\/(.+?)(-cromatico)?$/.exec(voce);
    if (!m || !CARTE[m[1]]) continue;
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
  /** Le carte i cui valori sono cambiati rispetto al file di prima. */
  cambiate: string[];
  /** Le immagini salvate prima dell'ultimo cambio dei valori della loro carta (istanti in ms). */
  daRidisegnare: Array<{ id: string; file: string; immagine: number; valori: number }>;
}

const RARITA: Record<string, string> = { comune: "comune", noncomune: "non comune", rara: "rara" };

function righeCarta(id: string): string[] {
  const c = carta(id);
  if (c.genere === "aiuto") {
    return [`Aiuto · ${RARITA[c.rarita]} · costo **${c.costo}**`, "", `> ${c.testo}`];
  }
  const cc = cartaCreatura(id);
  const stadio = cc.stadio === "base" ? (cc.leggendaria ? "Base leggendaria" : "Base") : cc.stadio === "evoluta" ? "Evoluta" : "Suprema";
  const r = [`${stadio} · ${nomeTipo(cc.tipo)} · ${RARITA[cc.rarita]} · costo **${cc.costo}** · PV **${cc.pv}** · ritirata ${COSTO_RITIRATA}`];
  if (cc.evolveDa) r.push("", `Evolve da \`${cc.evolveDa}\`: sopra di lei costa **${costoEvoluzione(id)}** (da sola ${cc.costo}).`);
  r.push("", "| Attacco | Costo | Danno | Effetto |", "|---|---|---|---|");
  for (const a of cc.attacchi) r.push(`| ${a.nome} | ${a.costo} | ${scrittaDanno(a)} | ${a.effetti.length ? testoAttacco(a) : "—"} |`);
  r.push("", `Debolezza: ${nomeTipo(cc.debolezza)} (×2) · Resistenza: ${cc.resistenza ? `${nomeTipo(cc.resistenza)} (−20)` : "nessuna"}`);
  return r;
}

/**
 * Il testo di `VALORI.md`. `prima`: le impronte del file di prima. `adesso`: l'istante del giro
 * (ms), che diventa il cambio delle carte i cui numeri sono diversi. `immagini`: id della carta →
 * i suoi file (vedi `fileDelleCarte`) con l'istante del salvataggio.
 *
 * Una carta senza cambi resta identica, commento compreso: lanciato due volte senza toccare
 * niente, il file non cambia (e lo script non lo riscrive).
 */
export function testoValori(prima: ReadonlyMap<string, Impronta>, adesso: number, immagini: ReadonlyMap<string, ImmagineCarta[]>): EsitoValori {
  const cambiate: string[] = [];
  const daRidisegnare: EsitoValori["daRidisegnare"] = [];
  const corpo: string[] = [];
  const gruppi = [
    ...TIPI.map((t) => ({ titolo: nomeTipo(t), ids: ID_CREATURE_CARTE.filter((id) => cartaCreatura(id).tipo === t) })),
    { titolo: "Aiuti", ids: [...ID_AIUTI] },
  ];
  for (const g of gruppi) {
    corpo.push(`## ${g.titolo}`, "");
    for (const id of g.ids) {
      const ora = impronta(valoriDi(id));
      const vecchia = prima.get(id);
      const cambiata = !!vecchia && vecchia.impronta !== ora;
      if (cambiata) cambiate.push(id);
      const cambio = cambiata ? new Date(adesso).toISOString() : (vecchia?.cambio ?? "mai");
      const quando = istante(cambio);
      const sue = immagini.get(id) ?? [];
      const indietro = quando === null ? [] : sue.filter((im) => im.quando < quando);
      for (const im of indietro) daRidisegnare.push({ id, file: im.file, immagine: im.quando, valori: quando! });
      const segni = [indietro.length ? "✏️ da ridisegnare" : "", sue.some((im) => !im.cromatica) ? "" : "senza immagine"].filter(Boolean);
      corpo.push(
        `### \`${id}\`${segni.length ? ` — ${segni.join(", ")}` : ""}`,
        "",
        ...righeCarta(id),
        "",
        `<!-- valori ${id} ${ora} ${cambio} -->`,
        quando === null ? "<sub>valori di partenza</sub>" : `<sub>valori cambiati il ${leggibile(quando)}</sub>`,
        "",
      );
    }
  }
  const conImmagine = [...ID_CREATURE_CARTE, ...ID_AIUTI].filter((id) => (immagini.get(id) ?? []).some((im) => !im.cromatica)).length;
  const testa = [
    "# I valori delle carte",
    "",
    "> Questo file lo riscrive `npm run asset` ogni volta che lo lanci: le modifiche a mano si perdono.",
    "",
    "I numeri che il gioco usa davvero, carta per carta: sono quelli da scrivere sulle tue carte",
    "(`asset/carte/<id>.png`, 750×1050). Il nome non c'è perché lo decidi tu, in `asset/nomi.txt`.",
    "Quando un numero cambia perché lo si tara, qui la carta prende il giorno e l'ora del cambio, e",
    "se una sua immagine è stata salvata prima finisce nell'elenco «Da ridisegnare» qui sotto.",
    "",
    `Carte con un'immagine: **${conImmagine}** su ${ID_CREATURE_CARTE.length + ID_AIUTI.length}.`,
    "",
    `## Da ridisegnare: ${daRidisegnare.length}`,
    "",
  ];
  if (daRidisegnare.length) {
    for (const d of daRidisegnare) testa.push(`- \`${d.file}\`: i valori sono cambiati il ${leggibile(d.valori)}, l'immagine è del ${leggibile(d.immagine)}.`);
  } else {
    testa.push("Nessuna: ogni immagine è stata salvata dopo l'ultimo cambio dei valori della sua carta.");
  }
  testa.push("");
  return { testo: [...testa, ...corpo].join("\n"), cambiate, daRidisegnare };
}
