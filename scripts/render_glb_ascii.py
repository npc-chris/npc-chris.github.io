"""
Real 3D .glb CAD Model -> ASCII Art Generator (skiper-ui.com / skiper14 style).
Downloads 4 openly licensed Khronos glTF-Binary (.glb) industrial/mechanical CAD models,
decodes their real 3D triangle meshes and scene-graph transforms, and renders:
  - assets/models/<slug>.glb                  (ready for interactive Three.js AsciiSimulation)
  - assets/ascii/glb/<slug>.txt               (104x54 Phong-shaded ASCII)
  - assets/ascii/glb/<slug>.png               (640x480 archival paper plate)
  - assets/gif/<slug>-ascii.gif               (24-frame 360-deg rotating 3D ASCII GIF)
  - assets/ascii/glb/_glb_ascii_sheet.png     (2x2 labeled contact sheet)
"""

from __future__ import annotations

import json
import math
import struct
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
MODELS_DIR = ROOT / "assets" / "models"
OUT_GLB_ASCII = ROOT / "assets" / "ascii" / "glb"
OUT_GIF = ROOT / "assets" / "gif"
SOURCES_MD = ROOT / "assets" / "SOURCES.md"

PAPER_RGB = (244, 242, 236)   # #F4F2EC
INK_RGB = (20, 20, 19)        # #141413
RULE_RGB = (207, 203, 194)    # #CFCBC2
ACCENT_RGB = (217, 67, 31)    # #D9431F

USER_AGENT = "PortfolioAssetSourcing/1.0 (https://github.com/npc-chris)"
ASCII_RAMP = " .:-=+*#%@"

GLB_MODELS = [
    {
        "slug": "gearbox-assy",
        "filename": "GearboxAssy.glb",
        "title": "Gearbox Assembly (Khronos CAD)",
        "url": "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/main/2.0/GearboxAssy/glTF-Binary/GearboxAssy.glb",
        "source_page": "https://github.com/KhronosGroup/glTF-Sample-Models/tree/main/2.0/GearboxAssy",
        "license": "CC BY 4.0 / Khronos Sample",
        "elev": 0.48,
        "azim": 0.88,
        "zoom": 1.85,
    },
    {
        "slug": "2cylinder-engine",
        "filename": "2CylinderEngine.glb",
        "title": "2-Cylinder Engine (Khronos CAD)",
        "url": "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/main/2.0/2CylinderEngine/glTF-Binary/2CylinderEngine.glb",
        "source_page": "https://github.com/KhronosGroup/glTF-Sample-Models/tree/main/2.0/2CylinderEngine",
        "license": "CC BY 4.0 / Khronos Sample",
        "elev": 0.44,
        "azim": 0.78,
        "zoom": 1.80,
    },
    {
        "slug": "reciprocating-saw",
        "filename": "ReciprocatingSaw.glb",
        "title": "Reciprocating Saw (Khronos CAD)",
        "url": "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/main/2.0/ReciprocatingSaw/glTF-Binary/ReciprocatingSaw.glb",
        "source_page": "https://github.com/KhronosGroup/glTF-Sample-Models/tree/main/2.0/ReciprocatingSaw",
        "license": "CC BY 4.0 / Khronos Sample",
        "elev": 0.28,
        "azim": 1.25,
        "zoom": 2.05,
    },
    {
        "slug": "chronograph-watch",
        "filename": "ChronographWatch.glb",
        "title": "Chronograph Watch (Khronos Sample)",
        "url": "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/ChronographWatch/glTF-Binary/ChronographWatch.glb",
        "source_page": "https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/ChronographWatch",
        "license": "CC BY 4.0 / Khronos Sample",
        "elev": 0.55,
        "azim": 0.55,
        "zoom": 1.32,
    },
]

COMP_DTYPES = {
    5120: (np.int8, 1),
    5121: (np.uint8, 1),
    5122: (np.int16, 2),
    5123: (np.uint16, 2),
    5125: (np.uint32, 4),
    5126: (np.float32, 4),
}

TYPE_COUNTS = {
    "SCALAR": 1,
    "VEC2": 2,
    "VEC3": 3,
    "VEC4": 4,
    "MAT4": 16,
}


def download_glb(url: str, dest: Path) -> None:
    if dest.exists() and dest.stat().st_size > 10_000:
        return
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=60) as resp:
        dest.write_bytes(resp.read())


def parse_glb(path: Path) -> tuple[dict, bytes]:
    raw = path.read_bytes()
    magic, version, length = struct.unpack_from("<4sII", raw, 0)
    if magic != b"glTF":
        raise ValueError(f"Not a GLB file: {path}")

    offset = 12
    gltf_json = None
    bin_blob = b""
    while offset < len(raw):
        chunk_len, chunk_type = struct.unpack_from("<II", raw, offset)
        offset += 8
        chunk_data = raw[offset : offset + chunk_len]
        offset += chunk_len
        if chunk_type == 0x4E4F534A:  # JSON
            gltf_json = json.loads(chunk_data.decode("utf-8"))
        elif chunk_type == 0x004E4942:  # BIN
            bin_blob = chunk_data

    if gltf_json is None:
        raise ValueError(f"Missing JSON chunk in {path}")
    return gltf_json, bin_blob


def read_accessor(gltf: dict, bin_blob: bytes, acc_idx: int) -> np.ndarray:
    acc = gltf["accessors"][acc_idx]
    bv = gltf["bufferViews"][acc["bufferView"]]
    comp_type = acc["componentType"]
    dtype, comp_size = COMP_DTYPES[comp_type]
    n_comp = TYPE_COUNTS[acc["type"]]
    count = acc["count"]

    base_offset = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    default_stride = comp_size * n_comp
    stride = bv.get("byteStride", default_stride)

    if stride == default_stride:
        arr = np.frombuffer(bin_blob, dtype=dtype, count=count * n_comp, offset=base_offset)
        arr = arr.reshape((count, n_comp)) if n_comp > 1 else arr.reshape((count,))
    else:
        rows = []
        for i in range(count):
            pos = base_offset + i * stride
            rows.append(np.frombuffer(bin_blob, dtype=dtype, count=n_comp, offset=pos))
        arr = np.vstack(rows) if n_comp > 1 else np.concatenate(rows)

    return arr.astype(np.float32) if comp_type == 5126 else arr


def node_local_matrix(node: dict) -> np.ndarray:
    if "matrix" in node:
        # glTF matrices are column-major
        return np.array(node["matrix"], dtype=np.float64).reshape((4, 4)).T

    t = np.array(node.get("translation", [0.0, 0.0, 0.0]), dtype=np.float64)
    q = np.array(node.get("rotation", [0.0, 0.0, 0.0, 1.0]), dtype=np.float64)  # x, y, z, w
    s = np.array(node.get("scale", [1.0, 1.0, 1.0]), dtype=np.float64)

    x, y, z, w = q
    n = math.sqrt(x * x + y * y + z * z + w * w) or 1.0
    x, y, z, w = x / n, y / n, z / n, w / n

    rot = np.array(
        [
            [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
            [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
            [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
        ],
        dtype=np.float64,
    )
    m = np.eye(4, dtype=np.float64)
    m[:3, :3] = rot * s[None, :]
    m[:3, 3] = t
    return m


def extract_triangles_from_glb(path: Path) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Returns normalized triangle vertices v0, v1, v2 of shape (M, 3) float32."""
    gltf, bin_blob = parse_glb(path)
    if "KHR_draco_mesh_compression" in gltf.get("extensionsRequired", []):
        raise RuntimeError(f"{path.name} requires Draco decompression")

    nodes = gltf.get("nodes", [])
    meshes = gltf.get("meshes", [])
    scenes = gltf.get("scenes", [])
    scene_idx = gltf.get("scene", 0)
    root_nodes = scenes[scene_idx].get("nodes", []) if scenes else list(range(len(nodes)))

    v0_list, v1_list, v2_list = [], [], []

    def visit(node_idx: int, parent_mat: np.ndarray) -> None:
        node = nodes[node_idx]
        world_mat = parent_mat @ node_local_matrix(node)
        if "mesh" in node:
            mesh = meshes[node["mesh"]]
            for prim in mesh.get("primitives", []):
                mode = prim.get("mode", 4)
                if mode not in (4, 5):
                    continue
                pos_idx = prim.get("attributes", {}).get("POSITION")
                if pos_idx is None:
                    continue
                pos = read_accessor(gltf, bin_blob, pos_idx).astype(np.float64)
                ones = np.ones((pos.shape[0], 1), dtype=np.float64)
                world_pos = (pos @ world_mat[:3, :3].T) + world_mat[:3, 3][None, :]
                _ = ones

                if "indices" in prim:
                    idx = read_accessor(gltf, bin_blob, prim["indices"]).astype(np.int64).reshape(-1)
                else:
                    idx = np.arange(pos.shape[0], dtype=np.int64)

                if mode == 4:
                    n_tri = len(idx) // 3
                    if n_tri == 0:
                        continue
                    tris = idx[: n_tri * 3].reshape((n_tri, 3))
                else:  # TRIANGLE_STRIP
                    if len(idx) < 3:
                        continue
                    t0 = idx[:-2]
                    t1 = idx[1:-1]
                    t2 = idx[2:]
                    tris = np.stack([t0, t1, t2], axis=-1)
                    odd = np.arange(len(tris)) % 2 == 1
                    tris[odd, 1], tris[odd, 2] = tris[odd, 2].copy(), tris[odd, 1].copy()

                v0_list.append(world_pos[tris[:, 0]])
                v1_list.append(world_pos[tris[:, 1]])
                v2_list.append(world_pos[tris[:, 2]])

        for child in node.get("children", []):
            visit(child, world_mat)

    identity = np.eye(4, dtype=np.float64)
    for r in root_nodes:
        visit(r, identity)

    if not v0_list:
        raise RuntimeError(f"No triangle geometry extracted from {path.name}")

    v0 = np.vstack(v0_list)
    v1 = np.vstack(v1_list)
    v2 = np.vstack(v2_list)

    all_pts = np.vstack([v0, v1, v2])
    vmin = all_pts.min(axis=0)
    vmax = all_pts.max(axis=0)
    center = 0.5 * (vmin + vmax)
    radius = float(np.linalg.norm(all_pts - center[None, :], axis=-1).max()) or 1.0

    v0 = ((v0 - center[None, :]) / radius).astype(np.float32)
    v1 = ((v1 - center[None, :]) / radius).astype(np.float32)
    v2 = ((v2 - center[None, :]) / radius).astype(np.float32)
    return v0, v1, v2


def sample_surface_points(
    v0: np.ndarray, v1: np.ndarray, v2: np.ndarray, n_samples: int = 85_000, seed: int = 7
) -> tuple[np.ndarray, np.ndarray]:
    """Area-weighted deterministic barycentric surface sampling + analytical triangle normals."""
    e1 = v1 - v0
    e2 = v2 - v0
    cross = np.cross(e1, e2)
    areas = 0.5 * np.linalg.norm(cross, axis=-1)
    valid = areas > 1e-10
    v0, e1, e2, cross, areas = v0[valid], e1[valid], e2[valid], cross[valid], areas[valid]

    norms = cross / (np.linalg.norm(cross, axis=-1, keepdims=True) + 1e-10)
    probs = areas / areas.sum()

    rng = np.random.default_rng(seed)
    tri_idx = rng.choice(len(areas), size=n_samples, replace=True, p=probs)
    r1 = np.sqrt(rng.random(n_samples, dtype=np.float32))
    r2 = rng.random(n_samples, dtype=np.float32)
    u = 1.0 - r1
    v = r1 * (1.0 - r2)
    w = r1 * r2

    pts = u[:, None] * v0[tri_idx] + v[:, None] * (v0[tri_idx] + e1[tri_idx]) + w[:, None] * (v0[tri_idx] + e2[tri_idx])
    pt_norms = norms[tri_idx].astype(np.float32)
    return pts.astype(np.float32), pt_norms


def render_points_to_ascii(
    pts: np.ndarray,
    norms: np.ndarray,
    cols: int,
    rows: int,
    aspect_screen: float,
    elev: float,
    azim: float,
    zoom: float = 1.15,
) -> list[str]:
    """Projects 3D surface cloud + Phong shading onto a 2x2 oversampled z-buffer -> ASCII."""
    cam_dist = 2.65
    ro = np.array(
        [
            cam_dist * math.cos(elev) * math.cos(azim),
            cam_dist * math.sin(elev),
            cam_dist * math.cos(elev) * math.sin(azim),
        ],
        dtype=np.float32,
    )
    forward = -ro / np.linalg.norm(ro)
    world_up = np.array([0.0, 1.0, 0.0], dtype=np.float32)
    right = np.cross(forward, world_up)
    right /= np.linalg.norm(right)
    up = np.cross(right, forward)

    rel = pts - ro[None, :]
    z_cam = rel @ forward
    x_cam = rel @ right
    y_cam = rel @ up

    focal = 1.75 * zoom
    ndc_x = (x_cam / np.maximum(z_cam, 0.2)) * (focal / aspect_screen)
    ndc_y = (y_cam / np.maximum(z_cam, 0.2)) * focal

    # Double-resolution z-buffer (2x2 subpixels per ASCII cell)
    W = cols * 2
    H = rows * 2
    px = np.floor((ndc_x * 0.5 + 0.5) * W).astype(np.int32)
    py = np.floor((-ndc_y * 0.5 + 0.5) * H).astype(np.int32)

    # Lighting in world space (ensure two-sided normals face camera for non-closed meshes)
    view_dir = -rel / (np.linalg.norm(rel, axis=-1, keepdims=True) + 1e-8)
    facing = np.sum(norms * view_dir, axis=-1)
    n_eff = np.where(facing[:, None] < 0.0, -norms, norms)

    l1 = right * 0.55 + up * 0.70 - forward * 0.45
    l1 /= np.linalg.norm(l1)
    l2 = -right * 0.60 + up * 0.20 + forward * 0.50
    l2 /= np.linalg.norm(l2)

    diff1 = np.maximum(n_eff @ l1, 0.0)
    diff2 = np.maximum(n_eff @ l2, 0.0)
    half_vec = l1[None, :] + view_dir
    half_vec /= np.linalg.norm(half_vec, axis=-1, keepdims=True) + 1e-8
    spec = np.power(np.maximum(np.sum(n_eff * half_vec, axis=-1), 0.0), 18.0)
    fresnel = np.power(1.0 - np.abs(facing), 2.0)

    shade = np.clip(0.20 + 0.78 * diff1 + 0.22 * diff2 + 0.32 * spec + 0.22 * fresnel, 0.16, 1.0)

    # Splat 2x2 subpixel footprint to prevent micro-gaps
    z_q = np.clip(((z_cam - 0.5) / 5.0) * 65530.0, 1.0, 65530.0).astype(np.uint32)
    s_q = np.clip(shade * 65535.0, 1.0, 65535.0).astype(np.uint32)
    packed_base = (z_q.astype(np.uint64) << 16) | s_q.astype(np.uint64)

    buf = np.full(H * W, np.uint64(0xFFFFFFFFFFFFFFFF), dtype=np.uint64)
    for dx, dy in ((0, 0), (1, 0), (0, 1)):
        sx = px + dx
        sy = py + dy
        valid = (sx >= 0) & (sx < W) & (sy >= 0) & (sy < H) & (z_cam > 0.2)
        idx = sy[valid] * W + sx[valid]
        np.minimum.at(buf, idx, packed_base[valid])

    grid = buf.reshape((rows, 2, cols, 2))
    # For each 2x2 ASCII cell, pick the closest foreground subpixel
    cell_min = grid.min(axis=(1, 3))
    hit_mask = cell_min != np.uint64(0xFFFFFFFFFFFFFFFF)
    cell_shade = (cell_min & np.uint64(0xFFFF)).astype(np.float32) / 65535.0

    n_ramp = len(ASCII_RAMP) - 1
    lines: list[str] = []
    for r in range(rows):
        row_chars = []
        for c in range(cols):
            if not hit_mask[r, c]:
                row_chars.append(" ")
            else:
                val = float(cell_shade[r, c])
                idx = min(n_ramp, max(1, int(round(val * n_ramp))))
                row_chars.append(ASCII_RAMP[idx])
        lines.append("".join(row_chars))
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
    ox = (out_w - cols * char_w) / 2.0
    oy = (out_h - rows * line_h) / 2.0
    img = Image.new("RGB", (out_w, out_h), bg_rgb)
    draw = ImageDraw.Draw(img)
    for r, line in enumerate(lines):
        draw.text((ox, oy + r * line_h), line, fill=fg_rgb, font=font)
    if show_mark:
        m = 12
        draw.line((out_w - m - 8, m, out_w - m, m), fill=ACCENT_RGB, width=1)
        draw.line((out_w - m, m, out_w - m, m + 8), fill=ACCENT_RGB, width=1)
    return img


def build_contact_sheet(entries: list[tuple[str, str, int, Path]], out_path: Path) -> None:
    cols, rows = 2, 2
    thumb_w, thumb_h = 480, 360
    label_h, gutter, margin, header_h = 36, 20, 24, 46
    sheet_w = margin * 2 + cols * thumb_w + (cols - 1) * gutter
    sheet_h = margin * 2 + header_h + rows * (thumb_h + label_h) + (rows - 1) * gutter
    sheet = Image.new("RGB", (sheet_w, sheet_h), PAPER_RGB)
    draw = ImageDraw.Draw(sheet)
    title_font = load_mono_font(15)
    label_font = load_mono_font(12)

    draw.text((margin, margin), "REAL 3D .GLB CAD MODELS — PHONG SHADED ASCII RENDERS", fill=INK_RGB, font=title_font)
    draw.line((margin, margin + 28, sheet_w - margin, margin + 28), fill=INK_RGB, width=1)

    for idx, (slug, title, tri_count, path) in enumerate(entries):
        r, c = divmod(idx, cols)
        x = margin + c * (thumb_w + gutter)
        y = margin + header_h + r * (thumb_h + label_h + gutter)
        with Image.open(path) as im:
            thumb = im.resize((thumb_w, thumb_h), resample=Image.Resampling.LANCZOS)
        sheet.paste(thumb, (x, y))
        draw.rectangle((x, y, x + thumb_w - 1, y + thumb_h - 1), outline=RULE_RGB, width=1)
        draw.text((x, y + thumb_h + 7), f"{idx + 1:02d}  {slug} ({tri_count:,} tris) — {title}", fill=INK_RGB, font=label_font)

    sheet.save(out_path, optimize=True)


def main() -> None:
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    OUT_GLB_ASCII.mkdir(parents=True, exist_ok=True)
    OUT_GIF.mkdir(parents=True, exist_ok=True)

    font_hero = load_mono_font(10)
    char_w_hero = float(font_hero.getlength("M"))
    line_h_hero = round(char_w_hero * 1.52, 2)
    cols_hero, rows_hero = 104, 54
    aspect_hero = (cols_hero * char_w_hero) / (rows_hero * line_h_hero)

    font_gif = load_mono_font(9)
    char_w_gif = float(font_gif.getlength("M"))
    line_h_gif = round(char_w_gif * 1.52, 2)
    cols_gif, rows_gif = 88, 44
    aspect_gif = (cols_gif * char_w_gif) / (rows_gif * line_h_gif)

    sheet_entries: list[tuple[str, str, int, Path]] = []
    source_rows: list[str] = []

    for idx, model in enumerate(GLB_MODELS):
        slug = model["slug"]
        glb_path = MODELS_DIR / model["filename"]
        download_glb(model["url"], glb_path)

        v0, v1, v2 = extract_triangles_from_glb(glb_path)
        tri_count = len(v0)
        pts, norms = sample_surface_points(v0, v1, v2, n_samples=95_000, seed=10 + idx)

        lines = render_points_to_ascii(
            pts, norms, cols_hero, rows_hero, aspect_hero, model["elev"], model["azim"], zoom=model["zoom"]
        )
        (OUT_GLB_ASCII / f"{slug}.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")

        light_path = OUT_GLB_ASCII / f"{slug}.png"
        render_ascii_image(lines, 640, 480, font_hero, char_w_hero, line_h_hero, PAPER_RGB, INK_RGB, show_mark=True).save(
            light_path, optimize=True
        )

        # 24-frame 360-deg rotating 3D ASCII GIF
        pts_gif, norms_gif = sample_surface_points(v0, v1, v2, n_samples=60_000, seed=20 + idx)
        frames: list[Image.Image] = []
        n_frames = 24
        for f in range(n_frames):
            az = model["azim"] + (2.0 * math.pi * f / n_frames)
            glines = render_points_to_ascii(
                pts_gif, norms_gif, cols_gif, rows_gif, aspect_gif, model["elev"], az, zoom=model["zoom"]
            )
            gimg = render_ascii_image(glines, 480, 360, font_gif, char_w_gif, line_h_gif, PAPER_RGB, INK_RGB, show_mark=False)
            frames.append(gimg.quantize(colors=8, method=Image.Quantize.MEDIANCUT))

        gif_path = OUT_GIF / f"{slug}-ascii.gif"
        frames[0].save(gif_path, save_all=True, append_images=frames[1:], duration=90, loop=0, optimize=True)

        sheet_entries.append((slug, model["title"], tri_count, light_path))
        source_rows.append(
            f"| `{slug}` | `{model['filename']}` ({tri_count:,} tris) | [{model['title']}]({model['source_page']}) | {model['license']} |"
        )
        print(f"Rendered {slug}: {glb_path.stat().st_size:,}B, {tri_count:,} tris -> {light_path.name}, {gif_path.name}")

    sheet_path = OUT_GLB_ASCII / "_glb_ascii_sheet.png"
    build_contact_sheet(sheet_entries, sheet_path)
    print("Wrote", sheet_path)

    # Append or update 3D GLB section in SOURCES.md
    sources_text = SOURCES_MD.read_text(encoding="utf-8") if SOURCES_MD.exists() else ""
    marker = "## 3D `.glb` Interactive Model Sources"
    base_text = sources_text.split(marker)[0].rstrip()
    glb_section = "\n".join(
        [
            "",
            "",
            marker,
            "",
            "Openly licensed Khronos glTF-Binary (`.glb`) 3D mechanical models stored in `assets/models/` for interactive Three.js `AsciiSimulation` rendering, with deterministic Phong-shaded ASCII plates and 24-frame rotating GIFs.",
            "",
            "| Slug | File & Geometry | Source | License |",
            "|---|---|---|---|",
            *source_rows,
            "",
        ]
    )
    SOURCES_MD.write_text(base_text + glb_section, encoding="utf-8")
    print("Updated", SOURCES_MD)


if __name__ == "__main__":
    main()
