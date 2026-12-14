import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { quanteConStrati, stratiDi } from "../src/asset/strati.ts";
import { ID_CARTE, carta } from "../src/carte/carte.ts";

/**
 * Le carte in 3D (13/12/2026): ogni carta disegnata con una cornice leggibile ha quattro livelli in
 * più (creatura scontornata, fondo senza la creatura, maschera della cornice, maschera della
 * targhetta), generati da
 * `scripts/strati.py`. Qui si controlla che l'indice e i file vadano d'accordo, che le carte giuste
 * siano segnate, e che a riposo la carta resti il disegno e basta.
 */
const leggi = (percorso: string) => readFileSync(new URL(percorso, import.meta.url), "utf8");
const indice = JSON.parse(leggi("../asset/strati/strati.json")) as Record<string, { cornice: string }>;

describe("i livelli del 3D", () => {
  it("ogni voce dell'indice ha i suoi quattro file: chi ne perde uno resta piatta, non rotta", () => {
    const voci = Object.keys(indice);
    expect(voci.length).toBeGreaterThanOrEqual(70);
    for (const nome of voci) expect(stratiDi(nome), nome).not.toBeNull();
    expect(quanteConStrati()).toBe(voci.length);
    expect(stratiDi("non-esiste")).toBeNull();
    expect(stratiDi(null)).toBeNull();
  });

  // Nei test i disegni non si caricano (le carte escono provvisorie), quindi il controllo è sui file.
  it("ogni voce è una carta disegnata in asset/carte; piatti solo i paesaggi e le due carte a pezzi", () => {
    for (const nome of Object.keys(indice)) {
      expect(() => readFileSync(new URL(`../asset/carte/${nome}.webp`, import.meta.url), "utf8"), nome).not.toThrow();
    }
    // Dal 14/12/2026 anche gli aiuti hanno il 3D (Giulio: «perché le carte aiuto non hanno il 3d?»),
    // tranne i tre paesaggi senza un oggetto da staccare; e restano piatte le due carte che nessun
    // modello separa dal fondo (`SEMPRE_PIATTE` in scripts/strati.py).
    const aiuti = ID_CARTE.filter((id) => carta(id).genere !== "creatura");
    expect(aiuti.filter((id) => indice[id]).length).toBe(aiuti.length - 3);
    for (const nome of ["nebbia", "sabbia", "vento-nuovo", "Pyralis-utility-1", "Felvar-control-1"]) expect(indice[nome], nome).toBeUndefined();
    for (const nome of ["Auren", "King Morris", "ricordo", "fonte"]) expect(indice[nome], nome).toBeDefined();
    // La carta col file segnato: `carta--strati` e il disegno dentro `carta-fondo`.
    const vista = leggi("../src/schermi/carta-vista.ts");
    expect(vista).toMatch(/strati \? "carta--strati" : ""/);
    expect(vista).toMatch(/<span class="carta-fondo">\$\{disegno\}<\/span>/);
  });

  it("a riposo i livelli sono spenti e combaciano col disegno; si accendono solo inclinata o in scena", () => {
    const gioco = leggi("../src/schermi/gioco.css").replace(/\r\n/g, "\n");
    const corpo = (sel: string) => {
      const i = gioco.indexOf(`\n${sel} {`);
      expect(i, sel).toBeGreaterThanOrEqual(0);
      return gioco.slice(i).split("}")[0];
    };
    expect(corpo(".strati")).toMatch(/opacity: 0;/);
    // E si accendono solo a immagini pronte: prima la carta arretrava sfocata senza la creatura.
    expect(corpo(".carta.inclinata .strati.pronti,\n.carta.in-scena .strati.pronti")).toMatch(/opacity: 1;/);
    expect(leggi("../src/schermi/strati-vista.ts")).toMatch(/box\.classList\.add\("pronti"\)/);
    // Arretra il fondo senza la creatura, non il disegno intero (niente doppione della creatura).
    expect(corpo(".carta.carta--strati:is(.inclinata, .in-scena) .strato-fondo")).toMatch(/translate: calc\(var\(--sx\) \* -/);
    expect(gioco).not.toMatch(/\n\.carta\.carta--strati:is\(\.inclinata, \.in-scena\) \.carta-img \{/);
    // Cornice e targhetta sono il disegno attraverso la maschera, stirata su tutta la carta.
    expect(corpo(".strato-cornice,\n.strato-targa")).toMatch(/\bmask: var\(--maschera\) 0 0 \/ 100% 100% no-repeat;/);
    // Le manopole dell'inclinazione sono registrate: il saluto le anima.
    for (const v of ["--rx", "--ry", "--sx", "--sy", "--px", "--py", "--luce"]) expect(gioco, v).toContain(`@property ${v} {`);
    expect(gioco).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.carta\.in-scena \{\s*animation: none;/);
  });

  it("nessun alone di luce attorno al puntatore: copre il punto in cui si guarda il 3D", () => {
    const gioco = leggi("../src/schermi/gioco.css").replace(/\r\n/g, "\n");
    // L'ultima regola della cromatica inclinata comanda: dentro niente luce centrata sul puntatore.
    const regole = [...gioco.matchAll(/\n\.carta:is\(\.inclinata, \.in-scena\) \.carta-olo::after \{([^}]*)\}/g)];
    expect(regole.length).toBeGreaterThan(0);
    expect(regole.at(-1)![1]).not.toMatch(/var\(--px/);
    expect(gioco).not.toMatch(/\n\.strati::after \{/);
  });

  it("i livelli entrano alla prima inclinazione, col mouse e col giroscopio", () => {
    const inclina = leggi("../src/schermi/inclina.ts");
    expect(inclina.match(/vestiStrati\(el\);\s*\n\s*el\.classList\.add\("inclinata"/g)).toHaveLength(2);
  });
});
