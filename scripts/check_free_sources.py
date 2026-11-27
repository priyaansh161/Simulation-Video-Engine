"""Check the free, no-key data sources the pipeline relies on."""
import json
import urllib.request

UA = {"User-Agent": "awkward-scale-pipeline/1.0"}


def get(url, raw=False):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        data = r.read()
        return data if raw else json.loads(data)


checks = []


def check(name, fn):
    try:
        checks.append((True, name, fn()))
    except Exception as e:
        checks.append((False, name, str(e)[:200]))


check("Iconify (icons)", lambda: (
    f"{len(get('https://api.iconify.design/collections'))} icon sets; "
    f"search 'rocket' -> {get('https://api.iconify.design/search?query=rocket&limit=5')['total']} hits"))

check("World Bank (country stats)", lambda: (
    lambda d: f"India population {d[1][0]['date']}: {d[1][0]['value']:,}")(
        get("https://api.worldbank.org/v2/country/IND/indicator/SP.POP.TOTL?format=json&mrnev=1")))

check("Poly Haven (textures/HDRIs)", lambda: (
    f"{len(get('https://api.polyhaven.com/assets?t=textures'))} textures, "
    f"{len(get('https://api.polyhaven.com/assets?t=hdris'))} HDRI skies"))

check("Natural Earth (map shapes)", lambda: (
    f"countries file {len(get('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson', raw=True)) // 1024} KB"))

check("NASA images", lambda: (
    f"{get('https://images-api.nasa.gov/search?q=andromeda&media_type=image')['collection']['metadata']['total_hits']} results for 'andromeda'"))

for ok, name, msg in checks:
    print(f"[{'OK' if ok else 'FAIL'}]{'   ' if ok else ' '}{name}: {msg}")
print("\nRESULT:", "ALL GOOD" if all(c[0] for c in checks) else "SOME CHECKS FAILED")
