"""
I LIVELLI DEL 3D delle carte (13/12/2026, Giulio: «fai gli effetti 3D sulle carte nel gioco come
quella che mi hai fatto vedere»). Una carta è un'immagine intera, cornice compresa; per il 3D a
strati servono tre pezzi in più, che questo script ricava da solo:

- la MASCHERA DELLA CORNICE: dove sta la cornice (opaca) e dove la finestra del disegno;
- la MASCHERA DELLA TARGHETTA: la parte di cornice sotto la finestra, col nome, che copre i piedi;
- la CREATURA scontornata, su fondo trasparente.

Dove si prende la cornice. Prima fra le cornici vere in `~/Downloads/Carte/Cornice*.png` (PNG con
la finestra trasparente, della misura della carta): si sceglie quella i cui pixel opachi coincidono
con la carta. Se nessuna coincide e la linea ha almeno due carte (Rokan, Felvar, Varkhân), la
cornice sono i pixel UGUALI in tutte le sue carte: il disegno cambia da una forma all'altra, la
cornice no. Una carta sola senza cornice (King Morris) e gli aiuti restano piatti.

La creatura la stacca `rembg` col modello `birefnet-general-lite`, solo dentro la finestra. Fino al
14/12/2026 era `isnet-anime`: su 14 carte su 79 restituiva una maschera così debole che la creatura
usciva vuota (Vaelor, Silvar, Doran…), e su una ventina si teneva lo sfondo (Rael, Volkar). BiRefNet
è più lento (5-6 s a carta contro 1) ma le stacca tutte. Prende ancora, a volte, un pezzo di sfondo
e taglia dritto al bordo della finestra: per questo
la creatura si sfuma vicino ai bordi, così quando il livello si sposta non si vede la cucitura.

Uso (serve Python con `rembg[cpu]` e `pillow`; `node`/`npm` non c'entrano):
    python scripts/strati.py                 # tutte le carte che non hanno ancora i livelli
    python scripts/strati.py --tutte         # rifà anche quelle che li hanno
    python scripts/strati.py Cinerio Neris   # solo le carte il cui file comincia così

Scrive in `asset/strati/`: `<carta>.webp` (la creatura), `maschere/<cornice>-cornice.webp` e
`-targa.webp`, e `strati.json` (carta → cornice), che il gioco legge (`src/asset/strati.ts`).
"""
import json
import sys
import unicodedata
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageStat

RADICE = Path(__file__).resolve().parent.parent
CARTE = RADICE / "asset" / "carte"
USCITA = RADICE / "asset" / "strati"
CORNICI = Path.home() / "Downloads" / "Carte"

LARGHEZZA_CREATURA = 720
LARGHEZZA_MASCHERA = 360
SFUMA = 70  # px dell'originale: quanto si sfuma la creatura verso il bordo della finestra
# Scarto medio (0-255) fra la cornice e la carta sui pixel opachi: sotto questo, è la sua cornice.
SCARTO_MASSIMO = 14
# Disegni così fitti che nessun modello separa la creatura dal fondo (provati il 14/12/2026
# isnet-anime, isnet-general-use, birefnet-general-lite e birefnet-general): ne usciva una creatura
# a pezzi, con le ali o le zampe staccate dal corpo. Meglio una carta piatta che un 3D rotto.
SEMPRE_PIATTE = {"Pyralis-utility-1", "Felvar-control-1"}


def semplice(s: str) -> str:
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return "".join(c for c in s if c.isalnum())


def linea(nome_file: str) -> str:
    return nome_file.split("-")[0]


def piccola(im: Image.Image, lato: int = 260) -> Image.Image:
    return im.resize((lato, round(im.size[1] * lato / im.size[0])), Image.BILINEAR)


def scarto(carta: Image.Image, cornice: Image.Image) -> float:
    """Lo scarto medio fra carta e cornice dove la cornice è opaca (in piccolo, per fare presto)."""
    c, f = piccola(carta.convert("RGB")), piccola(cornice)
    a = f.getchannel("A").point(lambda v: 255 if v > 200 else 0)
    if (ImageStat.Stat(a).mean[0] / 255) * a.size[0] * a.size[1] < 200:
        return 999.0
    diff = ImageChops.difference(c, f.convert("RGB")).convert("L")
    return ImageStat.Stat(diff, a).mean[0]


def cornici_vere() -> dict[str, Image.Image]:
    out = {}
    for p in sorted(CORNICI.glob("Cornice*.png")):
        im = Image.open(p)
        if im.mode != "RGBA":
            continue  # senza trasparenza non dice dov'è la finestra (Cornice Felvar)
        chiave = semplice(p.stem.replace("Cornice", "").replace("dorata", "").replace("con targa", "").replace("di ", ""))
        out[chiave[:12]] = im
    return out


def cornice_per_consenso(file: list[Path]) -> Image.Image | None:
    """La cornice di una linea senza file suo: i pixel uguali in tutte le sue carte."""
    imm = [Image.open(f).convert("RGB") for f in file]
    if len(imm) < 2 or len({i.size for i in imm}) != 1:
        return None
    W, H = imm[0].size
    uguali = Image.new("L", (W, H), 255)
    for altra in imm[1:]:
        d = ImageChops.difference(imm[0], altra).convert("L").point(lambda v: 255 if v < 18 else 0)
        uguali = ImageChops.multiply(uguali, d)
    # Via i puntini isolati nel disegno, chiusi i buchi nella cornice.
    uguali = uguali.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(5))
    f = imm[0].convert("RGBA")
    f.putalpha(uguali)
    return f


def finestra(alfa: Image.Image) -> tuple[int, int, int, int] | None:
    """Il rettangolo della finestra: la zona trasparente più grande, attorno al centro."""
    # I puntini opachi dentro il disegno (le zone uguali fra due forme, nelle cornici per consenso)
    # non devono fermare la ricerca: allargare il vuoto di 15 px li mangia, e il bordo vero, più
    # spesso, resta. I 7 px persi sui lati si restituiscono in fondo.
    vuoto = alfa.point(lambda v: 255 if v < 128 else 0).filter(ImageFilter.MaxFilter(15))
    W, H = alfa.size
    # La finestra contiene il centro del disegno (un po' sopra il centro della carta).
    cx, cy = W // 2, int(H * 0.42)
    if vuoto.getpixel((cx, cy)) == 0:
        return None
    box = vuoto.getbbox()
    if not box:
        return None
    # Solo la parte trasparente collegata alla finestra: righe e colonne dal centro finché c'è vuoto.
    x0 = cx
    while x0 > 0 and vuoto.getpixel((x0 - 1, cy)):
        x0 -= 1
    x1 = cx
    while x1 < W - 1 and vuoto.getpixel((x1 + 1, cy)):
        x1 += 1
    y0 = cy
    while y0 > 0 and vuoto.getpixel((cx, y0 - 1)):
        y0 -= 1
    y1 = cy
    while y1 < H - 1 and vuoto.getpixel((cx, y1 + 1)):
        y1 += 1
    if x1 - x0 < W * 0.5 or y1 - y0 < H * 0.4:
        return None
    return x0 + 7, y0 + 7, x1 - 7, y1 - 7


def maschera(alfa: Image.Image, nome: str) -> None:
    m = Image.new("RGBA", alfa.size, (255, 255, 255, 0))
    m.putalpha(alfa)
    m = m.resize((LARGHEZZA_MASCHERA, round(alfa.size[1] * LARGHEZZA_MASCHERA / alfa.size[0])), Image.LANCZOS)
    m.save(USCITA / "maschere" / f"{nome}.webp", quality=70, method=6)


def main() -> None:
    from rembg import new_session, remove

    argomenti = [a for a in sys.argv[1:] if not a.startswith("--")]
    tutte = "--tutte" in sys.argv
    (USCITA / "maschere").mkdir(parents=True, exist_ok=True)
    indice_path = USCITA / "strati.json"
    indice: dict[str, dict] = json.loads(indice_path.read_text("utf-8")) if indice_path.exists() else {}

    vere = cornici_vere()
    file = sorted(CARTE.glob("*.png"))
    per_linea: dict[str, list[Path]] = {}
    for f in file:
        per_linea.setdefault(linea(f.stem), []).append(f)

    sessione = new_session("birefnet-general-lite")
    fatte, piatte = 0, []
    cornici_fatte: dict[str, tuple] = {}
    for f in file:
        if argomenti and not any(f.stem.startswith(a) for a in argomenti):
            continue
        if not tutte and f.stem in indice and (USCITA / f"{f.stem}.webp").exists():
            continue
        if f.stem in SEMPRE_PIATTE:
            indice.pop(f.stem, None)
            (USCITA / f"{f.stem}.webp").unlink(missing_ok=True)
            piatte.append(f.stem)
            continue
        carta = Image.open(f).convert("RGB")
        W, H = carta.size

        # 1. La cornice: un file vero che coincide, o i pixel uguali della linea.
        scelta, chiave = None, None
        candidati = [(scarto(carta, c), k, c) for k, c in vere.items() if c.size == carta.size]
        if candidati:
            s, k, c = min(candidati, key=lambda x: x[0])
            if s < SCARTO_MASSIMO:
                scelta, chiave = c, k
        if scelta is None:
            l = linea(f.stem)
            chiave = semplice(l)[:12]
            if chiave in cornici_fatte:
                scelta = cornici_fatte[chiave][0]
            else:
                scelta = cornice_per_consenso(per_linea.get(l, []))
        if scelta is None:
            piatte.append(f.stem)
            continue
        alfa = scelta.getchannel("A")
        box = finestra(alfa)
        if not box:
            piatte.append(f.stem)
            continue
        x0, y0, x1, y1 = box
        if chiave not in vere:
            # Cornice per consenso: dentro la finestra è tutto disegno, anche dove due forme coincidono.
            alfa = alfa.copy()
            ImageDraw.Draw(alfa).rectangle([x0 + 2, y0 + 2, x1 - 2, y1 - 2], fill=0)

        # 2. Le maschere della cornice, una volta per cornice.
        if chiave not in cornici_fatte:
            scelta = scelta.copy()
            scelta.putalpha(alfa)
            opaca = alfa.point(lambda v: 255 if v > 128 else 0).filter(ImageFilter.GaussianBlur(1))
            targa = Image.new("L", (W, H), 0)
            ImageDraw.Draw(targa).rectangle([0, y1 - 6, W, H], fill=255)
            maschera(opaca, f"{chiave}-cornice")
            maschera(ImageChops.multiply(opaca, targa), f"{chiave}-targa")
            cornici_fatte[chiave] = (scelta, box)

        # 3. La creatura: solo dentro la finestra, sfumata vicino ai bordi.
        riquadro = (x0 + 4, y0 + 4, x1 - 4, y1)
        dentro = remove(carta.crop(riquadro), session=sessione).convert("RGBA")
        creatura = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        creatura.paste(dentro, riquadro[:2])
        a = creatura.getchannel("A").point(lambda v: 0 if v < 90 else v)
        bordi = Image.new("L", (W, H), 0)
        d = ImageDraw.Draw(bordi)
        bx0, by0, bx1, by1 = riquadro
        for k in range(SFUMA):
            d.rectangle([bx0 + k, by0 + k, bx1 - k, by1 + 200], outline=round(255 * k / SFUMA))
        d.rectangle([bx0 + SFUMA, by0 + SFUMA, bx1 - SFUMA, by1 + 200], fill=255)
        a = ImageChops.multiply(a, bordi).filter(ImageFilter.GaussianBlur(0.8))
        creatura.putalpha(a)
        creatura = creatura.resize((LARGHEZZA_CREATURA, round(H * LARGHEZZA_CREATURA / W)), Image.LANCZOS)
        creatura.save(USCITA / f"{f.stem}.webp", quality=80, method=6)
        indice[f.stem] = {"cornice": chiave}
        fatte += 1
        print(f"ok {f.stem} (cornice {chiave})", flush=True)

    indice_path.write_text(json.dumps(dict(sorted(indice.items())), ensure_ascii=False, indent=1) + "\n", "utf-8")
    print(f"\n{fatte} carte con i livelli; piatte: {', '.join(piatte) or 'nessuna'}")


if __name__ == "__main__":
    main()
