# /// script
# requires-python = ">=3.12"
# dependencies = ["pillow", "playwright"]
# ///
"""Makes the pictures for the stores and the README, from the popup itself.

Run: uv run art/store.py     (it needs a Chromium: uvx playwright install chromium-headless-shell)
"""
import base64
import functools
import http.server
import io
import threading
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def popup(browser, url, scheme, act):
    c = browser.new_context(viewport={"width": 420, "height": 600}, device_scale_factor=2, color_scheme=scheme)
    p = c.new_page()
    p.goto(url)
    p.wait_for_timeout(700)
    act(p)
    a = base64.b64encode(p.screenshot()).decode()
    c.close()
    return a


def only(name):
    """One tissue, chosen."""
    def act(p):
        p.evaluate("n => { ours = ours.filter(t => t.file === n + '.gif'); seen = []; gone = 4; basket() }", name)
        p.click("#pull")
        p.wait_for_timeout(2300)
    return act


def writing(p):
    p.evaluate("gone = 2; basket()")
    p.keyboard.type("my cactus died", delay=20)


def written(p):
    writing(p)
    p.keyboard.press("Enter")
    p.wait_for_timeout(1700)


def crumpled(p):
    written(p)
    p.wait_for_function("cloth === null && flying.length && flying[0].t > .2")


def sheet(browser, url, w, h, words, pops, size, tall, tilt=(-2.2, 1.6, -1.4)):
    c = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1)
    p = c.new_page()
    p.goto(url.replace("popup.html", "hand-OFL.txt"))
    pics = "".join(f'<img style="transform:rotate({tilt[i]}deg)" src="data:image/png;base64,{a}">' for i, a in enumerate(pops))
    p.set_content(f"""<base href="{url}"><style>@font-face{{font-family:Hand;src:url(hand.woff2)}}body{{margin:0;box-sizing:border-box;padding:0 {w // 26}px;width:{w}px;height:{h}px;overflow:hidden;display:flex;align-items:center;justify-content:center;gap:{h // 17}px;background:#ff8fb8;font-family:Hand;color:#3b302c}}
        h1{{margin:0;font-weight:400;font-size:{size}px;line-height:1.02;max-width:560px}}h1 small{{display:block;margin-top:22px;font-size:.5em;line-height:1.15;color:#7a2f4c}}h1{{flex:0 1 auto}}img{{flex:none;height:{tall}px;border-radius:{tall // 50}px;box-shadow:{tall // 100}px {tall // 45}px {tall // 18}px rgba(90,20,50,.35),0 0 0 {tall // 68}px #fffdf7}}</style>{f'<h1>{words}</h1>' if words else ''}{pics}""")
    p.evaluate("document.fonts.load('40px Hand')")
    p.wait_for_timeout(250)
    im = Image.open(io.BytesIO(p.screenshot())).convert("RGB")
    c.close()
    return im


def main():
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/popup/popup.html"
    found = sorted((Path.home() / ".cache/ms-playwright").glob("chromium_headless_shell-*/*/chrome-headless-shell"))
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=str(found[-1]) if found else None)
        day = lambda act: popup(b, url, "light", act)  # noqa: E731
        otter, alpaca, fox = day(only("nori-joy")), day(only("quinoa-joy")), popup(b, url, "dark", only("paprika-hug"))
        ask, note, ball = day(writing), day(written), day(crumpled)
        out = ROOT / "branding"
        sheet(b, url, 1280, 800, "Bad day?<br>Pull a tissue.<small>There is a cute animal on every one.</small>", [otter], 96, 660).save(out / "store-1.png")
        sheet(b, url, 1280, 800, "", [ask, note, ball], 60, 530).save(out / "store-2.png")
        sheet(b, url, 1280, 800, "57 tissues,<br>10 animals.<small>No account. No internet. No permissions.</small>", [alpaca, fox], 66, 500).save(out / "store-3.png")
        sheet(b, url, 440, 280, "Bad day?<br>Pull a<br>tissue.", [otter], 46, 236).save(out / "tile-440x280.png")
        sheet(b, url, 1280, 640, "GIF your<br>sorrows away<small>A box of tissues for your browser.</small>", [ask, otter], 78, 470).save(out / "banner.png")
        b.close()
    server.shutdown()


if __name__ == "__main__":
    main()
