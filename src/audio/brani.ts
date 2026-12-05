import type { IdMusica } from "./elenco.ts";

/**
 * Le musiche di ripiego, composte per questo gioco: accordi di tutti i giorni e melodie nostre,
 * suonate da due o tre voci a onda quadra e triangolare con una batteria di rumore.
 *
 * Come si legge una riga (vedi `note.ts`): ogni parola è un ottavo; una nota («C5», «F#4»,
 * «Bb3»), «-» tiene la nota di prima, «.» è silenzio, «|» chiude la battuta (8 ottavi). Le voci
 * di un brano hanno le stesse battute (un test lo controlla). `ritmo` gira in tondo: «k» cassa,
 * «s» rullante, «h» charleston.
 *
 * Per metterne una vera basta un file in `asset/musica/<id>.mp3` (o .ogg/.wav): questo brano
 * smette di servire senza toccare niente.
 */
export interface Brano {
  /** Battiti (semiminime) al minuto. */
  bpm: number;
  melodia: string;
  basso: string;
  controcanto?: string;
  ritmo?: string;
}

const due = (riga: string) => `${riga} | ${riga}`;

export const BRANI: Record<IdMusica, Brano> = {
  /** Do maggiore, deciso: si parte. */
  titolo: {
    bpm: 132,
    melodia: `E5 . G5 . C6 - - . | B5 - A5 - E5 - - . | F5 . A5 . C6 - D6 - | B5 - - - G5 - - . |
              E5 . G5 . C6 - E6 - | D6 - C6 - A5 - - . | F5 - A5 - G5 - F5 - | D5 - E5 - D5 - - .`,
    basso: due(`C3 . C3 C4 C3 . C3 C4 | A2 . A2 A3 A2 . A2 A3 | F2 . F2 F3 F2 . F2 F3 | G2 . G2 G3 G2 . G2 G3`),
    ritmo: "k h s h k k s h",
  },
  /** Fa maggiore, passo di camminata: la mappa dell'arcipelago. */
  mondo: {
    bpm: 112,
    melodia: `A4 - C5 - F5 - E5 D5 | E5 - - - C5 - - . | D5 - F5 - A5 - G5 F5 | G5 - - - D5 - - . |
              A5 - G5 - F5 - C5 - | E5 - G5 - E5 - C5 - | D5 - F5 - Bb5 - A5 G5 | E5 - - - G4 - - .`,
    basso: `F2 - C3 - F3 - C3 - | C3 - G2 - C3 - G2 - | D3 - A2 - D3 - A2 - | Bb2 - F2 - Bb2 - F2 - |
            F2 - C3 - F3 - C3 - | C3 - G2 - C3 - G2 - | Bb2 - F2 - Bb2 - F2 - | C3 - G2 - E2 - G2 -`,
    ritmo: "k . h . s . h .",
  },
  /** Sol maggiore, calmo, con un arpeggio sotto: casa. */
  osservatorio: {
    bpm: 92,
    melodia: `B4 - - - D5 - G5 - | G5 - F#5 - E5 - - - | E5 - - - C5 - E5 - | F#5 - - - - - . . |
              B4 - - - D5 - G5 - | B5 - A5 - G5 - - - | E5 - G5 - A5 - F#5 - | G5 - - - - - . .`,
    basso: due(`G2 - - - D3 - - - | E2 - - - B2 - - - | C3 - - - G2 - - - | D3 - - - A2 - - -`),
    controcanto: due(
      `G4 B4 D5 B4 G4 B4 D5 B4 | E4 G4 B4 G4 E4 G4 B4 G4 | C4 E4 G4 E4 C4 E4 G4 E4 | D4 F#4 A4 F#4 D4 F#4 A4 F#4`,
    ),
  },
  /** Re minore, con il basso che saltella: dentro un circolo. */
  circolo: {
    bpm: 120,
    melodia: `D5 . F5 . A5 - G5 F5 | D5 - - - Bb4 - . . | C5 . E5 . G5 - F5 E5 | C#5 - - - A4 - . . |
              F5 . A5 . D6 - C6 A5 | Bb5 - A5 - F5 - D5 - | E5 - G5 - C6 - Bb5 - | A5 - - - C#5 - E5 -`,
    basso: due(`D3 D3 . D3 D4 . D3 . | Bb2 Bb2 . Bb2 Bb3 . Bb2 . | C3 C3 . C3 C4 . C3 . | A2 A2 . A2 A3 . A2 .`),
    ritmo: "k . h k s . h .",
  },
  /** Mi minore, lento e alto: la salita del Faro. */
  faro: {
    bpm: 100,
    melodia: `E5 - - - B4 - - - | C5 - D5 - E5 - G5 - | A5 - - - E5 - - - | D#5 - - - F#5 - B5 - |
              G5 - - - F#5 - E5 - | E5 - - - G5 - C6 - | B5 - A5 - G5 - E5 - | D#5 - - - - - . .`,
    basso: due(`E2 - - - E2 - - - | C2 - - - C2 - - - | A2 - - - A2 - - - | B1 - - - B1 - - -`),
    controcanto: due(
      `E4 G4 E4 G4 E4 G4 E4 G4 | E4 G4 E4 G4 E4 G4 E4 G4 | E4 A4 E4 A4 E4 A4 E4 A4 | D#4 F#4 D#4 F#4 D#4 F#4 D#4 F#4`,
    ),
    ritmo: "k . . . s . . .",
  },
  /** La minore, di corsa: un duello. */
  duello: {
    bpm: 150,
    melodia: `A4 . A4 C5 E5 . D5 C5 | A4 - - - F4 . G4 A4 | B4 . B4 D5 G5 . F5 D5 | E5 - - - G#4 - B4 - |
              C5 . E5 . A5 - G5 E5 | F5 - E5 - C5 - A4 - | D5 . G5 . B5 - A5 G5 | G#5 - E5 - B4 - G#4 -`,
    basso: due(`A2 A3 A2 A3 A2 A3 A2 A3 | F2 F3 F2 F3 F2 F3 F2 F3 | G2 G3 G2 G3 G2 G3 G2 G3 | E2 E3 E2 E3 E2 E3 E2 E3`),
    ritmo: "k h s h k k s h",
  },
  /** Re minore, più veloce e con gli arpeggi in salita: un maestro, o il Faro. */
  "duello-maestro": {
    bpm: 160,
    melodia: `D5 F5 A5 F5 D5 F5 A5 D6 | C6 - Bb5 - A5 - F5 - | G5 Bb5 D6 Bb5 G5 Bb5 D6 G6 | F6 - E6 - C#6 - A5 - |
              D6 - - - A5 - F5 - | F5 - G5 - A5 - Bb5 - | D6 - C6 - Bb5 - G5 - | E5 - - - C#5 - A4 -`,
    basso: due(`D2 D3 D2 D3 D2 D3 D2 D3 | Bb1 Bb2 Bb1 Bb2 Bb1 Bb2 Bb1 Bb2 | G2 G3 G2 G3 G2 G3 G2 G3 | A2 A3 A2 A3 A2 A3 A2 A3`),
    ritmo: "k h s h k s s h",
  },
  /** Una fanfara breve; non si ripete. */
  vittoria: {
    bpm: 140,
    melodia: `G4 C5 E5 G5 - - E5 - | A5 - - - B5 - - - | C6 - - - - - - -`,
    basso: `C3 - - - - - - - | F2 - - - G2 - - - | C3 - - - - - - -`,
    controcanto: `E4 G4 C5 E5 - - C5 - | C5 - - - D5 - - - | E5 - - - - - - -`,
  },
  /** Tre battute che scendono; non si ripete. */
  sconfitta: {
    bpm: 80,
    melodia: `E5 - - - D5 - - - | C5 - - - B4 - - - | A4 - - - - - - -`,
    basso: `A2 - - - G2 - - - | F2 - - - E2 - - - | A2 - - - - - - -`,
  },
  /** Do maggiore, largo: la fine del viaggio. */
  finale: {
    bpm: 96,
    melodia: `E5 - - - G5 - C6 - | B5 - - - D5 - - - | C5 - - - E5 - A5 - | G5 - - - B4 - - - |
              A4 - C5 - F5 - A5 - | G5 - - - E5 - C5 - | D5 - F5 - A5 - C6 - | B5 - - - - - . .`,
    basso: `C3 - - - G3 - - - | B2 - - - G2 - - - | A2 - - - E3 - - - | G2 - - - E2 - - - |
            F2 - - - C3 - - - | E2 - - - C3 - - - | D3 - - - A2 - - - | G2 - - - D3 - - -`,
    controcanto: `C4 E4 G4 E4 C4 E4 G4 E4 | B3 D4 G4 D4 B3 D4 G4 D4 | A3 C4 E4 C4 A3 C4 E4 C4 | G3 B3 E4 B3 G3 B3 E4 B3 |
                  F3 A3 C4 A3 F3 A3 C4 A3 | E3 G3 C4 G3 E3 G3 C4 G3 | D3 F3 A3 F3 D3 F3 A3 F3 | D3 G3 B3 G3 D3 G3 B3 G3`,
    ritmo: "k . . . h . . .",
  },
};
