import { suona } from "../audio/audio.ts";
import { PERSONAGGI, spriteDi } from "../avventura/personaggi.ts";
import { htmlRitrattoPersonaggio } from "../grafica/ritratto-personaggio.ts";
import { esc } from "./app.ts";
import { ascolta } from "./input.ts";
import "./luogo.css";
import { menu } from "./menu.ts";
import { ritardoTesto } from "./stato.ts";

/**
 * Il riquadro dei dialoghi, in basso, come nei giochi di ruolo di una volta: il testo compare
 * lettera per lettera, A lo completa subito e poi va avanti, ▼ dice che c'è dell'altro. Si può
 * usare da qualunque schermata:
 *
 *   await dialogo(["Ciao!", "Come va?"], { chi: "iride" });
 *   const si = await chiedi("Vuoi sfidare Teo?", { chi: "teo" });
 *   const i = await dialogo("Cosa ti serve?", { chi: "iride", scelte: ["Regole", "Niente"] });
 *
 * Il testo passa da `textContent`: si può metterci il nome scritto da chi gioca senza `esc`.
 * Mentre è aperto si prende i tasti (pila di `ascolta`), quindi chi sta sotto non si muove.
 */

export interface OpzioniDialogo {
  /** Chi parla: id di un personaggio (nome e ritratto). Senza, è il narratore. */
  chi?: string;
  /** Il nome da mostrare al posto di quello del personaggio. */
  nome?: string;
  /** Scelte dopo l'ultima riga: la promessa restituisce l'indice scelto (-1 se non ce ne sono). */
  scelte?: string[];
  /** Quale scelta vale B (predefinito: l'ultima, di solito «No» o «Niente»). */
  sceltaB?: number;
  /** Dove appoggiare il riquadro (in basso, dentro l'elemento); senza, in basso nella pagina. */
  dentro?: HTMLElement;
}

/** Ogni quante lettere si sente il «bip» del testo: ogni lettera sarebbe una mitragliatrice. */
const OGNI_LETTERE = 3;

const aperti = new Set<() => void>();

/** Chiude tutti i dialoghi aperti (per chi smonta una schermata a metà di una conversazione). */
export function chiudiDialoghi(): void {
  for (const chiudi of [...aperti]) chiudi();
}

export function dialogo(righe: string | string[], o: OpzioniDialogo = {}): Promise<number> {
  const testi = (Array.isArray(righe) ? righe : [righe]).filter((r) => r.length > 0);
  return new Promise((fatto) => {
    const sid = o.chi ? spriteDi(o.chi) : null;
    const nome = o.nome ?? (sid ? (PERSONAGGI.find((p) => p.id === sid)?.nome ?? "") : "");
    const box = document.createElement("div");
    box.className = `dialogo riquadro${o.dentro ? "" : " dialogo--pagina"}${sid ? " dialogo--volto" : ""}`;
    box.setAttribute("role", "dialog");
    box.innerHTML = `${nome ? `<span class="dialogo-nome">${esc(nome)}</span>` : ""}${
      sid ? `<div class="dialogo-volto">${htmlRitrattoPersonaggio(sid, "dialogo-ritratto")}</div>` : ""
    }<p class="dialogo-testo" aria-live="polite"><span class="dialogo-scritto"></span><span class="dialogo-resto" aria-hidden="true"></span></p><span class="dialogo-avanti" aria-hidden="true">▼</span>`;
    (o.dentro ?? document.body).append(box);
    const scritto = box.querySelector<HTMLElement>(".dialogo-scritto")!;
    const resto = box.querySelector<HTMLElement>(".dialogo-resto")!;

    let riga = 0;
    let lettere = 0;
    let timer = 0;
    let chiudiScelte: (() => void) | null = null;
    let chiuso = false;

    // Il testo intero c'è da subito, la parte non ancora «scritta» è invisibile: così il riquadro
    // ha già l'altezza giusta e non sobbalza a ogni lettera che va a capo.
    const mostra = () => {
      const t = testi[riga] ?? "";
      scritto.textContent = t.slice(0, lettere);
      resto.textContent = t.slice(lettere);
    };
    const finita = () => {
      clearTimeout(timer);
      lettere = (testi[riga] ?? "").length;
      mostra();
      const ultima = riga >= testi.length - 1;
      box.classList.toggle("pronto", !(ultima && o.scelte?.length));
      if (ultima && o.scelte?.length && !chiudiScelte) apriScelte();
    };
    const scrivi = () => {
      const t = testi[riga] ?? "";
      const ritardo = ritardoTesto();
      if (ritardo <= 0) return finita();
      lettere++;
      mostra();
      if (lettere % OGNI_LETTERE === 0 && t[lettere - 1] !== " ") suona("testo");
      if (lettere >= t.length) finita();
      else timer = window.setTimeout(scrivi, ritardo);
    };
    const comincia = () => {
      lettere = 0;
      box.classList.remove("pronto");
      mostra();
      timer = window.setTimeout(scrivi, 60);
    };
    const avanti = () => {
      if (chiudiScelte) return;
      if (lettere < (testi[riga] ?? "").length) return finita();
      if (riga < testi.length - 1) {
        riga++;
        comincia();
        return;
      }
      chiudi(-1);
    };
    const apriScelte = () => {
      const scatola = document.createElement("div");
      scatola.className = "dialogo-scelte riquadro";
      box.append(scatola);
      chiudiScelte = menu(
        scatola,
        o.scelte!.map((s, i) => ({ testo: esc(s), azione: () => chiudi(i) })),
        { indietro: () => chiudi(o.sceltaB ?? o.scelte!.length - 1) },
      );
    };
    const chiudi = (esito: number) => {
      if (chiuso) return;
      chiuso = true;
      clearTimeout(timer);
      chiudiScelte?.();
      smetti();
      box.remove();
      aperti.delete(forzata);
      fatto(esito);
    };
    const forzata = () => chiudi(-1);
    aperti.add(forzata);

    const smetti = ascolta((t, ripetuto) => {
      if (ripetuto) return;
      if (t === "a" || t === "b") {
        if (lettere >= (testi[riga] ?? "").length && t === "a" && riga >= testi.length - 1 && !o.scelte?.length) suona("conferma");
        avanti();
      }
    });
    box.addEventListener("click", (e) => {
      if ((e.target as HTMLElement).closest(".dialogo-scelte")) return;
      avanti();
    });
    if (!testi.length) {
      if (o.scelte?.length) apriScelte();
      else chiudi(-1);
      return;
    }
    comincia();
  });
}

/** Una domanda Sì/No (B = No). */
export async function chiedi(domanda: string | string[], o: Omit<OpzioniDialogo, "scelte" | "sceltaB"> = {}): Promise<boolean> {
  return (await dialogo(domanda, { ...o, scelte: ["Sì", "No"], sceltaB: 1 })) === 0;
}
