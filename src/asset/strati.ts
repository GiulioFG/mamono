/**
 * I LIVELLI DEL 3D di una carta (13/12/2026): la creatura scontornata e le maschere della cornice
 * e della targhetta, ricavati da `scripts/strati.py` e messi in `asset/strati/`. Una carta che non
 * li ha (i tre aiuti-paesaggio, le due carte che nessun modello stacca dal fondo, una carta nuova a
 * cui lo script non è ancora passato) resta piatta:
 * si inclina tutta intera come prima, e nient'altro cambia.
 *
 * La chiave è il NOME DEL FILE della carta senza estensione («Cinerio-aggro-2», «Neris»), non l'id
 * del gioco: lo script lavora sui file, e un file col nome della creatura (`nomiDeiFile`) ha già il
 * suo id risolto da `risorse.ts`, che qui passa il nome (`fileAsset`).
 *
 * Fuori dal catalogo degli asset di proposito: non sono voci che chi gioca sostituisce dall'Officina,
 * sono derivate dal disegno. Se il disegno cambia, si rilancia lo script.
 */

interface VoceStrati {
  /** La cornice (il nome della sua maschera in `asset/strati/maschere/`). */
  cornice: string;
}

/**
 * I file del 3D di una carta, come URL. `fondo` è il disegno senza la creatura (dal 14/12/2026): è
 * lui che arretra, così la creatura non ha più una sua copia sfocata che scivola dall'altra parte.
 */
export interface Strati {
  creatura: string;
  fondo: string;
  cornice: string;
  targa: string;
}

const INDICE = (Object.values(import.meta.glob("/asset/strati/strati.json", { eager: true, import: "default" }))[0] ?? {}) as Record<string, VoceStrati>;
const FILE = import.meta.glob("/asset/strati/**/*.webp", { eager: true, query: "?url", import: "default" }) as Record<string, string>;

/** I livelli della carta disegnata nel file `nome` (senza estensione), o null se non li ha. */
export function stratiDi(nome: string | null): Strati | null {
  if (!nome) return null;
  const v = INDICE[nome];
  if (!v) return null;
  const creatura = FILE[`/asset/strati/${nome}.webp`];
  const fondo = FILE[`/asset/strati/fondi/${nome}.webp`];
  const cornice = FILE[`/asset/strati/maschere/${v.cornice}-cornice.webp`];
  const targa = FILE[`/asset/strati/maschere/${v.cornice}-targa.webp`];
  return creatura && fondo && cornice && targa ? { creatura, fondo, cornice, targa } : null;
}

/** Quante carte hanno i livelli (per l'Archivio e per i test). */
export function quanteConStrati(): number {
  return Object.keys(INDICE).filter((n) => stratiDi(n)).length;
}
