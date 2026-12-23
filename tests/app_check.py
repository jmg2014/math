#!/usr/bin/env python3
"""Plays the app in a real browser and looks for bugs (needs Playwright with Chromium).

    python tests/app_check.py               run everything on the files in this folder
    python tests/app_check.py --part games  run one part

It covers every skill and level (answers, marking, fitting on the screen), the Times Tables games,
Today's mix, and bugs that were fixed before. See also security_check.py.
"""
import argparse, functools, http.server, json, os, re, subprocess, sys, threading
from concurrent.futures import ThreadPoolExecutor

import security_check as common
from security_check import ROOT, TOPICS, Quiet, check, new_page

PARTS = ["questions", "progress", "engine", "games"]
SCREENS = {"tablet": (1280, 752), "upright tablet": (800, 1232), "phone": (390, 760)}
PARTS = [f"play:{t}:{s}" for t in TOPICS[1:] for s in SCREENS] + PARTS
SEEN = "((JSON.parse(localStorage['y4-v1']) || {}).skills['fr-of'] || {}).seen"
PRACTISE = "for (let i = 0; i < 5; i++) Y4.prog.record('fr-of', true, 1000); Y4.prog.skill('fr-of').star = true; Y4.prog.save()"


def size(name):
    return dict(zip(("width", "height"), SCREENS[name]))


def sized_page(browser, name):
    page = new_page(browser)
    page.set_viewport_size(size(name))
    return page


def questions(browser, base):
    """Make many questions for every skill and check that each one makes sense and can be answered."""
    page = new_page(browser)
    page.goto(base)
    problems = page.evaluate(r"""() => {
      const bad = {}, plain = h => { const d = document.createElement("div"); d.innerHTML = h; return d.textContent; };
      const note = (s, lv, why, q) => bad[`${s.id} level ${lv}: ${why}`] = q ? plain(q.text || "") + " → " + JSON.stringify(q.answer) : "";
      for (const T of Y4.TOPICS) for (const s of T.skills) for (const lv of [1, 2, 3]) for (let i = 0; i < 500; i++){
        let q; try { q = s.make(lv); } catch (e){ note(s, lv, "crashed: " + e.message); continue; }
        const mode = q.input || "number", all = [q.text, q.picture, q.explain, q.solution, ...(q.choices || [])].join(" ");
        if (/NaN|undefined|Infinity|\[object/.test(all)) note(s, lv, "broken text", q);
        if (/\b1 (bundles|pictures|children|degrees)\b/.test(q.explain.replace(/<[^>]*>/g, " "))) note(s, lv, "wrong plural", q);
        if (q.answer === undefined || q.answer === null || !q.explain) note(s, lv, "no answer or explanation", q);
        if (mode === "choice" && (new Set(q.choices).size !== q.choices.length || !q.choices.includes(q.answer))) note(s, lv, "bad choices", q);
        if ((mode === "number" || mode === "column") && (!Number.isInteger(q.answer) || String(Math.abs(q.answer)).length > (q.maxLen || 3) || q.answer < 0 && !q.neg)) note(s, lv, "can't be typed", q);
        const m = plain(q.text || "").match(/^([\d.]+) ([+−×÷]) ([\d.]+) =$/);        // plain sums: work them out again
        if (m && !/frac/.test(q.text)){
          const a = +m[1], b = +m[3], r = { "+":a + b, "−":a - b, "×":a * b, "÷":a / b }[m[2]];
          if (Math.abs(r - q.answer) > 1e-9) note(s, lv, "wrong answer", q);
        }
        const h = plain(q.explain).match(/Compare (\d+) and (\d+): look at the thousands/);
        if (h && Math.max(+h[1], +h[2]) < 1000) note(s, lv, "no thousands to look at", q);
      }
      return bad;
    }""")
    check("every question makes sense", not problems, problems)
    mixes = page.evaluate("Array.from({ length: 40 }, () => Y4._buildMix().length)")
    check("Today's mix has 12 questions", set(mixes) == {12}, mixes)
    links = page.evaluate("[...document.querySelectorAll('#cmap a')].map(a => a.getAttribute('href'))")
    skills = page.evaluate("Y4.TOPICS.flatMap(T => T.skills.map(s => T.id + '/#' + s.id))")
    check("curriculum map links work", links and all(l in skills for l in links if "#" in l))
    for name in SCREENS:
        page.set_viewport_size(size(name))
        wide = page.evaluate("""() => {
          const out = [];
          for (const T of Y4.TOPICS) for (const s of T.skills) if (s.learn){
            Y4.showHelp("x", s.learn());
            const right = document.querySelector(".helpbox").getBoundingClientRect().right + 1;
            if ([...document.querySelectorAll("#helpBody *")].some(e => e.getBoundingClientRect().right > right)) out.push(s.id);
          }
          Y4.closeHelp(); return out;
        }""")
        check(f"Learn it pages fit: {name}", not wide, wide)


def progress(browser, base):
    """An old copy of a page must not overwrite newer progress."""
    for first, second in (("", "fractions/"), ("fractions/", ""), ("times-tables/", "")):
        old = new_page(browser)
        old.goto(base + first)
        new = old.context.new_page()
        new.goto(base + second)
        new.evaluate(PRACTISE + "; Y4.prog.recordFact(7, 8, true, 1000)")
        old.wait_for_timeout(200)
        old.click("#soundBtn")
        kept = old.evaluate(SEEN)
        fact = old.evaluate("!!JSON.parse(localStorage['ttt-v1']).facts['7x8']")
        check(f"two tabs, old one is /{first}", kept == 5 and fact, (kept, fact))
        if first == "times-tables/":
            old.click('[data-go="learn"], [data-go="tables"]')
            old.click('[data-t="2"]')
            old.click('[data-l="1"]')
            old.keyboard.press("2")
            old.keyboard.press("Enter")
            check("times tables page keeps facts from the other tab",
                  old.evaluate("!!JSON.parse(localStorage['ttt-v1']).facts['7x8']"))
        check(f"no errors on /{first}", not old.errors, old.errors)

    page = browser.new_context(timezone_id="Europe/London").new_page()
    page.clock.install(time="2026-10-24T17:00:00Z")
    page.goto(base)
    page.evaluate("Y4.prog.dailyDone()")
    page.clock.set_fixed_time("2026-10-25T23:30:00Z")
    page.evaluate("Y4.prog.dailyDone()")
    check("streak survives the clocks going back", page.evaluate("Y4.prog.daily.streak") == 2)


def back_button(playwright, base):
    """The Back button shows the main page from memory. This needs the full browser, not the headless shell."""
    browser = playwright.chromium.launch(channel="chromium", ignore_default_args=["--disable-back-forward-cache"])
    page = new_page(browser)
    page.goto(base)
    page.wait_for_function("() => !!navigator.serviceWorker.controller")   # starting up, it would clear the page from memory
    page.evaluate("window.fromMemory = true")
    page.click('a[href="fractions/"]')
    page.wait_for_url("**/fractions/")
    page.evaluate(PRACTISE)
    page.go_back(wait_until="commit")
    page.wait_for_timeout(500)
    check("Back button really used the page in memory", page.evaluate("window.fromMemory === true"))
    check("Back button: new star is shown", "1 of" in page.text_content('#topics a[href="fractions/"]'))
    page.click("#soundBtn")
    check("Back button: progress is kept", page.evaluate(SEEN) == 5, page.evaluate(SEEN))
    browser.close()


def engine(browser, base):
    """Double taps, held keys, and help opened between questions."""
    page = sized_page(browser, "tablet")
    page.goto(base + "multiply-divide/")
    start = """n => {
      Y4.prog.sound = false; window.log = [];
      const q = i => ({ text:"q" + i, answer:1, explain:"because", solution:"s", key:i, help:() => "help for q" + i });
      Y4.startSession({ title:"t", questions:Array.from({ length:n }, (_, i) => q(i + 1)), feedback:true, okDelay:1500, waitOnWrong:true,
        onAnswer:(q, ok, ms) => log.push([q.text, !!q.helped, ms]), onFinish(){ window.finished = true; Y4.stopSession(); } });
    }"""
    question = lambda: page.text_content("#qtext")
    page.evaluate(start, 3)
    page.click('#pad [data-k="9"]')
    page.click('#pad [data-k="ok"]')
    page.click('#pad [data-k="ok"]')
    check("double tap keeps the explanation", question() == "q1" and "because" in page.text_content("#feedback"))
    page.wait_for_timeout(550)
    page.click('#pad [data-k="ok"]')
    check("a later tap moves on", question() == "q2")
    page.keyboard.press("9")
    page.keyboard.down("Enter")
    page.wait_for_timeout(550)
    page.keyboard.down("Enter")                           # the key is still held, so this is a repeat
    page.keyboard.up("Enter")
    check("holding Enter keeps the explanation", question() == "q2")

    page.evaluate(start, 2)
    page.keyboard.press("1")
    page.keyboard.press("Enter")
    page.click("#helpBtn")
    page.wait_for_timeout(1800)
    check("next question waits while help is open", question() == "q1")
    check("help is for the question just answered", page.text_content("#helpBody") == "help for q1")
    page.click("#helpDone")
    check("next question starts when help closes", question() == "q2")
    page.keyboard.press("1")
    page.keyboard.press("Enter")
    ms = page.evaluate("log[1][2]")
    check("reading time isn't counted", ms < 1200, ms)
    page.click("#helpBtn")                                # help open when the round ends
    page.wait_for_timeout(1800)
    page.click("#helpDone")
    check("round ends after help closes", page.evaluate("window.finished === true"))
    check("no errors", not page.errors, page.errors)


def games(browser, base):
    """The Times Tables page, with the clock moved forward by hand."""
    page = new_page(browser)
    page.clock.install()
    page.goto(base + "times-tables/")
    page.evaluate("Y4.prog.sound = false")

    def right():
        a, b = map(int, page.text_content("#qtext").replace("=", "").split("×"))
        return str(a * b)

    def enter(text):
        for c in text:
            page.keyboard.press(c)
        page.keyboard.press("Enter")

    playing = lambda: page.evaluate("document.querySelector('#play').classList.contains('active')")
    score = lambda: page.text_content("#resScore")
    home = lambda: page.click("#resButtons >> text=Home")

    page.click('[data-go="mock"]')
    page.click("#xNext")
    page.click("#xNext")
    for _ in range(3):
        page.clock.run_for(3100)
        enter(right())
    page.click("#xNext")
    page.click("#xNext")
    for i in range(25):
        page.clock.run_for(3100)
        if i < 10:
            enter(right())
        elif i < 20:                                      # typed but no Enter: counts when the time is up
            for c in right():
                page.keyboard.press(c)
            page.clock.run_for(6100)
        elif i < 24:
            enter("1")
        else:
            page.clock.run_for(6100)                      # no answer
    page.click("#xNext")
    check("mock check score", score() == "20 / 25", score())
    home()

    page.click('[data-go="streak"]')
    page.clock.run_for(3100)
    for _ in range(4):
        enter(right())
        page.clock.run_for(600)
    enter("1")
    page.clock.run_for(2500)
    check("streak score", score().startswith("4 "), score())
    home()

    page.click('[data-go="clock"]')
    page.clock.run_for(3100)
    for _ in range(15):
        enter(right())
        page.clock.run_for(300)
    page.clock.run_for(61000)
    check("Beat the Clock score", score() == "15 right", score())
    home()

    page.click('[data-go="tricky"]')
    n = 0
    while playing() and n < 40:
        enter("1" if n in (0, 5) else right())
        n += 1
        page.clock.run_for(2300)
    check("Tricky Facts repeats wrong answers", score() == "20 / 22", score())
    home()

    page.click('[data-go="learn"], [data-go="tables"]')
    page.click('[data-t="7"]')
    page.click('[data-l="1"]')
    for level in range(1, 5):
        for _ in range(12):
            enter(right())
            page.clock.run_for(800)
        check(f"7 times table level {level}", score() == "12 / 12", score())
        if level < 4:
            page.click("#resButtons button >> nth=0")
    check("star saved", page.evaluate("Y4.prog.timesTables().tables['7'].star") is True)
    check("no errors", not page.errors, page.errors)


def key(page, k):
    page.evaluate("k => document.querySelector(`#pad [data-k=\"${k}\"]`).dispatchEvent(new PointerEvent('pointerdown', { bubbles:true }))", k)


def give(page, q, right):
    """Answer a question through the app's own buttons, rightly or wrongly."""
    mode, a = q.get("input") or "number", q["answer"]
    click = "e => e.dispatchEvent(new MouseEvent('click', { bubbles:true }))"
    if mode == "choice":
        i = next(i for i, c in enumerate(q["choices"]) if (c == a) == right)
        page.eval_on_selector(f'#choices [data-c="{i}"]', click)
    elif mode == "tap":
        page.evaluate("([a, r]) => [...document.querySelectorAll('#qpic [data-tap]')].find(e => (e.dataset.tap === String(a)) === r)"
                      ".dispatchEvent(new MouseEvent('click', { bubbles:true }))", [a, right])
    elif mode in ("cells", "bars"):
        if right:
            targets = [f'[data-cell="{k}"]' for k in a] if mode == "cells" else \
                      [f'[data-col="{c}"][data-h="{h}"]' for c, h in a.items() if h]
            for t in targets:
                page.eval_on_selector("#qpic " + t, click)
        page.eval_on_selector("[data-check]", click)
    else:
        if mode == "fraction":
            text = f"{a['n']}/{a['d']}" if right else f"{a['n'] + 1}/97"
        elif mode == "time":
            text = f"{a['h']}:{a['m']:02d}" if right else "0:01"
        else:
            text = f"{a if right else 0 if a else 1:g}" if abs(a) < 1e5 else str(a)
            if mode == "column":
                text = text[::-1]                         # ones first
        for c in text:
            key(page, "next" if c in "-./:" else c)
        key(page, "ok")


def play(browser, base, topic, name):
    """Play every skill and level on one screen size, with one wrong answer in each round."""
    page = sized_page(browser, name)
    page.goto(base + topic + "/")
    page.evaluate("""() => {
      Y4.prog.sound = false; Y4.confetti = () => {};
      const start = Y4.startSession;
      Y4.startSession = c => {
        const on = c.onAnswer; c.okDelay = 5; window.qs = c.questions; window.log = [];
        c.onAnswer = (q, ok, ms) => { log.push(ok); on(q, ok, ms); };
        start(c);
      };
    }""")
    wrong, hidden, rounds = [], {}, 0
    done = "document.querySelector('#results').classList.contains('active')"
    for skill in page.eval_on_selector_all("#tabs [data-s]", "els => els.map(e => e.dataset.s)"):
        for level in (1, 2, 3):
            page.evaluate("""([s, lv]) => { const r = Y4.prog.skill(s); r.learnSeen = true; r.level = Math.max(r.level, lv);
                             document.querySelector(`#tabs [data-s="${s}"]`).click(); }""", [skill, level])
            page.click(f'#skillPanel [data-l="{level}"]')
            rounds += 1
            for i in range(15):
                page.wait_for_function(f"""i => {done} || document.querySelector('#progress').textContent.startsWith(i + 1 + ' /')
                                       && !document.querySelector('#feedback').textContent""", arg=i)
                if page.evaluate(done):
                    break
                q = json.loads(page.evaluate("i => JSON.stringify(qs[i])", i))
                below = page.evaluate("""() => Math.round(Math.max(0, ...[...document.querySelectorAll('#pad button, #choices button')]
                    .filter(b => b.offsetParent).map(b => b.getBoundingClientRect().bottom + scrollY)) - innerHeight)""")
                side = page.evaluate("document.documentElement.scrollWidth - innerWidth")
                if below > 1 or side > 1:
                    hidden[f"{skill} level {level}"] = (below, side, re.sub("<.*?>", " ", q["text"])[:60])
                right = i != 1
                give(page, q, right)
                if page.evaluate("log")[i:] != [right]:
                    wrong.append((skill, level, q["text"], q["answer"], page.evaluate("log")[i:]))
                    break
                if not right:
                    page.wait_for_timeout(510)
                    page.click("#contBtn")
            if page.text_content("#resScore") != "9 / 10":
                wrong.append((skill, level, "score", page.text_content("#resScore")))
    check(f"{topic}: {rounds} rounds marked correctly, {name}", rounds and not wrong, wrong[:5])
    check(f"{topic}: all buttons on the screen, {name}", not hidden, hidden)
    check(f"{topic}: no errors, {name}", not page.errors, page.errors[:3])


def run_part(part):
    from playwright.sync_api import sync_playwright
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    server.handle_error = lambda *a: None                 # the browser closing a connection early is fine
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}/"
    name, *args = part.split(":")
    with sync_playwright() as p:
        browser = p.chromium.launch()
        globals()[name](browser, base, *args)
        browser.close()
        if name == "progress":
            back_button(p, base)
    print(f"{common.checks} checks, {len(common.failures)} failed")
    return 1 if common.failures or not common.checks else 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--part", choices=PARTS)
    part = ap.parse_args().part
    if part:
        return run_part(part)
    run = lambda p: subprocess.run([sys.executable, __file__, "--part", p], text=True,
                                   stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    bad = []
    with ThreadPoolExecutor(max(1, min(8, (os.cpu_count() or 2) - 2))) as pool:   # several at a time, not all
        for p, job in zip(PARTS, pool.map(run, PARTS)):
            print(f"\n== {p}\n{job.stdout.rstrip()}", flush=True)
            if job.returncode:
                bad.append(p)
    print("\nFAILED: " + ", ".join(bad) if bad else "\nAll parts passed.")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
