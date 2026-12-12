# Construit objaverse-scans.parquet a partir des metadonnees d Objaverse 1.0 (voir README.md).
import json, gzip, glob, re, sys, os, collections
import duckdb
DL = sys.argv[1]; OUT = sys.argv[2]
paths = json.load(gzip.open(os.path.join(DL, "object-paths.json.gz")))
RX = re.compile(r"photogramm|photoscan|photo-scan|3d-?scan|^scan$|scanned|scanning|reality-?capture|metashape|agisoft|polycam|lidar|kiri-?engine|meshroom|artec|structure-sensor|qlone|trnio|scaniverse", re.I)
LIC = {"by": "CC BY", "by-sa": "CC BY-SA", "by-nc": "CC BY-NC", "by-nc-sa": "CC BY-NC-SA", "by-nd": "CC BY-ND", "by-nc-nd": "CC BY-NC-ND", "cc0": "CC0"}
CAT_FR = {"animals-pets": "Animaux", "architecture": "Architecture", "art-abstract": "Art", "cars-vehicles": "Véhicules", "characters-creatures": "Personnages", "cultural-heritage-history": "Patrimoine", "electronics-gadgets": "Électronique", "fashion-style": "Mode", "food-drink": "Cuisine", "furniture-home": "Mobilier", "music": "Musique", "nature-plants": "Nature", "news-politics": "Actualité", "people": "Personnes", "places-travel": "Lieux", "science-technology": "Sciences", "sports-fitness": "Sport", "weapons-military": "Armes", "electronics": "Électronique"}
rows = []; seen = 0
for f in sorted(glob.glob(os.path.join(DL, "000-*.json.gz"))):
    for uid, v in json.load(gzip.open(f)).items():
        seen += 1
        tags = [t["slug"] for t in v.get("tags") or []]
        hay = tags + [v.get("name") or ""]
        if not any(RX.search(t) for t in hay): continue
        if v.get("isAgeRestricted"): continue
        p = paths.get(uid)
        glb = (v.get("archives") or {}).get("glb") or {}
        if not p or not glb.get("size"): continue
        th = sorted((i for i in (v.get("thumbnails") or {}).get("images", []) if i.get("width", 0) >= 256), key=lambda i: i["width"])
        th = next((i["url"] for i in th if i["width"] >= 480), th[-1]["url"] if th else None)
        if not th or not th.startswith("https://media.sketchfab.com/"): continue
        cats = [c["name"] for c in v.get("categories") or []]
        rows.append({
            "uid": uid, "nom": (v.get("name") or "").strip()[:120],
            "auteur": ((v.get("user") or {}).get("displayName") or "")[:80],
            "licence": LIC.get(v.get("license"), v.get("license") or ""),
            "categorie": CAT_FR.get(cats[0], cats[0]) if cats else "Autre",
            "tags": " ".join(tags)[:400],
            "faces": int(v.get("faceCount") or 0),
            "textures": int(glb.get("textureCount") or 0),
            "taille_mo": round(glb["size"] / 1e6, 1),
            "annee": int((v.get("publishedAt") or "0000")[:4]),
            "vues": int(v.get("viewCount") or 0), "likes": int(v.get("likeCount") or 0),
            "vignette": (th or "").removeprefix("https://media.sketchfab.com/"),
            "glb": p,
        })
print("vus", seen, "gardés", len(rows))
print(collections.Counter(r["licence"] for r in rows).most_common())
print(collections.Counter(r["categorie"] for r in rows).most_common(25))
import statistics; print("taille med", statistics.median(r["taille_mo"] for r in rows), "<=30Mo", sum(r["taille_mo"] <= 30 for r in rows))
con = duckdb.connect()
json.dump(rows, open(OUT + ".json", "w"))
con.execute(f"COPY (SELECT * FROM read_json_auto('{OUT}.json', maximum_object_size=200000000) ORDER BY categorie, likes DESC, vues DESC) TO '{OUT}' (FORMAT parquet, COMPRESSION zstd, ROW_GROUP_SIZE 20000)")
print("parquet", os.path.getsize(OUT), "octets")
print(con.execute(f"DESCRIBE SELECT * FROM '{OUT}'").fetchall())
