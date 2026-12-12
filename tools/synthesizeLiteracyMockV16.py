#!/usr/bin/env python3
"""Record vocabulary and story cues locally from the exact authored JavaScript."""

import argparse
import json
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

import numpy as np
import soundfile as sf

# The intended noun is a rip in fabric, pronounced /tɛɹ/.
PRONUNCIATION_TEXT = {"patch-c3.mp3": "a tare in a piece of clothing"}

def get_renderer(args):
    if args.voices:
        from kokoro_onnx import Kokoro
        from onnxruntime import InferenceSession, SessionOptions, disable_telemetry_events

        disable_telemetry_events()
        options = SessionOptions()
        options.intra_op_num_threads = 2
        options.inter_op_num_threads = 1
        session = InferenceSession(str(args.model), sess_options=options, providers=["CPUExecutionProvider"])
        model = Kokoro.from_session(session, str(args.voices))
        return lambda text: model.create(text, voice="af_heart", speed=0.92)[0]

    from kokoro import KModel, KPipeline
    import torch

    torch.set_num_threads(2)
    model = KModel(config=str(args.config), model=str(args.model), repo_id="hexgrad/Kokoro-82M")
    pipeline = KPipeline(lang_code="a", model=model.eval(), device="cpu", repo_id="hexgrad/Kokoro-82M")

    def render(text):
        segments = [
            result.audio.numpy()
            for result in pipeline(text, voice=str(args.voice), speed=0.92)
            if result.audio is not None
        ]
        return np.concatenate(segments) if segments else np.array([])

    return render


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--stories", action="store_true", help="Render the V17 evidence stories")
    parser.add_argument("--model", type=Path, required=True, help="Local Kokoro v1.0 checkpoint or ONNX model")
    parser.add_argument("--config", type=Path, help="Local Kokoro config.json for the PyTorch version")
    parser.add_argument("--voice", type=Path, help="Local af_heart.pt for the PyTorch version")
    parser.add_argument("--voices", type=Path, help="Local voices-v1.0.bin for the ONNX version")
    parser.add_argument("--missing", action="store_true", help="Keep clips that already exist")
    parser.add_argument("--clip", help="Render one public filename, for example patch-c3.mp3")
    args = parser.parse_args()
    if not args.voices and not (args.config and args.voice):
        parser.error("provide --voices for ONNX or both --config and --voice for PyTorch")
    root = Path(__file__).resolve().parents[1]
    os.environ["HF_HUB_OFFLINE"] = "1"
    requests = json.loads(subprocess.check_output([
        "node", "--input-type=module", "-e",
        "import {storyAudioRequests} from './src/data/literacyMockV17.js';console.log(JSON.stringify(storyAudioRequests()));"
        if args.stories else
        "import {mockVocabularyV16AudioRequests} from './src/data/literacyMockVocabularyV16.js';"
        "console.log(JSON.stringify(mockVocabularyV16AudioRequests()));",
    ], cwd=root))
    if args.clip:
        requests = [request for request in requests if Path(request["path"]).name == args.clip]
        if not requests:
            parser.error(f"unknown recording filename: {args.clip}")
    render = get_renderer(args)

    with TemporaryDirectory(prefix="mock-v16-speech-") as temp_dir:
        wav = Path(temp_dir) / "speech.wav"
        mp3 = Path(temp_dir) / "speech.mp3"
        for request in requests:
            output = root / "public" / request["path"].lstrip("/")
            if args.missing and output.exists():
                continue
            output.parent.mkdir(parents=True, exist_ok=True)
            samples = render(PRONUNCIATION_TEXT.get(output.name, request["text"]))
            if not samples.size:
                raise RuntimeError(f"No audio rendered for {request['path']}")
            sf.write(wav, samples, 24_000, subtype="PCM_16")
            subprocess.run([
                "ffmpeg", "-v", "error", "-y", "-i", str(wav),
                "-af", "loudnorm=I=-18:TP=-2:LRA=7",
                "-ar", "24000", "-ac", "1", "-b:a", "48k", str(mp3),
            ], check=True)
            mp3.replace(output)
            print(request["path"], flush=True)


if __name__ == "__main__":
    main()
