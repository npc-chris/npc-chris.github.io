"""
Deterministic non-AI asset processor for Chris Udonsi's portfolio.
Downloads 14 openly licensed Wikimedia Commons photographs and converts them into:
  1. Atkinson error-diffusion pointillism PNGs (640x480 & 560x320)
  2. Jittered stipple halftone PNGs (640x480)
  3. Subtle 8-frame calibration-sweep dithered GIFs (selected plates)
  4. Labeled 4-column visual contact sheet (_contact_sheet.png)
"""

from __future__ import annotations

import html
import json
import math
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "assets" / "raw"
POINTILLISM_DIR = ROOT / "assets" / "pointillism"
GIF_DIR = ROOT / "assets" / "gif"
SOURCES_MD = ROOT / "assets" / "SOURCES.md"

PAPER_RGB = (244, 242, 236)   # #F4F2EC
INK_RGB = (20, 20, 19)        # #141413
MUTED_RGB = (92, 90, 84)      # #5C5A54
RULE_RGB = (207, 203, 194)    # #CFCBC2
ACCENT_RGB = (217, 67, 31)    # #D9431F

USER_AGENT = "PortfolioAssetSourcing/1.0 (https://github.com/npc-chris; contact: chrisudonsi@gmail.com)"

IMAGES = [
    {
        "slug": "vernier-caliper",
        "title": "File:Vernier Caliper.jpg",
        "caption": "Mechanical vernier caliper scale",
        "gamma": 0.92,
        "make_gif": False,
    },
    {
        "slug": "cnc-spindle",
        "title": "File:3Dprint CNC spindle.jpg",
        "caption": "CNC milling / 3D print spindle assembly",
        "gamma": 0.76,
        "make_gif": True,
    },
    {
        "slug": "pcb-macro",
        "title": "File:Macro circuit board.JPG",
        "caption": "Printed circuit board trace macro",
        "gamma": 0.78,
        "make_gif": True,
    },
    {
        "slug": "lathe-arbor",
        "title": "File:Lathe Threaded Arbor With Bolt.jpg",
        "caption": "Lathe chuck and threaded steel arbor",
        "gamma": 0.88,
        "make_gif": False,
    },
    {
        "slug": "voron-extruder",
        "title": "File:Voron extruder complex.jpg",
        "caption": "Direct-drive extruder carriage assembly",
        "gamma": 0.85,
        "make_gif": False,
    },
    {
        "slug": "pantograph-mill",
        "title": "File:Pantograph milling machine 001.jpg",
        "caption": "Pantograph milling spindle head",
        "gamma": 0.88,
        "make_gif": False,
    },
    {
        "slug": "cnc-shield-stepper",
        "title": "File:Arduino UNO compatible board, CNC shield stepper motor controller, and a NEMA 17 stepper motor.jpg",
        "caption": "CNC shield controller and NEMA 17 stepper",
        "gamma": 0.82,
        "make_gif": False,
    },
    {
        "slug": "nema17-motor",
        "title": "File:Nema 17 Stepper Motor.jpg",
        "caption": "NEMA 17 stepper motor assembly",
        "gamma": 0.84,
        "make_gif": False,
    },
    {
        "slug": "grundig-oscilloscope",
        "title": "File:Grundig oscilloscope W 2-13.jpg",
        "caption": "Grundig W 2-13 bench oscilloscope",
        "gamma": 0.84,
        "make_gif": False,
    },
    {
        "slug": "heathkit-oscilloscope",
        "title": "File:Heathkit Oscilloscope.jpg",
        "caption": "Analog CRT bench oscilloscope front panel",
        "gamma": 0.82,
        "make_gif": False,
    },
    {
        "slug": "micrometer",
        "title": "File:Micrometer (screw gauge).jpg",
        "caption": "Precision screw-gauge micrometer",
        "gamma": 0.90,
        "make_gif": False,
    },
    {
        "slug": "rotring-compass",
        "title": "File:Rotring S0214750 with Rapidograph 0.5 mm drawing 1.5–15 mm circles.jpg",
        "caption": "Technical drafting compass & 0.5mm nib",
        "gamma": 0.88,
        "make_gif": False,
    },
    {
        "slug": "hp67-drivetrain",
        "title": "File:Card reader unit from calculator HP-67 with motor and drive train, el. connection to mainboard (above).jpg",
        "caption": "Electromechanical motor & gear drive train",
        "gamma": 0.82,
        "make_gif": False,
    },
    {
        "slug": "industrial-crane",
        "title": "File:Industrial crane - geograph.org.uk - 7434638.jpg",
        "caption": "Overhead steel industrial crane structure",
        "gamma": 0.86,
        "make_gif": False,
    },
]


def strip_html(raw: str) -> str:
    text = re.sub(r"<[^>]+>", "", raw or "")
    return html.unescape(" ".join(text.split()))


def fetch_commons_metadata(titles: list[str]) -> dict[str, dict]:
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(
        {
            "action": "query",
            "titles": "|".join(titles),
            "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata",
            "iiurlwidth": 1280,
            "format": "json",
        }
    )
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=25) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    by_title: dict[str, dict] = {}
    for page in data.get("query", {}).get("pages", {}).values():
        title = page.get("title", "")
        ii = page.get("imageinfo", [{}])[0]
        meta = ii.get("extmetadata", {})
        by_title[title] = {
            "title": title,
            "descriptionurl": ii.get("descriptionurl", ""),
            "download_url": ii.get("thumburl") or ii.get("url", ""),
            "original_url": ii.get("url", ""),
            "width": ii.get("width", 0),
            "height": ii.get("height", 0),
            "mime": ii.get("mime", ""),
            "license": strip_html(meta.get("LicenseShortName", {}).get("value", "Unknown")),
            "artist": strip_html(meta.get("Artist", {}).get("value", "Unknown")),
        }
    return by_title


def download_file(url: str, dest: Path) -> None:
    if dest.exists() and dest.stat().st_size > 10_000:
        return
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=30) as resp:
        dest.write_bytes(resp.read())


def prepare_gray(img: Image.Image, target_w: int, target_h: int, gamma: float = 1.0) -> np.ndarray:
    fitted = ImageOps.fit(img.convert("L"), (target_w, target_h), method=Image.Resampling.LANCZOS, centering=(0.5, 0.5))
    fitted = ImageOps.autocontrast(fitted, cutoff=2)
    fitted = fitted.filter(ImageFilter.UnsharpMask(radius=1.2, percent=135, threshold=3))
    arr = np.asarray(fitted, dtype=np.float32) / 255.0
    if gamma != 1.0:
        arr = np.power(np.clip(arr, 0.0, 1.0), gamma)
    return arr


def atkinson_dither(gray: np.ndarray, threshold: float = 0.5) -> np.ndarray:
    """Bill Atkinson 1-bit error diffusion (1/8 diffused to 6 neighbors, 6/8 total)."""
    h, w = gray.shape
    buf = gray.copy()
    out = np.zeros((h, w), dtype=np.uint8)
    for y in range(h):
        for x in range(w):
            old = buf[y, x]
            new = 1.0 if old >= threshold else 0.0
            out[y, x] = 1 if new > 0.5 else 0
            err = (old - new) / 8.0
            if x + 1 < w:
                buf[y, x + 1] += err
            if x + 2 < w:
                buf[y, x + 2] += err
            if y + 1 < h:
                if x - 1 >= 0:
                    buf[y + 1, x - 1] += err
                buf[y + 1, x] += err
                if x + 1 < w:
                    buf[y + 1, x + 1] += err
            if y + 2 < h:
                buf[y + 2, x] += err
    return out


def binary_to_paper_image(binary: np.ndarray, scale: int = 2) -> Image.Image:
    h, w = binary.shape
    rgb = np.empty((h, w, 3), dtype=np.uint8)
    rgb[binary == 1] = PAPER_RGB
    rgb[binary == 0] = INK_RGB
    img = Image.fromarray(rgb, mode="RGB")
    if scale > 1:
        img = img.resize((w * scale, h * scale), resample=Image.Resampling.NEAREST)
    return img


def stipple_halftone(img: Image.Image, out_w: int, out_h: int, cell: int = 4, gamma: float = 1.0, seed: int = 42) -> Image.Image:
    cols = out_w // cell
    rows = out_h // cell
    gray = prepare_gray(img, cols, rows, gamma=gamma)
    canvas = Image.new("RGB", (out_w, out_h), PAPER_RGB)
    draw = ImageDraw.Draw(canvas)
    rng = np.random.default_rng(seed)

    max_r = cell * 0.42
    for r in range(rows):
        for c in range(cols):
            lum = float(gray[r, c])
            darkness = 1.0 - lum
            if darkness < 0.10:
                continue
            radius = max_r * math.sqrt(darkness)
            jx = float(rng.uniform(-0.20, 0.20) * cell)
            jy = float(rng.uniform(-0.20, 0.20) * cell)
            cx = (c + 0.5) * cell + jx
            cy = (r + 0.5) * cell + jy
            draw.ellipse((cx - radius, cy - radius, cx + radius, cy + radius), fill=INK_RGB)

    m = 10
    draw.line((out_w - m - 8, m, out_w - m, m), fill=ACCENT_RGB, width=1)
    draw.line((out_w - m, m, out_w - m, m + 8), fill=ACCENT_RGB, width=1)
    return canvas


def load_mono_font(size: int = 12) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for path in ("C:/Windows/Fonts/consola.ttf", "C:/Windows/Fonts/lucon.ttf", "C:/Windows/Fonts/cour.ttf"):
        if Path(path).exists():
            return ImageFont.truetype(path, size=size)
    return ImageFont.load_default()


def make_calibration_gif(gray_small: np.ndarray, out_path: Path, scale: int = 2) -> None:
    h, w = gray_small.shape
    frames: list[Image.Image] = []
    n_frames = 8
    font = load_mono_font(11)
    for i in range(n_frames):
        thresh = 0.48 + 0.04 * math.sin(2.0 * math.pi * i / n_frames)
        binary = atkinson_dither(gray_small, threshold=thresh)
        frame = binary_to_paper_image(binary, scale=scale)
        draw = ImageDraw.Draw(frame)
        scan_y = int(((i + 0.5) / n_frames) * (h * scale))
        draw.line((0, scan_y, w * scale - 1, scan_y), fill=ACCENT_RGB, width=1)
        draw.text((10, 10), f"PASS {i + 1:02d}/{n_frames:02d}", fill=ACCENT_RGB, font=font)
        frames.append(frame.quantize(colors=4, method=Image.Quantize.MEDIANCUT))

    frames[0].save(
        out_path,
        save_all=True,
        append_images=frames[1:],
        duration=160,
        loop=0,
        optimize=True,
    )


def build_contact_sheet(items: list[dict], out_path: Path) -> None:
    cols = 4
    rows = math.ceil(len(items) / cols)
    thumb_w, thumb_h = 320, 240
    label_h = 34
    gutter = 16
    margin = 24
    header_h = 46

    sheet_w = margin * 2 + cols * thumb_w + (cols - 1) * gutter
    sheet_h = margin * 2 + header_h + rows * (thumb_h + label_h) + (rows - 1) * gutter
    sheet = Image.new("RGB", (sheet_w, sheet_h), PAPER_RGB)
    draw = ImageDraw.Draw(sheet)
    title_font = load_mono_font(15)
    label_font = load_mono_font(12)

    draw.text((margin, margin), "POINTILLISM CONTACT SHEET — 14 INDUSTRIAL PLATES (ATKINSON 1-BIT)", fill=INK_RGB, font=title_font)
    draw.line((margin, margin + 28, sheet_w - margin, margin + 28), fill=INK_RGB, width=1)

    for idx, item in enumerate(items):
        r, c = divmod(idx, cols)
        x = margin + c * (thumb_w + gutter)
        y = margin + header_h + r * (thumb_h + label_h + gutter)
        plate_path = POINTILLISM_DIR / f"{item['slug']}-atkinson.png"
        with Image.open(plate_path) as im:
            thumb = im.resize((thumb_w, thumb_h), resample=Image.Resampling.NEAREST)
        sheet.paste(thumb, (x, y))
        draw.rectangle((x, y, x + thumb_w - 1, y + thumb_h - 1), outline=RULE_RGB, width=1)
        draw.text((x, y + thumb_h + 6), f"{idx + 1:02d}  {item['slug']}", fill=INK_RGB, font=label_font)

    sheet.save(out_path, optimize=True)


def main() -> None:
    for d in (RAW_DIR, POINTILLISM_DIR, GIF_DIR):
        d.mkdir(parents=True, exist_ok=True)

    meta_map = fetch_commons_metadata([item["title"] for item in IMAGES])
    source_rows = []

    for idx, item in enumerate(IMAGES):
        slug = item["slug"]
        info = meta_map.get(item["title"])
        if not info or not info["download_url"]:
            raise RuntimeError(f"Missing Wikimedia metadata for {item['title']}")

        ext = ".png" if info["mime"] == "image/png" else ".jpg"
        raw_path = RAW_DIR / f"{slug}{ext}"
        download_file(info["download_url"], raw_path)
        time.sleep(0.35)

        with Image.open(raw_path) as src:
            gray_43 = prepare_gray(src, 320, 240, gamma=item["gamma"])
            atk_43 = binary_to_paper_image(atkinson_dither(gray_43, threshold=0.50), scale=2)
            atk_43_path = POINTILLISM_DIR / f"{slug}-atkinson.png"
            atk_43.save(atk_43_path, optimize=True)

            gray_panel = prepare_gray(src, 280, 160, gamma=item["gamma"])
            atk_panel = binary_to_paper_image(atkinson_dither(gray_panel, threshold=0.50), scale=2)
            atk_panel.save(POINTILLISM_DIR / f"{slug}-atkinson-panel.png", optimize=True)

            stipple = stipple_halftone(src, 640, 480, cell=4, gamma=item["gamma"], seed=100 + idx)
            stipple_path = POINTILLISM_DIR / f"{slug}-stipple.png"
            stipple.save(stipple_path, optimize=True)

            if item["make_gif"]:
                make_calibration_gif(gray_43, GIF_DIR / f"{slug}-dither.gif", scale=2)

        source_rows.append(
            f"| `{slug}` | {item['caption']} | [{info['title']}]({info['descriptionurl']}) | {info['license']} | {info['artist']} |"
        )
        print(f"Processed {slug}: {raw_path.stat().st_size}B raw -> {atk_43_path.name}, {stipple_path.name}")

    build_contact_sheet(IMAGES, POINTILLISM_DIR / "_contact_sheet.png")
    print("Wrote", POINTILLISM_DIR / "_contact_sheet.png")

    sources_content = "\n".join(
        [
            "# Industrial Photo Sources & Deterministic Processing",
            "",
            "All 14 photographic plates were sourced from openly licensed Wikimedia Commons photographs and processed deterministically in Python (`Pillow` + `NumPy`) using Bill Atkinson 1-bit error diffusion and jittered halftone stippling (`#F4F2EC` paper, `#141413` ink, `#D9431F` mark). Zero AI image generation was used.",
            "",
            "| Slug | Subject | Wikimedia Commons Source | License | Attribution |",
            "|---|---|---|---|---|",
            *source_rows,
            "",
        ]
    )
    SOURCES_MD.write_text(sources_content, encoding="utf-8")
    print("Wrote", SOURCES_MD)


if __name__ == "__main__":
    main()
