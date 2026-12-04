import { carta, descrivi } from "../dati/carte.ts";
import { ID_CREATURE, INIZIALI, creatura } from "../dati/creature.ts";
import {
  ENERGIA_PER_TURNO,
  SOGLIA_CATTURA,
  catturabile,
  dannoPrevisto,
  fineTurno,
  giocaCarta,
  intenzioneNemico,
  nuovoScontro,
  puoGiocare,
  type Combattente,
  type StatoScontro,
} from "../motore/scontro.ts";
import { COLORE, ritratto } from "./ritratto.ts";

/**
 * L'interfaccia: due schermate (scelta della creatura, scontro), ridisegnate per intero a ogni
 * cambio di stato. Per un gioco a turni è abbastanza veloce e toglie un'intera classe di errori
 * (pezzi di schermo rimasti indietro rispetto allo stato).
 *
 * Le regole stanno TUTTE in `motore/`: qui si leggono e si chiede di applicarle, mai si calcola un
 * danno a mano.
 *
 * `innerHTML` è sicuro finché tutto il testo arriva da `dati/` (scritto da noi). Il giorno in cui
 * entra testo scritto dal giocatore (per esempio un soprannome alla creatura) va fatto l'escape.
 */
type Schermata =
  | { nome: "scelta" }
  | {
      nome: "scontro";
      iniziale: string;
      stato: StatoScontro;
      /** Lo stato prima dell'ultima azione: serve a far «sussultare» chi ha appena perso PV. */
      precedente: StatoScontro | null;
      avviso: string | null;
    };

export function avvia(radice: HTMLElement): void {
  let schermata: Schermata = { nome: "scelta" };

  const disegna = () => {
    radice.innerHTML = schermata.nome === "scelta" ? htmlScelta() : htmlScontro(schermata);
  };

  const iniziaScontro = (iniziale: string) => {
    // L'unico punto in cui si usa Math.random: sceglie il seme e l'avversario. Da qui in poi
    // tutto il caso passa dal seme dentro lo stato.
    const seme = Math.floor(Math.random() * 2 ** 31);
    const avversari = ID_CREATURE.filter((id) => id !== iniziale);
    const nemico = avversari[Math.floor(Math.random() * avversari.length)];
    schermata = { nome: "scontro", iniziale, stato: nuovoScontro(seme, iniziale, nemico), precedente: null, avviso: null };
    disegna();
  };

  const aggiorna = (nuovo: StatoScontro, avviso: string | null = null) => {
    if (schermata.nome !== "scontro") return;
    schermata = { ...schermata, precedente: schermata.stato, stato: nuovo, avviso };
    disegna();
  };

  const gioca = (indice: number) => {
    if (schermata.nome !== "scontro") return;
    const verifica = puoGiocare(schermata.stato, indice);
    if (verifica.ok) aggiorna(giocaCarta(schermata.stato, indice));
    else if (schermata.stato.mano[indice] !== undefined) {
      // Stesso stato, ma con l'avviso: niente sussulti (precedente = stato attuale).
      schermata = { ...schermata, precedente: schermata.stato, avviso: verifica.motivo };
      disegna();
    }
  };

  const passa = () => {
    if (schermata.nome === "scontro" && schermata.stato.esito === "in-corso") aggiorna(fineTurno(schermata.stato));
  };

  radice.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-azione]");
    if (!el) return;
    switch (el.dataset.azione) {
      case "scegli":
        iniziaScontro(el.dataset.id!);
        break;
      case "gioca":
        gioca(Number(el.dataset.i));
        break;
      case "fine-turno":
        passa();
        break;
      case "ancora":
        if (schermata.nome === "scontro") iniziaScontro(schermata.iniziale);
        break;
      case "cambia":
        schermata = { nome: "scelta" };
        disegna();
        break;
    }
  });

  // Da computer: 1-9 giocano la carta in quella posizione, E (o spazio) chiude il turno,
  // Invio a scontro finito ne comincia un altro.
  document.addEventListener("keydown", (e) => {
    if (schermata.nome !== "scontro" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (schermata.stato.esito !== "in-corso") {
      if (e.key === "Enter") iniziaScontro(schermata.iniziale);
      return;
    }
    if (/^[1-9]$/.test(e.key)) gioca(Number(e.key) - 1);
    else if (e.key === "e" || e.key === "E" || e.key === " ") {
      e.preventDefault();
      passa();
    }
  });

  disegna();
}

// ─────────────────────────── schermata: scelta ───────────────────────────

function htmlScelta(): string {
  const schede = INIZIALI.map((id) => {
    const c = creatura(id);
    const carte = c.carte
      .map((cid) => {
        const k = carta(cid);
        return `<li><b>${k.nome}</b> <span class="costo-mini">${k.costo}</span> ${descrivi(k)}</li>`;
      })
      .join("");
    return `<article class="iniziale" style="--tipo:${COLORE[c.tipo]}">
      <div class="ritratto">${ritratto(c)}</div>
      <h2>${c.nome}</h2>
      <p class="sotto"><span class="chip">${c.tipo}</span> ${c.pv} PV</p>
      <ul>${carte}</ul>
      <button class="primario" data-azione="scegli" data-id="${c.id}">Scegli ${c.nome}</button>
    </article>`;
  }).join("");

  return `<div class="scelta">
    <header>
      <h1>Creature</h1>
      <p>Scegli la creatura con cui partire.</p>
    </header>
    <div class="iniziali">${schede}</div>
    <details class="regole">
      <summary>Come si gioca</summary>
      <ul>
        <li>Ogni turno hai <b>${ENERGIA_PER_TURNO} di energia</b> e peschi 5 carte. Ogni carta costa l'energia scritta nel cerchio.</li>
        <li>La creatura selvatica ti mostra <b>in anticipo</b> la sua prossima mossa: decidi se attaccare o difenderti.</li>
        <li>Il <b>blocco</b> para i danni fino al tuo turno successivo, poi sparisce.</li>
        <li>I tipi girano in cerchio: brace → germoglio → pietra → tuono → marea → ombra → brace. Chi batte il successivo fa ×1,5, al contrario ×0,5.</li>
        <li>Porta la selvatica al <b>25% dei PV</b> o meno e gioca <b>Cattura</b>. Se la sconfiggi, invece, non la catturi più.</li>
        <li>Da computer: tasti <kbd>1</kbd>–<kbd>9</kbd> per le carte, <kbd>E</kbd> per finire il turno.</li>
      </ul>
    </details>
  </div>`;
}

// ─────────────────────────── schermata: scontro ───────────────────────────

function htmlScontro(sc: Extract<Schermata, { nome: "scontro" }>): string {
  const s = sc.stato;
  const p = sc.precedente;
  const tuo = htmlCombattente(s, s.giocatore, "giocatore", p !== null && s.giocatore.pv < p.giocatore.pv);
  const suo = htmlCombattente(s, s.nemico, "nemico", p !== null && s.nemico.pv < p.nemico.pv);

  const energia = Array.from({ length: ENERGIA_PER_TURNO }, (_, i) => `<i class="${i < s.energia ? "piena" : ""}"></i>`).join("");
  const mano = s.mano.map((id, i) => htmlCarta(s, id, i)).join("");
  const registro = s.registro
    .slice(-6)
    .map((r) => `<li>${r}</li>`)
    .join("");

  return `<div class="scontro">
    ${suo}
    ${tuo}
    <ol class="registro" aria-live="polite">${registro}</ol>
    <div class="comandi">
      <div class="energia" title="Energia: ${s.energia} su ${ENERGIA_PER_TURNO}"><span>${s.energia}</span>${energia}</div>
      <div class="pile">Turno ${s.turno} · Mazzo ${s.mazzo.length} · Scarti ${s.scarti.length}</div>
      <button class="primario" data-azione="fine-turno">Fine turno <kbd>E</kbd></button>
    </div>
    <div class="mano">${mano || '<p class="vuota">Nessuna carta in mano.</p>'}</div>
    ${sc.avviso ? `<div class="avviso" role="alert">${sc.avviso}</div>` : ""}
    ${s.esito !== "in-corso" ? htmlFine(s) : ""}
  </div>`;
}

function htmlCombattente(s: StatoScontro, c: Combattente, lato: "giocatore" | "nemico", colpito: boolean): string {
  const cr = creatura(c.creatura);
  const percentuale = Math.round((c.pv / c.pvMax) * 100);
  const blocco = c.blocco > 0 ? `<span class="scudo" title="Blocco">🛡 ${c.blocco}</span>` : "";

  let extra = "";
  if (lato === "nemico" && s.esito === "in-corso") {
    const int = intenzioneNemico(s);
    const pezzi = [
      int.danno !== null ? `<span class="att">⚔ ${int.danno}</span>` : "",
      int.blocco !== null ? `<span class="dif">🛡 ${int.blocco}</span>` : "",
    ].join(" ");
    extra = `<p class="intenzione">Prossima mossa: <b>${int.mossa.nome}</b> ${pezzi}</p>`;
    if (catturabile(s)) extra += `<p class="catturabile">Catturabile!</p>`;
  }

  // Sulla barra del nemico, una tacca al 25%: è la soglia della cattura.
  const tacca = lato === "nemico" ? `<i class="soglia" style="left:${SOGLIA_CATTURA * 100}%"></i>` : "";

  return `<section class="lato ${lato} ${colpito ? "colpito" : ""}" style="--tipo:${COLORE[cr.tipo]}">
    <div class="ritratto">${ritratto(cr)}</div>
    <div class="info">
      <h2>${cr.nome} <span class="chip">${cr.tipo}</span> ${lato === "nemico" ? '<span class="selvatica">selvatica</span>' : ""}</h2>
      <div class="barra" role="meter" aria-valuemin="0" aria-valuemax="${c.pvMax}" aria-valuenow="${c.pv}" aria-label="PV">
        <div class="riempimento" style="width:${percentuale}%"></div>${tacca}
        <span>${c.pv} / ${c.pvMax} PV</span>
      </div>
      ${blocco}
      ${extra}
    </div>
  </section>`;
}

function htmlCarta(s: StatoScontro, id: string, i: number): string {
  const c = carta(id);
  const verifica = puoGiocare(s, i);
  const previsto = dannoPrevisto(s, c);
  const base = c.effetti.reduce((t, e) => (e.tipo === "danno" ? t + e.valore : t), 0);
  // Se il tipo cambia il danno, la carta lo dice: il giocatore non deve fare i conti a mente.
  const nota =
    previsto !== null && previsto !== base
      ? `<span class="nota ${previsto > base ? "su" : "giu"}">Ora: ${previsto} danni</span>`
      : "";
  return `<button class="carta ${verifica.ok ? "" : "spenta"}" style="--tipo:${COLORE[c.elemento]}"
      data-azione="gioca" data-i="${i}" ${verifica.ok ? "" : `title="${verifica.motivo}"`}>
    <span class="costo">${c.costo}</span>
    <span class="nome">${c.nome}</span>
    <span class="elemento">${c.elemento}</span>
    <span class="testo">${descrivi(c)}</span>
    ${nota}
    ${i < 9 ? `<kbd class="tasto">${i + 1}</kbd>` : ""}
  </button>`;
}

function htmlFine(s: StatoScontro): string {
  const suo = creatura(s.nemico.creatura).nome;
  const testi = {
    vittoria: ["Vittoria", `${suo} è fuori combattimento.`],
    catturata: ["Catturata!", `${suo} è tua. Nella prossima versione entrerà nella squadra e porterà le sue carte nel mazzo.`],
    sconfitta: ["Sconfitta", `${suo} ha avuto la meglio. Ritenta: ogni scontro è diverso.`],
  } as const;
  const [titolo, testo] = testi[s.esito as keyof typeof testi];
  return `<div class="velo">
    <div class="finestra ${s.esito}">
      <h2>${titolo}</h2>
      <p>${testo}</p>
      <div class="bottoni">
        <button class="primario" data-azione="ancora">Nuovo scontro</button>
        <button data-azione="cambia">Cambia creatura</button>
      </div>
    </div>
  </div>`;
}
