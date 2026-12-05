import { piuVicino } from "./vicino.ts";

/**
 * I NOMI DELLE CREATURE scelti da te: il file `asset/nomi.txt`, una riga per creatura.
 *
 *     favillo = Brucio
 *
 * Prima dell'uguale l'id, che non cambia mai (è anche il nome del file dell'immagine,
 * `asset/creature/favillo.png`, e quello che c'è nei salvataggi); dopo, il nome che si vede nel
 * gioco. Le righe vuote e quelle che cominciano con `#` non contano. Una riga che manca, o col
 * nome vuoto, lascia il nome del codice.
 *
 * Un file di testo e non un JSON di proposito: lo modifica chi non programma, e un JSON si rompe
 * per una virgola o una virgoletta (e allora non vale più niente). Qui una riga sbagliata si
 * ignora da sola e le altre restano buone.
 *
 * Puro: riceve il testo e restituisce i nomi. Il file lo leggono `dati/nomi-tuoi.ts` (nel
 * gioco, attraverso Vite) e `scripts/asset.ts` (che lo crea e lo controlla).
 */

export const FILE_NOMI = "nomi.txt";

/** Oltre queste lettere il nome, sulle carte piccole (mano e panchina), si vede tagliato. */
export const NOME_LUNGO = 12;

/** I segni che un nome non può contenere (vedi `leggiNomi`). L'apostrofo invece va bene. */
export const VIETATI = /[<>"&{}]/g;

export interface ProblemaNome {
  /** Numero della riga, da 1. */
  riga: number;
  perche: string;
}

export interface NomiLetti {
  /** id → nome scelto (solo le righe valide; può essere uguale al nome del codice). */
  nomi: Map<string, string>;
  problemi: ProblemaNome[];
}

/**
 * Legge il testo di `nomi.txt`. `originali` = id → nome del codice: dice quali id esistono e
 * serve a riconoscere due creature che finiscono per chiamarsi allo stesso modo.
 */
export function leggiNomi(testo: string, originali: ReadonlyMap<string, string>): NomiLetti {
  const nomi = new Map<string, string>();
  const rigaDi = new Map<string, number>();
  const problemi: ProblemaNome[] = [];
  const ids = [...originali.keys()];
  testo
    .replace(/^﻿/, "")
    .split(/\r?\n/)
    .forEach((grezza, k) => {
      const riga = k + 1;
      const r = grezza.trim();
      if (!r || r.startsWith("#")) return;
      const uguale = r.indexOf("=");
      if (uguale < 0) {
        problemi.push({ riga, perche: `manca «=»: si scrive «id = Nome», per esempio «favillo = Brucio»` });
        return;
      }
      const id = r.slice(0, uguale).trim().toLowerCase();
      const nome = r.slice(uguale + 1).trim();
      if (!originali.has(id)) {
        const forse = piuVicino(id, ids);
        problemi.push({ riga, perche: `«${id}» non è una creatura${forse ? `: forse «${forse}»?` : ""} (la parte prima di «=» non si cambia)` });
        return;
      }
      if (!nome) {
        problemi.push({ riga, perche: `il nome di «${id}» è vuoto: resta «${originali.get(id)}»` });
        return;
      }
      // I nomi finiscono dentro l'HTML (titoli, `aria-label="…"`) e nelle battute, dove `{nome}`
      // diventa il nome di chi gioca: questi segni romperebbero la pagina o la frase.
      const vietati = [...new Set(nome.match(VIETATI) ?? [])];
      if (vietati.length) {
        problemi.push({ riga, perche: `«${nome}» contiene ${vietati.map((c) => `«${c}»`).join(" ")}, che nei nomi non si possono usare: resta «${originali.get(id)}»` });
        return;
      }
      if (nomi.has(id)) problemi.push({ riga, perche: `«${id}» compare anche alla riga ${rigaDi.get(id)}: vale questa` });
      if (nome.length > NOME_LUNGO) {
        problemi.push({ riga, perche: `«${nome}» ha ${nome.length} lettere: sulle carte piccole si vedrà tagliato (meglio fino a ${NOME_LUNGO})` });
      }
      nomi.set(id, nome);
      rigaDi.set(id, riga);
    });

  // Due creature con lo stesso nome: nel duello non si capirebbe più chi è chi.
  const chi = new Map<string, string>();
  for (const id of ids) {
    const nome = (nomi.get(id) ?? originali.get(id)!).toLowerCase();
    const altro = chi.get(nome);
    if (altro !== undefined) {
      const qui = rigaDi.get(id) ?? rigaDi.get(altro) ?? 0;
      problemi.push({ riga: qui, perche: `«${altro}» e «${id}» si chiamerebbero tutti e due «${nomi.get(id) ?? originali.get(id)}»` });
    } else chi.set(nome, id);
  }
  problemi.sort((a, b) => a.riga - b.riga);
  return { nomi, problemi };
}

/** Il file come lo crea `npm run asset` la prima volta: tutti i nomi del codice, per tipo. */
export function modelloNomi(gruppi: Array<{ titolo: string; creature: Array<{ id: string; nome: string }> }>): string {
  const r = [
    "# I NOMI DELLE CREATURE",
    "#",
    "# Cambia il nome DOPO l'uguale e salva: il gioco lo usa dappertutto (carte, album, duelli,",
    "# Spedizione). Con «npm run dev» acceso la pagina si ricarica da sola.",
    "#",
    "# Quello PRIMA dell'uguale non si tocca: è il nome del file dell'immagine",
    "# (asset/creature/favillo.png) e quello che c'è nei salvataggi.",
    "#",
    `# Meglio nomi fino a ${NOME_LUNGO} lettere: più lunghi, sulle carte piccole si vedono tagliati.`,
    "# Lettere, spazi e apostrofi vanno bene; < > \" & { } no.",
    "# Per tornare al nome di prima cancella la riga (o rimetti il nome che c'era).",
    "# Le righe che cominciano con # non contano. «npm run asset» controlla che sia tutto a posto.",
  ];
  for (const g of gruppi) {
    r.push("", `# ── ${g.titolo} ──`);
    for (const c of g.creature) r.push(`${c.id} = ${c.nome}`);
  }
  return r.join("\n") + "\n";
}
