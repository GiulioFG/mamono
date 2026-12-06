import { ID_AIUTI, ID_CREATURE_CARTE, carta, cartaCreatura, costoEvoluzione, nomeTipo, scrittaDanno, testoAttacco } from "../carte/carte.ts";
import { COSTO_RITIRATA } from "../duello/regole.ts";
import { TIPI } from "../motore/tipi.ts";

/**
 * `asset/VALORI.md`: i numeri che il gioco usa davvero, carta per carta. Le carte sono immagini
 * disegnate da chi gioca, numeri compresi (brief delle partite veloci, §5): questo è l'elenco da
 * copiare sulle carte, e quello che dice QUALI ridisegnare quando un numero si tara.
 *
 * Come fa a saperlo senza un archivio a parte: in fondo a ogni carta c'è un commento invisibile
 * con l'IMPRONTA dei suoi valori e la data in cui sono cambiati l'ultima volta. A ogni
 * `npm run asset` si rilegge il file di prima (`leggiImpronte`): impronta uguale, data uguale;
 * impronta diversa, data di oggi. Se l'immagine di quella carta in `asset/carte/` è più vecchia
 * di quella data, va ridisegnata. Una carta che il file di prima non conosce (il primo giro, o
 * dopo averlo cancellato) prende la data della sua immagine più vecchia, se ne ha, e se no oggi:
 * di valori mai visti non si può dire che siano cambiati, quindi le immagini che ci sono valgono.
 *
 * Il nome NON fa parte dei valori: lo scrive chi gioca, sulla carta e in `nomi.txt`. I nomi degli
 * attacchi sì, perché li scrive il gioco nei messaggi del duello.
 *
 * Puro: riceve il file di prima, la data e le date delle immagini, restituisce il testo. L'I/O lo
 * fa `scripts/asset.ts`.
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
  /** AAAA-MM-GG: l'ultima volta che i valori sono cambiati. */
  data: string;
}

const COMMENTO = /<!-- valori ([a-z0-9-]+) ([0-9a-f]{8}) (\d{4}-\d{2}-\d{2}) -->/g;

/** Le impronte scritte in un `VALORI.md` di prima (vuoto se il file non c'era). */
export function leggiImpronte(testo: string): Map<string, Impronta> {
  const fuori = new Map<string, Impronta>();
  for (const m of testo.matchAll(COMMENTO)) fuori.set(m[1], { impronta: m[2], data: m[3] });
  return fuori;
}

/** L'immagine di una carta trovata in `asset/carte/`: il file e la data dell'ultima modifica. */
export interface ImmagineCarta {
  file: string;
  /** AAAA-MM-GG */
  data: string;
}

export interface EsitoValori {
  testo: string;
  /** Le carte i cui valori sono cambiati rispetto al file di prima. */
  cambiate: string[];
  /** Le immagini più vecchie dei valori della loro carta. */
  daRidisegnare: Array<{ id: string; file: string; immagine: string; valori: string }>;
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
 * Il testo di `VALORI.md`. `prima`: le impronte del file di prima. `oggi`: AAAA-MM-GG.
 * `immagini`: id della carta → le sue immagini in `asset/carte/` (normale e cromatica).
 */
export function testoValori(prima: ReadonlyMap<string, Impronta>, oggi: string, immagini: ReadonlyMap<string, ImmagineCarta[]>): EsitoValori {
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
      const sue = immagini.get(id) ?? [];
      const primaImmagine = sue.map((im) => im.data).sort()[0];
      const data = !vecchia ? (primaImmagine && primaImmagine < oggi ? primaImmagine : oggi) : vecchia.impronta === ora ? vecchia.data : oggi;
      if (vecchia && vecchia.impronta !== ora) cambiate.push(id);
      const indietro = sue.filter((im) => im.data < data);
      for (const im of indietro) daRidisegnare.push({ id, file: im.file, immagine: im.data, valori: data });
      const segni = [indietro.length ? "✏️ da ridisegnare" : "", sue.length ? "" : "senza immagine"].filter(Boolean);
      corpo.push(`### \`${id}\`${segni.length ? ` — ${segni.join(", ")}` : ""}`, "", ...righeCarta(id), "", `<!-- valori ${id} ${ora} ${data} -->`, `<sub>valori del ${data}</sub>`, "");
    }
  }
  const conImmagine = [...ID_CREATURE_CARTE, ...ID_AIUTI].filter((id) => (immagini.get(id) ?? []).length).length;
  const testa = [
    "# I valori delle carte",
    "",
    "> Questo file lo riscrive `npm run asset` ogni volta che lo lanci: le modifiche a mano si perdono.",
    "",
    "I numeri che il gioco usa davvero, carta per carta: sono quelli da scrivere sulle tue carte",
    "(`asset/carte/<id>.png`, 750×1050). Il nome non c'è perché lo decidi tu, in `asset/nomi.txt`.",
    "Quando un numero cambia perché lo si tara, qui la carta prende la data del cambio, e se la sua",
    "immagine è più vecchia finisce nell'elenco «Da ridisegnare» qui sotto.",
    "",
    `Carte con un'immagine: **${conImmagine}** su ${ID_CREATURE_CARTE.length + ID_AIUTI.length}.`,
    "",
    `## Da ridisegnare: ${daRidisegnare.length}`,
    "",
  ];
  if (daRidisegnare.length) {
    for (const d of daRidisegnare) testa.push(`- \`${d.file}\`: i valori sono del ${d.valori}, l'immagine del ${d.immagine}.`);
  } else {
    testa.push("Nessuna: ogni immagine è più recente dei valori della sua carta (o è dello stesso giorno).");
  }
  testa.push("");
  return { testo: [...testa, ...corpo].join("\n"), cambiate, daRidisegnare };
}
