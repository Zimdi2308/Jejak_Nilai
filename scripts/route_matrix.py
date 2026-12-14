"""Build driving distance and duration matrices for central sightseeing routes."""
from pathlib import Path
import csv
import json
import math
import time
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
with (ROOT / 'data/raw/tourism_with_id.csv').open(encoding='utf-8-sig') as stream:
    rows = {int(r['Place_Id']): r for r in csv.DictReader(stream)}


def point(key):
    return [round(float(rows[key][axis]), 6) for axis in ('Long', 'Lat')]


def city_matrix(start):
    origin = point(start)
    city = rows[start]['City']
    pool = [k for k in rows if rows[k]['City'] == city and k != start]
    ids = [start]
    for key in sorted(pool, key=lambda k: math.dist(point(k), origin)):
        if all(math.dist(point(key), point(other)) > .0007 for other in ids):
            ids.append(key)
        if len(ids) == 25:
            break
    coords = [point(k) for k in ids]
    path = ';'.join(f'{x},{y}' for x,y in coords)
    url = 'https://router.project-osrm.org/table/v1/driving/' + path + '?annotations=distance,duration'
    request = urllib.request.Request(url, headers={'User-Agent':'JejakNilai/1.0 (student dashboard)'})
    with urllib.request.urlopen(request, timeout=30) as response:
        matrix = json.load(response)
    if matrix['code'] != 'Ok':
        raise ValueError(city)
    print(city, len(ids), flush=True)
    return city, dict(ids=ids, coords=coords, meters=matrix['distances'], seconds=matrix['durations'])


if __name__ == '__main__':
    output = {}
    for start in (92, 1, 227, 381, 419):
        city, matrix = city_matrix(start)
        output[city] = matrix
        time.sleep(1.2)
    (ROOT / 'src/routes.json').write_text(json.dumps(output,separators=(',',':')))
