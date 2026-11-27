"""Check the Gemini key: list models, then try one image generation."""
import base64
import json
import sys
import urllib.error
import urllib.request

from env import ROOT, load_env, mask

key = load_env().get("GEMINI_API_KEY", "")
print("GEMINI_API_KEY:", mask(key))
if not key:
    sys.exit("No key in .env")
BASE = "https://generativelanguage.googleapis.com/v1beta"


def call(path, body=None):
    req = urllib.request.Request(BASE + path, data=json.dumps(body).encode() if body else None,
                                 headers={"x-goog-api-key": key, "Content-Type": "application/json"},
                                 method="POST" if body else "GET")
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        return {"_error": e.code, "_detail": e.read().decode(errors="replace")[:400]}


models = call("/models?pageSize=200")
if "_error" in models:
    sys.exit(f"[FAIL] Models: {models}")
names = [m["name"].split("/")[-1] for m in models.get("models", [])]
image_models = [n for n in names if "image" in n or n.startswith("imagen")]
print(f"[OK]   {len(names)} models available. Image models: {', '.join(image_models) or 'none'}")

text = call("/models/gemini-2.5-flash:generateContent",
            {"contents": [{"parts": [{"text": "Reply with exactly: Awkward Scale online"}]}]})
if "_error" in text:
    print("[FAIL] Text generation:", text)
else:
    print("[OK]   Text:", text["candidates"][0]["content"]["parts"][0]["text"].strip())

prompt = ("YouTube thumbnail art, 16:9, dark navy background, a tiny cartoon runner sprinting along a giant "
          "glowing measuring ruler that bends and cracks as it stretches into space, bold cyan and amber accents, "
          "clean flat vector style, high contrast, no text")
ok_img = False
for model in [m for m in image_models if "gemini" in m] + [m for m in image_models if m.startswith("imagen")]:
    if model.startswith("imagen"):
        r = call(f"/models/{model}:predict", {"instances": [{"prompt": prompt}],
                                              "parameters": {"sampleCount": 1, "aspectRatio": "16:9"}})
        data = (r.get("predictions") or [{}])[0].get("bytesBase64Encoded") if "_error" not in r else None
    else:
        r = call(f"/models/{model}:generateContent",
                 {"contents": [{"parts": [{"text": prompt}]}],
                  "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": "16:9"}}})
        data = None
        if "_error" not in r:
            for p in r.get("candidates", [{}])[0].get("content", {}).get("parts", []):
                if "inlineData" in p:
                    data = p["inlineData"]["data"]
    if data:
        out = ROOT / "out" / "test_gemini_thumbnail.png"
        out.parent.mkdir(exist_ok=True)
        out.write_bytes(base64.b64decode(data))
        print(f"[OK]   Image ({model}): saved {out}")
        ok_img = True
        break
    print(f"[--]   Image ({model}) failed: {str(r)[:300]}")

print("\nRESULT:", "ALL GOOD" if ok_img else "KEY WORKS, IMAGE GENERATION NOT AVAILABLE YET")
