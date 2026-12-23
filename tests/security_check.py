#!/usr/bin/env python3
"""Security and privacy checks for the app, run in a real browser (needs Playwright with Chromium).

    python tests/security_check.py            test the files in this folder
    python tests/security_check.py --live     test the published site
    python tests/security_check.py --url URL  test another address (it must end with /)

Every part uses a new browser profile, so nobody's real progress is touched.
"""
import argparse, functools, http.server, json, subprocess, sys, tempfile, threading
from pathlib import Path

LIVE = "https://jmg2014.github.io/math/"
ROOT = Path(__file__).resolve().parent.parent
PARTS = ["network", "backup", "tampered", "policy", "offline"]
TOPICS = "times-tables multiply-divide number add-subtract fractions measurement shapes statistics".split()
PATHS = [""] + [t + "/" for t in TOPICS]

# A normal backup. If the app starts saving a new field, add it here too.
TT = {"facts": {"7x8": {"seen": 6, "correct": 2, "streak": 0, "last": 0, "times": [3000, 4100]}},
      "dfacts": {"56/7": {"seen": 5, "correct": 1, "streak": 1, "last": 1}},
      "tables": {"7": {"level": 4, "star": True}},
      "mock": {"best": 21, "history": [{"date": "12/20/2026", "score": 21}]},
      "clock": {"best": 17, "history": [{"date": "20.12.2026", "score": 17}]},
      "streak": {"best": 14}, "sound": False}
Y4 = {"skills": {"md-div": {"level": 3, "star": True, "seen": 40, "correct": 35, "streak": 4, "last": 1,
                            "lastDate": "2026-12-20", "learnSeen": True, "mixLv": 3, "mixRun": 2}},
      "sound": True, "days": {"2026-12-20": {"n": 20, "ok": 17, "ms": 90000}},
      "daily": {"last": "2026-12-20", "streak": 3, "best": 8}}
STORED = "[JSON.parse(localStorage['ttt-v1'] || 'null'), JSON.parse(localStorage['y4-v1'] || 'null')]"

checks, failures = 0, []


def check(name, ok, info=""):
    global checks
    checks += 1
    print(f"PASS {name}" if ok else f"FAIL {name} {info}")
    if not ok:
        failures.append(name)


def inject(value):
    return f'<img src=x onerror="window.__xss=1">{value}'


def tamper(o):
    """Put HTML that runs a script into every value, and add a bad key to every object."""
    if isinstance(o, dict):
        bad = {inject("k"): {"seen": 9, "correct": 0, "streak": 0, "last": 0}}
        return {**{k: tamper(v) for k, v in o.items()}, **bad}
    if isinstance(o, list):
        return [tamper(v) for v in o]
    return inject(o)


def new_page(browser):
    page = browser.new_context(accept_downloads=True).new_page()
    page.set_default_timeout(15000)
    page.errors = []
    page.on("dialog", lambda d: d.accept())
    page.on("pageerror", lambda e: page.errors.append(str(e)))
    page.on("console", lambda m: page.errors.append(m.text) if m.type == "error" else None)
    return page


def restore(page, obj):
    page.set_input_files("#restoreFile", files=[
        {"name": "b.json", "mimeType": "application/json", "buffer": json.dumps(obj).encode()}])
    page.wait_for_function("document.querySelector('#backupMsg').textContent !== ''")
    message = page.text_content("#backupMsg")
    page.evaluate("document.querySelector('#backupMsg').textContent = ''")
    return message


def network(browser, base):
    """Fonts, pictures and scripts must all come from the app, so no other site sees the visitor's IP address."""
    page = new_page(browser)
    requests, sockets, fonts = [], [], []
    page.context.on("request", lambda r: requests.append((r.resource_type, r.url)))
    page.on("websocket", lambda w: sockets.append(w.url))
    for path in PATHS:
        page.goto(base + path)
        page.wait_for_load_state("networkidle")
        if page.evaluate("document.fonts.size"):
            fonts.append(path or "/")
        for skill in page.eval_on_selector_all("#tabs [data-s]", "els => els.map(e => e.dataset.s)"):
            page.click(f'#tabs [data-s="{skill}"]')
            if page.query_selector("[data-learn]"):
                page.click("[data-learn]")
                page.goto(base + path)
    page.goto(base)
    page.click("#mixBtn")
    page.wait_for_timeout(500)
    outside = [r for r in requests if not r[1].startswith((base, "data:", "blob:"))]
    check(f"no outside requests ({len(requests)} seen)", requests and not outside, outside)
    check("no web fonts", not fonts and not [r for r in requests if r[0] == "font"], fonts)
    check("no websockets", not sockets, sockets)
    check("no cookies", not page.context.cookies(), page.context.cookies())
    check("no page errors", not page.errors, page.errors)


def backup(browser, base):
    """Real progress must survive the checks in shared/progress.js unchanged."""
    page = new_page(browser)
    page.goto(base)
    message = restore(page, {"app": "year4-maths", "version": 2, "timesTables": TT, "year4": Y4})
    check("backup restores unchanged", "restored" in message and page.evaluate(STORED) == [TT, Y4], message)
    page.reload()
    with page.expect_download() as download:
        page.click("#backupBtn")
    saved = json.loads(Path(download.value.path()).read_text(encoding="utf-8"))
    check("saved backup is the same after a reload", saved["timesTables"] == TT and saved["year4"] == Y4, saved)
    page.goto(base + "times-tables/")
    check("records shown", "21/25" in page.text_content("#records"))

    page = new_page(browser)
    page.goto(base)
    check("older backup restores", "restored" in restore(page, {"data": TT}) and page.evaluate(STORED)[0] == TT)
    for bad in ({"app": "year4-maths"}, {"facts": None, "tables": None}, [1], None):
        message = restore(page, bad)
        check(f"refuses {json.dumps(bad)}", "not a Year 4" in message and page.evaluate(STORED)[0] == TT, message)


def tampered(browser, base):
    """Text from a tampered backup must never reach a page as HTML."""
    for how in ("backup", "older backup", "already on the device"):
        page = new_page(browser)
        page.goto(base)
        if how == "backup":
            restore(page, {"app": "year4-maths", "timesTables": tamper(TT), "year4": tamper(Y4)})
        elif how == "older backup":
            restore(page, tamper(TT))
        else:
            page.evaluate("([a, b]) => { localStorage['ttt-v1'] = a; localStorage['y4-v1'] = b; }",
                          [json.dumps(tamper(TT)), json.dumps(tamper(Y4))])
        hit = []
        for path in PATHS:
            page.goto(base + path)
            page.wait_for_timeout(200)
            if page.evaluate("window.__xss || document.querySelectorAll('img[src=x]').length"):
                hit.append(path or "/")
        check(f"tampered data does nothing: {how}", not hit and not page.errors, (hit, page.errors))


def policy(browser, base):
    """The Content Security Policy must block other sites on every page."""
    page = new_page(browser)
    reached = []
    page.context.route("https://example.com/**", lambda r: (reached.append(r.request.url), r.abort()))
    for path in PATHS:
        page.goto(base + path)
        blocked = page.evaluate("""async () => {
            const blocked = [];
            document.addEventListener("securitypolicyviolation", e => blocked.push(e.effectiveDirective));
            try { await fetch("https://example.com/f"); } catch (e) {}
            new Image().src = "https://example.com/i";
            const s = document.createElement("script"); s.src = "https://example.com/s.js"; document.head.append(s);
            await new Promise(r => setTimeout(r, 200));
            return blocked;
        }""")
        check(f"other sites blocked on /{path}", len(set(blocked)) == 3 and not reached, (blocked, reached))


def offline(playwright, base, stop_server):
    """After one visit, every page must open with no network."""
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
        context = playwright.chromium.launch_persistent_context(profile, headless=True)
        page = context.new_page()
        page.goto(base)
        page.evaluate("navigator.serviceWorker.ready.then(() => 1)")
        context.close()
        stop_server()
        context = playwright.chromium.launch_persistent_context(
            profile, headless=True, args=["--host-resolver-rules=MAP * ~NOTFOUND"])
        try:
            context.new_page().goto(base.split("/", 3)[0] + "//" + base.split("/")[2] + "/not-in-the-app")
            check("network is really off", False)
        except Exception as e:
            check("network is really off", "net::ERR_" in str(e), e)
        for path in PATHS:
            page = context.new_page()                      # a new tab, so a failed page can't interrupt the next
            try:
                page.goto(base + path)
                ok = page.evaluate("!!(window.Y4 && Y4.prog && document.querySelector('.screen.active'))")
                check(f"opens offline: /{path}", ok)
            except Exception as e:
                check(f"opens offline: /{path}", False, e)
        context.close()


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def run_part(part, url):
    from playwright.sync_api import sync_playwright
    stop = lambda: None
    if not url:                                            # this computer only, on any free port
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_port}/"
        stop = lambda: (server.shutdown(), server.server_close())
    with sync_playwright() as p:
        if part == "offline":
            offline(p, url, stop)
        else:
            browser = p.chromium.launch()
            globals()[part](browser, url)
            browser.close()
    print(f"{checks} checks, {len(failures)} failed")
    return 1 if failures or not checks else 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    where = ap.add_mutually_exclusive_group()
    where.add_argument("--live", action="store_const", const=LIVE, dest="url", help="test the published site")
    where.add_argument("--url", help="test another address")
    ap.add_argument("--part", choices=PARTS, help="run only one part")
    a = ap.parse_args()
    if a.part:
        return run_part(a.part, a.url)
    try:
        import playwright  # noqa: F401
    except ImportError:
        print("Playwright is missing. Run: pip install playwright && playwright install chromium")
        return 2
    extra = ["--url", a.url] if a.url else []
    jobs = [(part, subprocess.Popen([sys.executable, __file__, "--part", part] + extra, text=True,
                                    stdout=subprocess.PIPE, stderr=subprocess.STDOUT)) for part in PARTS]
    bad = []
    for part, job in jobs:                                 # the parts run at the same time
        print(f"\n== {part}\n{job.communicate()[0].rstrip()}")
        if job.returncode:
            bad.append(part)
    print("\nFAILED: " + ", ".join(bad) if bad else "\nAll parts passed.")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
