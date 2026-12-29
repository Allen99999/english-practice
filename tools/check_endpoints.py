"""後端端點比對：部署前後各跑一次，輸出要逐行相同（只看回應結構，不寫入資料）。
用法：python3 -I tools/check_endpoints.py <有 apps-script/Secrets.gs 的專案資料夾> <輸出檔>
不要加入會送錯老師代碼的測試（連錯 3 次會把 Allen 鎖 24 小時）。"""
import json, re, sys, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor
ROOT, OUT = sys.argv[1], sys.argv[2]
URL = re.search(r'SYNC_URL:\s*"([^"]+)"', open(ROOT + "/docs/js/config.js").read()).group(1)
TC = re.search(r'TEACHER_CODE\s*=\s*"([^"]*)"', open(ROOT + "/apps-script/Secrets.gs").read()).group(1)
N, C = "zz-nobody-probe", "abcdef"
def get(q):
    with urllib.request.urlopen(URL + "?" + urllib.parse.urlencode(q), timeout=50) as r: return r.read().decode()
def post(b):
    req = urllib.request.Request(URL, data=json.dumps(b).encode(), headers={"Content-Type": "text/plain"})
    with urllib.request.urlopen(req, timeout=50) as r: return r.read().decode()
def shape(t):
    try: j = json.loads(t)
    except Exception: return "NOT JSON"
    return {k: (v if k in ("ok", "error") else type(v).__name__) for k, v in sorted(j.items())}
ai = lambda **k: post({"action": "aigrade", **k})
tests = [
 ("ping", lambda: get({"action": "ping"})),
 ("list GET", lambda: get({"action": "list"})),
 ("tlist", lambda: post({"action": "tlist", "teacherCode": TC})),
 ("tdrive", lambda: post({"action": "tdrive", "teacherCode": TC})),
 ("taudio", lambda: post({"action": "taudio", "teacherCode": TC, "att": "x", "i": 0})),
 ("unknown GET", lambda: get({"action": "nope"})),
 ("unknown POST", lambda: post({"action": "nope"})),
 ("submit empty", lambda: post({"action": "submit", "attempt": {}})),
 ("whois", lambda: post({"action": "whois", "name": N})),
 ("myaudio", lambda: post({"action": "myaudio", "name": N, "code": C, "att": "x", "i": 0})),
 ("audio upload", lambda: post({"action": "audio", "name": N, "code": C, "att": "x", "i": 0, "data": "AAAA"})),
 ("aigrade email", lambda: ai(kind="email", name=N, code=C, essay="x")),
 ("aigrade badkind", lambda: ai(kind="zzz", teacherCode=TC, essay="x")),
 ("gept-speak", lambda: ai(kind="gept-speak", sub="repeat", name=N, code=C)),
 ("toefl-speak", lambda: ai(kind="toefl-speak", sub="lr", name=N, code=C)),
 ("gepti-speak", lambda: ai(kind="gepti-speak", sub="read", name=N, code=C)),
 ("myreviews", lambda: post({"action": "myreviews", "name": N, "code": C})),
 ("cardsync", lambda: post({"action": "cardsync", "name": N, "code": C})),
 ("attpull", lambda: post({"action": "attpull", "name": N, "code": C})),
 ("attget", lambda: post({"action": "attget", "name": N, "code": C, "id": "x"})),
 ("wordsync", lambda: post({"action": "wordsync", "name": N, "code": C, "words": {}})),
]
def run(t):
    try: return f"{t[0]} => {json.dumps(shape(t[1]()), ensure_ascii=False)}"
    except Exception as e: return f"{t[0]} => EXC {e}"
with ThreadPoolExecutor(4) as ex: lines = list(ex.map(run, tests))
open(OUT, "w").write("\n".join(lines) + "\n")
print(len(lines), "項，例外", sum(" => EXC" in l for l in lines))
