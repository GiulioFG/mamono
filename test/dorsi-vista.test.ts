import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/*
 * Il dorso DISEGNATO (`htmlDorso`): le tue carte portano quello che hai scelto, quelle
 * dell'avversario sempre quello di serie. Come in `carte-immagine.test.ts` le immagini vere non
 * contano (`urlAsset` risponde con quelle di `finte`); la partita invece è quella vera di
 * `stato.ts`, perché è da lì che `htmlDorso` legge la scelta.
 */
const finte = vi.hoisted(() => new Map<string, string>());
vi.mock("../src/asset/risorse.ts", async (originale) => ({
  ...(await originale<typeof import("../src/asset/risorse.ts")>()),
  urlAsset: (id: string) => finte.get(id) ?? null,
}));

import { AVVERSARI } from "../src/avventura/avversari.ts";
import { DORSI, DORSO_DI_SERIE, idAssetDorso } from "../src/avventura/dorsi.ts";
import { scegliDorso } from "../src/avventura/obiettivi.ts";
import { nuovaPartita, scegliMazzoIniziale, type Partita } from "../src/avventura/partita.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import { dorsoDi, htmlDorso, htmlDorsoCoperto } from "../src/schermi/carta-vista.ts";
import { htmlPremio } from "../src/schermi/premi-vista.ts";
import { aggiorna, impostaPartita } from "../src/schermi/stato.ts";

/** Una partita con la Seconda traversata fatta: il dorso dei Draghi è aperto. */
function coiDraghi(): Partita {
  const p = scegliMazzoIniziale(nuovaPartita(5), MAZZI_INIZIALI[0].id);
  for (const a of AVVERSARI) p.traversata.vittorie[a.id] = 1;
  return p;
}

beforeEach(() => {
  finte.clear();
  for (const d of DORSI) finte.set(idAssetDorso(d.id), `/finta/${d.id}.webp`);
});
afterEach(() => impostaPartita(null));

describe("il dorso disegnato", () => {
  it("senza partita (il titolo, l'officina) è quello di serie", () => {
    expect(dorsoDi()).toBe(DORSO_DI_SERIE);
    const html = htmlDorso("du-dorso");
    expect(html).toContain('class="carta-dorso du-dorso"');
    expect(html).toContain('data-dorso="sigillo"');
    expect(html).toContain("/finta/sigillo.webp");
  });

  it("le tue carte portano il dorso scelto, quelle dell'avversario sempre quello di serie", () => {
    impostaPartita(coiDraghi());
    expect(htmlDorso()).toContain("/finta/sigillo.webp");
    aggiorna((p) => scegliDorso(p, "draghi"));
    for (const tuo of [htmlDorso(), htmlDorso("du-premio"), htmlDorso("cr-dorso", 0)]) {
      expect(tuo).toContain('data-dorso="draghi"');
      expect(tuo).toContain("/finta/draghi.webp");
      expect(tuo).toContain("Retro della carta: Draghi");
      expect(tuo).not.toContain("sigillo");
    }
    const suo = htmlDorso("du-dorso-mini", 1);
    expect(suo).toContain('data-dorso="sigillo"');
    expect(suo).toContain("/finta/sigillo.webp");
    expect(suo).not.toContain("draghi");
  });

  it("un dorso chiesto per nome è quello, qualunque sia la scelta (lo schermo dei dorsi, i premi)", () => {
    impostaPartita(scegliDorso(coiDraghi(), "draghi"));
    for (const d of DORSI) {
      const html = htmlDorso("dor-dorso", d.id);
      expect(html, d.id).toContain(`data-dorso="${d.id}"`);
      expect(html, d.id).toContain(`/finta/${d.id}.webp`);
    }
  });

  it("una scelta che non vale più torna a quello di serie anche a video", () => {
    // Scritta nel salvataggio ma chiusa: la Corona senza la Scalata vinta.
    impostaPartita({ ...coiDraghi(), dorso: "corona" });
    expect(dorsoDi()).toBe(DORSO_DI_SERIE);
    expect(htmlDorso()).toContain("/finta/sigillo.webp");
    impostaPartita({ ...coiDraghi(), dorso: "arcobaleno" });
    expect(htmlDorso()).toContain('data-dorso="sigillo"');
  });

  it("se il disegno del dorso scelto manca si vede quello di serie, e senza nessuno la stella", () => {
    impostaPartita(scegliDorso(coiDraghi(), "draghi"));
    finte.delete(idAssetDorso("draghi"));
    const html = htmlDorso();
    // Il dorso resta quello scelto (`data-dorso`): cambia solo il disegno che c'è da mostrare.
    expect(html).toContain('data-dorso="draghi"');
    expect(html).toContain("/finta/sigillo.webp");
    finte.clear();
    expect(htmlDorso()).toContain("dorso-stella");
    expect(htmlDorso()).not.toContain("<img");
  });

  it("il premio di un obiettivo dei dorsi mostra quel dorso, col nome per chi non lo vede", () => {
    impostaPartita(coiDraghi());
    const html = htmlPremio({ conchiglie: 300, dorso: "grimorio" });
    expect(html).toContain("/finta/grimorio.webp");
    expect(html).toContain("premio-dorso");
    expect(html).toContain("Dorso «Grimorio»");
    expect(htmlPremio({ conchiglie: 50 })).not.toContain("premio-dorso");
  });

  it("un dorso ancora chiuso è un punto di domanda: il disegno non entra nemmeno nella pagina", () => {
    const coperto = htmlDorsoCoperto("dor-dorso");
    expect(coperto).toContain("dorso-coperto");
    expect(coperto).toContain("dor-dorso");
    expect(coperto).not.toContain("<img");
    expect(coperto).not.toContain("data-dorso");
  });

  it("nel premio di un obiettivo non ancora raggiunto il dorso resta coperto, il nome no", () => {
    impostaPartita(coiDraghi());
    const html = htmlPremio({ conchiglie: 300, dorso: "corona" }, true);
    expect(html).toContain("dorso-coperto");
    expect(html).not.toContain("/finta/corona.webp");
    expect(html).toContain("Dorso «Corona»");
  });
});
