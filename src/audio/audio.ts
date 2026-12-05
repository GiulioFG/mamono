import type { IdMusica, IdSuono } from "./elenco.ts";

/**
 * SEGNAPOSTO: la versione vera (effetti sintetizzati, musica di ripiego, file da `asset/suoni` e
 * `asset/musica`) arriva qui. Le schermate chiamano già queste due funzioni.
 */
export function suona(_id: IdSuono): void {}

/** Fa partire una musica (o la ferma con null). Se è già quella, non ricomincia. */
export function musica(_id: IdMusica | null): void {}
