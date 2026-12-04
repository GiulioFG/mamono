import { creatura } from "../dati/creature.ts";
import type { Evento } from "./eventi.ts";
import { ritratto } from "./ritratto.ts";

/**
 * Gli effetti visivi di un'azione, aggiunti DOPO il ridisegno: numeri che salgono sopra chi prende
 * un colpo, la mano distribuita a inizio turno, la selvatica che cade o viene catturata, la scena
 * dell'evoluzione, i coriandoli in vetta.
 *
 * Sono decorazioni: stanno nel DOM già disegnato e spariscono da sole (o al ridisegno successivo,
 * che rifà la pagina da zero). Nessuno stato del gioco passa di qui. Con «riduci movimento» il CSS
 * spegne le animazioni e i numeri compaiono fermi per un attimo: l'informazione resta.
 */
export function mostraEffetti(radice: HTMLElement, eventi: Evento[]): void {
  const nemico = radice.querySelector<HTMLElement>(".lato.nemico");
  const tuo = radice.querySelector<HTMLElement>(".lato.giocatore") ?? radice.querySelector<HTMLElement>(".testata .membro");

  for (const e of eventi) {
    switch (e.tipo) {
      case "colpo-dato":
        volante(nemico, `−${e.danni}`, "danno", e.danni >= 12);
        break;
      case "colpo-subito":
        volante(tuo, `−${e.danni}`, "danno", e.danni >= 12);
        break;
      case "cura":
        volante(tuo, `+${e.quanto}`, "cura");
        break;
      case "parato":
        volante(tuo, `🛡 +${e.blocco}`, "blocco");
        break;
      case "monete":
        volante(radice.querySelector(".testata .monete"), `+${e.quante} ◍`, "monete");
        break;
      case "turno":
        radice.querySelector(".mano")?.classList.add("distribuita");
        break;
      case "vittoria":
        nemico?.classList.add("abbattuta");
        break;
      case "catturata":
        nemico?.classList.add("presa");
        break;
      case "evoluzione":
        scenaEvoluzione(e.da, e.a);
        break;
      case "run-vinta":
        coriandoli();
        break;
    }
  }
}

/** Un numero che sale e sfuma sopra `dove`. */
function volante(dove: HTMLElement | null, testo: string, classe: string, forte = false): void {
  if (!dove) return;
  const n = document.createElement("span");
  n.className = `volante ${classe} ${forte ? "forte" : ""}`;
  n.textContent = testo;
  n.setAttribute("aria-hidden", "true");
  // Se lo stesso bersaglio ha già un numero in volo (colpo e blocco insieme), il nuovo sale più in alto.
  n.style.setProperty("--fila", String(dove.querySelectorAll(".volante").length));
  // Sopra il ritratto, ovunque il layout lo metta (a sinistra sul telefono, al centro da computer).
  const faccia = dove.querySelector<HTMLElement>(":scope > .ritratto");
  if (faccia) {
    n.classList.add("centrato");
    n.style.left = `${faccia.offsetLeft + faccia.offsetWidth / 2}px`;
    n.style.top = `${faccia.offsetTop + faccia.offsetHeight * 0.15}px`;
  }
  dove.append(n);
  n.addEventListener("animationend", () => n.remove());
}

/**
 * L'evoluzione è il momento più bello della run e succede fra due schermate: una scena a parte,
 * sopra tutto. La forma di prima si illumina, lampo, appare quella nuova. Un tocco la chiude;
 * altrimenti si chiude da sola.
 */
function scenaEvoluzione(da: string, a: string): void {
  const prima = creatura(da);
  const dopo = creatura(a);
  const scena = document.createElement("div");
  scena.className = "scena-evoluzione";
  scena.setAttribute("role", "dialog");
  scena.setAttribute("aria-label", `${prima.nome} si evolve in ${dopo.nome}`);
  scena.innerHTML = `
    <div class="raggi" aria-hidden="true"></div>
    <div class="forme">
      <div class="forma prima">${ritratto(prima)}</div>
      <div class="forma dopo">${ritratto(dopo)}</div>
    </div>
    <p><b>${prima.nome}</b> si è evoluto in <b>${dopo.nome}</b>!</p>
    <small>Tocca per continuare</small>`;
  const chiudi = () => {
    scena.classList.add("via");
    setTimeout(() => scena.remove(), 300);
  };
  scena.addEventListener("click", chiudi);
  document.body.append(scena);
  setTimeout(chiudi, 4200);
}

function coriandoli(): void {
  const strato = document.createElement("div");
  strato.className = "coriandoli";
  strato.setAttribute("aria-hidden", "true");
  const colori = ["#ff7a3d", "#5cc46b", "#b89b6c", "#5fe0d8", "#3f8cf0", "#a079f2", "#ffd166"];
  for (let i = 0; i < 60; i++) {
    const c = document.createElement("i");
    c.style.left = `${Math.random() * 100}%`;
    c.style.background = colori[i % colori.length];
    c.style.animationDelay = `${Math.random() * 0.8}s`;
    c.style.animationDuration = `${2.2 + Math.random() * 1.6}s`;
    c.style.setProperty("--giro", `${Math.random() * 720 - 360}deg`);
    strato.append(c);
  }
  document.body.append(strato);
  setTimeout(() => strato.remove(), 4800);
}

/** Una riga in basso che sparisce da sola: «copiato», «salvato». Non blocca niente. */
export function avvisoBreve(testo: string): void {
  document.querySelector(".avviso-breve")?.remove();
  const a = document.createElement("div");
  a.className = "avviso-breve";
  a.setAttribute("role", "status");
  a.textContent = testo;
  document.body.append(a);
  setTimeout(() => a.remove(), 2600);
}
