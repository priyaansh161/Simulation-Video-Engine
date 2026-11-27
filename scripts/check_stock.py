"""Check keyed free sources: Pixabay, Pexels, Sketchfab, FRED. Skips any key not yet in .env."""
import json
import urllib.error
import urllib.parse
import urllib.request

from env import load_env, mask

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) awkward-scale-pipeline/1.0"
env = load_env()


def get(url, headers=None):
    h = {"User-Agent": UA, **(headers or {})}
    with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=30) as r:
        return json.loads(r.read())


def run(name, var, fn):
    key = env.get(var, "")
    if not key:
        print(f"[--]   {name}: no key yet ({var})")
        return
    try:
        print(f"[OK]   {name}: {fn(key)}   [{var} {mask(key)}]")
    except urllib.error.HTTPError as e:
        print(f"[FAIL] {name}: HTTP {e.code} {e.read()[:150]!r}")
    except Exception as e:
        print(f"[FAIL] {name}: {e}")


q = "night city street"
run("Pixabay", "PIXABAY_API_KEY", lambda k: (
    f"{get('https://pixabay.com/api/?' + urllib.parse.urlencode({'key': k, 'q': q}))['totalHits']} images, "
    f"{get('https://pixabay.com/api/videos/?' + urllib.parse.urlencode({'key': k, 'q': q}))['totalHits']} videos for '{q}'"))

run("Pexels", "PEXELS_API_KEY", lambda k: (
    f"{get('https://api.pexels.com/v1/search?' + urllib.parse.urlencode({'query': q, 'per_page': 1}), {'Authorization': k})['total_results']} photos, "
    f"{get('https://api.pexels.com/videos/search?' + urllib.parse.urlencode({'query': q, 'per_page': 1}), {'Authorization': k})['total_results']} videos for '{q}'"))

run("Sketchfab", "SKETCHFAB_API_TOKEN", lambda k: (
    lambda me, s: f"signed in as {me.get('username')}; downloadable CC 'racehorse' models: {len(s.get('results', []))}+")(
        get("https://api.sketchfab.com/v3/me", {"Authorization": f"Token {k}"}),
        get("https://api.sketchfab.com/v3/search?" + urllib.parse.urlencode(
            {"type": "models", "q": "racehorse", "downloadable": "true", "count": 24}),
            {"Authorization": f"Token {k}"})))

run("FRED", "FRED_API_KEY", lambda k: (
    lambda d: f"US GDP latest ({d['observations'][0]['date']}): ${d['observations'][0]['value']}B")(
        get("https://api.stlouisfed.org/fred/series/observations?" + urllib.parse.urlencode(
            {"series_id": "GDP", "api_key": k, "file_type": "json", "sort_order": "desc", "limit": 1}))))
