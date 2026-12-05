/**
 * `npm run asset`: controlla la cartella `asset/` e riscrive `asset/LEGGIMI.md`.
 *
 * - crea le sottocartelle che mancano (con un `.gitkeep`, così git le tiene anche vuote);
 * - dice quante voci hai sostituito, cartella per cartella;
 * - segnala i file che il gioco NON userà (nome sbagliato, maiuscole, cartella sbagliata,
 *   estensione non ammessa) con il nome giusto quando si può indovinare;
 * - crea `asset/CREDITI.md` se manca (e poi non lo tocca più);
 * - crea `asset/nomi.txt` (i nomi delle creature, da cambiare lì) se manca, e lo controlla.
 *
 * Gira con Node 24 senza compilare niente (Node toglie da solo i tipi TypeScript). Non cambia mai
 * un file tuo: scrive solo LEGGIMI.md, CREDITI.md e nomi.txt (se mancano) e i .gitkeep.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { CARTELLE } from "../src/asset/catalogo.ts";
import { CREDITI_VUOTO, analizza, leggimi, riepilogo } from "../src/asset/controllo.ts";
import { FILE_NOMI, leggiNomi, modelloNomi } from "../src/asset/nomi.ts";
import { nomeTipo } from "../src/carte/carte.ts";
import { CREATURE, ID_CREATURE } from "../src/dati/creature.ts";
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

// I nomi delle creature. Qui (con Node) `CREATURE` ha i nomi del codice: sono gli originali.
const fileNomi = join(RADICE, FILE_NOMI);
const nomiCreato = !existsSync(fileNomi);
if (nomiCreato) {
  const gruppi = TIPI.map((t) => ({
    titolo: nomeTipo(t),
    creature: ID_CREATURE.filter((id) => CREATURE[id].tipo === t).map((id) => ({ id, nome: CREATURE[id].nome })),
  }));
  writeFileSync(fileNomi, modelloNomi(gruppi), "utf8");
}
const originali = new Map(ID_CREATURE.map((id) => [id, CREATURE[id].nome]));
const letti = leggiNomi(readFileSync(fileNomi, "utf8"), originali);
const cambiati = new Map([...letti.nomi].filter(([id, nome]) => nome !== originali.get(id)));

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

console.log(`\nNomi delle creature cambiati in asset/${FILE_NOMI}: ${cambiati.size} su ${originali.size}${nomiCreato ? " (file appena creato: i nomi si cambiano lì)" : ""}`);
for (const [id, nome] of cambiati) console.log(`  ${originali.get(id)} → ${nome}`);
for (const p of letti.problemi) console.log(`  ✗ ${FILE_NOMI}, riga ${p.riga}: ${p.perche}.`);

const cambiato = scriviSeCambia(join(RADICE, "LEGGIMI.md"), leggimi(esito, { cambiati, problemi: letti.problemi }));
console.log(`\nasset/LEGGIMI.md ${cambiato ? "aggiornato" : "già aggiornato"}: lì c'è l'elenco completo, con i nomi e le misure.\n`);
