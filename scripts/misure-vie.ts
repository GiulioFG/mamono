/**
 * `node scripts/misure-vie.ts [sezione] [semi] [scala]`: le misure del brief delle vie (§14) più
 * lunghe di quelle che stanno nei test, per vedere se un numero tiene anche con altri semi.
 *
 * - `sezione`: `iniziali`, `vie`, `livelli`, `palestre`, `ruoli`, `eventi`, `soglie` o `tutto` (il
 *   default, che però non comprende `eventi` e `soglie`: costano molto più di tutte le altre);
 * - `semi`: il gruppo di semi, 0 per quelli dei test delle palestre e delle coppie di vie, 1 per
 *   quelli del test dei mazzi iniziali (`test/vie-mazzi.test.ts`); ogni altro numero dà semi nuovi;
 * - `scala`: moltiplica il numero di duelli (1 = quanti ne fanno i test; per `ruoli`, il cui test
 *   gioca una coppia sola, 400 duelli a coppia; per le palestre il doppio del test, vedi
 *   `DUELLI_PALESTRE`).
 *
 * `node scripts/misure-vie.ts soglie [evento] [scala]` è diverso: non prende un gruppo, gira da sé
 * i gruppi 0-4 e legge le due soglie del livello 3 come le legge il §9, sui cinque gruppi insieme
 * (vedi `soglie` più sotto). `evento`: `seme` (il default, l'evento che il seme dà a ogni duello),
 * uno dei quattro (`luna-piena`, `burrasca`, `arsura`, `stelle-cadenti`) o `tutti`, cioè il seme e
 * poi i quattro imposti.
 *
 * I test guardano un gruppo di semi solo, per stare sotto il minuto: questo script serve quando si
 * tara qualcosa, per non scambiare la fortuna di un gruppo di semi per un equilibrio. Le sezioni
 * sono indipendenti: per fare prima si lanciano in cinque finestre. Gira con Node 24 senza
 * compilare niente, come `scripts/asset.ts`, e non scrive niente.
 */
import { AVVERSARI } from "../src/avventura/avversari.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import { mossaIA, preparaIA, turnoIA, type Livello } from "../src/duello/ia.ts";
import { chiTocca, esegui, EVENTI, nomeEvento, nuovoDuello, type Evento, type StatoDuello } from "../src/duello/regole.ts";
import { VIE, conta, duelloConPiani, misuraMazzi, misuraRuoli, misuraVie, nuovaFine, type Fine } from "../test/vie.ts";

const sezione = process.argv[2] ?? "tutto";
const semi = Number(process.argv[3] ?? 0);
const scala = Number(process.argv[4] ?? 1);
const SPOSTA = 100_000;
/**
 * I duelli per mazzo iniziale contro ogni sfidante, a scala 1: 24, il doppio di quelli del test
 * dell'avventura (che resta a 12 per stare sotto il minuto). Con 12 un campione gioca 36 duelli, e
 * la sua percentuale si sposta di circa 7 punti per caso: col livello 3 del passo B della fase 3,
 * con l'istinto a 55, il più duro leggeva il 14% in un gruppo di semi e il 18% con 24, sugli stessi
 * primi semi. Con 24 (72 duelli) il caso pesa circa 5 punti, e la soglia del 15% si legge su
 * quello che i campioni sono, non sulla fortuna di un gruppo.
 */
const DUELLI_PALESTRE = 24;
const pct = (x: number) => `${Math.round(x * 100)}%`;
// Le bande del brief del gameplay nuovo (§9) le segna qui, su qualunque gruppo di semi: nei test
// stanno su un gruppo solo, e dove una misura è sul bordo con un margine più largo. Chi comincia e
// i ruoli vogliono il 40–60%; la durata fra i mazzi iniziali, dalla fase 2, fra 6 e 10 giri.
const fuori = (x: number) => (x < 0.4 || x > 0.6 ? ` (fuori dal 40–60%: ${(x * 100).toFixed(1)}%)` : "");
const giriMedi = (f: Fine) => f.giri / f.duelli;
const giriFuori = (g: number) => (g < 6 || g > 10 ? ` (fuori dai 6–10 giri: ${g.toFixed(2)})` : "");
const comeFinisce = (f: Fine, durata = false) =>
  `  mazzo vuoto ${f.mazzoVuoto} su ${f.duelli} (${pct(f.mazzoVuoto / f.duelli)}), turni medi ${(f.turni / f.duelli).toFixed(1)}, al massimo ${f.turnoMassimo}\n` +
  `  chi comincia vince il ${pct(f.primoVince / f.duelli)}${fuori(f.primoVince / f.duelli)}; giri medi ${giriMedi(f).toFixed(1)}${durata ? giriFuori(giriMedi(f)) : ""}`;
const tutto = sezione === "tutto";

if (tutto || sezione === "iniziali") {
  const n = Math.round(200 * scala);
  const m = misuraMazzi(n, semi * SPOSTA);
  const tot = VIE.reduce((x, v) => x + m.scelte[v], 0);
  console.log(`== Mazzi iniziali fra loro (livello 2, ${2 * n} duelli a coppia; il §14 vuole 35–65%) ==`);
  for (const c of m.coppie) console.log(`  ${c.a} contro ${c.b}: ${pct(c.vinteA / c.duelli)}`);
  console.log(`  vie scelte dall'intelligenza libera (il §14 vuole almeno il 20%): ${VIE.map((v) => `${v} ${pct(m.scelte[v] / tot)}`).join(", ")}`);
  console.log(comeFinisce(m.fine, true));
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

/**
 * Come `duelloConPiani` senza piani né evento imposto, ma col cronometro: mette in `tempi` i
 * millisecondi di ogni turno intero (`turnoIA`) del livello 3, la misura del brief del gameplay
 * nuovo (§7: «un turno sotto il mezzo secondo»). Gli stessi semi danno gli stessi duelli.
 */
function duelloCronometrato(seme: number, mazzi: [string[], string[]], livelli: [Livello, Livello], tempi: number[]): StatoDuello {
  let s = nuovoDuello({ seme, mazzi, nomi: ["A", "B"] });
  s = preparaIA(preparaIA(s, 0, livelli[0]), 1, livelli[1]);
  for (let passi = 0; passi < 400 && s.fase !== "fine"; passi++) {
    const l = chiTocca(s);
    if (s.fase !== "turno") {
      s = esegui(s, l, mossaIA(s, l, livelli[l]));
      continue;
    }
    const t0 = performance.now();
    s = turnoIA(s, l, livelli[l]);
    if (livelli[l] === 3) tempi.push(performance.now() - t0);
  }
  return s;
}

/**
 * Il duello `k` del 3 contro il 2 nel gruppo di semi `gruppo`: stesso mazzo dalle due parti, i lati
 * alternati (chi comincia lo decide la moneta, ma un livello sempre a sinistra si porterebbe dietro
 * i semi di quel lato). True se vince il livello 3. Una funzione sola per `livelli` e `soglie`,
 * così le due sezioni giocano gli stessi duelli.
 */
function vinceIlTre(k: number, gruppo: number, tempi: number[]): boolean {
  const m = MAZZI_INIZIALI[k % 3].carte;
  const sinistra = k % 2 === 0;
  const s = duelloCronometrato(k + 5000 + gruppo * SPOSTA, [m, m], sinistra ? [3, 2] : [2, 3], tempi);
  return s.vincitore === (sinistra ? 0 : 1);
}

/** Medio, 95° percentile e massimo dei turni in `tempi` (che ordina), col FUORI oltre il mezzo secondo. */
function scriviTempi(tempi: number[]): string {
  tempi.sort((x, y) => x - y);
  const ms = (x: number) => `${x.toFixed(1)} ms`;
  const massimo = tempi[tempi.length - 1];
  return `turno del livello 3 (${tempi.length} turni): medio ${ms(tempi.reduce((x, y) => x + y, 0) / tempi.length)}, 95° percentile ${ms(tempi[Math.floor(tempi.length * 0.95)])}, massimo ${ms(massimo)}${massimo > 500 ? " (FUORI: oltre il mezzo secondo)" : ""}`;
}

// Il tempo del livello 3 è di questo PC con lo script da solo: lanciato in cinque finestre
// insieme, i turni durano di più.
if (tutto || sezione === "livelli") {
  const n = Math.round(300 * scala);
  let v32 = 0;
  let v21 = 0;
  const tempi: number[] = [];
  for (let k = 1; k <= n; k++) {
    if (vinceIlTre(k, semi, tempi)) v32++;
    const m = MAZZI_INIZIALI[k % 3].carte;
    const sinistra = k % 2 === 0;
    const b = duelloConPiani(k + 9000 + semi * SPOSTA, [m, m], undefined, undefined, sinistra ? [2, 1] : [1, 2]);
    if (b.vincitore === (sinistra ? 0 : 1)) v21++;
  }
  console.log(`== Livelli (${n} duelli, stesso mazzo) ==\n  2 contro 1: ${pct(v21 / n)}; 3 contro 2: ${pct(v32 / n)}${v32 / n < 0.6 ? " (sotto il 60% in questo gruppo: il §9 legge la soglia sui cinque gruppi insieme)" : ""}`);
  console.log(`  ${scriviTempi(tempi)}`);
}

/**
 * Come il test delle palestre (`test/avventura.test.ts`): ogni mazzo iniziale, giocato dal livello
 * 2 al posto della persona, contro ogni sfidante col suo livello e il suo piano. `scrivi` stampa una
 * riga per sfidante; la sezione `eventi` la rigioca con ogni evento e guarda solo i gruppi.
 */
function palestre(n: number, evento: Evento | null | undefined, scrivi: boolean) {
  const fine = nuovaFine();
  // Per ogni gruppo le medie col nome, per dire chi è il più duro (il test dell'avventura vuole
  // tutti sopra il 15%, e il brief li nomina).
  const gruppi = new Map<string, Array<{ nome: string; media: number }>>();
  for (const a of AVVERSARI) {
    const quote = MAZZI_INIZIALI.map((m, i) => {
      let vinte = 0;
      for (let k = 1; k <= n; k++) {
        const s = duelloConPiani(k * 7 + i + semi * SPOSTA, [m.carte, a.mazzo], [undefined, a.piano], undefined, [2, a.livello], evento);
        if (s.vincitore === 0) vinte++;
        conta(fine, s);
      }
      return vinte / n;
    });
    const media = quote.reduce((x, y) => x + y, 0) / quote.length;
    const gruppo = a.livello === 1 ? "membri" : a.livello === 2 ? "maestri" : "campioni e Nico";
    gruppi.set(gruppo, [...(gruppi.get(gruppo) ?? []), { nome: a.nome, media }]);
    if (scrivi) console.log(`  ${a.nome.padEnd(9)} L${a.livello} ${a.piano.padEnd(8)}${quote.map((q) => pct(q).padStart(5)).join("")}  media ${pct(media)}`);
  }
  const righe = [...gruppi].map(([g, v]) => {
    const duro = v.reduce((x, y) => (y.media < x.media ? y : x));
    const sotto = g === "campioni e Nico" && duro.media <= 0.15 ? " (non sopra il 15% in questo gruppo: il §9 legge la soglia sui cinque gruppi insieme)" : "";
    return `${g}: ${pct(v.reduce((x, y) => x + y.media, 0) / v.length)} (il più duro ${duro.nome}, ${pct(duro.media)})${sotto}`;
  });
  return { righe, fine };
}

if (tutto || sezione === "palestre") {
  const n = Math.round(DUELLI_PALESTRE * scala);
  console.log(`== Palestre (${n} duelli per mazzo iniziale: ${MAZZI_INIZIALI.map((m) => m.id).join(" / ")}) ==`);
  const p = palestre(n, undefined, true);
  for (const r of p.righe) console.log(`  ${r}`);
  console.log(comeFinisce(p.fine));
}

/**
 * Le due soglie del livello 3 lette come le legge il §9 (scelta dell'utente dell'08/12/2026): sui
 * cinque gruppi di semi 0-4 insieme, perché un gruppo solo oscilla di 3-5 punti per caso. Il 3
 * contro il 2 sui 1500 duelli della sezione `livelli` (300 per gruppo) deve stare almeno al 60%; il
 * campione più duro, coi duelli della sezione `palestre` (24 per mazzo iniziale, 72 per campione e
 * gruppo, 360 insieme), sopra il 15% per il giocatore automatico. Stessi semi delle due sezioni,
 * quindi le letture per gruppo, che stampa per trasparenza, sono quelle che danno loro. Il più duro
 * insieme è il campione con meno vittorie sui 360 duelli, non la media dei più duri di ogni gruppo.
 * Tutto in un processo solo: a scala 1 con un evento sono circa 3300 duelli del livello 3.
 */
if (sezione === "soglie") {
  const scelta = process.argv[3] ?? "seme";
  const eventi: Array<Evento | undefined> = scelta === "tutti" ? [undefined, ...EVENTI] : scelta === "seme" ? [undefined] : [scelta as Evento];
  if (eventi.some((e) => e !== undefined && !EVENTI.includes(e))) throw new Error(`evento sconosciuto: ${scelta} (seme, tutti, ${EVENTI.join(", ")})`);
  const GRUPPI = [0, 1, 2, 3, 4];
  const n3 = Math.round(300 * scala);
  const nP = Math.round(DUELLI_PALESTRE * scala);
  const dec = (v: number, n: number) => `${((100 * v) / n).toFixed(1)}`;
  let tengono = true;
  console.log(`== Soglie del livello 3, sui cinque gruppi di semi insieme (§9) ==`);
  const tempi: number[] = [];
  const v3 = GRUPPI.map((g) => {
    let v = 0;
    for (let k = 1; k <= n3; k++) if (vinceIlTre(k, g, tempi)) v++;
    return v;
  });
  const tot3 = v3.reduce((x, y) => x + y, 0);
  const sotto3 = tot3 / (5 * n3) < 0.6;
  if (sotto3) tengono = false;
  console.log(`  3 contro 2, per gruppo: ${v3.map((v) => dec(v, n3)).join(" / ")}; insieme ${dec(tot3, 5 * n3)}% (${tot3} su ${5 * n3})${sotto3 ? " (FUORI: sotto il 60%)" : ""}`);
  console.log(`  ${scriviTempi(tempi)}`);
  const campioni = AVVERSARI.filter((a) => a.livello === 3);
  for (const evento of eventi) {
    const insieme = new Map<string, number>();
    const perGruppo = GRUPPI.map((g) => {
      let duro = { nome: "", vinte: Infinity };
      for (const a of campioni) {
        let vinte = 0;
        MAZZI_INIZIALI.forEach((m, i) => {
          for (let k = 1; k <= nP; k++) {
            const s = duelloConPiani(k * 7 + i + g * SPOSTA, [m.carte, a.mazzo], [undefined, a.piano], undefined, [2, a.livello], evento);
            if (s.vincitore === 0) vinte++;
          }
        });
        insieme.set(a.nome, (insieme.get(a.nome) ?? 0) + vinte);
        if (vinte < duro.vinte) duro = { nome: a.nome, vinte };
      }
      return `${dec(duro.vinte, 3 * nP)} (${duro.nome})`;
    });
    const nI = 5 * 3 * nP;
    const minimo = Math.min(...insieme.values());
    const piuDuri = [...insieme].filter(([, v]) => v === minimo).map(([nome]) => nome);
    const sotto = minimo / nI <= 0.15;
    if (sotto) tengono = false;
    console.log(`  il campione più duro, ${evento ? nomeEvento(evento) : "evento del seme"}: per gruppo ${perGruppo.join(" / ")}; insieme ${piuDuri.join(" e ")} ${dec(minimo, nI)}% (${minimo} su ${nI})${sotto ? " (FUORI: non sopra il 15%)" : ""}`);
  }
  console.log(tengono ? "  le soglie lette insieme tengono" : "  FUORI: una soglia letta insieme non tiene");
}

// I tre ruoli a confronto (brief del gameplay nuovo, §4.2 e §9): ogni mazzo ha le sei basi di un
// ruolo solo, cioè una per tipo, quindi i tipi sono gli stessi dalle due parti e la debolezza non
// sposta niente; più i 14 aiuti dei mazzi iniziali (`mazzoDiRuolo` in `test/vie.ts`). Livello 2
// contro 2, ogni coppia giocata coi lati scambiati. Dal passo B della fase 2 ha la soglia del §9:
// nessun ruolo fuori dal 40–60%. Nei test ce n'è un caso solo (`test/ruoli.test.ts`).
if (tutto || sezione === "ruoli") {
  const n = Math.round(200 * scala);
  const m = misuraRuoli(n, semi * SPOSTA);
  console.log(`== Ruoli fra loro (stessi tipi, livello 2, ${2 * n} duelli a coppia; il §9 vuole 40–60%) ==`);
  for (const c of m.coppie) {
    console.log(`  ${c.a} contro ${c.b}: ${pct(c.vinteA / c.duelli)}${fuori(c.vinteA / c.duelli)} (giri medi ${giriMedi(c.fine).toFixed(1)})`);
  }
  console.log(comeFinisce(m.fine));
}

// Gli eventi (brief del gameplay nuovo, §5 e §9): ogni misura qui sopra rigiocata con l'evento
// imposto a tutti i duelli, uno alla volta, e una volta senza eventi, che è il metro della durata:
// «nessun evento sposta la durata media di più di due giri» si legge contro quella, fra i mazzi
// iniziali. Una riga per misura, coi numeri che il §9 guarda; i fuori-banda li segna come sopra.
// Gli stessi semi per tutti gli eventi, così le differenze sono dell'evento e non del caso.
if (sezione === "eventi") {
  const n = Math.round(200 * scala);
  const nVie = Math.round(60 * scala);
  const nPalestre = Math.round(DUELLI_PALESTRE * scala);
  const banda = (x: number, min: number, max: number) => (x < min || x > max ? ` (FUORI dal ${min * 100}–${max * 100}%)` : "");
  const estremi = (q: number[]) => `${pct(Math.min(...q))}–${pct(Math.max(...q))}`;
  let durataSenza = 0;
  for (const evento of [null, ...EVENTI] as Array<Evento | null>) {
    console.log(`== ${evento ? nomeEvento(evento) : "Senza eventi"} ==`);
    const mz = misuraMazzi(n, semi * SPOSTA, evento);
    const qm = mz.coppie.map((c) => c.vinteA / c.duelli);
    const tot = VIE.reduce((x, v) => x + mz.scelte[v], 0);
    const durata = giriMedi(mz.fine);
    if (!evento) durataSenza = durata;
    const sposta = evento ? `, ${durata - durataSenza >= 0 ? "+" : ""}${(durata - durataSenza).toFixed(2)} senza eventi${Math.abs(durata - durataSenza) > 2 ? " (FUORI: più di due giri)" : ""}` : "";
    console.log(`  mazzi iniziali ${estremi(qm)}${banda(Math.min(...qm), 0.35, 0.65)}${banda(Math.max(...qm), 0.35, 0.65)}; vie scelte ${VIE.map((v) => `${v} ${pct(mz.scelte[v] / tot)}`).join(", ")}`);
    console.log(`  durata fra i mazzi iniziali ${durata.toFixed(2)} giri${giriFuori(durata)}${sposta}`);
    console.log(comeFinisce(mz.fine));
    const vi = misuraVie(nVie, semi * SPOSTA, evento);
    const qv = vi.coppie.map((c) => c.vinteA / c.duelli);
    console.log(`  coppie di vie ${vi.coppie.map((c) => `${c.a}-${c.b} ${pct(c.vinteA / c.duelli)}`).join(", ")}${banda(Math.min(...qv), 0.4, 0.6)}${banda(Math.max(...qv), 0.4, 0.6)}`);
    console.log(comeFinisce(vi.fine));
    const ru = misuraRuoli(n, semi * SPOSTA, undefined, evento);
    const qr = ru.coppie.map((c) => c.vinteA / c.duelli);
    console.log(`  ruoli ${ru.coppie.map((c) => `${c.a}-${c.b} ${pct(c.vinteA / c.duelli)}`).join(", ")}${banda(Math.min(...qr), 0.4, 0.6)}${banda(Math.max(...qr), 0.4, 0.6)}`);
    console.log(comeFinisce(ru.fine));
    const pa = palestre(nPalestre, evento, false);
    console.log(`  palestre: ${pa.righe.join("; ")}`);
    console.log(comeFinisce(pa.fine));
  }
}
