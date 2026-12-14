import { stratiDi } from "../asset/strati.ts";

/**
 * I livelli del 3D DENTRO una carta (13/12/2026). `htmlCarta` segna solo chi li ha (`carta--strati`
 * e `data-strati`): le tre immagini in più entrano qui, la prima volta che la carta si inclina o
 * va in scena (`inclina.ts`, le buste, il duello). Nell'album le carte sono decine, e tre immagini
 * mascherate per ognuna, quasi tutte mai toccate, sarebbero lavoro buttato per il telefono.
 *
 * Da ferma la carta resta quella dipinta: i livelli si accendono solo con `.inclinata` o
 * `.in-scena` (`gioco.css`), e a riposo combaciano col disegno. Cornice e targhetta sono il disegno
 * stesso (lo stesso file, già in cache) visto attraverso la loro maschera; la creatura è l'unico
 * file nuovo da scaricare.
 *
 * L'ordine, dal fondo: il disegno senza la creatura (che arretra e si sfuoca), la cornice, la
 * creatura, la targhetta (che copre i piedi). Nella cromatica tutto sta dentro la finestra, sotto il
 * velo olografico. Il disegno vero resta fermo sotto: coperto dal fondo, non si vede.
 *
 * I livelli si accendono solo quando le loro immagini sono pronte (`pronti`, 14/12/2026). Prima si
 * accendevano subito, e al primo passaggio del mouse la carta arretrava sfocata per un attimo SENZA
 * la creatura davanti, che stava ancora arrivando: uno dei «bug» che Giulio vedeva passandoci sopra.
 */
export function vestiStrati(el: HTMLElement): void {
  if (!el.classList.contains("carta--strati") || el.querySelector(".strati")) return;
  const s = stratiDi(el.dataset.strati ?? null);
  const base = el.querySelector<HTMLImageElement>(".carta-img");
  if (!s || !base) return;
  const disegno = base.getAttribute("src") ?? "";
  const box = document.createElement("span");
  box.className = "strati";
  box.setAttribute("aria-hidden", "true");
  const strato = (classe: string, src: string, maschera = "") => {
    const im = document.createElement("img");
    im.className = `strato ${classe}`;
    im.alt = "";
    im.draggable = false;
    im.decoding = "async";
    im.src = src;
    if (maschera) im.style.setProperty("--maschera", `url("${maschera}")`);
    return im;
  };
  const livelli = [strato("strato-fondo", s.fondo), strato("strato-cornice", disegno, s.cornice), strato("strato-creatura", s.creatura), strato("strato-targa", disegno, s.targa)];
  box.append(...livelli);
  // `decode` aspetta anche il download. Se un file manca la carta resta piatta, come senza livelli.
  Promise.all(livelli.map((im) => im.decode()))
    .then(() => box.classList.add("pronti"))
    .catch(() => {});
  const olo = el.querySelector(".carta-olo");
  if (olo) olo.before(box);
  else (el.querySelector(".carta-fondo") ?? base).after(box);
}
