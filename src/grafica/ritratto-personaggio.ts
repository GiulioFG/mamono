import { urlAsset } from "../asset/risorse.ts";
import { personaggio } from "../avventura/personaggi.ts";

/**
 * SEGNAPOSTO (lo completa chi fa il mondo): il ritratto di un personaggio per dialoghi e duelli.
 * `asset/ritratti/<id>` se c'è; altrimenti lo sprite di fronte, ingrandito.
 */
export function htmlRitrattoPersonaggio(id: string, classe = ""): string {
  const url = urlAsset(`ritratti/${id}`);
  const p = personaggio(id);
  if (url) return `<img class="ritratto-personaggio ${classe}" src="${url}" alt="${p.nome}">`;
  return `<span class="ritratto-personaggio ${classe}" style="display:grid;place-items:center;background:${p.aspetto.maglia};color:#fff;font-weight:800">${p.nome[0]}</span>`;
}
