import { TEMI_RISERVATI, type Tema } from "../carte/aspetti.ts";
import { NOME_LUNGO, VIETATI, type ProblemaNome } from "./nomi.ts";
import { piuVicino } from "./vicino.ts";

/**
 * I TEMI degli aspetti alternativi scelti da te: il file `asset/aspetti.txt`.
 *
 *     notturno = Notturno                  ← un tema che hanno TUTTE le creature
 *     favillo/carnevale = Carnevale        ← un aspetto solo di Favillo
 *     tizzone/carnevale = Carnevale        ← …e di Tizzone (stesso id: stesso tema)
 *
 * Ogni tema esiste anche cromatico, da solo. Prima dell'uguale l'id (finisce nel nome del file:
 * `asset/aspetti/favillo-notturno.png`), dopo il nome che si vede nel gioco.
 *
 * Le regole sono quelle di `nomi.txt`: righe vuote e `#` non contano, una riga sbagliata si
 * ignora e le altre restano buone. Un file senza nessun tema vuol dire «solo i cromatici»; un file
 * che MANCA vuol dire i temi predefiniti (`TEMI_PREDEFINITI`).
 *
 * Puro: lo usano `dati/temi-tuoi.ts` (nel gioco) e `scripts/asset.ts` (che lo crea e lo controlla).
 */

export const FILE_ASPETTI = "aspetti.txt";

const ID_TEMA = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export interface TemiLetti {
  temi: Tema[];
  problemi: ProblemaNome[];
}

/** `creature` = gli id delle carte creatura (per gli aspetti di una creatura sola). */
export function leggiTemi(testo: string, creature: readonly string[]): TemiLetti {
  const problemi: ProblemaNome[] = [];
  const perId = new Map<string, Tema & { riga: number }>();
  const tutte = new Set(creature);
  testo
    .replace(/^﻿/, "")
    .split(/\r?\n/)
    .forEach((grezza, k) => {
      const riga = k + 1;
      const r = grezza.trim();
      if (!r || r.startsWith("#")) return;
      const uguale = r.indexOf("=");
      if (uguale < 0) {
        problemi.push({ riga, perche: "manca «=»: si scrive «tema = Nome», per esempio «notturno = Notturno»" });
        return;
      }
      const chiave = r.slice(0, uguale).trim().toLowerCase();
      const nome = r.slice(uguale + 1).trim();
      const [primo, secondo, ...troppo] = chiave.split("/").map((x) => x.trim());
      const soloPer = secondo !== undefined ? primo : null;
      const id = secondo ?? primo;
      if (troppo.length) {
        problemi.push({ riga, perche: `«${chiave}»: al massimo una «/» (creatura/tema)` });
        return;
      }
      if (soloPer !== null && !tutte.has(soloPer)) {
        const forse = piuVicino(soloPer, [...tutte]);
        problemi.push({ riga, perche: `«${soloPer}» non è una creatura${forse ? `: forse «${forse}»?` : ""}` });
        return;
      }
      if (!ID_TEMA.test(id)) {
        problemi.push({ riga, perche: `«${id}» non va bene come id: solo lettere minuscole senza accenti, cifre e trattini (finisce nel nome del file)` });
        return;
      }
      if (TEMI_RISERVATI.has(id)) {
        problemi.push({ riga, perche: `«${id}» non si può usare come tema: ha già un significato` });
        return;
      }
      if (!nome) {
        problemi.push({ riga, perche: `il nome del tema «${id}» è vuoto` });
        return;
      }
      const vietati = [...new Set(nome.match(VIETATI) ?? [])];
      if (vietati.length) {
        problemi.push({ riga, perche: `«${nome}» contiene ${vietati.map((c) => `«${c}»`).join(" ")}, che nei nomi non si possono usare` });
        return;
      }
      if (nome.length > NOME_LUNGO) problemi.push({ riga, perche: `«${nome}» ha ${nome.length} lettere: sulle carte si vedrà tagliato (meglio fino a ${NOME_LUNGO})` });
      const esiste = perId.get(id);
      if (!esiste) {
        perId.set(id, { id, nome, riga, ...(soloPer ? { solo: [soloPer] } : {}) });
        return;
      }
      if (!soloPer || !esiste.solo) {
        // Un tema per tutti e lo stesso id per una creatura sola: vale il primo, l'altro si ignora.
        problemi.push({ riga, perche: `il tema «${id}» c'è già alla riga ${esiste.riga}: questa riga non conta` });
        return;
      }
      if (!esiste.solo.includes(soloPer)) esiste.solo.push(soloPer);
    });
  const temi = [...perId.values()].map(({ riga: _riga, ...t }) => t);
  return { temi, problemi };
}

/** Il file come lo crea `npm run asset` la prima volta. */
export function modelloTemi(temi: readonly Tema[]): string {
  return [
    "# GLI ASPETTI ALTERNATIVI DELLE CREATURE",
    "#",
    "# Un tema per riga: «id = Nome». Ogni creatura ha ogni tema, anche CROMATICO (da solo).",
    "# Le buste li fanno trovare di rado; le probabilità sono in src/avventura/economia.ts.",
    "#",
    "# L'immagine di un aspetto va in asset/aspetti/, con il nome <creatura>-<tema>.png:",
    "#   asset/aspetti/favillo-notturno.png            Favillo Notturno",
    "#   asset/aspetti/favillo-notturno-cromatico.png  …e cromatico",
    "#   asset/aspetti/favillo-cromatico.png           Favillo cromatico (aspetto di base)",
    "# Finché l'immagine manca, il gioco ricolora quella normale con i colori del tema.",
    "#",
    "# Un aspetto solo per una creatura: «favillo/carnevale = Carnevale» (ripeti la riga per",
    "# altre creature con lo stesso tema). L'id va in minuscolo, senza accenti né spazi.",
    "# Togli tutte le righe dei temi e resteranno solo i cromatici. «npm run asset» controlla.",
    "",
    ...temi.map((t) => (t.solo ? t.solo.map((c) => `${c}/${t.id} = ${t.nome}`).join("\n") : `${t.id} = ${t.nome}`)),
    "",
  ].join("\n");
}
