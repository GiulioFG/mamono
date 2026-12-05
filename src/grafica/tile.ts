import { immagine } from "../asset/risorse.ts";
import { Griglia, INCHIOSTRO, caso, chiaro, scuro } from "./sprite.ts";
import { TILE_PER_ID } from "./tile-elenco.ts";

/**
 * Il disegno di ripiego delle tessere: pixel art 16×16 fatta dal codice, una funzione per
 * tessera. Chi mette un file in `asset/tile/<id>.png` la sostituisce (`disegnaTile` sceglie).
 *
 * Due famiglie:
 * - PIENE (pavimenti, muri, acqua, lava, scaffali, macchine): coprono tutto il riquadro e i bordi
 *   combaciano con se stessi, perché si affiancano a perdita d'occhio;
 * - OGGETTI (alberi, vasi, barili, statue…): hanno lo sfondo trasparente e un contorno. Chi
 *   disegna la stanza ci mette sotto il pavimento giusto (vedi `tileTrasparente`), così lo
 *   stesso vaso sta bene sul legno della Biblioteca e sull'erba della Serra.
 *
 * Acqua, lava, forgia, terminale, ingranaggi e lanterna sono animati: `fotogramma` è un contatore
 * che avanza da solo (chi disegna lo ricava dal tempo) e ogni tessera lo riporta al suo giro.
 * Un file in asset/ largo N volte quanto è alto vale come N fotogrammi affiancati.
 */
export const LATO_TILE = 16;

type Disegno = (g: Griglia, f: number) => void;

interface Ricetta {
  disegna: Disegno;
  /** Quanti fotogrammi ha l'animazione (1 = ferma). */
  fotogrammi?: number;
  /** Sfondo trasparente: va disegnata sopra un pavimento. */
  trasparente?: boolean;
}

const L = LATO_TILE;

// ── Pavimenti ──────────────────────────────────────────────────────────────────────────────

function legno(g: Griglia): void {
  const base = "#b47c48";
  const luce = "#c8915a";
  const giunto = "#84562f";
  g.rett(0, 0, L, L, base);
  // Quattro assi alte 4 pixel, con le giunture sfalsate come in un parquet vero.
  const giunture = [5, 13, 2, 9];
  giunture.forEach((gx, i) => {
    const y = i * 4;
    g.rett(0, y, L, 1, luce);
    g.rett(0, y + 3, L, 1, giunto);
    g.rett(gx, y, 1, 3, giunto);
    for (let k = 0; k < 3; k++) {
      const x = Math.floor(caso(i, k, 3) * L);
      if (Math.abs(x - gx) > 1) g.px(x, y + 1 + (k % 2), "#a46d3d");
    }
  });
}

function lastricato(g: Griglia): void {
  const base = "#8f8b98";
  g.rett(0, 0, L, L, base);
  // Mattonelle 8×8, la seconda fila sfalsata di metà: ogni bordo combacia con la tessera accanto.
  for (let fila = 0; fila < 2; fila++) {
    const sfasa = fila * 4;
    for (let b = 0; b < 2; b++) {
      const x0 = b * 8 + sfasa;
      const y0 = fila * 8;
      for (let i = 0; i < 8; i++) {
        g.pxGiro(x0 + i, y0, "#a8a4b2");
        g.pxGiro(x0 + i, y0 + 7, "#6a6676");
      }
      for (let j = 0; j < 8; j++) {
        g.pxGiro(x0, y0 + j, "#a8a4b2");
        g.pxGiro(x0 + 7, y0 + j, "#6a6676");
      }
      g.pxGiro(x0 + 2 + Math.floor(caso(fila, b, 5) * 4), y0 + 2 + Math.floor(caso(b, fila, 6) * 4), "#7e7a88");
    }
  }
}

function tappeto(g: Griglia): void {
  for (let y = 0; y < L; y++) {
    for (let x = 0; x < L; x++) {
      const d = (x + y) % 8;
      const e = (x - y + 16) % 8;
      let c = "#9c2f3c";
      if (d === 0 || e === 0) c = "#c27a34";
      else if (d === 4 && e === 4) c = "#ecc85a";
      else if (d === 1 || e === 1) c = "#86263a";
      g.px(x, y, c);
    }
  }
}

function erba(g: Griglia, semi = 0): void {
  g.rett(0, 0, L, L, "#5aad4e");
  for (let i = 0; i < 14; i++) {
    const x = Math.floor(caso(i, 1, semi) * L);
    const y = Math.floor(caso(i, 2, semi) * L);
    g.pxGiro(x, y, "#3f8a3c");
    g.pxGiro(x + 1, y - 1, "#3f8a3c");
    if (i % 3 === 0) g.pxGiro(x + 2, y, "#7cc866");
  }
}

function fiori(g: Griglia): void {
  erba(g, 9);
  const petali = ["#f4f0f0", "#f28ab2", "#c8a0f0"];
  [
    [3, 4],
    [11, 6],
    [6, 12],
    [13, 13],
  ].forEach(([x, y], i) => {
    const p = petali[i % petali.length];
    g.px(x - 1, y, p).px(x + 1, y, p).px(x, y - 1, p).px(x, y + 1, p);
    g.px(x, y, "#f8d848");
  });
}

function sabbia(g: Griglia): void {
  g.rett(0, 0, L, L, "#e4cc8a");
  for (let i = 0; i < 22; i++) {
    const x = Math.floor(caso(i, 7) * L);
    const y = Math.floor(caso(i, 8) * L);
    g.px(x, y, i % 2 ? "#cdb06c" : "#f2dea6");
  }
  g.px(11, 11, "#f6e8d0").px(12, 11, "#f6e8d0").px(11, 12, "#d8b8a0");
}

function sentiero(g: Griglia): void {
  g.rett(0, 0, L, L, "#c39a68");
  for (let i = 0; i < 16; i++) {
    const x = Math.floor(caso(i, 11) * L);
    const y = Math.floor(caso(i, 12) * L);
    if (i % 2) g.pxGiro(x, y, "#a17a4e").pxGiro(x + 1, y, "#a17a4e");
    else g.pxGiro(x, y, "#d8b688");
  }
}

function pontile(g: Griglia): void {
  for (let y = 0; y < L; y++) {
    const r = y % 4;
    g.rett(0, y, L, 1, r === 3 ? "#2c3a5a" : r === 0 ? "#c99660" : "#a87444");
  }
  for (let k = 0; k < 4; k++) {
    g.px(2, k * 4 + 1, "#5a4030").px(13, k * 4 + 1, "#5a4030");
    g.px(Math.floor(5 + caso(k, 2, 4) * 6), k * 4 + 2, "#96663a");
  }
}

function metallo(g: Griglia): void {
  g.rett(0, 0, L, L, "#b8743c");
  for (const [x0, y0] of [
    [0, 0],
    [8, 0],
    [0, 8],
    [8, 8],
  ]) {
    g.rett(x0, y0, 8, 1, "#d8924e").rett(x0, y0, 1, 8, "#d8924e");
    g.rett(x0, y0 + 7, 8, 1, "#8a5228").rett(x0 + 7, y0, 1, 8, "#8a5228");
    g.px(x0 + 2, y0 + 2, "#f0b878").px(x0 + 5, y0 + 2, "#f0b878").px(x0 + 2, y0 + 5, "#f0b878").px(x0 + 5, y0 + 5, "#f0b878");
  }
}

function scala(g: Griglia): void {
  g.rett(0, 0, L, L, "#a89888");
  for (let k = 0; k < 4; k++) {
    g.rett(0, k * 4, L, 1, "#cfc2b0");
    g.rett(0, k * 4 + 3, L, 1, "#6e6052");
  }
  g.rett(0, 0, 1, L, "#5a4e44").rett(L - 1, 0, 1, L, "#5a4e44");
}

function porta(g: Griglia): void {
  // Una soglia vista dall'alto: stipiti scuri ai lati, lo zerbino con la freccia che dice «esci».
  g.rett(0, 0, L, L, "#d9c49a");
  g.rett(0, 0, 2, L, "#5a3a22").rett(L - 2, 0, 2, L, "#5a3a22");
  g.rett(3, 2, 10, 12, "#5a2418");
  g.rett(4, 3, 8, 10, "#8a3a2a");
  for (const y of [5, 8, 11]) g.rett(4, y, 8, 1, "#a8503a");
  const freccia = "#f4ecd6";
  g.rett(5, 6, 6, 1, freccia).rett(6, 7, 4, 1, freccia).rett(7, 8, 2, 1, freccia);
}

// ── Muri ───────────────────────────────────────────────────────────────────────────────────

function facciaMuro(g: Griglia): void {
  g.rett(0, 0, L, L, "#d9c7a5");
  g.rett(0, 0, L, 1, "#a8967a");
  for (let i = 0; i < 6; i++) g.px(Math.floor(caso(i, 21) * L), 2 + Math.floor(caso(i, 22) * 7), "#cbb894");
  // Lo zoccolo di legno in basso: fa capire dove il muro tocca il pavimento.
  g.rett(0, 10, L, 1, "#6e4a2c");
  g.rett(0, 11, L, 1, "#b4844f");
  g.rett(0, 12, L, 4, "#9a6e46");
  g.rett(3, 12, 1, 4, "#7e5634").rett(11, 12, 1, 4, "#7e5634");
}

function cimaMuro(g: Griglia): void {
  g.rett(0, 0, L, L, "#3d3552");
  for (let fila = 0; fila < 4; fila++) {
    const sfasa = fila % 2 ? 4 : 0;
    g.rett(0, fila * 4 + 3, L, 1, "#2f2942");
    for (let b = 0; b < 2; b++) {
      g.pxGiro(b * 8 + sfasa, fila * 4, "#2f2942").pxGiro(b * 8 + sfasa, fila * 4 + 1, "#2f2942").pxGiro(b * 8 + sfasa, fila * 4 + 2, "#2f2942");
      g.pxGiro(b * 8 + sfasa + 1, fila * 4, "#4a4164");
    }
  }
}

function finestra(g: Griglia): void {
  facciaMuro(g);
  g.rett(3, 1, 10, 9, "#6e4a2c");
  g.rett(4, 2, 8, 7, "#8fd3f2");
  g.rett(4, 6, 8, 3, "#74c0e6");
  g.px(5, 3, "#e4f8ff").px(6, 3, "#e4f8ff").px(5, 4, "#e4f8ff");
  g.rett(8, 2, 1, 7, "#6e4a2c").rett(4, 5, 8, 1, "#6e4a2c");
  g.rett(2, 10, 12, 1, "#c8a070");
}

// ── Acqua e lava (animate) ─────────────────────────────────────────────────────────────────

function acqua(g: Griglia, f: number): void {
  g.rett(0, 0, L, L, "#3b77c6");
  for (let i = 0; i < 6; i++) g.pxGiro(Math.floor(caso(i, 31) * L), Math.floor(caso(i, 32) * L), "#2f63aa");
  // Creste che scorrono verso destra: 8 fotogrammi da 2 pixel fanno il giro dei 16 della tessera.
  const creste: Array<[number, number]> = [
    [1, 2],
    [9, 5],
    [4, 9],
    [12, 12],
    [6, 14],
  ];
  creste.forEach(([x, y], i) => {
    const sx = x + f * 2 + (i % 2);
    for (let k = 0; k < 3; k++) g.pxGiro(sx + k, y, "#6ea8ea");
    g.pxGiro(sx + 1, y - 1, "#a6d0f6");
  });
}

function lava(g: Griglia, f: number): void {
  g.rett(0, 0, L, L, "#d8461c");
  // La crosta resta ferma, le vene e le bolle si accendono a turno.
  for (const [x, y, r] of [
    [3, 3, 2.2],
    [12, 9, 2.6],
    [6, 13, 1.8],
  ]) {
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -3; dx <= 3; dx++) if (dx * dx + dy * dy <= r * r) g.pxGiro(x + dx, y + dy, "#8a2a14");
  }
  for (let i = 0; i < 10; i++) {
    const x = Math.floor(caso(i, 41) * L);
    const y = Math.floor(caso(i, 42) * L);
    const acceso = (i + f) % 3 === 0;
    g.pxGiro(x, y, acceso ? "#fff090" : "#ffa030");
    if (acceso) g.pxGiro(x + 1, y, "#ffa030");
  }
}

// ── Oggetti (sfondo trasparente, contorno) ─────────────────────────────────────────────────

function albero(g: Griglia): void {
  g.rett(7, 12, 2, 4, "#6a4528");
  g.ellisse(8, 7, 7.2, 6.4, "#3f8a3a");
  g.ellisse(9.5, 9.5, 5, 3.4, "#2f6e30");
  g.ellisse(6, 5, 3.4, 2.4, "#5cae4e");
  g.px(5, 4, "#86d070").px(10, 6, "#5cae4e").px(4, 9, "#2f6e30");
  g.contorna("#1c3a1e");
}

function vaso(g: Griglia): void {
  g.ellisse(8, 6, 5.5, 4.6, "#4f9e48");
  g.ellisse(6, 5, 2.4, 2, "#6cbf5a");
  g.px(10, 7, "#3a7a38").px(8, 8, "#3a7a38");
  g.rett(3, 9, 10, 2, "#d8784a");
  g.rett(4, 11, 8, 4, "#c0643a");
  g.rett(10, 11, 2, 4, "#9a4a2a");
  g.rett(4, 11, 8, 1, "#a8542e");
  g.contorna("#2a1a14");
}

function roccia(g: Griglia): void {
  g.ellisse(8, 9.5, 7.2, 5.6, "#8a8894");
  g.ellisse(10, 12, 5, 2.6, "#64626e");
  g.ellisse(6, 7.5, 3.6, 2.4, "#aeacb6");
  g.px(9, 8, "#64626e").px(10, 9, "#64626e");
  g.contorna("#2a2830");
}

function cristallo(g: Griglia): void {
  g.rett(2, 13, 12, 2, "#6a6474");
  const prisma = (x: number, y: number, w: number, h: number) => {
    g.rett(x, y, w, h, "#a07cf0");
    g.rett(x, y, 1, h, "#d8c8ff");
    g.rett(x + w - 1, y, 1, h, "#6a48b8");
    g.px(x + Math.floor(w / 2), y - 1, "#c8b0ff");
  };
  prisma(3, 7, 3, 6);
  prisma(11, 6, 3, 7);
  prisma(7, 2, 3, 11);
  g.px(8, 5, "#ffffff");
  g.contorna("#241838");
}

function tavolo(g: Griglia): void {
  g.rett(1, 3, 14, 8, "#a8703e");
  g.rett(1, 3, 14, 1, "#c08850");
  g.rett(1, 10, 14, 1, "#7e5230");
  g.rett(2, 11, 2, 4, "#6e4628").rett(12, 11, 2, 4, "#6e4628");
  g.rett(3, 4, 5, 5, "#f2ead6");
  g.rett(4, 5, 3, 1, "#b8ae98").rett(4, 7, 3, 1, "#b8ae98");
  g.rett(10, 5, 2, 2, "#e8e0f0").px(11, 6, "#5a8ad8");
  g.contorna("#2a1a10");
}

function incudine(g: Griglia): void {
  g.rett(5, 11, 6, 4, "#7a5230");
  g.rett(5, 11, 6, 1, "#9a6a40");
  g.rett(2, 5, 12, 2, "#5a5a66");
  g.rett(1, 5, 1, 1, "#5a5a66");
  g.rett(2, 5, 12, 1, "#9a9aa8");
  g.rett(5, 7, 6, 2, "#4a4a56");
  g.rett(4, 9, 8, 2, "#4a4a56");
  g.contorna("#1a1a22");
}

function lampada(g: Griglia): void {
  g.rett(7, 6, 2, 8, "#4a3a2a");
  g.rett(5, 14, 6, 2, "#3a2a1e");
  g.rett(6, 1, 4, 1, "#f0c860");
  g.rett(5, 2, 6, 1, "#f0c860");
  g.rett(4, 3, 8, 3, "#f0c860");
  g.rett(5, 2, 2, 3, "#fff0b0");
  g.rett(4, 5, 8, 1, "#c89a3a");
  g.contorna("#1e1610");
}

function statua(g: Griglia): void {
  // Una stele con una stella incisa: niente figure riconoscibili, è un monumento del posto.
  g.rett(3, 12, 10, 3, "#8a8690");
  g.rett(3, 12, 10, 1, "#a8a4ae");
  g.rett(5, 3, 6, 9, "#b0aeb8");
  g.rett(6, 2, 4, 1, "#b0aeb8");
  g.rett(5, 3, 1, 9, "#cac8d0");
  g.rett(10, 3, 1, 9, "#8a8892");
  const stella = "#e8c84a";
  g.px(8, 5, stella).px(7, 6, stella).px(8, 6, stella).px(9, 6, stella).px(8, 7, stella).px(7, 8, stella).px(9, 8, stella);
  g.contorna("#24222a");
}

function barile(g: Griglia): void {
  g.rett(3, 4, 10, 11, "#8a5a30");
  g.rett(2, 6, 12, 7, "#8a5a30");
  g.rett(4, 4, 2, 11, "#a8743e");
  g.rett(3, 2, 10, 3, "#b07a44");
  g.rett(4, 3, 8, 1, "#5a3a20");
  g.rett(2, 7, 12, 1, "#4a4048").rett(2, 12, 12, 1, "#4a4048");
  g.rett(11, 5, 2, 9, "#6e4626");
  g.contorna("#24160c");
}

function cassa(g: Griglia): void {
  g.rett(1, 2, 14, 13, "#b08850");
  g.rett(1, 2, 14, 1, "#c8a064");
  g.rett(1, 6, 14, 1, "#8a6638").rett(1, 10, 14, 1, "#8a6638");
  g.rett(1, 2, 1, 13, "#7a5a30").rett(14, 2, 1, 13, "#7a5a30").rett(1, 14, 14, 1, "#7a5a30");
  g.linea(2, 13, 13, 3, "#8a6638");
  g.contorna("#2a1c0e");
}

function lanterna(g: Griglia, f: number): void {
  const luce = ["#fff4b0", "#ffe680", "#ffd860", "#ffe680"][f % 4];
  g.rett(5, 0, 6, 2, "#3a3048");
  g.rett(3, 2, 10, 10, "#c8a040");
  g.rett(4, 3, 8, 8, luce);
  g.ellisse(8, 7, 2.6, 2.6, "#ffffff");
  g.rett(6, 3, 1, 8, "#a8862a").rett(9, 3, 1, 8, "#a8862a");
  g.rett(3, 12, 10, 3, "#6a5a3a");
  g.rett(3, 12, 10, 1, "#8a7650");
  g.contorna("#1a1420");
  if (f % 4 === 0) {
    // I raggi dopo il contorno, perché non vengano bordati: è luce, non un oggetto.
    for (const [x, y] of [
      [1, 1],
      [14, 1],
      [0, 7],
      [15, 7],
    ])
      g.px(x, y, "#fff4b0aa");
  }
}

// ── Mobili e macchine pieni ────────────────────────────────────────────────────────────────

function scaffale(g: Griglia): void {
  g.rett(0, 0, L, L, "#5e3c22");
  g.rett(0, 0, L, 2, "#4a2e18").rett(0, 7, L, 1, "#4a2e18").rett(0, 14, L, 2, "#4a2e18");
  g.rett(0, 0, 1, L, "#4a2e18").rett(L - 1, 0, 1, L, "#4a2e18");
  const dorsi = ["#c84a3a", "#3a7ad8", "#e8c84a", "#4fa85a", "#a079f2", "#e8e0c8", "#d87a3a"];
  for (const [y0, y1] of [
    [2, 7],
    [8, 14],
  ]) {
    let x = 1;
    let k = 0;
    while (x < L - 1) {
      const w = caso(x, y0, 51) < 0.7 ? 1 : 2;
      const alto = y0 + Math.floor(caso(x, y0, 52) * 2);
      const c = dorsi[Math.floor(caso(x, y0, 53) * dorsi.length)];
      g.rett(x, alto, w, y1 - alto, c);
      g.px(x, alto, chiaro(c, 0.35));
      x += w;
      if (++k % 5 === 0) x++;
    }
  }
}

function bancone(g: Griglia): void {
  g.rett(0, 0, L, 5, "#c08a52");
  g.rett(0, 0, L, 1, "#d8a46a");
  g.rett(0, 4, L, 1, "#8a5a32");
  g.rett(0, 5, L, 11, "#8a5630");
  for (const x of [1, 9]) {
    g.rett(x, 7, 6, 7, "#7a4a28");
    g.rett(x, 7, 6, 1, "#a06a3c");
    g.rett(x, 7, 1, 7, "#a06a3c");
  }
}

function forgia(g: Griglia, f: number): void {
  g.rett(0, 0, L, L, "#5e5664");
  for (let fila = 0; fila < 4; fila++) {
    g.rett(0, fila * 4 + 3, L, 1, "#4a4450");
    const sfasa = fila % 2 ? 0 : 4;
    g.rett(sfasa, fila * 4, 1, 3, "#4a4450").rett(sfasa + 8, fila * 4, 1, 3, "#4a4450");
    g.rett(sfasa + 1, fila * 4, 6, 1, "#6e6676");
  }
  g.rett(0, 0, L, 2, "#3e3846");
  // La bocca del forno: un arco scuro e il fuoco che cambia forma a ogni fotogramma.
  g.ellisse(8, 9, 5, 4, "#7a4a3a");
  g.rett(3, 9, 10, 6, "#7a4a3a");
  g.ellisse(8, 9.5, 4, 3, "#2a1410");
  g.rett(4, 9, 8, 6, "#2a1410");
  for (let x = 4; x < 12; x++) {
    const h = 2 + Math.floor(caso(x, f, 61) * 4);
    g.rett(x, 15 - h, 1, h, "#ff7a3d");
    if (h > 2) g.rett(x, 16 - h + 1, 1, h - 2, "#ffb040");
    if (h > 4) g.px(x, 14, "#fff0a0");
  }
  g.rett(2, 15, 12, 1, "#3e3846");
}

function ingranaggio(g: Griglia, f: number): void {
  g.rett(0, 0, L, L, "#56667a");
  g.rett(0, 0, L, 1, "#7a8ca0").rett(0, 0, 1, L, "#7a8ca0");
  g.rett(0, L - 1, L, 1, "#3a4658").rett(L - 1, 0, 1, L, "#3a4658");
  // Otto denti attorno a una ruota: a ogni fotogramma la ruota avanza di mezzo dente.
  const cx = 8;
  const cy = 9;
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + (f % 2) * (Math.PI / 8);
    g.rett(Math.round(cx - 0.5 + Math.cos(a) * 5), Math.round(cy - 0.5 + Math.sin(a) * 5), 2, 2, "#c8a040");
  }
  g.ellisse(cx, cy, 4.2, 4.2, "#c8a040");
  g.ellisse(cx, cy, 2.2, 2.2, "#8a6a20");
  g.px(cx - 1, cy - 1, "#e8c870");
  g.px(2, 2, f % 2 ? "#5fe0d8" : "#2a6a6a").px(4, 2, f % 2 ? "#3a3a3a" : "#e85a5a");
}

function terminale(g: Griglia, f: number): void {
  g.rett(0, 0, L, L, "#4a5878");
  g.rett(0, 0, L, 1, "#6a7a9a");
  g.rett(2, 2, 12, 8, "#10202e");
  // Sullo schermo: una carta stilizzata e il cursore che lampeggia.
  g.rett(4, 3, 4, 6, "#5fe0d8");
  g.rett(5, 4, 2, 2, "#10202e");
  g.rett(5, 7, 2, 1, "#10202e");
  g.rett(9, 4, 3, 1, "#3a9a98").rett(9, 6, 3, 1, "#3a9a98");
  if (f % 2 === 0) g.rett(9, 8, 2, 1, "#c8fff8");
  g.rett(2, 11, 12, 3, "#2e3850");
  for (let x = 3; x < 13; x += 2) g.px(x, 12, "#8a96b4");
  g.rett(0, 14, L, 2, "#323c58");
}

/**
 * La bacheca delle sfide: una tavola di sughero appesa al muro con tre foglietti, quante sono le
 * sfide del giorno. Si appoggia al muro di fondo come la finestra, quindi parte dalla sua faccia.
 */
function bacheca(g: Griglia): void {
  facciaMuro(g);
  g.rett(2, 1, 12, 9, "#6e4a2c");
  g.rett(3, 2, 10, 7, "#c8925a");
  for (let i = 0; i < 9; i++) g.px(3 + Math.floor(caso(i, 71) * 10), 2 + Math.floor(caso(i, 72) * 7), "#b07a48");
  // Tre foglietti di colori diversi, ognuno con la sua puntina e due righe di scritto.
  const fogli: Array<[number, number, number, number, string, string]> = [
    [4, 3, 3, 5, "#f4ecd8", "#d8433c"],
    [8, 2, 4, 3, "#fff3b0", "#2b6fd6"],
    [8, 6, 4, 2, "#cfe8ff", "#4fa85a"],
  ];
  for (const [x, y, w, h, carta, puntina] of fogli) {
    g.rett(x, y, w, h, carta);
    g.rett(x + 1, y + h, w, 1, scuro("#c8925a", 0.25));
    for (let r = y + 2; r < y + h; r += 2) g.rett(x, r, w - 1, 1, "#9a8a70");
    g.px(x + Math.floor(w / 2), y, puntina);
  }
  g.rett(2, 10, 12, 1, "#c8a070");
}

// ── Il registro ────────────────────────────────────────────────────────────────────────────

const RICETTE: Record<string, Ricetta> = {
  pavimento: { disegna: legno },
  pietra: { disegna: lastricato },
  tappeto: { disegna: tappeto },
  erba: { disegna: (g) => erba(g) },
  fiori: { disegna: fiori },
  sabbia: { disegna: sabbia },
  sentiero: { disegna: sentiero },
  pontile: { disegna: pontile },
  metallo: { disegna: metallo },
  scala: { disegna: scala },
  porta: { disegna: porta },
  muro: { disegna: facciaMuro },
  "muro-alto": { disegna: cimaMuro },
  finestra: { disegna: finestra },
  acqua: { disegna: acqua, fotogrammi: 8 },
  albero: { disegna: albero, trasparente: true },
  vaso: { disegna: vaso, trasparente: true },
  roccia: { disegna: roccia, trasparente: true },
  cristallo: { disegna: cristallo, trasparente: true },
  scaffale: { disegna: scaffale },
  tavolo: { disegna: tavolo, trasparente: true },
  forgia: { disegna: forgia, fotogrammi: 3 },
  incudine: { disegna: incudine, trasparente: true },
  lava: { disegna: lava, fotogrammi: 3 },
  ingranaggio: { disegna: ingranaggio, fotogrammi: 2 },
  terminale: { disegna: terminale, fotogrammi: 2 },
  bacheca: { disegna: bacheca },
  lampada: { disegna: lampada, trasparente: true },
  statua: { disegna: statua, trasparente: true },
  bancone: { disegna: bancone },
  barile: { disegna: barile, trasparente: true },
  cassa: { disegna: cassa, trasparente: true },
  lanterna: { disegna: lanterna, fotogrammi: 4, trasparente: true },
};

/** Una tessera senza ricetta (un id nuovo in tile-elenco.ts): una scacchiera che si nota. */
function ignota(g: Griglia): void {
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) g.px(x, y, (x >> 2) % 2 === (y >> 2) % 2 ? "#e040c0" : "#401040");
  g.contorna(INCHIOSTRO);
}

export function ricettaPresente(id: string): boolean {
  return id in RICETTE;
}

/** Quanti fotogrammi ha l'animazione di ripiego della tessera. */
export function fotogrammiTile(id: string): number {
  return RICETTE[id]?.fotogrammi ?? 1;
}

/** Il disegno di ripiego ha lo sfondo trasparente: chi disegna la stanza ci mette sotto un pavimento. */
export function tileTrasparente(id: string): boolean {
  return RICETTE[id]?.trasparente ?? false;
}

const CACHE = new Map<string, HTMLCanvasElement>();

/**
 * La tessera di ripiego disegnata dal codice, per il mondo e per «Scarica il modello». Con
 * `lato` diverso da 16 è la stessa, ingrandita a pixel netti.
 */
export function canvasTile(id: string, lato = LATO_TILE, fotogramma = 0): HTMLCanvasElement {
  const f = ((fotogramma % fotogrammiTile(id)) + fotogrammiTile(id)) % fotogrammiTile(id);
  const chiave = `${id}|${lato}|${f}`;
  const noto = CACHE.get(chiave);
  if (noto) return noto;
  let c: HTMLCanvasElement;
  if (lato === LATO_TILE) {
    const g = new Griglia(L, L);
    const r = RICETTE[id];
    if (r) r.disegna(g, f);
    else ignota(g);
    // Una tessera solida «piena» non deve avere buchi: se il disegno ne lascia, sotto c'è il colore
    // di fondo dei muri, invece del pavimento della stanza che spunterebbe da dietro.
    if (!r?.trasparente && TILE_PER_ID[id]?.solido) for (let i = 0; i < g.celle.length; i++) g.celle[i] ??= scuro("#3d3552", 0.2);
    c = g.tela();
  } else {
    const base = canvasTile(id, LATO_TILE, f);
    c = document.createElement("canvas");
    c.width = c.height = lato;
    const ctx = c.getContext("2d")!;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(base, 0, 0, lato, lato);
  }
  CACHE.set(chiave, c);
  return c;
}

/** Disegna una tessera (file in asset/ se c'è, altrimenti il ripiego). */
export function disegnaTile(ctx: CanvasRenderingContext2D, id: string, x: number, y: number, lato: number, fotogramma = 0): void {
  const img = immagine(`tile/${id}`);
  if (img) {
    const h = img.naturalHeight;
    const n = img.naturalWidth >= h * 2 && img.naturalWidth % h === 0 ? img.naturalWidth / h : 1;
    const sx = n > 1 ? (fotogramma % n) * h : 0;
    ctx.drawImage(img, sx, 0, n > 1 ? h : img.naturalWidth, h, x, y, lato, lato);
    return;
  }
  ctx.drawImage(canvasTile(id, LATO_TILE, fotogramma), x, y, lato, lato);
}
