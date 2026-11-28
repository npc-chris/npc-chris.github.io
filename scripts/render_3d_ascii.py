"""
3D-Model-to-ASCII Art Generator (inspired by skiper-ui.com/skiper14 AsciiSimulation).
Vectorized NumPy 3D SDF raymarching + Phong directional/rim shading + ambient occlusion
mapped onto dense monospace ASCII characters.

Generates for each 3D model:
  - assets/ascii/3d/<name>.txt          (104x54 ASCII art)
  - assets/ascii/3d/<name>.png          (640x480 crisp light archival plate)
  - assets/ascii/3d/<name>-dark.png     (640x480 crisp inverted dark plate)
  - assets/gif/<name>-ascii.gif         (24-frame 360-deg rotating 3D ASCII animation)
  - assets/ascii/3d/_3d_ascii_sheet.png (2x2 contact sheet)
"""

from __future__ import annotations

import math
from pathlib import Path
from typing import Callable

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT_3D = ROOT / "assets" / "ascii" / "3d"
OUT_GIF = ROOT / "assets" / "gif"

PAPER_RGB = (244, 242, 236)   # #F4F2EC
INK_RGB = (20, 20, 19)        # #141413
RULE_RGB = (207, 203, 194)    # #CFCBC2
ACCENT_RGB = (217, 67, 31)    # #D9431F

# Ordered from empty space to densest ink
ASCII_RAMP = " .,:;-=+*#%@"


# --- SDF Primitives (Vectorized NumPy, shape (..., 3)) ---

def sd_box(p: np.ndarray, b: tuple[float, float, float]) -> np.ndarray:
    q = np.abs(p) - np.array(b, dtype=np.float32)
    outside = np.linalg.norm(np.maximum(q, 0.0), axis=-1)
    inside = np.minimum(np.maximum(q[..., 0], np.maximum(q[..., 1], q[..., 2])), 0.0)
    return outside + inside


def sd_round_box(p: np.ndarray, b: tuple[float, float, float], r: float) -> np.ndarray:
    return sd_box(p, b) - r


def sd_cylinder_y(p: np.ndarray, r: float, h: float) -> np.ndarray:
    d_xz = np.sqrt(p[..., 0] ** 2 + p[..., 2] ** 2) - r
    d_y = np.abs(p[..., 1]) - h
    return np.minimum(np.maximum(d_xz, d_y), 0.0) + np.sqrt(np.maximum(d_xz, 0.0) ** 2 + np.maximum(d_y, 0.0) ** 2)


def sd_torus(p: np.ndarray, major_r: float, minor_r: float) -> np.ndarray:
    q_x = np.sqrt(p[..., 0] ** 2 + p[..., 2] ** 2) - major_r
    return np.sqrt(q_x ** 2 + p[..., 1] ** 2) - minor_r


def op_smooth_union(d1: np.ndarray, d2: np.ndarray, k: float) -> np.ndarray:
    h = np.clip(0.5 + 0.5 * (d2 - d1) / k, 0.0, 1.0)
    return d2 * (1.0 - h) + d1 * h - k * h * (1.0 - h)


# --- 4 Industrial / Engineering 3D SDF Models ---

def sdf_spur_gear(p: np.ndarray) -> np.ndarray:
    """12-tooth 3D mechanical spur gear with recessed web, 4 lightening holes, and central hub."""
    x, y, z = p[..., 0], p[..., 1], p[..., 2]
    r = np.sqrt(x * x + z * z)
    ang = np.arctan2(z, x)

    # 12 sharp involute-style teeth
    tooth_wave = np.clip(np.cos(12.0 * ang) * 3.0, -1.0, 1.0)
    outer_r = 1.04 + 0.17 * tooth_wave
    gear_body = np.maximum(r - outer_r, np.abs(y) - 0.15)

    # Recessed web ring on top/bottom
    web_ring = np.maximum(np.maximum(r - 0.84, 0.44 - r), 0.06 - np.abs(y))
    d = np.maximum(gear_body, -web_ring)

    # Raised central hub
    hub = sd_cylinder_y(p, 0.42, 0.24)
    d = np.minimum(d, hub)

    # Clear central shaft bore
    bore = r - 0.23
    d = np.maximum(d, -bore)

    # 4 radial lightening holes in the web
    for k in range(4):
        a = k * (math.pi / 2.0) + math.pi / 4.0
        hx = 0.64 * math.cos(a)
        hz = 0.64 * math.sin(a)
        hole_r = np.sqrt((x - hx) ** 2 + (z - hz) ** 2) - 0.13
        d = np.maximum(d, -hole_r)

    return d * 0.65


def sdf_ic_package(p: np.ndarray) -> np.ndarray:
    """3D QFP microcontroller IC package with chamfered body, pin-1 dimple, and 4-side gullwing pins."""
    x, y, z = p[..., 0], p[..., 1], p[..., 2]
    body = sd_round_box(p, (0.68, 0.10, 0.68), 0.03)

    # Pin-1 recessed dot on top corner
    dot = np.sqrt((x + 0.46) ** 2 + (y - 0.14) ** 2 + (z + 0.46) ** 2) - 0.08
    d = np.maximum(body, -dot)

    # 4 crisp metallic pins per side along X and Z with clear air gaps
    pin_spacing = 0.34
    px_local = np.mod(x + 0.5 * pin_spacing, pin_spacing) - 0.5 * pin_spacing
    pz_edge = np.abs(z) - 0.94
    py_pin = y + 0.04
    p_pins_z = np.stack([px_local, py_pin, pz_edge], axis=-1)
    pins_z = sd_box(p_pins_z, (0.04, 0.035, 0.24))
    pins_z = np.maximum(pins_z, 0.68 - np.abs(z))
    pins_z = np.maximum(pins_z, np.abs(x) - 0.58)

    pz_local = np.mod(z + 0.5 * pin_spacing, pin_spacing) - 0.5 * pin_spacing
    px_edge = np.abs(x) - 0.94
    p_pins_x = np.stack([px_edge, py_pin, pz_local], axis=-1)
    pins_x = sd_box(p_pins_x, (0.24, 0.035, 0.04))
    pins_x = np.maximum(pins_x, 0.68 - np.abs(x))
    pins_x = np.maximum(pins_x, np.abs(z) - 0.58)

    d = np.minimum(d, np.minimum(pins_z, pins_x))
    return d * 0.72


def sdf_cnc_spindle(p: np.ndarray) -> np.ndarray:
    """3D stepped CNC spindle housing with cooling fins, flange, collet nut, and endmill bit."""
    # Rotate slightly into upright-diagonal axis inside local space
    x, y, z = p[..., 0], p[..., 1], p[..., 2]
    r = np.sqrt(x * x + z * z)

    # Upper motor cylinder with radial cooling fins
    motor = sd_cylinder_y(p - np.array([0.0, 0.42, 0.0], dtype=np.float32), 0.52, 0.58)
    fin_wave = np.sin(y * 34.0)
    in_fin_band = (y > -0.08) & (y < 0.92)
    motor = motor - np.where(in_fin_band, 0.04 * fin_wave, 0.0)

    # Mounting flange collar
    flange = sd_cylinder_y(p - np.array([0.0, -0.22, 0.0], dtype=np.float32), 0.70, 0.11)
    d = op_smooth_union(motor, flange, 0.04)

    # Tapered bearing nose + collet nut
    nose = sd_cylinder_y(p - np.array([0.0, -0.52, 0.0], dtype=np.float32), 0.34, 0.22)
    # Hex-like collet facets
    ang = np.arctan2(z, x)
    collet_r = 0.25 + 0.025 * np.cos(6.0 * ang)
    collet = np.maximum(r - collet_r, np.abs(y + 0.80) - 0.14)
    d = np.minimum(d, np.minimum(nose, collet))

    # Endmill cutter tool tip
    bit = sd_cylinder_y(p - np.array([0.0, -1.08, 0.0], dtype=np.float32), 0.09, 0.22)
    d = np.minimum(d, bit)

    # 4 mounting bolt bosses on flange
    for k in range(4):
        a = k * (math.pi / 2.0) + math.pi / 4.0
        bx = 0.56 * math.cos(a)
        bz = 0.56 * math.sin(a)
        bolt = np.sqrt((x - bx) ** 2 + (z - bz) ** 2) - 0.055
        bolt_cyl = np.maximum(bolt, np.abs(y + 0.22) - 0.15)
        d = np.minimum(d, bolt_cyl)

    return d * 0.72


def sdf_torus_knot(p: np.ndarray) -> np.ndarray:
    """Interlocking (2,3) mechanical torus knot — crisp sculptural Skiper-UI ASCII staple."""
    x, y, z = p[..., 0], p[..., 1], p[..., 2]
    r = np.sqrt(x * x + z * z)
    phi = np.arctan2(z, x)

    # Project into rotating torus cross-section twisted by 1.5 * phi
    q_x = r - 0.76
    q_y = y
    twist = 1.5 * phi
    ct = np.cos(twist)
    st = np.sin(twist)
    rx = ct * q_x - st * q_y
    ry = st * q_x + ct * q_y

    # Two lobes inside the twisted cross-section
    d1 = np.sqrt((rx - 0.26) ** 2 + ry ** 2) - 0.19
    d2 = np.sqrt((rx + 0.26) ** 2 + ry ** 2) - 0.19
    return np.minimum(d1, d2) * 0.68


MODELS = [
    {
        "slug": "3d-spur-gear",
        "title": "3D Spur Gear (12-Tooth)",
        "sdf": sdf_spur_gear,
        "cam_dist": 2.45,
        "elev": 0.96,
        "azim": 0.65,
        "target_y": 0.0,
    },
    {
        "slug": "3d-ic-package",
        "title": "3D QFP Microcontroller IC",
        "sdf": sdf_ic_package,
        "cam_dist": 2.45,
        "elev": 0.98,
        "azim": 0.72,
        "target_y": 0.0,
    },
    {
        "slug": "3d-cnc-spindle",
        "title": "3D CNC Spindle & Collet",
        "sdf": sdf_cnc_spindle,
        "cam_dist": 2.85,
        "elev": 0.34,
        "azim": 0.55,
        "target_y": -0.10,
    },
    {
        "slug": "3d-torus-knot",
        "title": "3D Mechanical Torus Knot",
        "sdf": sdf_torus_knot,
        "cam_dist": 2.35,
        "elev": 0.55,
        "azim": 0.60,
        "target_y": 0.0,
    },
]


# --- Vectorized Raymarcher -> ASCII Grid ---

def estimate_normal(sdf: Callable[[np.ndarray], np.ndarray], p: np.ndarray, eps: float = 0.0025) -> np.ndarray:
    dx = np.array([eps, 0.0, 0.0], dtype=np.float32)
    dy = np.array([0.0, eps, 0.0], dtype=np.float32)
    dz = np.array([0.0, 0.0, eps], dtype=np.float32)
    nx = sdf(p + dx) - sdf(p - dx)
    ny = sdf(p + dy) - sdf(p - dy)
    nz = sdf(p + dz) - sdf(p - dz)
    n = np.stack([nx, ny, nz], axis=-1)
    norm = np.linalg.norm(n, axis=-1, keepdims=True) + 1e-8
    return n / norm


def render_ascii_grid(
    sdf: Callable[[np.ndarray], np.ndarray],
    cols: int,
    rows: int,
    aspect_screen: float,
    cam_dist: float,
    elev: float,
    azim: float,
    target_y: float = 0.0,
) -> list[str]:
    target = np.array([0.0, target_y, 0.0], dtype=np.float32)
    ro = target + np.array(
        [
            cam_dist * math.cos(elev) * math.cos(azim),
            cam_dist * math.sin(elev),
            cam_dist * math.cos(elev) * math.sin(azim),
        ],
        dtype=np.float32,
    )
    forward = target - ro
    forward = forward / np.linalg.norm(forward)
    world_up = np.array([0.0, 1.0, 0.0], dtype=np.float32)
    right = np.cross(forward, world_up)
    right = right / np.linalg.norm(right)
    up = np.cross(right, forward)

    # Pixel coordinates in [-1, 1] * aspect
    xs = (np.linspace(0.5, cols - 0.5, cols, dtype=np.float32) / cols * 2.0 - 1.0) * aspect_screen
    ys = -(np.linspace(0.5, rows - 0.5, rows, dtype=np.float32) / rows * 2.0 - 1.0)
    gx, gy = np.meshgrid(xs, ys)

    focal = 1.75
    rd = (
        gx[..., None] * right[None, None, :]
        + gy[..., None] * up[None, None, :]
        + focal * forward[None, None, :]
    )
    rd = rd / np.linalg.norm(rd, axis=-1, keepdims=True)

    # Raymarch
    t = np.zeros((rows, cols), dtype=np.float32)
    active = np.ones((rows, cols), dtype=bool)
    hit = np.zeros((rows, cols), dtype=bool)
    max_dist = cam_dist + 2.6

    for _ in range(56):
        if not np.any(active):
            break
        pts = ro[None, None, :] + t[..., None] * rd
        d = sdf(pts)
        newly_hit = active & (d < 0.0025)
        hit |= newly_hit
        active &= ~newly_hit
        t = np.where(active, t + np.maximum(d, 0.002), t)
        active &= t < max_dist

    # Shade hits
    intensity = np.zeros((rows, cols), dtype=np.float32)
    if np.any(hit):
        hit_pts = ro[None, :] + t[hit][:, None] * rd[hit]
        normals = estimate_normal(sdf, hit_pts)

        # Key light + cool/rim back light + ambient for crisp readable edges
        l1 = np.array([0.62, 0.72, 0.30], dtype=np.float32)
        l1 /= np.linalg.norm(l1)
        l2 = np.array([-0.65, 0.25, -0.70], dtype=np.float32)
        l2 /= np.linalg.norm(l2)

        diff1 = np.maximum(np.sum(normals * l1[None, :], axis=-1), 0.0)
        diff2 = np.maximum(np.sum(normals * l2[None, :], axis=-1), 0.0)

        view_dir = -rd[hit]
        half_vec = l1[None, :] + view_dir
        half_vec /= np.linalg.norm(half_vec, axis=-1, keepdims=True) + 1e-8
        spec = np.power(np.maximum(np.sum(normals * half_vec, axis=-1), 0.0), 22.0)

        # Fresnel rim boosts silhouette definition in ASCII
        fresnel = np.power(1.0 - np.maximum(np.sum(normals * view_dir, axis=-1), 0.0), 2.2)

        # 1-sample SDF ambient occlusion darkens pockets, gear tooth roots, and pin gaps
        ao = np.clip(0.45 + 0.55 * (sdf(hit_pts + 0.09 * normals) / 0.09), 0.25, 1.0)

        shade = (0.08 + 0.70 * diff1 + 0.14 * diff2 + 0.26 * spec + 0.15 * fresnel) * ao
        intensity[hit] = np.clip(shade, 0.10, 1.0)

    n_ramp = len(ASCII_RAMP) - 1
    lines: list[str] = []
    for r in range(rows):
        chars = []
        for c in range(cols):
            val = float(intensity[r, c])
            if val <= 0.0:
                chars.append(" ")
            else:
                idx = min(n_ramp, max(1, int(round(val * n_ramp))))
                chars.append(ASCII_RAMP[idx])
        lines.append("".join(chars))
    return lines


def load_mono_font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for path in ("C:/Windows/Fonts/consola.ttf", "C:/Windows/Fonts/lucon.ttf", "C:/Windows/Fonts/cour.ttf"):
        if Path(path).exists():
            return ImageFont.truetype(path, size=size)
    return ImageFont.load_default()


def render_ascii_image(
    lines: list[str],
    out_w: int,
    out_h: int,
    font: ImageFont.FreeTypeFont | ImageFont.ImageFont,
    char_w: float,
    line_h: float,
    bg_rgb: tuple[int, int, int],
    fg_rgb: tuple[int, int, int],
    show_mark: bool = True,
) -> Image.Image:
    cols = len(lines[0])
    rows = len(lines)
    grid_w = cols * char_w
    grid_h = rows * line_h
    ox = (out_w - grid_w) / 2.0
    oy = (out_h - grid_h) / 2.0

    img = Image.new("RGB", (out_w, out_h), bg_rgb)
    draw = ImageDraw.Draw(img)
    for r, line in enumerate(lines):
        draw.text((ox, oy + r * line_h), line, fill=fg_rgb, font=font)

    if show_mark:
        m = 12
        draw.line((out_w - m - 8, m, out_w - m, m), fill=ACCENT_RGB, width=1)
        draw.line((out_w - m, m, out_w - m, m + 8), fill=ACCENT_RGB, width=1)
    return img


def build_contact_sheet(rendered_paths: list[tuple[str, str, Path]], out_path: Path) -> None:
    cols = 2
    rows = 2
    thumb_w, thumb_h = 480, 360
    label_h = 34
    gutter = 20
    margin = 24
    header_h = 46

    sheet_w = margin * 2 + cols * thumb_w + (cols - 1) * gutter
    sheet_h = margin * 2 + header_h + rows * (thumb_h + label_h) + (rows - 1) * gutter
    sheet = Image.new("RGB", (sheet_w, sheet_h), PAPER_RGB)
    draw = ImageDraw.Draw(sheet)
    title_font = load_mono_font(15)
    label_font = load_mono_font(12)

    draw.text((margin, margin), "3D-TO-ASCII MODELS — PHONG SHADED MONOSPACE RENDERS (SKIPER-UI STYLE)", fill=INK_RGB, font=title_font)
    draw.line((margin, margin + 28, sheet_w - margin, margin + 28), fill=INK_RGB, width=1)

    for idx, (slug, title, path) in enumerate(rendered_paths):
        r, c = divmod(idx, cols)
        x = margin + c * (thumb_w + gutter)
        y = margin + header_h + r * (thumb_h + label_h + gutter)
        with Image.open(path) as im:
            thumb = im.resize((thumb_w, thumb_h), resample=Image.Resampling.LANCZOS)
        sheet.paste(thumb, (x, y))
        draw.rectangle((x, y, x + thumb_w - 1, y + thumb_h - 1), outline=RULE_RGB, width=1)
        draw.text((x, y + thumb_h + 7), f"{idx + 1:02d}  {slug} — {title}", fill=INK_RGB, font=label_font)

    sheet.save(out_path, optimize=True)


def main() -> None:
    OUT_3D.mkdir(parents=True, exist_ok=True)
    OUT_GIF.mkdir(parents=True, exist_ok=True)

    # Hero PNG layout metrics (640x480)
    font_hero = load_mono_font(10)
    char_w_hero = float(font_hero.getlength("M"))
    line_h_hero = round(char_w_hero * 1.52, 2)
    cols_hero, rows_hero = 104, 54
    aspect_hero = (cols_hero * char_w_hero) / (rows_hero * line_h_hero)

    # GIF layout metrics (480x360)
    font_gif = load_mono_font(9)
    char_w_gif = float(font_gif.getlength("M"))
    line_h_gif = round(char_w_gif * 1.52, 2)
    cols_gif, rows_gif = 88, 44
    aspect_gif = (cols_gif * char_w_gif) / (rows_gif * line_h_gif)

    sheet_entries: list[tuple[str, str, Path]] = []

    for model in MODELS:
        slug = model["slug"]
        lines = render_ascii_grid(
            model["sdf"],
            cols=cols_hero,
            rows=rows_hero,
            aspect_screen=aspect_hero,
            cam_dist=model["cam_dist"],
            elev=model["elev"],
            azim=model["azim"],
            target_y=model["target_y"],
        )
        txt_path = OUT_3D / f"{slug}.txt"
        txt_path.write_text("\n".join(lines) + "\n", encoding="utf-8")

        light_png = render_ascii_image(lines, 640, 480, font_hero, char_w_hero, line_h_hero, PAPER_RGB, INK_RGB, show_mark=True)
        light_path = OUT_3D / f"{slug}.png"
        light_png.save(light_path, optimize=True)

        dark_png = render_ascii_image(lines, 640, 480, font_hero, char_w_hero, line_h_hero, INK_RGB, PAPER_RGB, show_mark=True)
        dark_png.save(OUT_3D / f"{slug}-dark.png", optimize=True)

        # 24-frame 360-degree rotating ASCII GIF
        frames: list[Image.Image] = []
        n_frames = 24
        for f in range(n_frames):
            az = model["azim"] + (2.0 * math.pi * f / n_frames)
            glines = render_ascii_grid(
                model["sdf"],
                cols=cols_gif,
                rows=rows_gif,
                aspect_screen=aspect_gif,
                cam_dist=model["cam_dist"],
                elev=model["elev"],
                azim=az,
                target_y=model["target_y"],
            )
            gimg = render_ascii_image(glines, 480, 360, font_gif, char_w_gif, line_h_gif, PAPER_RGB, INK_RGB, show_mark=False)
            frames.append(gimg.quantize(colors=8, method=Image.Quantize.MEDIANCUT))

        gif_path = OUT_GIF / f"{slug}-ascii.gif"
        frames[0].save(gif_path, save_all=True, append_images=frames[1:], duration=90, loop=0, optimize=True)

        sheet_entries.append((slug, model["title"], light_path))
        print(f"Generated {slug}: {txt_path.name}, {light_path.name}, {gif_path.name}")

    sheet_path = OUT_3D / "_3d_ascii_sheet.png"
    build_contact_sheet(sheet_entries, sheet_path)
    print("Wrote", sheet_path)


if __name__ == "__main__":
    main()
