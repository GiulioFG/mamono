/**
 * `npm run webp`: fa il WebP di ogni disegno di `asset/` (carte, ritratti, regioni, interfaccia)
 * che non ce l'ha ancora, o che è stato ridisegnato dopo. Accanto all'originale, con lo stesso nome.
 *
 * Gli originali (PNG, JPG, gli SVG che incorniciano un'immagine) NON si toccano e restano fuori da
 * git; nel repo e sul sito vanno i WebP (vedi `src/asset/webp.ts` per il perché e i conti). Quindi:
 * un disegno nuovo in `asset/carte/` → `npm run webp` → si committa il `.webp`.
 *
 * Gira con Node 24 senza compilare niente, come `npm run asset`. Usa sharp (dipendenza di sviluppo).
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { CARTELLE_DISEGNI, QUALITA_WEBP, daConvertire, immagineDentroSvg, type FileDisegno } from "../src/asset/webp.ts";

const RADICE = fileURLToPath(new URL("../asset/", import.meta.url));

function elenca(cartella: string, prefisso: string): FileDisegno[] {
  const fuori: FileDisegno[] = [];
  let nomi: string[];
  try {
    nomi = readdirSync(join(RADICE, cartella));
  } catch {
    return fuori;
  }
  for (const nome of nomi) {
    const relativo = `${prefisso}/${nome}`;
    const pieno = join(RADICE, relativo);
    const s = statSync(pieno);
    if (s.isDirectory()) fuori.push(...elenca(relativo, relativo));
    else fuori.push({ percorso: relativo, modificato: s.mtimeMs });
  }
  return fuori;
}

const file = CARTELLE_DISEGNI.flatMap((c) => elenca(c, c));
const lavoro = daConvertire(file);
if (!lavoro.length) {
  console.log("Niente da fare: ogni disegno ha già il suo WebP aggiornato.");
  process.exit(0);
}

let prima = 0;
let dopo = 0;
const saltati: string[] = [];
for (const { sorgente, destinazione } of lavoro) {
  const pieno = join(RADICE, sorgente);
  let ingresso: Uint8Array | string = pieno;
  if (sorgente.toLowerCase().endsWith(".svg")) {
    const dentro = immagineDentroSvg(readFileSync(pieno, "utf8"));
    // Un SVG disegnato davvero è già leggero e il gioco lo usa così: non c'è niente da convertire.
    if (!dentro) {
      saltati.push(sorgente);
      continue;
    }
    ingresso = dentro;
  }
  const info = await sharp(ingresso).webp({ quality: QUALITA_WEBP, effort: 6 }).toFile(join(RADICE, destinazione));
  prima += statSync(pieno).size;
  dopo += info.size;
  console.log(`  ${sorgente} → ${destinazione}  (${Math.round(info.size / 1024)} KB)`);
}
const mb = (n: number) => (n / 1024 / 1024).toFixed(1);
console.log(`\nFatti ${lavoro.length - saltati.length} WebP: ${mb(prima)} MB → ${mb(dopo)} MB.`);
if (saltati.length) console.log(`Lasciati com'erano (SVG disegnati, non immagini incorniciate): ${saltati.join(", ")}.`);
console.log("Adesso committa i .webp: sono loro che vanno nel repo e sul sito. Gli originali restano qui.");
