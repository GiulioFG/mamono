/**
 * `npm run asset`: controlla la cartella `asset/` e riscrive `asset/LEGGIMI.md` e `asset/VALORI.md`.
 *
 * - crea le sottocartelle che mancano (con un `.gitkeep`, così git le tiene anche vuote);
 * - dice quante voci hai sostituito, cartella per cartella;
 * - segnala i file che il gioco NON userà (nome sbagliato, maiuscole, cartella sbagliata o di
 *   prima della fase 3, estensione non ammessa) con il nome giusto quando si può indovinare;
 * - crea `asset/CREDITI.md` se manca (e poi non lo tocca più);
 * - crea `asset/nomi.txt` se manca, con una riga vuota per carta, e lo controlla;
 * - riscrive `asset/VALORI.md`, i numeri da scrivere sulle carte, e dice quali carte vanno
 *   ridisegnate perché i loro numeri sono cambiati dopo l'immagine (vedi `src/asset/valori.ts`).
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
import { CARTELLA_MODELLI, CREDITI_VUOTO, analizza, leggimi, riepilogo } from "../src/asset/controllo.ts";
import { FILE_NOMI, leggiNomi, modelloNomi } from "../src/asset/nomi.ts";
import { FILE_VALORI, fileDelleCarte, leggibile, leggiImpronte, testoValori, type ImmagineCarta } from "../src/asset/valori.ts";
import { CARTE, ID_AIUTI, ID_CARTE, ID_CREATURE_CARTE, cartaCreatura, nomeTipo } from "../src/carte/carte.ts";
import { ID_FORME } from "../src/carte/forme.ts";
import { TIPI } from "../src/motore/tipi.ts";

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

// I nomi delle carte: il file nasce con una riga vuota per carta, raggruppate come nell'album.
const fileNomi = join(RADICE, FILE_NOMI);
const nomiCreato = !existsSync(fileNomi);
if (nomiCreato) {
  const gruppi = [
    ...TIPI.map((t) => ({ titolo: nomeTipo(t), ids: ID_CREATURE_CARTE.filter((id) => cartaCreatura(id).tipo === t) })),
    { titolo: "Aiuti", ids: ID_AIUTI },
  ];
  writeFileSync(fileNomi, modelloNomi(gruppi), "utf8");
}
// Anche gli id delle forme sono righe buone: le evolute di prima (fiammardo…) hanno tenuto il loro
// id come forme, e senza questo le righe già scritte in nomi.txt diventerebbero «non è una carta».
// I conti e il LEGGIMI restano sulle carte: le forme ci entrano col passo degli asset.
const letti = leggiNomi(readFileSync(fileNomi, "utf8"), [...ID_CARTE, ...ID_FORME]);
const nomiCarte = new Map([...letti.nomi].filter(([id]) => Object.hasOwn(CARTE, id)));

const esito = analizza(elenca(RADICE));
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

console.log(`\nNomi scritti in asset/${FILE_NOMI}: ${nomiCarte.size} su ${ID_CARTE.length}${nomiCreato ? " (file appena creato: una riga per carta, il nome va dopo l'uguale)" : ""}`);
for (const p of letti.problemi) console.log(`  ✗ ${FILE_NOMI}, riga ${p.riga}: ${p.perche}.`);

// I valori delle carte, e quali immagini sono state salvate prima che i loro numeri cambiassero.
// Solo i file che il gioco usa davvero (`esito.usati`): uno che ignora non si ridisegna.
const immagini = new Map<string, ImmagineCarta[]>();
for (const [id, file] of fileDelleCarte(esito.usati)) {
  immagini.set(id, file.map((f) => ({ ...f, quando: statSync(join(RADICE, f.file)).mtimeMs })));
}
const fileValori = join(RADICE, FILE_VALORI);
const prima = existsSync(fileValori) ? leggiImpronte(readFileSync(fileValori, "utf8")) : new Map();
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

const cambiato = scriviSeCambia(join(RADICE, "LEGGIMI.md"), leggimi(esito, { scritti: nomiCarte, problemi: letti.problemi }));
console.log(`\nasset/LEGGIMI.md ${cambiato ? "aggiornato" : "già aggiornato"}: lì c'è l'elenco completo, con i nomi e le misure.\n`);
