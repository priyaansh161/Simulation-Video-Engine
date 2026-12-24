"""Add hashtags and search keywords to videos already on YouTube (owner, 2026-12-24). Only the description and tags change: never title, date or visibility.
   python scripts/youtube_hashtags.py            preview
   python scripts/youtube_hashtags.py --apply    update, then read back and compare
An existing description keeps every word: the hashtag line goes in at the end. Only an empty (or "Visit @...") one gets a sentence.
Text before the change: videos/_youtube_text/backup_2026-12-24.json"""
import json, re, sys
from pathlib import Path
R = Path(__file__).resolve().parent.parent
BH = "black hole,black hole simulation,what if you fell into a black hole,black hole vs earth,coin sized black hole,what if,space"
GR = "gravity,what if gravity disappeared,what if gravity stopped,zero gravity,what if earth lost gravity,what if,science what if"
RUN = "what if,what if you never stopped running,running simulation,speed of sound,physics simulation,science what if"
PU = "strongest punch,punch simulation,what if every punch was stronger,physics simulation,what if,science what if"
CA = "canada pr,canada immigration,international students canada,study in canada,express entry"
PI = "pi,what is pi,pi digits,pi explained,maths,math facts"
SKY = "chatgpt,openai,openai skydive,gpt-6.3 astra,artificial intelligence,ai"
V = {  # id: (sentence for an empty description or None, hashtags, extra keywords)
 "4faTmCX42l0": ("OpenAI's Skydive got much faster at using a computer. But is it any smarter?", "#OpenAI #ChatGPT #AI #Shorts", SKY),
 "9m6DNFe5TK0": ("GPT-6.3 Astra looks at a shuffled deck of cards and reads it back.", "#ChatGPT #OpenAI #AI #Shorts", SKY),
 "ZGcm2fXZA64": ("Why India and Canada, after a bitter fight, suddenly moved closer.", "#India #Canada #Trump #Shorts", "india canada,india canada relations,trump tariffs canada,india canada trade deal,modi carney"),
 "w_E4uXF3Orw": ("Did the India-Canada deal make Canadian visas any easier? What was really signed.", "#Canada #CanadaVisa #India #Shorts", "canada visa from india,india canada,canada visa,study in canada,india canada relations"),
 "vrbN5emCBDI": ("How international students became big business for Canada.", "#Canada #StudyInCanada #InternationalStudents #Shorts", CA),
 "C71mKrdJ8ZY": ("Canada let millions of people in. Far fewer could stay.", "#CanadaPR #CanadaImmigration #Shorts", CA),
 "0osTtAtoCVo": ("How Elon Musk's xAI built its giant Colossus AI computer in Memphis in 122 days.", "#xAI #ElonMusk #AI #Shorts", "xai colossus,colossus 2,xai,elon musk ai,grok,ai infrastructure,elon musk"),
 "NzpYlocJj70": ("Elon Musk and the AI race: is he losing, or quietly winning?", "#ElonMusk #xAI #AI #Shorts", "elon musk,elon musk ai,xai,grok,xai colossus,ai race"),
 "wvPhYCaZyO8": (None, "#OpenAI #ChatGPT #AI", ""), "BbQ-u2t-TjM": (None, "#AI #FutureOfAI #ArtificialIntelligence", "future of ai,artificial intelligence,ai jobs"),
 "gd3AvWHyo0Y": (None, "#India #Canada #IndiaCanada", ""), "HBoJQM128L4": (None, "#Canada #CanadaImmigration #CanadaPR", ""),
 "rpfW9Ll6PGo": (None, "#ElonMusk #xAI #AI", "elon musk,xai colossus,ai race,ai infrastructure"), "dndIIIJqc-4": (None, "#AI #ArtificialIntelligence #HistoryOfAI", "artificial intelligence,ai lied"),
 "Q4RwCVSNwY8": (None, "#WhatIf #Physics #Simulation", ""), "6FsAL-AwUZ4": (None, "#WhatIf #Gravity #Simulation", "what if gravity disappeared,what if gravity stopped,what if earth lost gravity"),
 "2pJ8MAZDw-8": (None, "#BlackHole #WhatIf #Space", "black hole"), "4eyIuiAFwvQ": (None, "#Pi #Maths #Science", ""),
 "18RWqjPdCtI": ("What if you kept shrinking by half, past the atom and beyond?", "#WhatIf #Physics #Atom", ""),
 "vA97iw22mnU": ("What if gravity switched off while you were on a plane?", "#Gravity #WhatIf #Simulation #Shorts", GR), "pxEVdPrdR0k": ("What if gravity switched off over the ocean?", "#Gravity #WhatIf #Ocean #Shorts", GR + ",ocean zero gravity"),
 "xUxKTeYkkeY": ("What if gravity suddenly turned off on Earth?", "#Gravity #WhatIf #Simulation #Shorts", GR),
 "3x6ikNU6Ojg": ("The chess engine that beat the grandmasters.", "#Chess #AI #Shorts", "chess,chess engine,ai vs human chess,artificial intelligence,history of ai"),
 "vSV8rhKpN70": ("What if one punch could destroy a planet?", "#WhatIf #Physics #Simulation #Shorts", PU), "qqQHnALwOLI": ("What would the strongest punch possible look like?", "#WhatIf #Physics #Simulation #Shorts", PU),
 "ccZ0yOpZrIs": ("Can AI lie to us?", "#AI #ArtificialIntelligence #Shorts", "ai lied,can ai lie,artificial intelligence,ai safety,ai"),
 "cQUGS57L43g": ("What if a tornado grew wider than the Earth?", "#Tornado #WhatIf #Simulation #Shorts", "tornado,tornado simulation,biggest tornado,ef10 tornado,what if,science what if"),
 "9udXRFnwFls": ("What would happen if the biggest tornado hit your city?", "#Tornado #WhatIf #Simulation #Shorts", "tornado,tornado simulation,biggest tornado,ef5 tornado,what if,science what if"),
 "JVjqosN31Mk": ("What would a coin-sized black hole do to Earth?", "#BlackHole #WhatIf #Space #Shorts", BH), "yMNaqU31NrA": ("What would a coin-sized black hole do to Earth?", "#BlackHole #WhatIf #Space #Shorts", BH), "1I2vcu_outw": ("What does a black hole do to a planet?", "#BlackHole #WhatIf #Space #Shorts", BH),
 "n5Saos8Sgos": ("What if you shrank to the size of an ant?", "#WhatIf #Science #Simulation #Shorts", "what if you shrank,shrinking,ant size,what if,science what if,physics simulation"),
 "NhUmS0ugJhQ": ("What if you started running and could never stop?", "#WhatIf #Physics #Simulation #Shorts", RUN), "2BWO7xKJPWs": ("What if you started running and could never stop?", "#WhatIf #Physics #Simulation #Shorts", RUN),
 "_rNumaMPMiA": ("What would it be like to jump right off the Earth?", "#WhatIf #Space #Physics #Shorts", "what if,jump off earth,escape velocity,space,science what if,physics simulation"),
 "7-feQVQyehc": ("Pi's digits seem to hold everything, even your phone number.", "#Pi #Maths #Shorts", PI + ",phone number in pi"), "VqcqSaeLiJE": ("What is pi, really?", "#Pi #Maths #Shorts", PI)}
def new_text(old, say, hashes):
    o = old.strip()
    if say is not None: return f"{say}\n\n{hashes}" + (f"\n\n{o}" if o else "")
    return f"{o}\n\n{hashes}"
def main():
    sys.path.insert(0, str(R / "scripts")); from googleapiclient.discovery import build; from youtube_auth import get_credentials
    yt = build("youtube", "v3", credentials=get_credentials()); go = "--apply" in sys.argv; ids = list(V)
    get = lambda: {v["id"]: v for v in yt.videos().list(part="snippet,status", id=",".join(ids)).execute()["items"]}
    before = {v["id"]: v for v in json.loads((R / "videos/_youtube_text/backup_2026-12-24.json").read_text(encoding="utf-8"))}; now = get(); want = {}
    for i, (say, hashes, kw) in V.items():
        s = now[i]["snippet"]; old = before[i]["snippet"]["description"]
        assert say is None or len(old) < 40, f"{i} has a real description"; assert say is not None or old.strip(), f"{i} is empty"
        have = s.get("tags", []); tags = have + [k for k in kw.split(",") if k and k.lower() not in {h.lower() for h in have}]
        while sum(len(t) + 3 for t in tags) > 480: tags.pop()
        d = new_text(old, say, hashes); want[i] = (d, tags)
        if s["description"] not in (old, d): sys.exit(f"{i}: its description changed since the backup; look first")
        print(f"{i} {s['title'][:52]:52} | {hashes} | {len(have)} -> {len(tags)} keywords" + ("" if say is None else f" | {say}"))
        if go and (s["description"], sorted(have)) != (d, sorted(tags)):
            body = {k: s[k] for k in ("title", "categoryId", "defaultLanguage", "defaultAudioLanguage") if k in s}
            yt.videos().update(part="snippet", body={"id": i, "snippet": {**body, "description": d, "tags": tags}}).execute()
    if go:
        bad = 0
        for i, v in get().items():
            b, s = before[i], v["snippet"]; ok = s["description"].strip() == want[i][0].strip() and sorted(t.lower() for t in s.get("tags", [])) == sorted(t.lower() for t in want[i][1]) and s["title"] == b["snippet"]["title"] and s["categoryId"] == b["snippet"]["categoryId"] and (v["status"]["privacyStatus"], v["status"].get("publishAt")) == (b["status"]["privacyStatus"], b["status"].get("publishAt"))
            if not ok: bad += 1; print("DIFFERS", i, s["title"])
        print(f"checked {len(want)}: {len(want) - bad} right, {bad} wrong")
if __name__ == "__main__": main()
