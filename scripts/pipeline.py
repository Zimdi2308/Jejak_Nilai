"""Reproducible JejakNilai data preparation using only Python's standard library."""
from __future__ import annotations

import csv
import json
import math
import re
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data" / "raw"
PROCESSED = ROOT / "data" / "processed"
PUBLIC = ROOT / "public" / "data"
SOURCE_URL = "https://www.kaggle.com/datasets/aprabowo/indonesia-tourism-destination"
FILE_DATE = "2021-07-21"
ACCESS_DATE = "2026-12-12"
CITIES = ["Jakarta", "Bandung", "Yogyakarta", "Semarang", "Surabaya"]
CATEGORIES = ["Taman Hiburan", "Budaya", "Cagar Alam", "Bahari", "Tempat Ibadah", "Pusat Perbelanjaan"]


def read_csv(path: Path) -> tuple[list[str], list[dict[str, str]]]:
    with path.open(encoding="utf-8-sig", newline="") as stream:
        reader = csv.DictReader(stream)
        return list(reader.fieldnames or []), list(reader)


def write_json(path: Path, data: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2, allow_nan=False), encoding="utf-8")


def write_both(name: str, data: object) -> None:
    write_json(PROCESSED / name, data)
    write_json(PUBLIC / name, data)


def quantile(values: list[float], q: float) -> float:
    ordered = sorted(values)
    if not ordered:
        return 0.0
    position = (len(ordered) - 1) * q
    lower = int(math.floor(position))
    upper = int(math.ceil(position))
    return ordered[lower] + (ordered[upper] - ordered[lower]) * (position - lower)


def rankdata(values: list[float]) -> list[float]:
    order = sorted(range(len(values)), key=lambda i: values[i])
    ranks = [0.0] * len(values)
    i = 0
    while i < len(order):
        j = i + 1
        while j < len(order) and values[order[j]] == values[order[i]]:
            j += 1
        rank = (i + 1 + j) / 2
        for k in range(i, j):
            ranks[order[k]] = rank
        i = j
    return ranks


def pearson(xs: list[float], ys: list[float]) -> float | None:
    if len(xs) != len(ys) or len(xs) < 2:
        return None
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    dx, dy = [x - mx for x in xs], [y - my for y in ys]
    sx, sy = sum(x * x for x in dx), sum(y * y for y in dy)
    if sx == 0 or sy == 0:
        return None
    return sum(x * y for x, y in zip(dx, dy)) / math.sqrt(sx * sy)


def beta_fraction(a: float, b: float, x: float) -> float:
    max_iter, eps, tiny = 250, 3.0e-14, 1.0e-300
    qab, qap, qam = a + b, a + 1.0, a - 1.0
    c, d = 1.0, 1.0 - qab * x / qap
    if abs(d) < tiny:
        d = tiny
    d = 1.0 / d
    h = d
    for m in range(1, max_iter + 1):
        m2 = 2 * m
        aa = m * (b - m) * x / ((qam + m2) * (a + m2))
        d = 1.0 + aa * d
        if abs(d) < tiny:
            d = tiny
        c = 1.0 + aa / c
        if abs(c) < tiny:
            c = tiny
        d = 1.0 / d
        h *= d * c
        aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2))
        d = 1.0 + aa * d
        if abs(d) < tiny:
            d = tiny
        c = 1.0 + aa / c
        if abs(c) < tiny:
            c = tiny
        d = 1.0 / d
        delta = d * c
        h *= delta
        if abs(delta - 1.0) < eps:
            break
    return h


def beta_i(x: float, a: float, b: float) -> float:
    if x <= 0:
        return 0.0
    if x >= 1:
        return 1.0
    bt = math.exp(math.lgamma(a + b) - math.lgamma(a) - math.lgamma(b) + a * math.log(x) + b * math.log1p(-x))
    if x < (a + 1.0) / (a + b + 2.0):
        return bt * beta_fraction(a, b, x) / a
    return 1.0 - bt * beta_fraction(b, a, 1.0 - x) / b


def gamma_q(a: float, x: float) -> float:
    if x <= 0:
        return 1.0
    if x < a + 1.0:
        ap, total, delta = a, 1.0 / a, 1.0 / a
        for _ in range(400):
            ap += 1.0
            delta *= x / ap
            total += delta
            if abs(delta) < abs(total) * 3.0e-14:
                break
        p = total * math.exp(-x + a * math.log(x) - math.lgamma(a))
        return max(0.0, min(1.0, 1.0 - p))
    b, c, d = x + 1.0 - a, 1.0 / 1.0e-300, 1.0 / (x + 1.0 - a)
    h = d
    for i in range(1, 400):
        an = -i * (i - a)
        b += 2.0
        d = an * d + b
        if abs(d) < 1.0e-300:
            d = 1.0e-300
        c = b + an / c
        if abs(c) < 1.0e-300:
            c = 1.0e-300
        d = 1.0 / d
        delta = d * c
        h *= delta
        if abs(delta - 1.0) < 3.0e-14:
            break
    return max(0.0, min(1.0, math.exp(-x + a * math.log(x) - math.lgamma(a)) * h))


def spearman(xs: list[float], ys: list[float]) -> dict[str, float | int | None]:
    n = len(xs)
    rho = pearson(rankdata(xs), rankdata(ys)) if n >= 2 else None
    p = None
    if rho is not None and n >= 3:
        if abs(rho) >= 1.0:
            p = 0.0
        else:
            t2 = rho * rho * (n - 2) / max(1.0e-300, 1.0 - rho * rho)
            p = beta_i((n - 2) / ((n - 2) + t2), (n - 2) / 2.0, 0.5)
    return {"rho": rho, "p": p, "n": n}


def kruskal(groups: list[list[float]]) -> dict[str, float | int | None]:
    groups = [g for g in groups if g]
    n, k = sum(map(len, groups)), len(groups)
    if n < 2 or k < 2:
        return {"H": None, "p": None, "n": n, "df": max(k - 1, 0)}
    all_values = [value for group in groups for value in group]
    ranks = rankdata(all_values)
    offsets, rank_sums = 0, []
    for group in groups:
        rank_sums.append(sum(ranks[offsets:offsets + len(group)]))
        offsets += len(group)
    h = 12.0 / (n * (n + 1)) * sum(rs * rs / len(group) for rs, group in zip(rank_sums, groups)) - 3 * (n + 1)
    ties = Counter(all_values)
    correction = 1.0 - sum(t ** 3 - t for t in ties.values()) / (n ** 3 - n)
    h = max(0.0, h / correction) if correction else 0.0
    df = k - 1
    return {"H": h, "p": gamma_q(df / 2.0, h / 2.0), "n": n, "df": df}


def read_destinations() -> list[dict]:
    path = RAW / "tourism_with_id.csv"
    headers, rows = read_csv(path)
    required = ["Place_Id", "Place_Name", "Description", "Category", "City", "Price", "Rating", "Time_Minutes", "Coordinate", "Lat", "Long"]
    for column in required:
        if column not in headers:
            raise ValueError(f"Kolom wajib tidak ditemukan: {column}")
    result = []
    for row in rows:
        time_raw = (row.get("Time_Minutes") or "").strip()
        result.append({
            "id": int(row["Place_Id"]),
            "name": (row["Place_Name"] or "").strip(),
            "description": re.sub(r"\s+", " ", row["Description"] or "").strip(),
            "category": (row["Category"] or "").strip(),
            "city": (row["City"] or "").strip(),
            "price": int(float(row["Price"])),
            "rating": float(row["Rating"]),
            "time_minutes": int(float(time_raw)) if time_raw else None,
            "coordinate": (row.get("Coordinate") or "").strip(),
            "lat": float(row["Lat"]),
            "long": float(row["Long"]),
        })
    ids = [r["id"] for r in result]
    assert len(result) == 437, f"Jumlah destinasi tidak sesuai: {len(result)}"
    assert len(set(ids)) == len(ids), "Place_Id duplikat"
    assert all(r["price"] >= 0 for r in result), "Harga negatif"
    assert all(0 <= r["rating"] <= 5 for r in result), "Rating di luar rentang 0–5"
    assert set(r["city"] for r in result) == set(CITIES), "Daftar kota tidak sesuai"
    assert set(r["category"] for r in result) == set(CATEGORIES), "Daftar kategori tidak sesuai"
    thresholds = get_thresholds(result)
    for row in result:
        row["price_tier"] = price_tier(row["price"], thresholds)
    PROCESSED.mkdir(parents=True, exist_ok=True)
    with (PROCESSED / "destinations.csv").open("w", encoding="utf-8", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=list(result[0].keys()))
        writer.writeheader()
        writer.writerows(result)
    return result


def get_thresholds(destinations: list[dict]) -> dict[str, float]:
    paid = [float(d["price"]) for d in destinations if d["price"] > 0]
    ratings = [float(d["rating"]) for d in destinations]
    return {"cheap_max": quantile(paid, 0.5), "mid_max": quantile(paid, 0.75), "hidden_rating_min": quantile(ratings, 0.75), "over_rating_max": quantile(ratings, 0.25)}


def price_tier(price: float, thresholds: dict[str, float]) -> str:
    if price == 0:
        return "Gratis"
    if price <= thresholds["cheap_max"]:
        return "Murah"
    if price <= thresholds["mid_max"]:
        return "Sedang"
    return "Mahal"


def analyze_value(destinations: list[dict]) -> dict:
    thresholds = get_thresholds(destinations)
    tiers = ["Gratis", "Murah", "Sedang", "Mahal"]
    enriched = [{**d, "price_tier": price_tier(d["price"], thresholds)} for d in destinations]
    overall = spearman([d["price"] for d in enriched], [d["rating"] for d in enriched])
    by_city = {city: spearman([d["price"] for d in enriched if d["city"] == city], [d["rating"] for d in enriched if d["city"] == city]) for city in CITIES}
    by_category = {cat: spearman([d["price"] for d in enriched if d["category"] == cat], [d["rating"] for d in enriched if d["category"] == cat]) for cat in CATEGORIES}
    tier_summary = []
    for tier in tiers:
        values = [d["rating"] for d in enriched if d["price_tier"] == tier]
        tier_summary.append({"tier": tier, "n": len(values), "median": quantile(values, 0.5) if values else None, "q1": quantile(values, 0.25) if values else None, "q3": quantile(values, 0.75) if values else None})
    all_ratings = [d["rating"] for d in enriched]
    global_kruskal = kruskal([[d["rating"] for d in enriched if d["price_tier"] == tier] for tier in tiers])
    by_city_kruskal = {city: kruskal([[d["rating"] for d in enriched if d["city"] == city and d["price_tier"] == tier] for tier in tiers]) for city in CITIES}
    hidden_ids = [d["id"] for d in enriched if d["price"] <= thresholds["cheap_max"] and d["rating"] >= thresholds["hidden_rating_min"]]
    overpriced_ids = [d["id"] for d in enriched if d["price"] > thresholds["mid_max"] and d["rating"] <= thresholds["over_rating_max"]]
    return {
        "thresholds": thresholds,
        "spearman": {"all": overall, "by_city": by_city, "by_category": by_category},
        "kruskal": {**global_kruskal, "by_city": by_city_kruskal},
        "tier_summary": tier_summary,
        "hidden_value_ids": hidden_ids,
        "overpriced_ids": overpriced_ids,
        "n_free": sum(d["price"] == 0 for d in enriched),
        "n_paid": sum(d["price"] > 0 for d in enriched),
        "price_quantiles_paid": {"q1": quantile([d["price"] for d in enriched if d["price"] > 0], 0.25), "median": quantile([d["price"] for d in enriched if d["price"] > 0], 0.5), "q3": quantile([d["price"] for d in enriched if d["price"] > 0], 0.75)},
    }


def analyze_dna(destinations: list[dict]) -> dict:
    total = len(destinations)
    national = Counter(d["category"] for d in destinations)
    national_share = {cat: national[cat] / total for cat in CATEGORIES}
    cities = []
    for city in CITIES:
        rows = [d for d in destinations if d["city"] == city]
        counts = Counter(d["category"] for d in rows)
        shares = {cat: counts[cat] / len(rows) for cat in CATEGORIES}
        hhi = sum(value * value for value in shares.values())
        lq = {cat: (shares[cat] / national_share[cat] if national_share[cat] else 0.0) for cat in CATEGORIES}
        cities.append({"city": city, "n": len(rows), "hhi": hhi, "hhi_norm": (hhi - 1 / 6) / (1 - 1 / 6), "shares": shares, "lq": lq, "counts": dict(counts)})
    cities.sort(key=lambda row: row["hhi"], reverse=True)
    return {"categories": CATEGORIES, "cities": cities}


def normalize_tokens(text: str, stopwords: set[str]) -> list[str]:
    tokens = re.sub(r"[^a-z]", " ", (text or "").lower()).split()
    return [token for token in tokens if len(token) >= 3 and token not in stopwords]


def build_search(destinations: list[dict]) -> dict:
    stopword_path = ROOT / "scripts" / "stopwords_id.json"
    stopwords = set(json.loads(stopword_path.read_text(encoding="utf-8")))
    token_docs = [normalize_tokens(d["description"], stopwords) for d in destinations]
    df = Counter(token for tokens in token_docs for token in set(tokens))
    vocab_terms = sorted(term for term, count in df.items() if count >= 2)
    vocab = {term: index for index, term in enumerate(vocab_terms)}
    idf = [math.log((1 + len(destinations)) / (1 + df[term])) + 1 for term in vocab_terms]
    docs = []
    postings: dict[int, list[tuple[int, float]]] = defaultdict(list)
    for doc_i, tokens in enumerate(token_docs):
        counts = Counter(token for token in tokens if token in vocab)
        weights = {vocab[token]: count * idf[vocab[token]] for token, count in counts.items()}
        norm = math.sqrt(sum(weight * weight for weight in weights.values()))
        sparse = [[index, weight / norm] for index, weight in sorted(weights.items())] if norm else []
        for index, weight in sparse:
            postings[index].append((doc_i, weight))
        docs.append({"id": destinations[doc_i]["id"], "terms": sparse})
    similar = {}
    for doc_i, doc in enumerate(docs):
        scores: dict[int, float] = defaultdict(float)
        for index, weight in doc["terms"]:
            for other_i, other_weight in postings[index]:
                if other_i != doc_i:
                    scores[other_i] += weight * other_weight
        best = sorted(scores, key=lambda other_i: (-scores[other_i], destinations[other_i]["id"]))[:5]
        similar[str(doc["id"])] = [destinations[i]["id"] for i in best]
    moods = [
        {"label": "Pantai & bahari", "query": "pantai laut"},
        {"label": "Museum & sejarah", "query": "museum sejarah"},
        {"label": "Alam & taman", "query": "alam taman"},
        {"label": "Religi", "query": "masjid candi"},
        {"label": "Keluarga", "query": "taman hiburan"},
    ]
    for mood in moods:
        mood_tokens = normalize_tokens(mood["query"], stopwords)
        if not mood_tokens or not all(token in vocab for token in mood_tokens):
            raise ValueError(f"Kata suasana tidak semuanya ada di kosakata: {mood['label']}")
        term_ids = {vocab[token] for token in mood_tokens}
        matches = sum(any(index in term_ids for index, _ in doc["terms"]) for doc in docs)
        if matches < 5:
            raise ValueError(f"Tombol suasana {mood['label']} hanya menghasilkan {matches} destinasi")
    return {"stopwords": sorted(stopwords), "vocab": vocab, "idf": idf, "docs": docs, "similar": similar, "moods": moods}


def top_search_ids(query: str, index: dict, destinations: list[dict], limit: int = 10) -> list[int]:
    stopwords = set(index["stopwords"])
    tokens = normalize_tokens(query, stopwords)
    counts = Counter(tokens)
    query_weights = {index["vocab"][token]: counts[token] * index["idf"][index["vocab"][token]] for token in counts if token in index["vocab"]}
    norm = math.sqrt(sum(weight * weight for weight in query_weights.values()))
    if not norm:
        return []
    scores = []
    for doc in index["docs"]:
        score = sum((query_weights.get(term_id, 0.0) / norm) * weight for term_id, weight in doc["terms"])
        if score > 0:
            scores.append((score, doc["id"]))
    return [place_id for _, place_id in sorted(scores, key=lambda item: (-item[0], item[1]))[:limit]]


def audit_data(destinations: list[dict]) -> dict:
    _, rating_rows = read_csv(RAW / "tourism_rating.csv")
    _, user_rows = read_csv(RAW / "user.csv")
    with (RAW / "tourism_with_id.csv").open(encoding="utf-8-sig", newline="") as stream:
        raw_reader = csv.reader(stream)
        raw_headers = next(raw_reader)
        raw_matrix = list(raw_reader)
    hist = Counter(int(row["Place_Ratings"]) for row in rating_rows)
    pair_counts = Counter((int(row["User_Id"]), int(row["Place_Id"])) for row in rating_rows)
    rating_by_place: dict[int, list[int]] = defaultdict(list)
    for row in rating_rows:
        rating_by_place[int(row["Place_Id"])].append(int(row["Place_Ratings"]))
    destination_rating = {d["id"]: d["rating"] for d in destinations}
    paired_ids = sorted(set(rating_by_place) & set(destination_rating))
    means = [sum(rating_by_place[i]) / len(rating_by_place[i]) for i in paired_ids]
    master_ratings = [destination_rating[i] for i in paired_ids]
    corr = pearson(means, master_ratings)
    empty_columns = []
    for index, header in enumerate(raw_headers):
        if header.startswith("Unnamed") or not header.strip():
            values = [row[index] if index < len(row) else "" for row in raw_matrix]
            is_empty = all(not (value or "").strip() for value in values)
            target = "all_empty" if is_empty else ("duplicate_of_place_id" if values == [row[0] for row in raw_matrix] else "unclassified")
            empty_columns.append({"name": header or f"Unnamed: {index}", "type": target, "count": sum(not (value or "").strip() for value in values) if is_empty else len(values)})
    locations = Counter((row.get("Location") or "").strip() for row in user_rows)
    location_issues = []
    for location, count in locations.items():
        if location == "Lampung, Sumatera Selatan":
            location_issues.append({"value": location, "issue": "Label provinsi pada teks lokasi tidak konsisten", "count": count})
    return {
        "rating_hist": [{"value": value, "count": hist[value]} for value in range(1, 6)],
        "corr_user_vs_rating": corr,
        "duplicate_pairs": sum(count - 1 for count in pair_counts.values() if count > 1),
        "n_ratings": len(rating_rows),
        "n_users": len(set(int(row["User_Id"]) for row in user_rows)),
        "location_issues": location_issues,
        "time_minutes_missing": sum(d["time_minutes"] is None for d in destinations),
        "empty_columns": empty_columns,
        "decisions": [
            {"file": "tourism_with_id.csv", "used": True, "reason": "Data utama untuk analisis harga-rating, DNA kota, dan pencarian deskripsi."},
            {"file": "tourism_rating.csv", "used": False, "reason": "Hanya untuk audit. Sebaran rating hampir merata, korelasi rata-rata rating pengguna dengan Rating destinasi mendekati nol, dan terdapat pasangan ganda."},
            {"file": "user.csv", "used": False, "reason": "Tidak digunakan pada analisis produk; atribut umur dan lokasi per pengguna tidak ditampilkan."},
            {"file": "package_tourism.csv", "used": False, "reason": "Di luar ruang lingkup metrik dan pencarian JejakNilai."},
        ],
    }


def build_meta(destinations: list[dict], value: dict) -> dict:
    n = len(destinations)
    return {
        "source_url": SOURCE_URL,
        "file_date": FILE_DATE,
        "accessed_at": ACCESS_DATE,
        "n_destinations": n,
        "n_cities": len(set(d["city"] for d in destinations)),
        "n_categories": len(set(d["category"] for d in destinations)),
        "cities": CITIES,
        "categories": CATEGORIES,
        "pct_free": value["n_free"] / n * 100,
        "n_free": value["n_free"],
        "price_quantiles_paid": value["price_quantiles_paid"],
    }


def build_all() -> None:
    destinations = read_destinations()
    value = analyze_value(destinations)
    dna = analyze_dna(destinations)
    search = build_search(destinations)
    audit = audit_data(destinations)
    meta = build_meta(destinations, value)
    public_destinations = [{key: d[key] for key in ("id", "name", "city", "category", "price", "price_tier", "rating", "time_minutes", "description")} for d in destinations]
    for name, data in [("value.json", value), ("dna.json", dna), ("search_index.json", search), ("audit.json", audit), ("meta.json", meta), ("destinations.json", public_destinations)]:
        write_both(name, data)
    queries = ["pantai", "museum sejarah", "alam taman", "masjid candi", "wisata budaya"]
    references = {query: top_search_ids(query, search, destinations) for query in queries}
    write_json(PROCESSED / "search_test_reference.json", references)
    total_bytes = sum(p.stat().st_size for p in PUBLIC.glob("*.json"))
    print(f"JejakNilai data rebuilt: {len(destinations)} destinations; {total_bytes:,} JSON bytes.")
    print(f"Spearman rho={value['spearman']['all']['rho']:.3f}; p={value['spearman']['all']['p']:.4g}; HHI max={dna['cities'][0]['city']} {dna['cities'][0]['hhi']:.3f}; duplicate pairs={audit['duplicate_pairs']}; rating corr={audit['corr_user_vs_rating']:.3f}.")


if __name__ == "__main__":
    build_all()
