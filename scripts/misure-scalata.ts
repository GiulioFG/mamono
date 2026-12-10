/**
 * `node scripts/misure-scalata.ts [sezione] [run] [veloce] [pieno]`: le soglie della Scalata (brief
 * del gameplay nuovo, §9, l'ultima voce), misurate giocando run intere dall'inizio alla fine.
 *
 * - `sezione`: `semplice` (il default) gioca col giocatore automatico delle soglie, `bravo` con
 *   quello che sceglie bene, `confronto` con tutti e due sugli stessi semi, uno dopo l'altro;
 * - `run`: le run per gruppo di semi (default `RUN_PER_GRUPPO`). I gruppi sono cinque, 0-4, e la
 *   lettura che conta è quella dei cinque insieme, come per il livello 3 (§9);
 * - `veloce`: il livello 3 dei boss gioca coi 100 nodi dei test invece dei 6000 del gioco (sotto,
 *   `veloce`, cosa cambia);
 * - `pieno`: l'album di chi ha già tutte le 41 carte, invece di quello di chi ha appena aperto la
 *   Scalata (`ALBUM_INIZIALE`).
 *
 * Le soglie, per duello e non per run (§9): il giocatore automatico vince almeno 9 duelli normali
 * su 10 dalla seconda isola in poi (quelli della prima si riportano senza soglia), i miniboss fra il
 * 70 e l'85% e i boss fra il 55 e il 75% su tutte le isole insieme; al più un duello su dieci finisce
 * a mazzo vuoto e nessuno va oltre il 12° turno di chi gioca per secondo. Ne viene circa una run su
 * dieci, che si riporta e non è una soglia. Lo script scrive FUORI accanto a una soglia letta
 * insieme che non tiene, come `misure-vie.ts`. Gira con Node 24 senza compilare niente, e non
 * scrive niente.
 */
import { ID_CARTE } from "../src/carte/carte.ts";
import { LIMITI_GIOCO, limitaLivello3 } from "../src/duello/ia3.ts";
import { basiDellAlbum } from "../src/scalata/mazzo.ts";
import type { Ruolo } from "../src/scalata/sfidanti.ts";
import { ALBUM_INIZIALE } from "../test/scalata-aiuto.ts";
import { BRAVO, giocaRun, SEMPLICE, type Giocatore } from "../test/scalata-giocatori.ts";
import { conta, nuovaFine, ULTIMO_TURNO, type Fine } from "../test/vie.ts";

const sezione = process.argv[2] ?? "semplice";
/**
 * Le run di un gruppo di semi, cinque gruppi in tutto. Con 240 (1200 insieme) la lettura insieme ha
 * un margine al 95% di circa 1,8 punti sui duelli normali, 2,3 sui miniboss e 2,8 sui boss, che
 * sono la soglia con meno duelli (uno a run al più, perché ci arriva solo chi passa il miniboss):
 * lo script lo stampa accanto a ogni soglia. Due letture da 1200 su semi diversi si sono scostate
 * di 0,3, 2,4 e 2,7 punti (brief §16, passo B). Un gruppo da solo, invece, oscilla di 10 punti e
 * più sui boss: le righe per gruppo sono per trasparenza, la soglia si legge insieme.
 */
const RUN_PER_GRUPPO = 240;
const run = Number(process.argv[3] ?? RUN_PER_GRUPPO);
const opzioni = process.argv.slice(4);
/**
 * Il livello 3 dei boss col limite di nodi dei test (100, `test/limiti-ia.ts`) invece di quello del
 * gioco (6000): le giocate e la risposta nel primo mondo soltanto. È un altro boss, non lo stesso più
 * in fretta, quindi le letture dei boss non valgono per le soglie: serve per provare una leva prima
 * della misura vera. Le altre soglie quasi non cambiano, perché i boss sono un duello su sette.
 */
const veloce = opzioni.includes("veloce");
if (veloce) limitaLivello3({ ...LIMITI_GIOCO, nodi: 100 });
const ALBUM = opzioni.includes("pieno") ? [...ID_CARTE] : ALBUM_INIZIALE;
const GRUPPI = [0, 1, 2, 3, 4];
const SPOSTA = 100_000;
const RUOLI: Ruolo[] = ["membro", "miniboss", "boss"];
const NOME_RUOLO: Record<Ruolo, string> = { membro: "duelli normali", miniboss: "miniboss", boss: "boss" };
/** Le bande del §9, per ruolo: la minima e la massima quota di duelli vinti. */
const BANDE: Record<Ruolo, [number, number]> = { membro: [0.9, 1], miniboss: [0.7, 0.85], boss: [0.55, 0.75] };
/**
 * Dove si legge la soglia dei duelli normali: le isole 2 e 3 (le chiavi `membro:1` e `membro:2`).
 * Decisione dell'utente del 10/12/2026 (brief §9): la prima isola gioca come nell'avventura ed è
 * il rodaggio del mazzo modesto, che lì vince l'80% circa; il suo valore si stampa, senza FUORI.
 * Miniboss e boss restano letti su tutte le isole insieme.
 */
const NORMALI_CON_SOGLIA = ["membro:1", "membro:2"];

// ── La misura ────────────────────────────────────────────────────────────────────────────────────

interface Conto {
  vinti: number;
  giocati: number;
}

/** Quello che si conta in un gruppo di semi, o nei cinque insieme. */
interface Misura {
  run: number;
  vinte: number;
  /** Per ruolo, e per ruolo e isola (`membro:0`…), i duelli vinti e quelli finiti (pareggi esclusi). */
  duelli: Record<string, Conto>;
  /** Come sono finiti tutti i duelli, pareggi compresi: mazzo vuoto, turni, giri. */
  fine: Fine;
  pareggi: number;
  /** Dove finiscono le run perse: il ruolo e l'isola del duello perso. */
  perse: Record<string, number>;
  /** I millisecondi dei duelli, per ruolo. */
  ms: Record<string, number>;
  /** Cosa porta il giocatore ai duelli con miniboss e boss, per isola (`0`…): la sonda di E3. */
  porta: Record<string, Porta>;
}

/**
 * Le somme di quello che il giocatore ha quando comincia un duello con un miniboss o un boss: i
 * ninnoli, le carte potenziate e le stelle (tutte, anche di carte uscite dal mazzo). Divise per i
 * duelli dicono quanto è cresciuto il mazzo isola per isola, che è quello che fa la curva (brief
 * §16, decisioni E2 ed E3): alla terza isola arrivano solo le run che hanno vinto le prime due.
 */
interface Porta {
  duelli: number;
  ninnoli: number;
  potenziate: number;
  stelle: number;
}

function nuovaMisura(): Misura {
  return { run: 0, vinte: 0, duelli: {}, fine: nuovaFine(), pareggi: 0, perse: {}, ms: {}, porta: {} };
}

function segna(m: Misura, chiave: string, vinto: boolean): void {
  const c = (m.duelli[chiave] ??= { vinti: 0, giocati: 0 });
  c.giocati++;
  if (vinto) c.vinti++;
}

/** Somma `da` in `a`: i cinque gruppi insieme. */
function somma(a: Misura, da: Misura): void {
  a.run += da.run;
  a.vinte += da.vinte;
  a.pareggi += da.pareggi;
  for (const [k, c] of Object.entries(da.duelli)) {
    const x = (a.duelli[k] ??= { vinti: 0, giocati: 0 });
    x.vinti += c.vinti;
    x.giocati += c.giocati;
  }
  for (const k of Object.keys(da.fine) as Array<keyof Fine>) a.fine[k] = k === "turnoMassimo" ? Math.max(a.fine[k], da.fine[k]) : a.fine[k] + da.fine[k];
  for (const [k, v] of Object.entries(da.perse)) a.perse[k] = (a.perse[k] ?? 0) + v;
  for (const [k, v] of Object.entries(da.ms)) a.ms[k] = (a.ms[k] ?? 0) + v;
  for (const [k, p] of Object.entries(da.porta)) {
    const x = (a.porta[k] ??= { duelli: 0, ninnoli: 0, potenziate: 0, stelle: 0 });
    for (const c of Object.keys(p) as Array<keyof Porta>) x[c] += p[c];
  }
}

/**
 * Una run giocata da `g` (`giocaRun` in `test/scalata-giocatori.ts`), contata in `m`: ogni duello
 * per ruolo e per isola, come è finito, quanto è durato, e dove si è persa la run.
 */
function contaRun(m: Misura, g: Giocatore, seme: number, compagno: string): void {
  const r = giocaRun(g, ALBUM, compagno, seme, {
    duello(r, s, ms) {
      const ruolo = r.fase.f === "duello" ? r.fase.sfidante.ruolo : "membro";
      const dove = `${ruolo}:${r.dove.isola}`;
      m.ms[ruolo] = (m.ms[ruolo] ?? 0) + ms;
      if (ruolo !== "membro") {
        const p = (m.porta[r.dove.isola] ??= { duelli: 0, ninnoli: 0, potenziate: 0, stelle: 0 });
        p.duelli++;
        p.ninnoli += r.ninnoli.length;
        p.potenziate += r.potenziate.length;
        p.stelle += Object.values(r.stelle).reduce((a, b) => a + b, 0);
      }
      conta(m.fine, s);
      if (s.vincitore === "pareggio") m.pareggi++;
      else {
        segna(m, ruolo, s.vincitore === 0);
        segna(m, dove, s.vincitore === 0);
        if (s.vincitore === 1) m.perse[dove] = (m.perse[dove] ?? 0) + 1;
      }
    },
  });
  m.run++;
  if (r.fase.f === "fine" && r.fase.vinta) m.vinte++;
}

/**
 * Le run del gruppo di semi `gruppo`: il compagno gira sulle basi dell'album, così ogni base fa
 * da compagno lo stesso numero di volte (con 240 run e 18 basi, 13 o 14 volte a gruppo).
 */
function gruppo(g: Giocatore, n: number, gruppo: number): Misura {
  const m = nuovaMisura();
  const basi = basiDellAlbum(ALBUM);
  for (let k = 0; k < n; k++) contaRun(m, g, 7919 * k + 13 + gruppo * SPOSTA, basi[(k + gruppo) % basi.length]);
  return m;
}

// ── Le letture ───────────────────────────────────────────────────────────────────────────────────

const pct = (x: number) => `${(100 * x).toFixed(1)}%`;
const quota = (c: Conto | undefined) => (c && c.giocati ? c.vinti / c.giocati : NaN);
/** Il margine al 95% di una quota letta su `n` duelli, in punti: due deviazioni della binomiale. */
const margine = (p: number, n: number) => (n ? 200 * Math.sqrt((p * (1 - p)) / n) : NaN);
/**
 * Il margine al 95% della differenza fra due quote lette su duelli diversi, in punti: la curva
 * delle isole (decisioni E2 ed E3, brief §16) vuole che la 2ª e la 3ª isola non superino la 1ª di
 * più di questo. È largo (6–8 punti sulla terza isola) perché alla terza arrivano poche run.
 */
const differenza = (p: number, n: number, q: number, k: number) => 200 * Math.sqrt((p * (1 - p)) / n + (q * (1 - q)) / k);
const breve = (c: Conto | undefined) => (c?.giocati ? `${pct(quota(c))} (${c.vinti}/${c.giocati})` : "-");

/** Le righe di un gruppo: le tre quote, le run vinte, il mazzo vuoto. */
function rigaDelGruppo(n: number, m: Misura): string {
  const normali = `normali isola 1 ${breve(m.duelli["membro:0"])}, isole 2–3 ${breve(insieme(m, NORMALI_CON_SOGLIA))}`;
  const altri = (["miniboss", "boss"] as Ruolo[]).map((r) => `${NOME_RUOLO[r]} ${breve(m.duelli[r])}`).join(", ");
  return `  gruppo ${n}: ${normali}, ${altri}; run vinte ${m.vinte}/${m.run}; mazzo vuoto ${m.fine.mazzoVuoto}/${m.fine.duelli}`;
}

/** I conti di più chiavi sommati: le isole 2 e 3 dei duelli normali. */
function insieme(m: Misura, chiavi: string[]): Conto {
  return chiavi.reduce((t, k) => ({ vinti: t.vinti + (m.duelli[k]?.vinti ?? 0), giocati: t.giocati + (m.duelli[k]?.giocati ?? 0) }), { vinti: 0, giocati: 0 });
}

/** La lettura insieme, con le bande del §9: ritorna false se una soglia non tiene. */
function lettura(m: Misura, tempo: number): boolean {
  let tengono = true;
  console.log(`  insieme (${m.run} run, ${m.fine.duelli} duelli):`);
  for (const r of RUOLI) {
    const perIsola = [0, 1, 2].map((i) => breve(m.duelli[`${r}:${i}`])).join(" / ");
    // I normali: la prima isola si riporta, la soglia si legge sulle isole 2 e 3 (`NORMALI_CON_SOGLIA`).
    if (r === "membro") console.log(`    duelli normali, isola 1: ${breve(m.duelli["membro:0"])} (si riporta, senza soglia); tutte le isole ${breve(m.duelli[r])}`);
    const c = r === "membro" ? insieme(m, NORMALI_CON_SOGLIA) : m.duelli[r];
    const q = quota(c);
    const [min, max] = BANDE[r];
    const fuori = !(q >= min && q <= max);
    if (fuori) tengono = false;
    const banda = max === 1 ? `almeno il ${Math.round(min * 100)}%` : `fra il ${Math.round(min * 100)} e l'${Math.round(max * 100)}%`;
    const nome = r === "membro" ? "duelli normali, isole 2–3" : NOME_RUOLO[r];
    console.log(`    ${nome}: ${breve(c)} ± ${margine(q, c?.giocati ?? 0).toFixed(1)}, il §9 vuole ${banda}${fuori ? " (FUORI)" : ""}; per isola ${perIsola}`);
  }
  for (const r of ["miniboss", "boss"] as Ruolo[]) {
    const uno = m.duelli[`${r}:0`];
    const salti = [1, 2].map((i) => {
      const c = m.duelli[`${r}:${i}`];
      if (!uno?.giocati || !c?.giocati) return `isola ${i + 1} -`;
      const d = 100 * (quota(c) - quota(uno));
      const mm = differenza(quota(uno), uno.giocati, quota(c), c.giocati);
      return `isola ${i + 1} ${d >= 0 ? "+" : ""}${d.toFixed(1)} ± ${mm.toFixed(1)}${d > mm ? " (più facile oltre il rumore)" : ""}`;
    });
    console.log(`    la curva dei ${NOME_RUOLO[r]}, contro la prima isola: ${salti.join(", ")}`);
  }
  const vuoto = m.fine.mazzoVuoto / m.fine.duelli;
  if (vuoto > 0.1 || m.fine.turnoMassimo > ULTIMO_TURNO) tengono = false;
  console.log(`    run vinte: ${m.vinte} su ${m.run} (${pct(m.vinte / m.run)}; il §9 dice «circa una su dieci», e non è una soglia)`);
  console.log(
    `    mazzo vuoto ${m.fine.mazzoVuoto} su ${m.fine.duelli} (${pct(vuoto)})${vuoto > 0.1 ? " (FUORI: più di uno su dieci)" : ""}; ` +
      `il duello più lungo al ${m.fine.turnoMassimo}° turno${m.fine.turnoMassimo > ULTIMO_TURNO ? ` (FUORI: oltre il ${ULTIMO_TURNO}°)` : ""}; ` +
      `durata media ${(m.fine.giri / m.fine.duelli).toFixed(2)} giri (${(m.fine.turni / m.fine.duelli).toFixed(1)} turni); pareggi ${m.pareggi}`,
  );
  const perse = Object.entries(m.perse).sort((a, b) => b[1] - a[1]);
  const media = (c: keyof Porta) => [0, 1, 2].map((i) => (m.porta[i]?.duelli ? (m.porta[i][c] / m.porta[i].duelli).toFixed(1) : "-")).join(" / ");
  console.log(`    cosa porta il giocatore a miniboss e boss, per isola: ninnoli ${media("ninnoli")}; carte potenziate ${media("potenziate")}; stelle ${media("stelle")}`);
  console.log(`    dove finiscono le run perse: ${perse.map(([k, v]) => `${NOME_RUOLO[k.split(":")[0] as Ruolo]} dell'isola ${Number(k.split(":")[1]) + 1} ${v}`).join(", ")}`);
  const ms = RUOLI.map((r) => `${NOME_RUOLO[r]} ${((m.ms[r] ?? 0) / (m.duelli[r]?.giocati || 1)).toFixed(0)} ms`).join(", ");
  console.log(`    tempo ${(tempo / 1000).toFixed(0)} s; un duello, in media: ${ms}`);
  return tengono;
}

/** Il giocatore `g` sui cinque gruppi: le righe per gruppo, poi la lettura insieme. */
function misura(g: Giocatore): Misura {
  const t0 = performance.now();
  console.log(`== La Scalata alla Quota 0, giocatore ${g.nome}: ${run} run per gruppo, livello 3 dei boss ${veloce ? "coi 100 nodi dei test (veloce: i boss non valgono per le soglie)" : "del gioco"}, album ${ALBUM === ALBUM_INIZIALE ? "dei tre mazzi iniziali" : "pieno"} ==`);
  const tutti = nuovaMisura();
  for (const n of GRUPPI) {
    const m = gruppo(g, run, n);
    console.log(rigaDelGruppo(n, m));
    somma(tutti, m);
  }
  console.log(lettura(tutti, performance.now() - t0) ? "  le soglie lette insieme tengono" : "  FUORI: una soglia letta insieme non tiene");
  return tutti;
}

const giocatori = sezione === "semplice" ? [SEMPLICE] : sezione === "bravo" ? [BRAVO] : sezione === "confronto" ? [SEMPLICE, BRAVO] : null;
if (!giocatori) throw new Error(`sezione sconosciuta: ${sezione} (semplice, bravo, confronto)`);
const misure = giocatori.map(misura);
if (misure.length === 2) {
  const [a, b] = misure;
  console.log(`== Quanto fa in più chi sceglie bene, sugli stessi semi ==`);
  console.log(`  duelli normali, isola 1: ${pct(quota(a.duelli["membro:0"]))} → ${pct(quota(b.duelli["membro:0"]))}`);
  console.log(`  duelli normali, isole 2–3: ${pct(quota(insieme(a, NORMALI_CON_SOGLIA)))} → ${pct(quota(insieme(b, NORMALI_CON_SOGLIA)))}`);
  for (const r of ["miniboss", "boss"] as Ruolo[]) console.log(`  ${NOME_RUOLO[r]}: ${pct(quota(a.duelli[r]))} → ${pct(quota(b.duelli[r]))}`);
  console.log(`  run vinte: ${pct(a.vinte / a.run)} → ${pct(b.vinte / b.run)}`);
}
