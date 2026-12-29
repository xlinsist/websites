"""Generate local MP3 clips and corresponding mora metadata.

Run with Python 3.12, NumPy, pyopenjtalk-plus==0.4.1.post11 for the
dictionary, and ffmpeg on PATH. Install the VOICEVOX Core wheel from
https://github.com/VOICEVOX/voicevox_core/releases/tag/0.17.2

Place these upstream release assets in VOICE_WORK (default ../../.voice-work).
* n0.vvm from https://github.com/VOICEVOX/voicevox_vvm/releases/tag/0.17.0
* Extracted voicevox_onnxruntime-linux-x64-1.17.3.tgz from
  https://github.com/VOICEVOX/onnxruntime-builder/releases/tag/voicevox_onnxruntime-1.17.3

Run python synthesize.py --check to verify kana without synthesizing.
Run python synthesize.py --workers 4 to parallelize long batches.
"""

import argparse
import hashlib
import json
import os
import re
import subprocess
import wave
from concurrent.futures import ProcessPoolExecutor
from dataclasses import asdict
from multiprocessing import get_context
from io import BytesIO
from pathlib import Path

import numpy as np
import pyopenjtalk
from voicevox_core.blocking import Onnxruntime, OpenJtalk, Synthesizer, VoiceModelFile

ROOT = Path(__file__).resolve().parent
WORK = Path(os.environ.get("VOICE_WORK", ROOT.parent.parent / ".voice-work"))
TIMING = ROOT / "timing"
AUDIO = ROOT.parent.parent / "audio"
SPEED = 0.90

# Keep each participant's voice consistent across lessons.
SPEAKERS = {
    "李": 10005, "小野": 10007, "森": 10001, "店員": 10004,
    "吉田": 10000, "長島": 10002, "清水": 10000, "医者": 10001,
}
REPLACE = {
    "李": "リ",
    "日本人": "ニホンジン",
    "JC": "ジェーシー",
    "JR": "ジェーアール",
    "何です": "なんです",
    "この方": "このかた",
    "か。": "か？",
    "何時": "なんじ",
    "何分": "なんぷん",
    "何でも": "なんでも",
    "何で": "なにで",
    "何の": "なんの",
    "今日": "きょう",
    "明日": "あした",
    "何を": "なにを",
    "何と": "なんと",
    "辛いです": "からいです",
    "紅葉": "もみじ",
    "七時間": "７時間",
    "今市役所": "いま市役所",
    "読んだ後で": "読んだあとで",
    "3493-3945": "さんよんきゅうさんのさんきゅうよんご",
}
# One-based accent locations for these specific contexts.
ACCENTS = {
    "ニホンジンデスカ": 4,
    "リデス": 1,
    "スミマセン": 4,
    "ダレノ": 1,
    "ダレノデスカ": 1,
    "ダレガ": 1,
    "ダレモ": 1,
    "チカクニ": 2,
}


def lines():
    for lesson in range(1, 25):
        filename = ROOT.parent / "data" / f"l{lesson}.json"
        data = json.loads(filename.read_text(encoding="utf-8"))
        for section in ("basic", "applied"):
            for index, row in enumerate(data[section]):
                if row[0] == "#":
                    continue
                name = f"{lesson}-{section}-{index}"
                speaker, text, reading, _ = row
                if section == "basic":
                    # Basic dialogues omit the label on answer lines.
                    # Some exchanges also contain a follow-up by the first speaker.
                    follow_up = (lesson, index) in {(3, 10), (8, 6), (14, 10)}
                    voice = 10005 if speaker or follow_up else 10001
                else:
                    voice = SPEAKERS[speaker]
                raw = text.replace("|", "")
                for original, replacement in REPLACE.items():
                    raw = raw.replace(original, replacement)
                yield name, voice, raw, reading


def check(name, phrases, reading):
    # Only accept expected variations in the phonetic spelling of long vowels.
    actual = "".join(m.text for a in phrases for m in a.moras)
    kana = re.sub("[^ぁ-んー]", "", reading)
    expected = "".join(chr(ord(c) + 96) if c != "ー" else c for c in kana)
    if len(actual) != len(expected) or any(
        a != e
        and (a, e) not in {("オ", "ウ"), ("エ", "イ"), ("ズ", "ヅ")}
        and not (e == "ー" and a in "アイウエオ")
        for a, e in zip(actual, expected)
    ):
        raise ValueError(f"{name}: {actual} / {expected}")


def prepare(jtalk, raw, name, reading):
    phrases = jtalk.analyze(raw)
    check(name, phrases, reading)
    for phrase in phrases:
        text = "".join(m.text for m in phrase.moras)
        phrase.accent = ACCENTS.get(text, phrase.accent)
        assert 1 <= phrase.accent <= len(phrase.moras)
    return phrases


def render(synth, name, voice, raw, phrases):
    query = synth.create_audio_query(raw, voice)
    query.accent_phrases = synth.replace_mora_data(phrases, voice)
    query.speed_scale = SPEED
    wav = synth.synthesis(query, voice)
    with wave.open(BytesIO(wav)) as stream:
        samples = stream.readframes(stream.getnframes())
        signal = np.frombuffer(samples, dtype="<i2").astype(float) / 32768
        seconds = stream.getnframes() / stream.getframerate()
    peak = np.max(np.abs(signal))
    assert 0.02 < peak and 0.3 < seconds < 24, (name, peak, seconds)

    # Leave headroom after normalization. Preserve rhythm and natural pauses.
    gain = min(0.80 / peak, 4.0)
    subprocess.run(
        [
            "ffmpeg", "-loglevel", "error", "-y", "-i", "pipe:0",
            "-af", f"volume={gain}", "-ac", "1", "-ar", "24000",
            "-b:a", "64k", "-codec:a", "libmp3lame",
            "-metadata", "artist=VOICEVOX Nemo", str(AUDIO / f"{name}.mp3"),
        ],
        input=wav,
        check=True,
    )
    metadata = json.dumps(
        asdict(query)["accent_phrases"], ensure_ascii=False, separators=(",", ":")
    )
    (TIMING / f"{name}.json").write_text(metadata, encoding="utf-8")
    print(f"{name}: {voice} {seconds:4.1f}s {raw}", flush=True)


def make_synth(threads):
    jtalk = OpenJtalk(pyopenjtalk.OPEN_JTALK_DICT_DIR.decode())
    library = next(WORK.glob("voicevox_onnxruntime*/lib/*so.1.17.3"))
    onnx = Onnxruntime.load_once(filename=str(library))
    synth = Synthesizer(onnx, jtalk, acceleration_mode="CPU", cpu_num_threads=threads)
    with VoiceModelFile.open(WORK / "n0.vvm") as model:
        synth.load_voice_model(model)
    return synth


_worker_synth = None


def process(job, threads=1):
    global _worker_synth
    if _worker_synth is None:
        _worker_synth = make_synth(threads)
    name, voice, raw, phrases, key, signature = job
    render(_worker_synth, name, voice, raw, phrases)
    key.write_text(signature)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="Check pronunciations only.")
    parser.add_argument("--workers", type=int, default=1, help="Concurrent CPU voices.")
    args = parser.parse_args()
    if args.workers < 1:
        parser.error("--workers must be a positive integer")
    jtalk = OpenJtalk(pyopenjtalk.OPEN_JTALK_DICT_DIR.decode())
    jobs = []
    for name, voice, raw, reading in lines():
        phrases = prepare(jtalk, raw, name, reading)
        inputs = repr((SPEED, voice, raw, phrases)).encode()
        signature = hashlib.sha256(inputs).hexdigest()
        key = WORK / f"{name}.signature"
        if (key.exists() and key.read_text() == signature
                and (AUDIO / f"{name}.mp3").is_file()
                and (TIMING / f"{name}.json").is_file()):
            continue
        jobs.append((name, voice, raw, phrases, key, signature))

    print(len(jobs), "clips to synthesize.", flush=True)
    if not jobs or args.check:
        return

    TIMING.mkdir(exist_ok=True)
    AUDIO.mkdir(exist_ok=True)
    count = min(args.workers, len(jobs))
    if count == 1:
        for job in jobs:
            process(job, threads=3)
    else:
        # Each process loads the model once. Dispatch one line at a time so
        # long lines are shared evenly across workers.
        with ProcessPoolExecutor(count, mp_context=get_context("spawn")) as pool:
            list(pool.map(process, jobs))


if __name__ == "__main__":
    main()
