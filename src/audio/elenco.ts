/**
 * I suoni e le musiche del gioco: l'elenco (per il catalogo degli asset) e a cosa servono.
 * Ognuno ha una versione di ripiego sintetizzata dal codice (`audio/audio.ts`); un file in
 * `asset/suoni/<id>.(wav|mp3|ogg)` o `asset/musica/<id>.(mp3|ogg)` la sostituisce.
 */
export const SUONI = {
  cursore: "Il cursore si sposta in un menu",
  conferma: "Scelta confermata (tasto A)",
  annulla: "Indietro (tasto B)",
  testo: "Una lettera che compare nei dialoghi (suona ogni tanto)",
  urto: "Sbatti contro un muro",
  porta: "Entri o esci da un luogo",
  pesca: "Peschi una carta",
  carta: "Giochi una carta sul tavolo",
  /** Il nome viene da quando c'erano le energie: resta, così un file già messo in `asset/` vale ancora. */
  energia: "Il mana si ricarica o cresce",
  evoluzione: "Una creatura si evolve",
  attacco: "Una creatura attacca",
  colpo: "Un colpo arriva a segno",
  "colpo-forte": "Un colpo sul punto debole",
  ko: "Una creatura va KO",
  moneta: "Lancio della moneta",
  premio: "Mandi KO una creatura: un punto in più",
  condizione: "Veleno, sonno, paralisi o confusione",
  cura: "Una creatura recupera PV",
  vittoria: "Hai vinto il duello",
  sconfitta: "Hai perso il duello",
  busta: "Si apre una busta",
  "carta-rara": "Esce una carta rara",
  sigillo: "Ricevi un sigillo",
} as const;

export const MUSICHE = {
  titolo: "Schermata iniziale",
  mondo: "Mappa dell'arcipelago",
  osservatorio: "Dentro l'Osservatorio",
  circolo: "Dentro i circoli",
  faro: "Dentro il Faro",
  duello: "Duello con un membro",
  "duello-maestro": "Duello con un maestro, un guardiano o Nico",
  vittoria: "Dopo una vittoria (breve, non ripete)",
  sconfitta: "Dopo una sconfitta (breve, non ripete)",
  finale: "I titoli di coda",
} as const;

export type IdSuono = keyof typeof SUONI;
export type IdMusica = keyof typeof MUSICHE;
