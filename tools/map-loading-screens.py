import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HEROES = ROOT / "src" / "data" / "heroes.json"
INDEX = ROOT / "tools" / "loading-screen-all-index.txt"
MAPPING = ROOT / "tools" / "loading-screen-mapping.json"
FILTERS = ROOT / "tools" / "loading-screen-folders.txt"

STOP_ALIASES = {
    "wolf", "moon", "bear", "troll", "dragon", "earth", "fire", "ember",
    "spider", "storm", "light", "dark", "king", "legion", "squirrel",
    "one", "true", "ranger", "lord", "admiral", "princess", "slayer",
    "stone", "giant", "witch", "holy", "knight", "thunder", "revenant",
    "merc", "assassin", "demon", "ancient", "spirit", "void", "nature",
    "prophet", "keeper", "shadow", "wind", "blood", "venom", "phantom",
    "dawn", "queen"
}

def variants(value):
    separated = re.sub(r"[^a-z0-9]+", "_", str(value).lower()).strip("_")
    compact = separated.replace("_", "")
    return {separated, compact} - {""}

def main():
    heroes = json.loads(HEROES.read_text(encoding="utf-8"))
    lines = INDEX.read_text(encoding="utf-8-sig").splitlines()
    folders = sorted(set(
        line.split("/")[3]
        for line in lines
        if line.startswith("panorama/images/loadingscreens/") and line.count("/") >= 4
    ))
    entries = []
    ambiguous = []
    for folder in folders:
        normalized = re.sub(r"[^a-z0-9]+", "_", folder.lower()).strip("_")
        matched = []
        for hero in heroes:
            tokens = set()
            for value in (hero["slug"], hero["name"]):
                tokens.update(variants(value))
            for alias in hero.get("aliases", []):
                separated = re.sub(r"[^a-z0-9]+", "_", str(alias).lower()).strip("_")
                compact = separated.replace("_", "")
                if len(compact) >= 4 and compact not in STOP_ALIASES:
                    tokens.update({separated, compact})
            if any(re.search(r"(?<![a-z0-9])" + re.escape(token) + r"(?![a-z0-9])", normalized) for token in tokens if len(token.replace("_", "")) >= 3):
                matched.append(hero)
        if len(matched) == 1:
            hero = matched[0]
            entries.append({"heroId": hero["id"], "heroName": hero["name"], "slug": hero["slug"], "folder": folder})
        elif len(matched) > 1:
            ambiguous.append({"folder": folder, "heroes": [hero["name"] for hero in matched]})

    MAPPING.write_text(json.dumps(entries, ensure_ascii=False, indent=2), encoding="utf-8")
    FILTERS.write_text(",".join("panorama/images/loadingscreens/" + item["folder"] + "/" for item in entries), encoding="utf-8")
    print("indexed folders", len(folders), "uniquely mapped", len(entries), "heroes", len({x["heroId"] for x in entries}), "ambiguous skipped", len(ambiguous))
    print("heroes:", ", ".join(sorted({x["heroName"] for x in entries})))
    print("ambiguous:", ambiguous[:12])

if __name__ == "__main__":
    main()
