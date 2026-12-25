<p align="center"><img src="branding/banner.png" width="820" alt="A yellow box of tissues with a face. On the tissue that came out of it, an otter in a yellow hat juggles shells"></p>

# GIF Your Sorrows Away

A box of tissues for your browser. Pull one out, and there is a cute animal on it.

[![Get it for Chrome](branding/chrome-web-store.png)](https://chromewebstore.google.com/detail/gif-your-sorrows-away/hepbomdbbmdmbdefdlkiadmapjclnfob)
[![Get it for Firefox](branding/firefox-addons-store.png)](https://addons.mozilla.org/en-US/firefox/addon/gif-your-sorrows-away/)

## How it works

Click the box, or take the paper and pull it up. That is all.

If something made you sad, write it on a tissue first. The box shows it to you once, crumples it, and throws it into the basket. Then somebody comes who is good at that kind of thing.

You can save a tissue as a GIF, or throw it away for the next one. `Space` pulls, `s` saves, `x` throws away, and `Alt+Shift+G` opens the box.

## What is in the box

57 tissues with ten small animals. They come from [Mofu](https://github.com/freyam/mofu), where they keep people company while Claude Code works. They are part of the extension, so the box works on a plane too.

For a box that never ends, get a free key from [KLIPY](https://partner.klipy.com) and add it behind the question mark. Every second tissue is a GIF from there then.

## Privacy

The extension asks for no permissions. What you write on a tissue is not saved and not sent. The box remembers how many tissues are in the basket and which ones you saw last, on your computer.

With a KLIPY key, your browser asks if GYSA may talk to KLIPY. A request has two words that GYSA made up, like "sleepy puppy", your key and a random number.

## Try it from here

In Chrome, open `chrome://extensions`, turn on the developer mode, choose "Load unpacked" and pick this folder. In Firefox, open `about:debugging`, choose "This Firefox", then "Load Temporary Add-on", and pick `manifest.json`.

- `python3 build.py` packs it for both stores.
- `uv run art/gysa.py` draws the box, the basket and the icons.
- `uv run art/store.py` makes the pictures for the stores.

MIT licence. The handwriting is Caveat Brush, under the SIL Open Font License.
