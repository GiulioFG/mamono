import { describe, expect, it } from "vitest";
/**
 * Il giro della velocità (13/12/2026, Giulio: «le animazioni lente rovinano il ritmo»). Qui si
 * fissano i tempi scelti, al ritmo normale: mossa dell'avversario 0,35 s, abilità 0,8 s,
 * presentazione del duello circa 1,5 s, strappo della busta e giro di una carta 0,4 s al massimo.
 * Se un numero risale, il test lo dice: è una decisione, non una svista.
 */
import { readFileSync } from "node:fs";
import { DURATA_ABILITA, INTRO, LETTURA_MINIMA, durataAlRitmo, durataVoce } from "../src/schermi/duello-vista.ts";
import { ATTESA_ANTEPRIMA } from "../src/schermi/anteprima.ts";
import { RITMO_DI_RIFERIMENTO, cambiaImpostazioni, ritardoMosse, scalaRitmo } from "../src/schermi/stato.ts";

const busteTs = readFileSync(new URL("../src/schermi/buste.ts", import.meta.url), "utf8");
const costante = (nome: string) => Number(new RegExp(`const ${nome} = (\\d+);`).exec(busteTs)?.[1]);

describe("i tempi del duello al ritmo normale", () => {
  it("l'avversario muove ogni 0,35 s e tutto il duello va a metà del ritmo di riferimento", () => {
    cambiaImpostazioni({ ritmo: "normale" });
    expect(ritardoMosse()).toBe(350);
    expect(scalaRitmo()).toBe(0.5);
    expect(DURATA_ABILITA * scalaRitmo()).toBe(800);
  });

  it("i tre ritmi restano in fila, e il calmo è il normale di prima", () => {
    const ms = (ritmo: "calmo" | "normale" | "svelto") => {
      cambiaImpostazioni({ ritmo });
      return ritardoMosse();
    };
    expect(ms("calmo")).toBe(RITMO_DI_RIFERIMENTO);
    expect(ms("svelto")).toBeLessThan(ms("normale"));
    expect(ms("normale")).toBeLessThan(ms("calmo"));
    cambiaImpostazioni({ ritmo: "normale" });
  });

  it("la presentazione (VS, moneta, la frase del lancio) sta sotto 1,7 s", () => {
    cambiaImpostazioni({ ritmo: "normale" });
    const totale = (INTRO.attesa + INTRO.moneta + INTRO.frase) * scalaRitmo();
    expect(totale).toBeLessThanOrEqual(1700);
  });

  it("il Tramonto e l'evento non scendono sotto il minimo per leggerli, nemmeno con lo svelto", () => {
    cambiaImpostazioni({ ritmo: "svelto" });
    const tramonto = { v: "tramonto", testo: "Tramonto", lato: null } as never;
    const danno = { v: "danno", testo: "Danno", lato: 1, posto: "attiva", quanto: 10 } as never;
    // Senza minimo il Tramonto scenderebbe sotto: il minimo serve davvero.
    expect(durataVoce(tramonto, false) * scalaRitmo()).toBeLessThan(LETTURA_MINIMA);
    expect(durataAlRitmo(tramonto, durataVoce(tramonto, false), scalaRitmo())).toBe(LETTURA_MINIMA);
    // Le altre voci scalano e basta.
    expect(durataAlRitmo(danno, 1000, scalaRitmo())).toBeCloseTo(1000 * scalaRitmo());
    cambiaImpostazioni({ ritmo: "normale" });
  });
});

describe("i tempi delle buste e delle carte", () => {
  it("strappo, giro e suspense stanno sotto 0,4 s", () => {
    expect(costante("STRAPPO_MS")).toBeLessThanOrEqual(400);
    expect(costante("GIRO_MS")).toBeLessThanOrEqual(400);
    expect(costante("SUSPENSE_MS")).toBeLessThanOrEqual(400);
  });

  it("un tocco salta lo strappo: A, B, il palco e la busta stessa", () => {
    expect(busteTs).toMatch(/avanti = \(\) => saltaStrappo\?\.\(\);\s+salta = avanti;/);
    expect(busteTs).toMatch(/if \(aperta\) \{\s+saltaStrappo\?\.\(\);/);
  });

  it("l'anteprima al passaggio del mouse si apre presto, ma non a ogni carta attraversata", () => {
    expect(ATTESA_ANTEPRIMA).toBeLessThanOrEqual(200);
    expect(ATTESA_ANTEPRIMA).toBeGreaterThanOrEqual(150);
  });
});
