import asyncio
import json
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
PHRASES_JSON = Path(
    sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parent / "audio_phrases.json"
)
OUT_DIR = ROOT / "public" / "audio"
MANIFEST_OUT = ROOT / "src" / "data" / "audioManifest.json"

EDGE_VOICES = {
    "hi": "hi-IN-SwaraNeural",
    "ta": "ta-IN-PallaviNeural",
    "te": "te-IN-ShrutiNeural",
    "bn": "bn-IN-TanishaaNeural",
    "kn": "kn-IN-SapnaNeural",
    "ml": "ml-IN-SobhanaNeural",
    "mr": "mr-IN-AarohiNeural",
    "gu": "gu-IN-DhwaniNeural",
}


SPOKEN_OVERRIDES = {
    ("bn", "ং"): "অং",
    ("bn", "ঁ"): "অঁ",
}


def speak_text_for_tts(lang: str, text: str) -> str:
    if (lang, text) in SPOKEN_OVERRIDES:
        return SPOKEN_OVERRIDES[(lang, text)]
    return text.replace(" / ", ", ").replace("/", ", ").strip()


def fetch_google_pa(text: str, out_path: Path) -> bool:
    spoken = speak_text_for_tts("pa", text)
    q = urllib.parse.urlencode(
        {"ie": "UTF-8", "client": "tw-ob", "tl": "pa", "q": spoken}
    )
    req = urllib.request.Request(
        f"https://translate.google.com/translate_tts?{q}",
        headers={"User-Agent": "Mozilla/5.0"},
    )
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = resp.read()
                if data and len(data) > 256:
                    out_path.write_bytes(data)
                    return True
        except Exception as exc:
            if attempt == 2:
                print(f"[FAIL pa] {text!r}: {exc}", flush=True)
            time.sleep(0.8 * (attempt + 1))
    return False


async def generate_edge_one(sem: asyncio.Semaphore, entry: dict) -> tuple[bool, dict]:
    out_path = OUT_DIR / entry["lang"] / f"{entry['hash']}.mp3"
    if out_path.exists() and out_path.stat().st_size > 256:
        return True, entry
    out_path.parent.mkdir(parents=True, exist_ok=True)
    voice = EDGE_VOICES[entry["lang"]]
    spoken = speak_text_for_tts(entry["lang"], entry["text"])
    async with sem:
        for attempt in range(3):
            try:
                comm = edge_tts.Communicate(spoken, voice)
                buf = bytearray()
                async for chunk in comm.stream():
                    if chunk["type"] == "audio":
                        buf.extend(chunk["data"])
                if len(buf) > 256:
                    out_path.write_bytes(buf)
                    return True, entry
            except Exception as exc:
                if attempt == 2:
                    print(f"[FAIL {entry['lang']}] {entry['text']!r}: {exc}", flush=True)
                await asyncio.sleep(0.6 * (attempt + 1))
    return False, entry


async def main() -> None:
    phrases = json.loads(PHRASES_JSON.read_text(encoding="utf-8"))
    edge_items = [p for p in phrases if p["lang"] in EDGE_VOICES]
    pa_items = [p for p in phrases if p["lang"] == "pa"]

    print(
        f"Generating {len(edge_items)} edge-tts neural clips + {len(pa_items)} Punjabi clips...",
        flush=True,
    )

    sem = asyncio.Semaphore(6)
    done = 0
    ok_entries = []
    failed = []

    tasks = [generate_edge_one(sem, e) for e in edge_items]
    for fut in asyncio.as_completed(tasks):
        ok, entry = await fut
        done += 1
        if ok:
            ok_entries.append(entry)
        else:
            failed.append(entry)
        if done % 100 == 0 or done == len(edge_items):
            print(f"[edge-tts] {done}/{len(edge_items)} (ok={len(ok_entries)}, fail={len(failed)})", flush=True)

    pa_ok = 0
    pa_fail = 0
    (OUT_DIR / "pa").mkdir(parents=True, exist_ok=True)
    for idx, entry in enumerate(pa_items, 1):
        out_path = OUT_DIR / "pa" / f"{entry['hash']}.mp3"
        if out_path.exists() and out_path.stat().st_size > 256:
            ok_entries.append(entry)
            pa_ok += 1
        else:
            ok = fetch_google_pa(entry["text"], out_path)
            if ok:
                ok_entries.append(entry)
                pa_ok += 1
            else:
                failed.append(entry)
                pa_fail += 1
            time.sleep(0.12)
        if idx % 25 == 0 or idx == len(pa_items):
            print(f"[gtts-pa] {idx}/{len(pa_items)} (ok={pa_ok}, fail={pa_fail})", flush=True)

    # Sort deterministically for clean git diffs
    manifest = {e["key"]: e["hash"] for e in sorted(ok_entries, key=lambda x: x["key"])}
    MANIFEST_OUT.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_OUT.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    total_bytes = sum(f.stat().st_size for f in OUT_DIR.rglob("*.mp3"))
    print(
        f"DONE: {len(manifest)}/{len(phrases)} clips ready ({total_bytes / (1024*1024):.2f} MB), failed={len(failed)}",
        flush=True,
    )
    if failed:
        print("FAILED ITEMS:", [f"{x['lang']}:{x['text']}" for x in failed[:20]], flush=True)
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
