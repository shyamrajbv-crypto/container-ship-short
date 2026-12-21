#!/usr/bin/env python3
"""
Downloads free CC0 photorealistic assets from Poly Haven into public/assets/
for Three.js PBR rendering (HDRIs, PBR texture maps, and scanned GLTF models).
Skips files that already exist (works seamlessly with GitHub Actions cache).
"""
import argparse
import json
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "assets"
UA = {"User-Agent": "container-ship-short-pbr/1.0"}

HDRIS = {
    "dusk": "industrial_sunset_02",
    "hoboken": "docklands_02",
    "night": "modern_buildings_night",
    "dawn": "small_harbour_morning",
    "twilight": "small_harbour_sunset",
}

TEXTURES = [
    "container_side",
    "corrugated_iron_02",
    "blue_metal_plate",
    "rusty_metal_02",
    "cobblestone_floor_04",
    "weathered_planks",
    "concrete_pavers_02",
    "asphalt_02",
    "metal_plate_02",
]

MODELS = [
    "wooden_barrels_01",
    "wine_barrel_01",
    "wooden_crate_01",
    "wooden_crate_02",
    "wooden_military_crate",
    "cement_bag",
    "street_lamp_01",
    "caged_hanging_light",
    "desk_lamp_arm_01",
    "standing_chalkboard_01",
    "flood_lights",
    "portable_welding_cart",
    "modular_industrial_pipes_01",
    "modular_wooden_pier",
    "wine_bottles_01",
    "wooden_ladder",
]


def fetch_json(url: str):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode())


def download(url: str, dst: Path):
    if dst.exists() and dst.stat().st_size > 0:
        return False
    dst.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        dst.write_bytes(r.read())
    return True


def fetch_hdri(alias: str, asset_id: str, res: str, dry: bool):
    data = fetch_json(f"https://api.polyhaven.com/files/{asset_id}")
    hdr = data["hdri"][res]["hdr"]
    dst = OUT / "hdri" / f"{alias}.hdr"
    if dry:
        print(f"HDRI  {alias:10s} <- {asset_id} ({hdr['size']//1024} KB)")
        return
    did = download(hdr["url"], dst)
    print(f"HDRI  {alias:10s} {'DL' if did else 'OK'} -> {dst.relative_to(ROOT)} ({hdr['size']//1024} KB)")


def fetch_texture(asset_id: str, res: str, dry: bool):
    data = fetch_json(f"https://api.polyhaven.com/files/{asset_id}")
    want = [("Diffuse", "diff.jpg"), ("nor_gl", "nor.jpg"), ("Rough", "rough.jpg"), ("AO", "ao.jpg")]
    total = 0
    for key, fname in want:
        if key not in data or res not in data[key]:
            continue
        entry = data[key][res].get("jpg") or data[key][res].get("png")
        if not entry:
            continue
        total += entry["size"]
        if not dry:
            download(entry["url"], OUT / "tex" / asset_id / fname)
    print(f"TEX   {asset_id:24s} ({total//1024} KB)")


def fetch_model(asset_id: str, res: str, dry: bool):
    data = fetch_json(f"https://api.polyhaven.com/files/{asset_id}")
    gltf = data["gltf"][res]["gltf"]
    base_dir = OUT / "models" / asset_id
    inc = gltf.get("include", {})
    total = gltf["size"] + sum(v["size"] for v in inc.values())
    if dry:
        print(f"MODEL {asset_id:28s} ({total//1024} KB, {len(inc)+1} files)")
        return
    download(gltf["url"], base_dir / f"{asset_id}.gltf")
    for rel, meta in inc.items():
        download(meta["url"], base_dir / rel)
    print(f"MODEL {asset_id:28s} DL ({total//1024} KB, {len(inc)+1} files)")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--res", default="1k", choices=["1k", "2k"])
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    print(f"[polyhaven] Target: {OUT} (res={args.res}, dry={args.dry_run})")
    for alias, aid in HDRIS.items():
        fetch_hdri(alias, aid, args.res, args.dry_run)
    for tid in TEXTURES:
        fetch_texture(tid, args.res, args.dry_run)
    for mid in MODELS:
        try:
            fetch_model(mid, args.res, args.dry_run)
        except Exception as exc:
            print(f"WARN  model {mid}: {exc}", file=sys.stderr)
    print("[polyhaven] Done.")


if __name__ == "__main__":
    main()
