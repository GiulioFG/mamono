/**
 * `node scripts/veste-pixel.ts`: riscrive nei fogli di stile le variabili coi disegni a pixel
 * (il prisma e le scintille della cromatica, le cornici della Maestria, le buste), prendendole da
 * `src/schermi/veste-pixel.ts`, che ne è la sorgente. Va lanciato dopo aver cambiato un disegno:
 * `test/veste-pixel.test.ts` è rosso finché i fogli non sono allineati.
 *
 * Cambia solo il valore di variabili che nel foglio ci sono già (`--nome: url("…");`): se ne manca
 * una lo dice e non la aggiunge, perché DOVE sta una variabile lo decide chi scrive il foglio.
 * `--controlla` non scrive niente ed esce con 1 se c'è qualcosa da riscrivere.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { variabiliVeste } from "../src/schermi/veste-pixel.ts";

const soloControllo = process.argv.includes("--controlla");
const fogli = new Map<string, string>();
const leggi = (foglio: string) => {
  const percorso = new URL(`../src/schermi/${foglio}`, import.meta.url);
  if (!fogli.has(foglio)) fogli.set(foglio, readFileSync(percorso, "utf8"));
  return fogli.get(foglio)!;
};

let cambiate = 0;
let mancanti = 0;
for (const v of variabiliVeste()) {
  const testo = leggi(v.foglio);
  const cerca = new RegExp(`(${v.nome}:\\s*)url\\("[^"]*"\\)`);
  const trovata = cerca.exec(testo);
  if (!trovata) {
    console.log(`MANCA  ${v.foglio}: ${v.nome}`);
    mancanti++;
    continue;
  }
  if (trovata[0] === trovata[1] + v.valore) continue;
  // Una funzione e non una stringa: nel valore non ci sono `$`, ma così non conta.
  fogli.set(v.foglio, testo.replace(cerca, (_, inizio: string) => inizio + v.valore));
  console.log(`${soloControllo ? "DIVERSA" : "scritta"}  ${v.foglio}: ${v.nome}`);
  cambiate++;
}
if (!soloControllo) for (const [foglio, testo] of fogli) writeFileSync(new URL(`../src/schermi/${foglio}`, import.meta.url), testo);
console.log(`${variabiliVeste().length} disegni, ${cambiate} ${soloControllo ? "da riscrivere" : "riscritti"}, ${mancanti} mancanti.`);
process.exit(mancanti || (soloControllo && cambiate) ? 1 : 0);
