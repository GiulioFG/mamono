/**
 * `npm run asset`: controlla la cartella `asset/` e riscrive `asset/LEGGIMI.md` e `asset/VALORI.md`.
 *
 * - crea le sottocartelle che mancano (con un `.gitkeep`, così git le tiene anche vuote);
 * - dice quante voci hai sostituito, cartella per cartella;
 * - segnala i file che il gioco NON userà (nome sbagliato, maiuscole, cartella sbagliata o di
 *   prima della fase 3, estensione non ammessa) con il nome giusto quando si può indovinare;
 * - crea `asset/CREDITI.md` se manca (e poi non lo tocca più);
 * - crea `asset/nomi.txt` se manca, con una riga vuota per carta, per forma evoluta e per forma
 *   risvegliata, e lo controlla; se c'è già non lo tocca, e le righe che gli mancano le scrive nel
 *   LEGGIMI;
 * - riscrive `asset/VALORI.md`, i numeri da scrivere sulle carte, e dice quali carte vanno
 *   ridisegnate perché i loro numeri sono cambiati dopo l'immagine (vedi `src/asset/valori.ts`):
 *   l'elenco lo stampa qui e lo scrive anche nel LEGGIMI, dove lo cerca chi disegna.
 *
 * Gira con Node 24 senza compilare niente (Node toglie da solo i tipi TypeScript). Non cambia mai
 * un file tuo: scrive solo LEGGIMI.md, VALORI.md e, se mancano, CREDITI.md, nomi.txt e i .gitkeep.
 * La carta vuota di `asset/modelli/` non la disegna (serve un browser): se manca, la si scarica
 * dall'Officina.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { CARTELLE } from "../src/asset/catalogo.ts";
import { CARTELLA_MODELLI, CREDITI_VUOTO, analizza, gruppiDeiNomi, leggimi, riepilogo } from "../src/asset/controllo.ts";
import { FILE_NOMI, leggiNomi, modelloNomi, righeMancanti } from "../src/asset/nomi.ts";
import { FILE_VALORI, fileDelleCarte, leggibile, leggiImpronte, testoValori, type ImmagineCarta } from "../src/asset/valori.ts";
import { ID_CARTE } from "../src/carte/carte.ts";
import { FORME, ID_FORME, ID_RISVEGLIATE, RISVEGLIATE } from "../src/carte/forme.ts";
import { ID_CREATURE } from "../src/dati/creature.ts";

const RADICE = fileURLToPath(new URL("../asset/", import.meta.url));

function elenca(cartella: string, prefisso = ""): string[] {
  const fuori: string[] = [];
  for (const nome of readdirSync(cartella)) {
    const pieno = join(cartella, nome);
    const relativo = prefisso ? `${prefisso}/${nome}` : nome;
    if (statSync(pieno).isDirectory()) fuori.push(...elenca(pieno, relativo));
    else fuori.push(relativo);
  }
  return fuori;
}

/**
 * Riscrive solo se il testo è cambiato. Le fini riga non contano: con `core.autocrlf` git rimette
 * CRLF nella copia di lavoro, il testo generato ha LF, e senza questo il file si riscriveva (e lo
 * script diceva «aggiornato») a ogni giro.
 */
function scriviSeCambia(percorso: string, testo: string): boolean {
  if (existsSync(percorso) && readFileSync(percorso, "utf8").replace(/\r\n/g, "\n") === testo) return false;
  writeFileSync(percorso, testo, "utf8");
  return true;
}

mkdirSync(RADICE, { recursive: true });
const create: string[] = [];
for (const c of CARTELLE) {
  const dir = join(RADICE, c.id);
  if (!existsSync(dir)) {
    mkdirSync(dir);
    create.push(c.id);
  }
  const segnaposto = join(dir, ".gitkeep");
  if (!existsSync(segnaposto)) writeFileSync(segnaposto, "");
}
if (!existsSync(join(RADICE, "CREDITI.md"))) writeFileSync(join(RADICE, "CREDITI.md"), CREDITI_VUOTO, "utf8");

// I nomi: il file nasce con una riga vuota per carta e per forma, ogni base con le sue forme. Se
// c'è già non si tocca mai: è di chi gioca. Le righe che gli mancano vanno nel LEGGIMI.
const fileNomi = join(RADICE, FILE_NOMI);
const nomiCreato = !existsSync(fileNomi);
if (nomiCreato) writeFileSync(fileNomi, modelloNomi(gruppiDeiNomi()), "utf8");
// Anche gli id delle forme sono righe buone: le evolute di prima (fiammardo…) hanno tenuto il loro
// id come forme, e senza questo le righe già scritte in nomi.txt diventerebbero «non è una carta».
// E quelli della Spedizione, che prende i nomi dallo stesso file: 8 sue creature (tizzonante…)
// non sono più carte dal passo A della fase 2, ma la Spedizione le usa ancora. E le risvegliate,
// che una riga loro ce l'hanno dalla fase 4 (`tizzone-risveglio =`).
// Le forme di una creatura possono portare il nome della base (Cinerio è Cinerio in ogni forma).
const lineaDi = (id: string) => (FORME[id] ?? RISVEGLIATE[id])?.linea ?? id;
const letti = leggiNomi(readFileSync(fileNomi, "utf8"), [...ID_CARTE, ...ID_FORME, ...ID_RISVEGLIATE], ID_CREATURE, lineaDi);
const daAggiungere = righeMancanti(gruppiDeiNomi(), letti.righe).reduce((n, g) => n + g.ids.length, 0);

// Coi nomi letti da nomi.txt vale anche il disegno col nome della creatura («Neris.webp»), come nel gioco.
const esito = analizza(elenca(RADICE), (id) => letti.nomi.get(id));
const conti = riepilogo(esito);
const tuoi = conti.reduce((n, c) => n + c.tuoi, 0);
const totale = conti.reduce((n, c) => n + c.totale, 0);

console.log(`\nAsset sostituiti: ${tuoi} su ${totale}\n`);
const largo = Math.max(...conti.map((c) => c.titolo.length));
for (const c of conti) {
  const barra = c.totale ? "█".repeat(Math.round((c.tuoi / c.totale) * 20)).padEnd(20, "·") : "";
  console.log(`  ${c.titolo.padEnd(largo)}  ${barra}  ${String(c.tuoi).padStart(3)} / ${c.totale}`);
}
if (create.length) console.log(`\nCartelle create: ${create.join(", ")}`);

if (esito.problemi.length || esito.doppioni.length) {
  console.log(`\nDa sistemare (${esito.problemi.length + esito.doppioni.length}):`);
  for (const p of esito.problemi) {
    console.log(`  ✗ ${p.percorso}: ${p.perche}.${p.prova ? `\n      → rinominalo in asset/${p.prova}` : ""}`);
  }
  for (const d of esito.doppioni) {
    console.log(`  ! ${d.id}: il gioco usa ${d.usato}, ignora ${d.ignorati.join(", ")}`);
  }
} else if (tuoi) {
  console.log("\nTutti i file hanno il nome giusto: il gioco li usa.");
}

const scritti = (ids: readonly string[]) => ids.filter((id) => letti.nomi.has(id)).length;
console.log(
  `\nNomi scritti in asset/${FILE_NOMI}: ${scritti(ID_CARTE)} su ${ID_CARTE.length} carte, ${scritti(ID_FORME)} su ${ID_FORME.length} forme evolute e ${scritti(ID_RISVEGLIATE)} su ${ID_RISVEGLIATE.length} risvegliate${nomiCreato ? " (file appena creato: una riga per carta e per forma, il nome va dopo l'uguale)" : ""}`,
);
for (const p of letti.problemi) console.log(`  ✗ ${FILE_NOMI}, riga ${p.riga}: ${p.perche}.`);
if (daAggiungere) console.log(`  Righe da aggiungere: ${daAggiungere}. Il file non lo tocco: le trovi in asset/LEGGIMI.md, pronte da copiare.`);
if (letti.sparite.size) console.log(`  Righe di forme che non ci sono più: ${letti.sparite.size}. Il gioco non le usa: puoi cancellarle (sono elencate in asset/LEGGIMI.md).`);

// I valori delle carte, e quali immagini sono state salvate prima che i loro numeri cambiassero.
// Solo i file che il gioco usa davvero (`esito.usati`): uno che ignora non si ridisegna.
const immagini = new Map<string, ImmagineCarta[]>();
for (const [id, file] of fileDelleCarte(esito.usati)) {
  immagini.set(id, file.map((f) => ({ ...f, quando: statSync(join(RADICE, f.file)).mtimeMs })));
}
const fileValori = join(RADICE, FILE_VALORI);
const prima = existsSync(fileValori) ? leggiImpronte(readFileSync(fileValori, "utf8")) : new Map();
// Un commento rovinato (a mano, o da un copia e incolla) non sparisce in silenzio: la voce riparte
// dai valori di partenza, e lo si dice.
const illeggibili = [...prima].filter(([, i]) => i.illeggibile).map(([id]) => id);
if (illeggibili.length) {
  console.warn(`
  Attenzione: in asset/${FILE_VALORI} non si legge l'impronta di ${illeggibili.join(", ")}. Riparte dai valori di partenza: se ha un disegno, controlla tu i suoi numeri.`);
}
const valori = testoValori(prima, Date.now(), immagini);
const valoriCambiato = scriviSeCambia(fileValori, valori.testo);
console.log(`\nasset/${FILE_VALORI} ${valoriCambiato ? "aggiornato" : "già aggiornato"}: i numeri da scrivere sulle carte.`);
if (valori.cambiate.length) console.log(`  Valori cambiati dall'ultima volta: ${valori.cambiate.join(", ")}`);
if (valori.daRidisegnare.length) {
  console.log(`  Da ridisegnare (${valori.daRidisegnare.length}):`);
  for (const d of valori.daRidisegnare) console.log(`    ✏️  ${d.file}: valori cambiati il ${leggibile(d.valori)}, immagine del ${leggibile(d.immagine)}`);
}

if (!existsSync(join(RADICE, CARTELLA_MODELLI, "carta-vuota.png"))) {
  console.log(`\nManca asset/${CARTELLA_MODELLI}/carta-vuota.png: la scarichi dall'Officina (voce di una carta, «Scarica la carta vuota»), che la salva col nome della carta: rinominala carta-vuota.png.`);
}

const cambiato = scriviSeCambia(
  join(RADICE, "LEGGIMI.md"),
  leggimi(esito, { scritti: letti.nomi, problemi: letti.problemi, righe: letti.righe, sparite: letti.sparite }, valori.daRidisegnare),
);
console.log(`\nasset/LEGGIMI.md ${cambiato ? "aggiornato" : "già aggiornato"}: lì c'è l'elenco completo, con i nomi e le misure.\n`);
