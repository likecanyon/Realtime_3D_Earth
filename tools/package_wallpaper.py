"""Pack the web wallpaper for Lively's offline WebView2 virtual host."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "wallpaper"
OUTPUT = ROOT / "downloads" / "Realtime-3D-Earth-Lively.zip"


def package():
    # Lively expects its manifest and entry point at the root. Serve the same
    # modules as GitHub Pages, retaining their relative imports and texture URLs.
    html = (SOURCE / "index.html").read_text(encoding="utf-8")
    files = {
        "index.html": html.replace('src="./main.js"', 'src="./wallpaper/main.js"').encode(),
        "LivelyInfo.json": (SOURCE / "LivelyInfo.json").read_bytes(),
        "LivelyProperties.json": (SOURCE / "LivelyProperties.json").read_bytes(),
        "thumbnail.jpg": (ROOT / "docs" / "wallpaper.jpg").read_bytes(),
    }
    for pattern in ("LICENSE", "CREDITS.md", "src/*.js", "demo/stars.js", "demo/coordinates.js",
                    "wallpaper/main.js", "assets/*.webp"):
        for path in ROOT.glob(pattern):
            files[path.relative_to(ROOT).as_posix()] = path.read_bytes()

    OUTPUT.parent.mkdir(exist_ok=True)
    with ZipFile(OUTPUT, "w") as archive:
        for name, data in sorted(files.items()):
            # Fixed timestamps keep repeated builds stable.
            entry = ZipInfo(name)
            entry.create_system = 0
            archive.writestr(entry, data, compress_type=ZIP_DEFLATED)
    print(f"Built {OUTPUT} ({OUTPUT.stat().st_size:,} bytes)")


if __name__ == "__main__":
    package()
