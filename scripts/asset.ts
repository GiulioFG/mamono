/**
 * `npm run asset`: controlla la cartella `asset/` e riscrive `asset/LEGGIMI.md`.
 *
 * - crea le sottocartelle che mancano (con un `.gitkeep`, così git le tiene anche vuote);
 * - dice quante voci hai sostituito, cartella per cartella;
 * - segnala i file che il gioco NON userà (nome sbagliato, maiuscole, cartella sbagliata,
 *   estensione non ammessa) con il nome giusto quando si può indovinare;
 * - crea `asset/CREDITI.md` se manca (e poi non lo tocca più).
 *
 * Gira con Node 24 senza compilare niente (Node toglie da solo i tipi TypeScript). Non cambia mai
 * un file tuo: scrive solo LEGGIMI.md, CREDITI.md (se manca) e i .gitkeep.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { CARTELLE } from "../src/asset/catalogo.ts";
import { CREDITI_VUOTO, analizza, leggimi, riepilogo } from "../src/asset/controllo.ts";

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

function scriviSeCambia(percorso: string, testo: string): boolean {
  if (existsSync(percorso) && readFileSync(percorso, "utf8") === testo) return false;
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

const cambiato = scriviSeCambia(join(RADICE, "LEGGIMI.md"), leggimi(esito));
console.log(`\nasset/LEGGIMI.md ${cambiato ? "aggiornato" : "già aggiornato"}: lì c'è l'elenco completo, con i nomi e le misure.\n`);
