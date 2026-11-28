"""Convert 3D .glb ASCII PNG plates and rotating GIFs into carbon-ink (#141413) stages."""

from __future__ import annotations

import base64
import io
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
GLB_DIR = ROOT / "assets" / "ascii" / "glb"
GIF_DIR = ROOT / "assets" / "gif"
SCRATCH = Path(
    r"C:\Users\HP\.gemini\antigravity\brain\565149ca-c799-49d6-8d21-d07c13e67e66\scratch"
)

SLUGS = [
    "gearbox-assy",
    "2cylinder-engine",
    "reciprocating-saw",
    "chronograph-watch",
]

BG_DARK = np.array([20.0, 20.0, 19.0], dtype=np.float32)      # #141413
FG_LIGHT = np.array([244.0, 242.0, 236.0], dtype=np.float32) # #F4F2EC


def invert_frame_to_carbon(im: Image.Image) -> Image.Image:
    """Map light-paper ASCII artwork onto pure #141413 ground with #F4F2EC glyphs."""
    arr = np.asarray(im.convert("RGB"), dtype=np.float32)
    lum = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]

    # Erase outer light-gray border/reticle (>=190 lum) cleanly to pure #141413.
    t = np.clip((185.0 - lum) / (185.0 - 20.0), 0.0, 1.0)
    # Slight gamma curve so crisp ASCII glyphs read brightly against #141413.
    t = np.power(t, 0.72)

    out = BG_DARK[None, None, :] + t[:, :, None] * (FG_LIGHT - BG_DARK)[None, None, :]

    # Preserve strong warm orange glyphs if present.
    orange_mask = (arr[:, :, 0] - arr[:, :, 2]) > 65
    if np.any(orange_mask):
        out[orange_mask] = np.array([255.0, 123.0, 87.0], dtype=np.float32)

    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), mode="RGB")


def main() -> None:
    dark_thumbs: list[Image.Image] = []
    compact_b64: dict[str, str] = {}

    for slug in SLUGS:
        src_png = GLB_DIR / f"{slug}.png"
        dark_png = GLB_DIR / f"{slug}-dark.png"
        im = Image.open(src_png)
        inv = invert_frame_to_carbon(im)
        inv.save(dark_png, format="PNG", optimize=True)
        dark_thumbs.append(inv)

        # Build compact PNG for Figma upload (< 5,800 base64 chars)
        chosen_b64 = ""
        chosen_sz = (240, 180)
        for sz in [(480, 360), (420, 315), (360, 270), (320, 240), (280, 210), (240, 180)]:
            buf = io.BytesIO()
            inv.resize(sz, Image.NEAREST).convert(
                "P", palette=Image.ADAPTIVE, colors=8
            ).save(buf, format="PNG", optimize=True)
            b64 = base64.b64encode(buf.getvalue()).decode("ascii")
            chosen_b64 = b64
            chosen_sz = sz
            if len(b64) <= 5800:
                break
        compact_b64[slug] = chosen_b64
        print(f"{slug}-dark.png compact {chosen_sz}: {len(chosen_b64)} b64 chars")

        # Convert animated GIF frames to carbon-ink dark version
        src_gif = GIF_DIR / f"{slug}-ascii.gif"
        dst_gif = GIF_DIR / f"{slug}-ascii-dark.gif"
        gif = Image.open(src_gif)
        frames: list[Image.Image] = []
        durations: list[int] = []
        for idx in range(getattr(gif, "n_frames", 1)):
            gif.seek(idx)
            durations.append(gif.info.get("duration", 90))
            frames.append(
                invert_frame_to_carbon(gif).convert(
                    "P", palette=Image.ADAPTIVE, colors=16
                )
            )
        frames[0].save(
            dst_gif,
            save_all=True,
            append_images=frames[1:],
            duration=durations,
            loop=0,
            optimize=True,
        )
        print(f"Saved {dst_gif.name} ({len(frames)} frames)")

    # Build 2x2 contact sheet for visual verification
    w, h = dark_thumbs[0].size
    sheet = Image.new("RGB", (w * 2 + 24, h * 2 + 24), (12, 12, 11))
    draw = ImageDraw.Draw(sheet)
    positions = [(8, 8), (w + 16, 8), (8, h + 16), (w + 16, h + 16)]
    for (px, py), th, slug in zip(positions, dark_thumbs, SLUGS):
        sheet.paste(th, (px, py))
        draw.text((px + 10, py + 8), f"{slug}.glb (CARBON #141413)", fill=(255, 123, 87))
    sheet_path = GLB_DIR / "_glb_ascii_dark_sheet.png"
    sheet.save(sheet_path, format="PNG", optimize=True)
    print(f"Saved {sheet_path}")

    SCRATCH.mkdir(parents=True, exist_ok=True)
    (SCRATCH / "dark4.json").write_text(json.dumps(compact_b64), encoding="utf-8")


if __name__ == "__main__":
    main()
