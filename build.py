"""Packs the extension for the two stores.

Run: python3 build.py     dist/gysa-<version>-chrome.zip and dist/gysa-<version>-firefox.zip
"""
import json
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
manifest = json.loads((ROOT / "manifest.json").read_text())
files = [p for d in ("icons", "popup") for p in sorted((ROOT / d).rglob("*")) if p.is_file()] + [ROOT / "LICENSE"]
(ROOT / "dist").mkdir(exist_ok=True)
for store in ("chrome", "firefox"):
    own = {k: v for k, v in manifest.items() if store == "firefox" or k != "browser_specific_settings"}
    out = ROOT / "dist" / f"gysa-{manifest['version']}-{store}.zip"
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("manifest.json", json.dumps(own, indent=2))
        for p in files:
            z.write(p, p.relative_to(ROOT))
    print(out.relative_to(ROOT), out.stat().st_size // 1024, "KB")
