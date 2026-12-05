/**
 * Il MODELLO di `asset/carte.css`, quello che `npm run asset` crea la prima volta (e poi non tocca
 * più: il file è tuo). È tutto commentato, quindi appena creato non cambia niente: si toglie il
 * commento alla riga che interessa e si cambia il valore.
 *
 * Puro: lo legge lo script da Node. Le manopole elencate qui sono quelle dichiarate in
 * `.carta` dentro `src/schermi/gioco.css`: se se ne aggiunge una là, va scritta anche qui
 * (un test controlla che ogni manopola del modello esista davvero nel foglio del gioco).
 */

export const FILE_CSS = "carte.css";

/** [nome della manopola, a cosa serve, valore del gioco]. */
export const MANOPOLE: Array<[string, string, string]> = [
  ["--w", "larghezza della carta grande (tutto il resto scala con lei)", "230px"],
  ["--carta-bordo", "il bordo esterno", "#1d1b26"],
  ["--carta-bordo-rara", "il bordo delle rare", "linear-gradient(135deg, #3a2a08, #8a6a1a 40%, #3a2a08)"],
  ["--carta-bordo-cromatica", "il bordo delle cromatiche", "linear-gradient(135deg, #f6d365, #fda085, #a18cd1, #84fab0, #8fd3f4)"],
  ["--carta-spessore", "quanto è spesso il bordo (allargalo se la tua cornice è più spessa)", "0.35em"],
  ["--carta-angoli", "quanto sono tondi gli angoli fuori", "0.6em"],
  ["--carta-angoli-dentro", "quanto sono tondi gli angoli dentro", "0.4em"],
  ["--carta-fondo", "il fondo delle creature e delle energie (var(--tipo) è il colore del tipo)", "linear-gradient(160deg, color-mix(in srgb, var(--tipo) 55%, #fff8e6), #fff8e6)"],
  ["--carta-fondo-aiuto", "il fondo degli aiuti", "linear-gradient(160deg, #f6ecd0, #e3d3ab)"],
  ["--carta-testo", "il colore delle scritte", "#1d1b26"],
  ["--carta-arte-proporzioni", "forma del riquadro dell'illustrazione (1 / 1 = quadrato)", "16 / 11"],
  ["--carta-arte-bordo", "il bordo del riquadro dell'illustrazione", "0.15em solid #1d1b26"],
  ["--carta-arte-angoli", "gli angoli del riquadro dell'illustrazione", "0.25em"],
  ["--carta-arte-fondo", "lo sfondo dietro la creatura", "radial-gradient(circle at 50% 35%, #fffdf4, #f0d9a8 75%)"],
  ["--carta-ombra", "l'ombra sotto la carta", "0 0.25em 0 rgba(0, 0, 0, 0.45)"],
];

/** Le classi di una carta, per chi vuole cambiare l'impaginazione con regole sue. */
export const CLASSI: Array<[string, string]> = [
  [".carta", "la carta intera (con .carta--creatura / --aiuto / --energia, .tipo-brace …, .rarita-rara, .cromatica, .aspetto-notturno …)"],
  [".carta--piccola", "la versione piccola: mano, album, buste"],
  [".carta-dentro", "la parte color carta dentro il bordo"],
  [".carta-testa", "la riga in alto: .carta-nome, .carta-pv, .carta-tipo"],
  [".carta-arte", "il riquadro dell'illustrazione (dentro, .carta-aspetto è il segno ✦ degli aspetti)"],
  [".carta-sotto", "la riga in corsivo sotto l'illustrazione («Base · Brace»)"],
  [".carta-attacchi", "gli attacchi: ogni .attacco ha .attacco-riga (.costo, .attacco-nome, .attacco-danno) e .attacco-testo"],
  [".carta-piede", "debolezza, resistenza e ritirata"],
  [".carta-descrizione", "la frase in fondo"],
  [".carta-rarita", "il simbolo della rarità (● ◆ ★)"],
];

export function modelloCss(): string {
  const r: string[] = [
    "/*",
    " * asset/carte.css: l'aspetto delle CARTE, tuo.",
    " *",
    " * Il gioco carica questo file dopo il suo, quindi quello che scrivi qui vince. Con `npm run dev`",
    " * aperto, salvare il file ricarica la pagina e vedi subito il risultato. Un errore di",
    " * scrittura non rompe niente: il browser salta la regola sbagliata e tiene le altre.",
    " *",
    " * Due modi di cambiare le carte:",
    // Niente «/*» né «*/» scritti dentro questo commento: il secondo lo chiuderebbe a metà.
    " *   1. le MANOPOLE qui sotto: togli i segni di commento all'inizio e alla fine della riga",
    " *      e cambia il valore;",
    " *   2. regole tue sulle classi elencate in fondo (per spostare, nascondere, ridisegnare).",
    " *",
    " * Per i bordi disegnati come immagine c'è la cartella asset/cornici/ (vedi asset/LEGGIMI.md).",
    " * Per tornare com'era basta cancellare questo file: `npm run asset` lo ricrea commentato.",
    " */",
    "",
    "/* ── Le manopole: valgono per tutte le carte ── */",
    ".carta {",
  ];
  for (const [nome, cosa, valore] of MANOPOLE) {
    r.push(`  /* ${cosa} */`, `  /* ${nome}: ${valore}; */`);
  }
  r.push(
    "}",
    "",
    "/* Solo una parte delle carte: per esempio le creature di Brace, o le rare. */",
    "/* .carta.tipo-brace { --carta-bordo: #5a1a0a; } */",
    "/* .carta.rarita-rara { --carta-ombra: 0 0 0.6em gold; } */",
    "",
    "/* ── Esempi di impaginazione ── */",
    "/* Il nome sotto l'illustrazione invece che sopra: */",
    "/* .carta-testa { order: 1; } */",
    "/* .carta-arte { order: 0; } */",
    "/* Niente frase in fondo: */",
    "/* .carta-descrizione { display: none; } */",
    "/* Illustrazione a tutta larghezza, senza bordo: */",
    "/* .carta-arte { --carta-arte-bordo: none; margin-inline: -0.5em; } */",
    "",
    "/* ── Le classi di una carta ── */",
  );
  for (const [classe, cosa] of CLASSI) r.push(`/* ${classe.padEnd(19)} ${cosa} */`);
  r.push("");
  return r.join("\n");
}
