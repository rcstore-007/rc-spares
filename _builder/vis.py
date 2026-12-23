"""Image search: a small picture model turns each part photo into a list of 128 numbers
("what this photo looks like"). The website does the same to the customer's photo in the
browser and shows the parts whose numbers are closest.

Runs in the GitHub build (build.py). Only new photos are worked out; the rest come from
visual/index.json. Needs: onnxruntime, numpy, pillow (the build installs them).
"""
import base64
import json
from pathlib import Path

SIZE = 224
MEAN = (0.485, 0.456, 0.406)
STD = (0.229, 0.224, 0.225)
PER_PART = 3          # photos per part that are searched


def _prep(path):
    import numpy as np
    from PIL import Image, ImageOps
    im = Image.open(path)
    im = ImageOps.exif_transpose(im)
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA")
        bg = Image.new("RGBA", im.size, (255, 255, 255, 255))
        bg.alpha_composite(im)
        im = bg
    im = im.convert("RGB")
    w, h = im.size
    s = max(w, h)                         # pad to a square on white, keep the whole part in view
    sq = Image.new("RGB", (s, s), (255, 255, 255))
    sq.paste(im, ((s - w) // 2, (s - h) // 2))
    sq = sq.resize((SIZE, SIZE), Image.BILINEAR)
    a = np.asarray(sq, dtype=np.float32) / 255.0
    a = (a - np.array(MEAN, dtype=np.float32)) / np.array(STD, dtype=np.float32)
    return a.transpose(2, 0, 1)


def _pack(v):
    import numpy as np
    m = float(np.abs(v).max()) or 1.0
    return base64.b64encode(np.round(v / m * 127).astype(np.int8).tobytes()).decode()


def update_index(root, products, model=None):
    """Write visual/index.json: [[part id, photo, packed numbers], …]. Returns a short message."""
    root = Path(root)
    model = Path(model) if model else root / "visual" / "model.onnx"
    out = root / "visual" / "index.json"
    if not model.exists():
        return "image search: model file not found, skipped"
    try:
        import numpy as np
        import onnxruntime as ort
    except ImportError:
        return "image search: onnxruntime not installed, skipped"
    old = {}
    try:
        prev = json.loads(out.read_text(encoding="utf-8"))
        for pid, img, code in (prev.get("items", []) if prev.get("v") == 2 else []):
            old[img] = code
    except Exception:
        pass
    want = [(p["id"], img) for p in products for img in (p.get("images") or [])[:PER_PART]]
    todo = [img for _, img in want if img not in old and (root / img).exists()]
    if todo:
        sess = ort.InferenceSession(str(model), providers=["CPUExecutionProvider"])
        for i in range(0, len(todo), 32):
            batch, names = [], []
            for img in todo[i:i + 32]:
                try:
                    batch.append(_prep(root / img))
                    names.append(img)
                except Exception as e:
                    print(f"image search: could not read {img}: {e}")
            if batch:
                feats = sess.run(None, {"input": np.stack(batch)})[0]
                for img, f in zip(names, feats):
                    old[img] = _pack(f)
    items = [[pid, img, old[img]] for pid, img in want if img in old]
    data = {"v": 2, "dim": 128, "items": items}
    text = json.dumps(data, separators=(",", ":"))
    out.parent.mkdir(parents=True, exist_ok=True)
    if not out.exists() or out.read_text(encoding="utf-8") != text:
        out.write_text(text, encoding="utf-8")
    return f"image search: {len(items)} photos indexed ({len(todo)} new)"
