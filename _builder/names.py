"""Tidies part names for the website: consistent capitals, brand spellings, units and sizes.
The names saved in the app are left as typed; only what customers see is tidied."""

import re

# exact spellings for brands, models and terms (lowercase key -> how it should look)
WORDS = {
    "rc": "RC", "esc": "ESC", "escs": "ESCs", "led": "LED", "leds": "LEDs", "lipo": "LiPo", "nimh": "NiMH", "cvd": "CVD",
    "hv": "HV", "ip66": "IP66", "ip67": "IP67", "ch": "CH", "2.4ghz": "2.4GHz", "tplug": "T-Plug", "xt60": "XT60", "xt90": "XT90",
    "am32": "AM32", "fam32": "FAM32", "ess": "ESS", "ess-dual+": "ESS-Dual+", "one+": "ONE+", "dual+": "Dual+", "axu": "AXU",
    "arb-style": "ARB-style", "udr": "UDR", "vxl-3s": "VXL-3S", "xrt": "XRT", "maxx": "Maxx", "x-maxx": "X-Maxx", "grom": "GROM",
    "trx4m": "TRX-4M", "trx4-m": "TRX-4M", "trx-4m": "TRX-4M", "trx4": "TRX-4", "scx30": "SCX30", "scx24": "SCX24", "scx10": "SCX10",
    "iii": "III", "ii": "II", "v2.0": "V2.0", "v3.5": "V3.5", "v2": "V2", "v3": "V3", "pro": "Pro", "se": "SE", "sl": "SL", "sd": "SD",
    "wp": "WP", "wp-mini24": "WP-Mini24", "g2": "G2", "g3": "G3", "8ight": "8IGHT", "mini16": "Mini16", "4x4": "4x4",
    "2-in-1": "2-in-1", "multi-color": "Multi-colour", "aluminum": "Aluminium", "tires": "Tyres", "tire": "Tyre", "pcs": "pcs", "pieces": "pieces",
    # brands
    "hobbywing": "Hobbywing", "quicrun": "QuicRun", "xerun": "XeRun", "ezrun": "EzRun", "radiolink": "RadioLink",
    "traxxas": "Traxxas", "arrma": "ARRMA", "axial": "Axial", "pyfore": "PYFORE", "grc": "GRC", "rtw": "RTW", "mjx": "MJX",
    "fms": "FMS", "jx": "JX", "ptk": "PTK", "hota": "HOTA", "agfrc": "AGFRC", "neebrc": "NEEBRC", "rcxaz": "RCXAZ",
    "dirc": "DIRC", "d1rc": "D1RC", "skyrc": "SkyRC", "hotrc": "HotRC", "dumborc": "DumboRC", "flyueace": "Flyueace",
    "dsservo": "DSServo", "rlaarlo": "Rlaarlo", "hobbypark": "HobbyPark", "redspider": "Red Spider", "zeee": "Zeee",
    "injora": "Injora", "flysky": "FlySky", "freedeck": "FreeDeck", "rocket-rc": "Rocket-RC", "sense": "Sense",
}
SMALL = {"and", "or", "for", "with", "of", "to", "the", "in", "on", "a", "an", "by", "from", "x"}
UNITS = {"mm": "mm", "cm": "cm", "kg": "kg", "g": "g", "mah": "mAh", "v": "V", "kv": "KV", "s": "S", "t": "T", "a": "A",
         "ch": "CH", "ton": "-ton", "w": "W", "khz": "kHz", "cst": "cSt", "pcs": " pcs"}


def _word(w, first):
    low = w.lower()
    if low in WORDS:
        return WORDS[low]
    m = re.fullmatch(r"(\d+(?:\.\d+)?)(mm|cm|kg|g|mah|v|kv|s|t|a|ch|w|khz|cst)", low)
    if m:                                   # 20KG -> 20kg, 5000mah -> 5000mAh, 3s -> 3S
        return m.group(1) + UNITS[m.group(2)]
    m = re.fullmatch(r"(\d+)-(\d+)(s|v|kg)", low)
    if m:                                   # 2-4s -> 2-4S
        return f"{m.group(1)}-{m.group(2)}{UNITS[m.group(3)]}"
    if "/" in w and not re.fullmatch(r"[\d/.]+", w):   # Mini/Mini -> handle each piece
        return "/".join(_word(x, first and i == 0) for i, x in enumerate(w.split("/")))
    if re.fullmatch(r"\d+(st|nd|rd|th)", low):   # 3rd stays 3rd
        return low
    if "-" in w and len(w) > 3 and all(w.split("-")):   # hand-crank -> Hand-Crank, 8-channel -> 8-Channel, CT-10B stays
        return "-".join(_word(x, first and i == 0) for i, x in enumerate(w.split("-")))
    if re.search(r"[a-z]", low) and re.search(r"\d", low):   # model codes: mn128, gy04m, ds3245 -> MN128 ...
        return w.upper()
    if not first and low in SMALL:
        return low
    if w.isupper() and len(w) > 4:        # SHOCK, ABSORBERS, TRAXXAS -> Shock, Absorbers
        return w.capitalize()
    if w.islower():
        return w[0].upper() + w[1:]
    return w


def tidy_name(name):
    n = re.sub(r"\s+", " ", (name or "")).strip()
    head = n[:18]
    if len(n) > 36 and head and n.find(head, 10) > 0:       # same text pasted twice
        n = n[:n.find(head, 10)].strip()
    n = re.sub(r"^/(\d)", r"1/\1", n)                         # "/8 1/10" -> "1/8 1/10"
    n = re.sub(r"\b(\w+) \1\b", r"\1", n, flags=re.I)                     # "adjustable adjustable"
    n = re.sub(r"(\d(?:\.\d+)?)\s*-?\s*inch(es)?\b", r'\1"', n, flags=re.I)   # 1.9-inch / 1.9 inch / 1.9inch -> 1.9"   # 1.9-inch / 1.9 inch / 1.9inch -> 1.9"
    n = re.sub(r"\s*\[\s*", " [", n)
    n = re.sub(r"\s*\]", "]", n)
    n = re.sub(r"\s*/\s+", "/", n)
    n = re.sub(r"(\S)\[", r"\1 [", n)
    n = re.sub(r"\(\s+", "(", n).replace(" )", ")")
    n = n.replace("Red spider", "Red Spider").replace("red spider", "Red Spider")
    out, first = [], True
    for tok in n.split(" "):
        lead = re.match(r'^[\[\("]*', tok).group(0)
        trail = re.search(r'[\]\),"]*$', tok[len(lead):]).group(0)
        core = tok[len(lead):len(tok) - len(trail)] if trail else tok[len(lead):]
        out.append(lead + (_word(core, first) if core else "") + trail)
        if core:
            first = False
    n = " ".join(out)
    return n.strip(" ,")


def tidy_brand(b):
    if not b:
        return b
    k = b.strip().lower()
    return WORDS.get(k, b.strip() if not b.isupper() or len(b) <= 4 else b.capitalize())
