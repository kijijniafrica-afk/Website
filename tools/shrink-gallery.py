"""Makes the small copies the Gallery page shows. Run after adding photos:  python3 tools/shrink-gallery.py
Needs Pillow (pip install pillow). Photos without a small copy still work, they just load slower."""
from pathlib import Path
from PIL import Image, ImageOps

for photo in sorted(Path(__file__).parent.parent.glob('images/gallery/*/*.*')):
    small = photo.parent / 'small' / (photo.stem + '.avif')
    if small.exists() and small.stat().st_mtime >= photo.stat().st_mtime:
        continue
    small.parent.mkdir(exist_ok=True)
    im = ImageOps.exif_transpose(Image.open(photo)).convert('RGB')
    im.thumbnail((800, 1200), Image.LANCZOS)
    im.save(small, quality=55, speed=4)
    print(small, small.stat().st_size // 1024, 'KB')
