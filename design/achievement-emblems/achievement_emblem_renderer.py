"""
DotaGuess 3.0 — Python/Pillow emblem production specification.
This file defines the production pipeline and validation only. It DOES NOT render
any emblem until an individual record is approved and a matching source asset exists.
Canvas: 512x512 RGBA, transparent. Web derivative: 256x256.
"""
from __future__ import annotations
import json, math, random
from pathlib import Path
from PIL import Image, ImageFilter, ImageChops, ImageEnhance, ImageDraw

ROOT = Path(__file__).resolve().parent
DB_PATH = ROOT / "achievement-emblem-database.json"
ASSET_DIR = ROOT / "assets"
OUTPUT_DIR = ROOT / "output"
SIZE = 512
SAFE_MARGIN = 24

# The art source is the focal object, not a vector silhouette drawn from scratch.
# Every source must have recorded provenance and a compatible license.
REQUIRED_ASSET_FIELDS = {"file", "source", "author", "license", "usage", "native_size"}
LAYER_ORDER = (
    "ambient_backlight",       # broad, low-opacity colored light behind the object
    "rear_fragments",          # tiny stone/metal fragments, sparse and directional
    "aura_and_runes",          # category-specific magic, restrained and non-uniform
    "contact_shadow",          # soft alpha shadow immediately behind focal object
    "focal_object",            # high-detail licensed transparent fantasy artwork
    "material_highlights",     # metallic glints, edge light, gem reflections
    "surface_damage",          # fine scratches, chips, patina, engraved marks
    "foreground_particles",   # a few depth-separated embers/dust/sparks
    "final_grade",             # color grade, contrast, subtle vignette without opaque bg
)

MATERIAL_PROFILES = {
    "common": {"metal": "#8c6040", "gold": "#c08a4d", "accent": "#7d2924"},
    "uncommon": {"metal": "#a66b35", "gold": "#d6a24e", "accent": "#385d70"},
    "rare": {"metal": "#46546b", "gold": "#b8c7d8", "accent": "#8d3b35"},
    "epic": {"metal": "#382b50", "gold": "#c18b43", "accent": "#5d3b8c"},
    "legendary": {"metal": "#172d36", "gold": "#e2b85e", "accent": "#7b3ca0"},
}

def load_database():
    data = json.loads(DB_PATH.read_text(encoding="utf-8"))
    entries = data["achievements"]
    ids = [x["achievementId"] for x in entries]
    if len(entries) != 120 or len(set(ids)) != 120:
        raise ValueError(f"Expected 120 unique achievement plans, got {len(entries)} / {len(set(ids))}")
    if data["rules"]["canvas"] != "512x512":
        raise ValueError("Database canvas must remain 512x512")
    return data

def validate_source_asset(record: dict) -> Path:
    missing = REQUIRED_ASSET_FIELDS - set(record)
    if missing:
        raise ValueError(f"Asset provenance missing fields: {sorted(missing)}")
    file = (ASSET_DIR / record["file"]).resolve()
    if not file.exists():
        raise FileNotFoundError(file)
    with Image.open(file) as im:
        if im.mode not in ("RGBA", "LA"):
            raise ValueError(f"{file.name}: source must preserve transparency (RGBA/LA), got {im.mode}")
        if min(im.size) < 256:
            raise ValueError(f"{file.name}: source is below 256px; reject as primary focal art")
    return file

def fit_focal_object(source: Image.Image, max_box=(430, 430)) -> Image.Image:
    """Preserve aspect ratio and transparency; never stretch or crop the focal art."""
    image = source.convert("RGBA").copy()
    image.thumbnail(max_box, Image.Resampling.LANCZOS)
    return image

def alpha_shadow(layer: Image.Image, blur=18, offset=(0, 12), opacity=0.62):
    """Create a soft contact shadow from alpha only; keep the canvas transparent."""
    alpha = layer.getchannel("A")
    shadow = Image.new("RGBA", layer.size, (0, 0, 0, 0))
    shadow.putalpha(alpha.point(lambda p: int(p * opacity)).filter(ImageFilter.GaussianBlur(blur)))
    shifted = Image.new("RGBA", layer.size, (0, 0, 0, 0))
    shifted.alpha_composite(shadow, offset)
    return shifted

def colored_aura(layer: Image.Image, rgb, blur=26, opacity=0.28):
    """Glow follows the object's alpha; it must not become a flat colored disc."""
    alpha = layer.getchannel("A").filter(ImageFilter.GaussianBlur(blur))
    aura = Image.new("RGBA", layer.size, (*rgb, 0))
    aura.putalpha(alpha.point(lambda p: int(p * opacity)))
    return aura

def add_material_pass(layer: Image.Image, rarity: str, seed: int):
    """
    Planned finishing pass:
    - derive edge mask from alpha, not a hard vector outline;
    - add sparse directional metal glints along upper-left-facing edges;
    - add fine scratches and chips only inside/near the material silhouette;
    - tint reflections with the rarity profile while retaining source colors;
    - never apply a uniform yellow/green/red split or flat border.
    """
    if rarity not in MATERIAL_PROFILES:
        raise ValueError(f"Unknown rarity: {rarity}")
    random.Random(seed)  # deterministic per achievement ID
    return layer.copy()

def build_layered_composition(plan: dict, source_path: Path) -> Image.Image:
    """
    Production sequence. Kept intentionally gated until art-source mapping is reviewed.
    A future approved asset record supplies source_path; no generic generated sword
    or placeholder is allowed to pass as the final emblem.
    """
    with Image.open(source_path) as raw:
        focal = fit_focal_object(raw)
    canvas = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    x = (SIZE - focal.width) // 2
    y = (SIZE - focal.height) // 2 - 4
    shadow_canvas = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    shadow_canvas.alpha_composite(alpha_shadow(focal), (x, y))
    canvas.alpha_composite(shadow_canvas)
    canvas.alpha_composite(focal, (x, y))
    # The remaining named passes are deliberately separate functions/layers in
    # the production implementation; they must use the plan's palette, material,
    # motif and lighting rather than generic random decoration.
    canvas = add_material_pass(canvas, plan["rarity"], sum(map(ord, plan["achievementId"])))
    return canvas

def validate_export(image: Image.Image):
    if image.size != (SIZE, SIZE):
        raise ValueError(f"Wrong dimensions: {image.size}")
    if image.mode != "RGBA":
        raise ValueError(f"Wrong color mode: {image.mode}")
    alpha = image.getchannel("A")
    if alpha.getbbox() is None:
        raise ValueError("Blank transparent export")
    bbox = alpha.getbbox()
    if bbox[0] < SAFE_MARGIN or bbox[1] < SAFE_MARGIN or bbox[2] > SIZE-SAFE_MARGIN or bbox[3] > SIZE-SAFE_MARGIN:
        raise ValueError("Artwork violates 24px safe margin")

def audit_only():
    db = load_database()
    OUTPUT_DIR.mkdir(exist_ok=True)
    print(f"Database valid: {len(db['achievements'])} plans; no artwork rendered.")
    print("Next gate: asset provenance + per-achievement source matching + visual approval.")

if __name__ == "__main__":
    audit_only()
