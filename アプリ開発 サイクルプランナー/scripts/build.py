"""Build the embedded data for the Tama River ride planner.

Inputs (same folder): osm.json (Overpass: ways + skeleton nodes), pois.json (Overpass: tagged nodes + water), dem/<x>_<y>.png (GSI dem_png z14)
Output: data.json  { meta, n: [...], e: [...], g: [...], sig, poi, water, shade }
"""
import json, math, base64, io, os, sys
from collections import defaultdict
import numpy as np
from PIL import Image

S, W, N, E = 35.585, 139.50, 35.665, 139.64
LAT0 = (S + N) / 2
KX = 111320 * math.cos(math.radians(LAT0))   # metres per degree lon
KY = 110574                                    # metres per degree lat
Z = 14

# ---------------------------------------------------------------- DEM
def tile_xy(lat, lon):
    n = 2 ** Z
    return (lon + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n

tx0, ty0 = [int(v) for v in tile_xy(N, W)]
tx1, ty1 = [int(v) for v in tile_xy(S, E)]
dem = np.full(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256), np.nan, dtype=np.float32)
for x in range(tx0, tx1 + 1):
    for y in range(ty0, ty1 + 1):
        f = f"dem/{x}_{y}.png"
        if not os.path.exists(f):
            continue
        a = np.asarray(Image.open(f).convert("RGB")).astype(np.int64)
        v = a[..., 0] * 65536 + a[..., 1] * 256 + a[..., 2]
        h = np.where(v < 2 ** 23, v * 0.01, (v - 2 ** 24) * 0.01).astype(np.float32)
        h[v == 2 ** 23] = np.nan
        dem[(y - ty0) * 256:(y - ty0 + 1) * 256, (x - tx0) * 256:(x - tx0 + 1) * 256] = h
# fill holes (water surfaces have no value) with nearby minimum-ish
mask = np.isnan(dem)
if mask.any():
    fill = np.nanpercentile(dem, 2)
    dem[mask] = fill

def elev(lat, lon):
    fx, fy = tile_xy(lat, lon)
    px, py = (fx - tx0) * 256 - 0.5, (fy - ty0) * 256 - 0.5
    i, j = int(math.floor(px)), int(math.floor(py))
    i = min(max(i, 0), dem.shape[1] - 2); j = min(max(j, 0), dem.shape[0] - 2)
    u, v = px - i, py - j
    u = min(max(u, 0), 1); v = min(max(v, 0), 1)
    a, b, c, d = dem[j, i], dem[j, i + 1], dem[j + 1, i], dem[j + 1, i + 1]
    return float(a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v)

# ---------------------------------------------------------------- OSM roads
osm = json.load(open("osm.json"))
nodes = {}
ways = []
for el in osm["elements"]:
    if el["type"] == "node":
        nodes[el["id"]] = (el["lat"], el["lon"])
    elif el["type"] == "way":
        ways.append(el)

def classify(t):
    hw = t.get("highway", "")
    bic = t.get("bicycle", "")
    if hw in ("footway", "path", "bridleway"):
        if bic in ("yes", "designated", "permissive"):
            return 0
        return None
    if hw == "cycleway":
        return 0
    if hw == "track":
        return 2 if bic != "no" else None
    lane = any(t.get(k, "") in ("lane", "track", "shared_lane", "opposite_lane")
               for k in ("cycleway", "cycleway:left", "cycleway:right", "cycleway:both"))
    if hw in ("residential", "living_street", "unclassified", "road"):
        return 1 if lane else 2
    if hw in ("tertiary", "tertiary_link", "secondary", "secondary_link", "primary", "primary_link", "trunk"):
        return 1 if lane else 3
    return None

usable = []
for w in ways:
    c = classify(w.get("tags", {}))
    if c is None:
        continue
    nds = [n for n in w["nodes"] if n in nodes]
    if len(nds) < 2:
        continue
    t = w["tags"]
    ow = t.get("oneway", "no")
    if t.get("oneway:bicycle") == "no" or t.get("highway") in ("cycleway", "footway", "path"):
        ow = "no"
    if t.get("junction") == "roundabout" and ow == "no":
        ow = "yes"
    d = 1 if ow in ("yes", "true", "1") else (-1 if ow == "-1" else 0)
    usable.append((nds, c, d, t.get("name", "")))
print("usable ways", len(usable), "of", len(ways))

use_count = defaultdict(int)
for nds, *_ in usable:
    for i, n in enumerate(nds):
        use_count[n] += 2 if i in (0, len(nds) - 1) else 1

def xy(n):
    lat, lon = nodes[n]
    return (lon - W) * KX, (N - lat) * KY   # metres, y downward

# split into edges between junctions
raw_edges = []
for nds, c, d, name in usable:
    start = 0
    for i in range(1, len(nds)):
        if use_count[nds[i]] >= 2 or i == len(nds) - 1:
            seg = nds[start:i + 1]
            if len(seg) >= 2 and seg[0] != seg[-1]:
                raw_edges.append((seg, c, d, name))
            start = i

# largest connected component
adj = defaultdict(list)
for k, (seg, *_r) in enumerate(raw_edges):
    adj[seg[0]].append(seg[-1]); adj[seg[-1]].append(seg[0])
seen, best = set(), set()
for s in adj:
    if s in seen:
        continue
    comp, stack = {s}, [s]; seen.add(s)
    while stack:
        u = stack.pop()
        for v in adj[u]:
            if v not in seen:
                seen.add(v); comp.add(v); stack.append(v)
    if len(comp) > len(best):
        best = comp
print("component", len(best), "junctions of", len(adj))

def rdp(pts, eps):
    if len(pts) < 3:
        return pts
    (x0, y0), (x1, y1) = pts[0], pts[-1]
    dx, dy = x1 - x0, y1 - y0; L = math.hypot(dx, dy) or 1e-9
    dmax, idx = -1, 0
    for i in range(1, len(pts) - 1):
        x, y = pts[i]
        dd = abs(dy * x - dx * y + x1 * y0 - y1 * x0) / L
        if dd > dmax:
            dmax, idx = dd, i
    if dmax > eps:
        return rdp(pts[:idx + 1], eps)[:-1] + rdp(pts[idx:], eps)
    return [pts[0], pts[-1]]

def join_rings(segs):
    """Join open member ways end to end into closed rings (multipolygon assembly)."""
    segs = [list(s) for s in segs if len(s) >= 2]
    rings = []
    while segs:
        cur = segs.pop()
        changed = True
        while cur[0] != cur[-1] and changed:
            changed = False
            for i, s in enumerate(segs):
                if s[0] == cur[-1]:
                    cur += s[1:]
                elif s[-1] == cur[-1]:
                    cur += s[::-1][1:]
                elif s[-1] == cur[0]:
                    cur = s[:-1] + cur
                elif s[0] == cur[0]:
                    cur = s[::-1][:-1] + cur
                else:
                    continue
                segs.pop(i); changed = True
                break
        rings.append(cur)   # unclosed leftovers are kept; the canvas closes the path
    return rings

# signals & POIs
pois_raw = json.load(open("pois.json"))["elements"] if os.path.exists("pois.json") else []
signal_ids = set()
POI = []
water = []
for el in pois_raw:
    t = el.get("tags", {})
    if el["type"] == "node":
        if t.get("highway") == "traffic_signals":
            signal_ids.add(el["id"])
            continue
        if t.get("crossing") == "traffic_signals":
            continue
        kind = None
        if t.get("amenity") == "cafe" or t.get("shop") in ("bakery", "pastry", "coffee"):
            kind = "cafe"
        elif t.get("amenity") == "drinking_water":
            kind = "water"
        elif t.get("amenity") == "toilets":
            kind = "wc"
        elif t.get("shop") == "bicycle" or t.get("amenity") in ("bicycle_repair_station",):
            kind = "bike"
        elif t.get("tourism") == "viewpoint" or t.get("natural") == "peak":
            kind = "view"
        elif t.get("railway") == "station" and t.get("station") != "subway":
            kind = "stn"
        if kind and S <= el["lat"] <= N and W <= el["lon"] <= E:
            x, y = (el["lon"] - W) * KX, (N - el["lat"]) * KY
            POI.append([kind, round(x), round(y), t.get("name:ja") or t.get("name", "")])
    elif el["type"] == "way" and "geometry" in el:
        water.append([[round((p["lon"] - W) * KX), round((N - p["lat"]) * KY)] for p in el["geometry"]])
    elif el["type"] == "relation" and "members" in el:
        for role in ("outer", "inner"):
            segs = [[(p["lon"], p["lat"]) for p in m["geometry"]] for m in el["members"]
                    if m.get("type") == "way" and m.get("geometry") and (m.get("role") or "outer") == role]
            for ring in join_rings(segs):
                pts = [[round((lo - W) * KX), round((N - la) * KY)] for lo, la in ring]
                water.append(pts if role == "outer" else [[-1, -1]] + pts)   # [-1,-1] marks a hole
# dedupe stations by name
seen_stn = set(); P2 = []
for p in POI:
    if p[0] == "stn":
        if p[3] in seen_stn:
            continue
        seen_stn.add(p[3])
    P2.append(p)
POI = P2

# compact graph
jid = {}
NODES = []   # x, y, elev(dm), signal
def J(n):
    if n not in jid:
        x, y = xy(n)
        jid[n] = len(NODES)
        NODES.append([round(x), round(y), round(elev(*nodes[n]) * 10), 1 if n in signal_ids else 0])
    return jid[n]

EDGES = []   # a, b, cls, dir, len(m), up(dm, a->b), down(dm), signals inside, geomOffset, geomCount, nameIdx
GEOM = []    # flat x,y,z(dm) of interior points
names, name_idx = [""], {"": 0}
for seg, c, d, name in raw_edges:
    if seg[0] not in best:
        continue
    pts = [xy(n) for n in seg]
    L = sum(math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) for i in range(len(pts) - 1))
    if L < 0.5:
        continue
    # elevation along the full-resolution segment (resample every ~10 m for up/down)
    up = down = 0.0
    prev = None
    for i in range(len(seg) - 1):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        la0, lo0 = nodes[seg[i]]; la1, lo1 = nodes[seg[i + 1]]
        k = max(1, int(math.hypot(x1 - x0, y1 - y0) / 10))
        for s in range(k + (1 if i == len(seg) - 2 else 0)):
            f = s / k
            z = elev(la0 + (la1 - la0) * f, lo0 + (lo1 - lo0) * f)
            if prev is not None:
                dz = z - prev
                if dz > 0: up += dz
                else: down -= dz
            prev = z
    sig = sum(1 for n in seg[1:-1] if n in signal_ids)
    simp = rdp(pts, 2.5)
    a, b = J(seg[0]), J(seg[-1])
    off = len(GEOM) // 3
    inner = simp[1:-1]
    for (x, y) in inner:
        lon = W + x / KX; lat = N - y / KY
        GEOM.extend([round(x), round(y), round(elev(lat, lon) * 10)])
    if name not in name_idx:
        name_idx[name] = len(names); names.append(name)
    EDGES.append([a, b, c, d, round(L, 1), round(up * 10), round(down * 10), sig, off, len(inner), name_idx[name]])
print("nodes", len(NODES), "edges", len(EDGES), "geom pts", len(GEOM) // 3, "pois", len(POI), "signals", len(signal_ids), "water", len(water))

# ---------------------------------------------------------------- hillshade image (metres grid, ~12 m/px)
Wm, Hm = (E - W) * KX, (N - S) * KY
PX = 12.0
gw, gh = int(Wm / PX), int(Hm / PX)
grid = np.zeros((gh, gw), dtype=np.float32)
for j in range(gh):
    lat = N - (j + 0.5) * PX / KY
    for i in range(gw):
        grid[j, i] = elev(lat, W + (i + 0.5) * PX / KX)
gy, gx = np.gradient(grid, PX)
az, alt = math.radians(315), math.radians(42)
slope = np.arctan(np.hypot(gx, gy) * 2.2)
aspect = np.arctan2(-gx, gy)
shade = np.sin(alt) * np.cos(slope) + np.cos(alt) * np.sin(slope) * np.cos(az - aspect)
# alpha mask: darkness only where it is darker than flat ground, light where lit
flat = math.sin(alt)
dark = np.clip((flat - shade) / flat, 0, 1)
light = np.clip((shade - flat) / (1 - flat), 0, 1)
img = np.zeros((gh, gw, 2), dtype=np.uint8)
img[..., 0] = (dark * 255).astype(np.uint8)
img[..., 1] = (light * 255).astype(np.uint8)
# encode: R = dark, G = light, as an RGB PNG (B = 0)
rgb = np.zeros((gh, gw, 3), dtype=np.uint8); rgb[..., 0] = img[..., 0]; rgb[..., 1] = img[..., 1]
buf = io.BytesIO(); Image.fromarray(rgb).save(buf, "PNG", optimize=True)
shade_uri = "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()
print("shade", gw, gh, len(shade_uri) // 1024, "KB", "elev range", float(grid.min()), float(grid.max()))

def flat_list(rows):
    out = []
    for r in rows:
        out.extend(r)
    return out

data = {
    "meta": {"S": S, "W": W, "N": N, "E": E, "kx": KX, "ky": KY, "wm": round(Wm), "hm": round(Hm), "px": PX,
             "osm": "OpenStreetMap contributors", "built": "2026-12-12"},
    "n": flat_list(NODES), "e": flat_list(EDGES), "g": GEOM, "names": names,
    "poi": POI, "water": water, "shade": shade_uri,
}
s = json.dumps(data, separators=(",", ":"), ensure_ascii=False)
open("data.json", "w").write(s)
print("data.json", len(s) // 1024, "KB")
