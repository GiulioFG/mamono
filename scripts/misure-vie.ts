/**
 * `node scripts/misure-vie.ts [sezione] [semi] [scala]`: le misure del brief delle vie (§14) più
 * lunghe di quelle che stanno nei test, per vedere se un numero tiene anche con altri semi.
 *
 * - `sezione`: `iniziali`, `vie`, `livelli`, `palestre`, `ruoli` o `tutto` (il default);
 * - `semi`: il gruppo di semi, 0 per quelli dei test delle palestre e delle coppie di vie, 1 per
 *   quelli del test dei mazzi iniziali (`test/vie-mazzi.test.ts`); ogni altro numero dà semi nuovi;
 * - `scala`: moltiplica il numero di duelli (1 = quanti ne fanno i test; per `ruoli`, che un test
 *   non ce l'ha, 400 duelli a coppia).
 *
 * I test guardano un gruppo di semi solo, per stare sotto il minuto: questo script serve quando si
 * tara qualcosa, per non scambiare la fortuna di un gruppo di semi per un equilibrio. Le sezioni
 * sono indipendenti: per fare prima si lanciano in cinque finestre. Gira con Node 24 senza
 * compilare niente, come `scripts/asset.ts`, e non scrive niente.
 */
import { AVVERSARI } from "../src/avventura/avversari.ts";
import { ID_AIUTI, ID_CREATURE_CARTE, cartaCreatura, eBase } from "../src/carte/carte.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import type { Ruolo } from "../src/carte/modello.ts";
import { VIE, conta, duelloConPiani, misuraMazzi, misuraVie, nuovaFine, type Fine } from "../test/vie.ts";

const sezione = process.argv[2] ?? "tutto";
const semi = Number(process.argv[3] ?? 0);
const scala = Number(process.argv[4] ?? 1);
const SPOSTA = 100_000;
const pct = (x: number) => `${Math.round(x * 100)}%`;
// Chi comincia e la durata (brief del gameplay nuovo, §9) si contano sugli stessi duelli: il brief
// vuole chi comincia fra il 40 e il 60%, e dalla fase 2 la durata fra 6 e 10 giri. La banda di chi
// comincia la segna qui: le coppie di vie la tengono larga nel test, perché ci stanno sul bordo.
const fuori = (x: number) => (x < 0.4 || x > 0.6 ? ` (fuori dal 40–60%: ${(x * 100).toFixed(1)}%)` : "");
const comeFinisce = (f: Fine) =>
  `  mazzo vuoto ${f.mazzoVuoto} su ${f.duelli} (${pct(f.mazzoVuoto / f.duelli)}), turni medi ${(f.turni / f.duelli).toFixed(1)}, al massimo ${f.turnoMassimo}\n` +
  `  chi comincia vince il ${pct(f.primoVince / f.duelli)}${fuori(f.primoVince / f.duelli)}; giri medi ${(f.giri / f.duelli).toFixed(1)}`;
const tutto = sezione === "tutto";

if (tutto || sezione === "iniziali") {
  const n = Math.round(200 * scala);
  const m = misuraMazzi(n, semi * SPOSTA);
  const tot = VIE.reduce((x, v) => x + m.scelte[v], 0);
  console.log(`== Mazzi iniziali fra loro (livello 2, ${2 * n} duelli a coppia; il §14 vuole 35–65%) ==`);
  for (const c of m.coppie) console.log(`  ${c.a} contro ${c.b}: ${pct(c.vinteA / c.duelli)}`);
  console.log(`  vie scelte dall'intelligenza libera (il §14 vuole almeno il 20%): ${VIE.map((v) => `${v} ${pct(m.scelte[v] / tot)}`).join(", ")}`);
  console.log(comeFinisce(m.fine));
}

if (tutto || sezione === "vie") {
  const n = Math.round(60 * scala);
  const m = misuraVie(n, semi * SPOSTA);
  console.log(`== Coppie di vie (stesso mazzo, via fissa, ${6 * n} duelli a coppia; il §14 vuole 40–60%) ==`);
  for (const c of m.coppie) {
    console.log(`  ${c.a} contro ${c.b}: ${pct(c.vinteA / c.duelli)} (${Object.entries(c.perMazzo).map(([id, q]) => `${id} ${pct(q)}`).join(", ")})`);
  }
  console.log(comeFinisce(m.fine));
}

// Stesso mazzo dalle due parti, i lati alternati: chi comincia lo decide la moneta, ma un livello
// sempre a sinistra si porterebbe dietro i semi di quel lato.
if (tutto || sezione === "livelli") {
  const n = Math.round(300 * scala);
  let v32 = 0;
  let v21 = 0;
  for (let k = 1; k <= n; k++) {
    const m = MAZZI_INIZIALI[k % 3].carte;
    const sinistra = k % 2 === 0;
    const a = duelloConPiani(k + 5000 + semi * SPOSTA, [m, m], undefined, undefined, sinistra ? [3, 2] : [2, 3]);
    if (a.vincitore === (sinistra ? 0 : 1)) v32++;
    const b = duelloConPiani(k + 9000 + semi * SPOSTA, [m, m], undefined, undefined, sinistra ? [2, 1] : [1, 2]);
    if (b.vincitore === (sinistra ? 0 : 1)) v21++;
  }
  console.log(`== Livelli (${n} duelli, stesso mazzo) ==\n  2 contro 1: ${pct(v21 / n)}; 3 contro 2: ${pct(v32 / n)}`);
}

// Come il test delle palestre (`test/avventura.test.ts`): ogni mazzo iniziale, giocato dal livello
// 2 al posto della persona, contro ogni sfidante col suo livello e il suo piano.
if (tutto || sezione === "palestre") {
  const n = Math.round(12 * scala);
  const fine = nuovaFine();
  const gruppi = new Map<string, number[]>();
  console.log(`== Palestre (${n} duelli per mazzo iniziale: ${MAZZI_INIZIALI.map((m) => m.id).join(" / ")}) ==`);
  for (const a of AVVERSARI) {
    const quote = MAZZI_INIZIALI.map((m, i) => {
      let vinte = 0;
      for (let k = 1; k <= n; k++) {
        const s = duelloConPiani(k * 7 + i + semi * SPOSTA, [m.carte, a.mazzo], [undefined, a.piano], undefined, [2, a.livello]);
        if (s.vincitore === 0) vinte++;
        conta(fine, s);
      }
      return vinte / n;
    });
    const media = quote.reduce((x, y) => x + y, 0) / quote.length;
    const gruppo = a.livello === 1 ? "membri" : a.livello === 2 ? "maestri" : "campioni e Nico";
    gruppi.set(gruppo, [...(gruppi.get(gruppo) ?? []), media]);
    console.log(`  ${a.nome.padEnd(9)} L${a.livello} ${a.piano.padEnd(8)}${quote.map((q) => pct(q).padStart(5)).join("")}  media ${pct(media)}`);
  }
  for (const [g, v] of gruppi) console.log(`  ${g}: ${pct(v.reduce((x, y) => x + y, 0) / v.length)} (il più duro ${pct(Math.min(...v))})`);
  console.log(comeFinisce(fine));
}

// I tre ruoli a confronto (brief del gameplay nuovo, §4.2), senza soglia: ogni mazzo ha le sei basi
// di un ruolo solo, cioè una per tipo, quindi i tipi sono gli stessi dalle due parti e la
// debolezza non sposta niente; più i 14 aiuti dei mazzi iniziali. Livello 2 contro 2, ogni coppia
// giocata coi lati scambiati. I semi sono quelli della misura dell'08/12/2026 fatta prima di
// toccare le regole: cambiarli rende i numeri del brief (§13) non più confrontabili.
if (tutto || sezione === "ruoli") {
  const n = Math.round(200 * scala);
  const aiuti = MAZZI_INIZIALI[0].carte.filter((id) => ID_AIUTI.includes(id));
  const ruoli: Ruolo[] = ["due-evoluzioni", "una-evoluzione", "solo-base"];
  const mazzo = (r: Ruolo) => [...ID_CREATURE_CARTE.filter((id) => eBase(id) && cartaCreatura(id).ruolo === r), ...aiuti];
  const fine = nuovaFine();
  console.log(`== Ruoli fra loro (stessi tipi, livello 2, ${2 * n} duelli a coppia; nessuna soglia) ==`);
  for (let i = 0; i < 3; i++) {
    for (let j = i + 1; j < 3; j++) {
      let vinte = 0;
      const f = nuovaFine();
      for (const [x, y] of [[i, j], [j, i]]) {
        for (let k = 1; k <= n; k++) {
          const s = duelloConPiani(k * 17 + x * 5 + y + 77 + semi * SPOSTA, [mazzo(ruoli[x]), mazzo(ruoli[y])]);
          if (s.vincitore === (x === i ? 0 : 1)) vinte++;
          conta(f, s);
          conta(fine, s);
        }
      }
      console.log(`  ${ruoli[i]} contro ${ruoli[j]}: ${pct(vinte / (2 * n))} (giri medi ${(f.giri / f.duelli).toFixed(1)})`);
    }
  }
  console.log(comeFinisce(fine));
}
