import { torna, type Schermata } from "./app.ts";

/** SEGNAPOSTO: questa schermata arriva fra poco. */
function segnaposto(nome: string): Schermata {
  return (sezione, dati) => {
    sezione.innerHTML = `<div class="riquadro" style="margin:24px"><p>Schermata «${nome}» in costruzione.</p><button class="bottone" type="button">Indietro</button></div>`;
    sezione.querySelector("button")!.addEventListener("click", () => torna(dati?.dopo ?? { schermo: "titolo" }));
  };
}

export const SCHERMATE: Record<string, Schermata> = {
  "titolo": segnaposto("titolo"),
  "nome": segnaposto("nome"),
  "opzioni": segnaposto("opzioni"),
};
