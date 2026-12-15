"""
Commercial Crayola/Bluey Coloring-Book Lineart & Mask Processor for Kkoryong World.
Converts pure-white-background black-ink coloring book JPGs into:
  1. assets/lineart_<id>.png  (512x512 RGBA, smooth #1E1B4B ink on 100% transparent bg)
  2. assets/mask_<id>.png     (512x512 RGBA, exact interior silhouette for Stay-in-the-Lines)
  3. assets/thumb_<id>.png    (140x140 RGBA crisp preview thumbnail for word pages)
"""
from pathlib import Path
from collections import deque
import json
import sys
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(r"C:\Users\박영식\Claude_Workspace\Orca-Lab\kkoryong_world")
ASSETS = ROOT / "assets"
SIZE = 512
INK_RGB = (30, 27, 75)  # #1E1B4B rich storybook ink


def dilate_bool(mask: np.ndarray, radius: int = 1) -> np.ndarray:
    img = Image.fromarray((mask.astype(np.uint8) * 255))
    img = img.filter(ImageFilter.MaxFilter(2 * radius + 1))
    return np.array(img) > 127


def erode_bool(mask: np.ndarray, radius: int = 1) -> np.ndarray:
    img = Image.fromarray((mask.astype(np.uint8) * 255))
    img = img.filter(ImageFilter.MinFilter(2 * radius + 1))
    return np.array(img) > 127


def exterior_flood_fill(barrier: np.ndarray) -> np.ndarray:
    """Return boolean mask of pixels reachable from image border without crossing barrier."""
    h, w = barrier.shape
    visited = np.zeros((h, w), dtype=bool)
    q = deque()

    def try_push(y, x):
        if not barrier[y, x] and not visited[y, x]:
            visited[y, x] = True
            q.append((y, x))

    for x in range(w):
        try_push(0, x)
        try_push(h - 1, x)
    for y in range(h):
        try_push(y, 0)
        try_push(y, w - 1)

    while q:
        y, x = q.popleft()
        if y > 0 and not barrier[y - 1, x] and not visited[y - 1, x]:
            visited[y - 1, x] = True
            q.append((y - 1, x))
        if y + 1 < h and not barrier[y + 1, x] and not visited[y + 1, x]:
            visited[y + 1, x] = True
            q.append((y + 1, x))
        if x > 0 and not barrier[y, x - 1] and not visited[y, x - 1]:
            visited[y, x - 1] = True
            q.append((y, x - 1))
        if x + 1 < w and not barrier[y, x + 1] and not visited[y, x + 1]:
            visited[y, x + 1] = True
            q.append((y, x + 1))

    return visited


def process_one(word_id: str, src_path: Path, make_thumb: bool = False) -> dict:
    im = Image.open(src_path).convert("RGB")
    arr = np.array(im, dtype=np.float32)
    lum = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]

    # Auto-crop to bounding box of ink pixels with clean square centering
    ink_pts = np.argwhere(lum < 210)
    if len(ink_pts) == 0:
        raise ValueError(f"No ink found in {src_path}")
    y0, x0 = ink_pts.min(axis=0)
    y1, x1 = ink_pts.max(axis=0)
    bw = x1 - x0 + 1
    bh = y1 - y0 + 1

    cropped = im.crop((int(x0), int(y0), int(x1 + 1), int(y1 + 1)))
    pad = int(SIZE * 0.065)
    avail = SIZE - pad * 2
    scale = min(avail / bw, avail / bh)
    nw = max(1, int(round(bw * scale)))
    nh = max(1, int(round(bh * scale)))
    resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)

    canvas = Image.new("RGB", (SIZE, SIZE), (255, 255, 255))
    ox = (SIZE - nw) // 2
    oy = (SIZE - nh) // 2
    canvas.paste(resized, (ox, oy))

    # Build smooth transparent lineart RGBA
    carr = np.array(canvas, dtype=np.float32)
    clum = 0.299 * carr[:, :, 0] + 0.587 * carr[:, :, 1] + 0.114 * carr[:, :, 2]

    # Map luminance [140..236] -> alpha [255..0] smoothly (crisp ink, zero grey haze)
    alpha = np.clip((236.0 - clum) / (236.0 - 140.0), 0.0, 1.0)
    # Slight S-curve contrast boost for ultra-clean vector-like lines
    alpha = np.clip((alpha ** 0.85) * 255.0, 0, 255).astype(np.uint8)
    alpha[clum >= 236.0] = 0

    lineart_rgba = np.zeros((SIZE, SIZE, 4), dtype=np.uint8)
    lineart_rgba[:, :, 0] = INK_RGB[0]
    lineart_rgba[:, :, 1] = INK_RGB[1]
    lineart_rgba[:, :, 2] = INK_RGB[2]
    lineart_rgba[:, :, 3] = alpha

    lineart_out = ASSETS / f"lineart_{word_id}.png"
    Image.fromarray(lineart_rgba, mode="RGBA").save(lineart_out, optimize=True)

    # Build clean Stay-in-the-Lines interior silhouette mask
    barrier = clum < 205.0
    # Close tiny 1-2px micro-gaps along outer contour so exterior flood-fill never leaks inside
    closed_barrier = erode_bool(dilate_bool(barrier, 2), 1)
    exterior = exterior_flood_fill(closed_barrier)
    interior = ~exterior
    # Ensure ink outline itself is included in mask for zero edge gaps under lines
    interior = interior | barrier

    mask_rgba = np.zeros((SIZE, SIZE, 4), dtype=np.uint8)
    mask_rgba[interior] = (255, 255, 255, 255)
    mask_out = ASSETS / f"mask_{word_id}.png"
    Image.fromarray(mask_rgba, mode="RGBA").save(mask_out, optimize=True)

    if make_thumb:
        # Clean rounded card preview thumbnail on warm paper tint
        thumb = Image.new("RGBA", (SIZE, SIZE), (255, 252, 245, 255))
        thumb.alpha_composite(Image.fromarray(lineart_rgba, mode="RGBA"))
        thumb = thumb.resize((160, 160), Image.Resampling.LANCZOS)
        thumb.save(ASSETS / f"thumb_{word_id}.png", optimize=True)

    ink_pct = float((alpha > 128).mean() * 100.0)
    mask_pct = float(interior.mean() * 100.0)
    return {
        "id": word_id,
        "ink_pct": round(ink_pct, 2),
        "mask_pct": round(mask_pct, 2),
        "lineart": str(lineart_out),
        "mask": str(mask_out),
    }


def main():
    if len(sys.argv) < 2:
        print("Usage: process_coloring_books.py <manifest_json>")
        sys.exit(1)
    manifest = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8-sig"))
    results = []
    for entry in manifest:
        res = process_one(entry["id"], Path(entry["src"]), make_thumb=entry.get("thumb", False))
        results.append(res)
        print(f"OK {res['id']:12s} | ink={res['ink_pct']:5.2f}% | mask={res['mask_pct']:5.2f}%")
    print(f"TOTAL PROCESSED: {len(results)}")


if __name__ == "__main__":
    main()
