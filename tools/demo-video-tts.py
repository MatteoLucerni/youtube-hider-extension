import json
import sys
import wave

import numpy as np
from kokoro_onnx import Kokoro


def main():
    lines_path, out_dir, model_path, voices_path, voice = sys.argv[1:6]
    with open(lines_path, encoding='utf-8') as handle:
        lines = json.load(handle)
    kokoro = Kokoro(model_path, voices_path)
    durations = {}
    for key, text in lines.items():
        samples, sample_rate = kokoro.create(text, voice=voice, speed=1.0, lang='en-us')
        pcm = (np.clip(samples, -1.0, 1.0) * 32767).astype('<i2')
        with wave.open(f'{out_dir}/vo_{key}.wav', 'wb') as output:
            output.setnchannels(1)
            output.setsampwidth(2)
            output.setframerate(sample_rate)
            output.writeframes(pcm.tobytes())
        durations[key] = len(samples) / sample_rate
    print(json.dumps(durations))


if __name__ == '__main__':
    main()
