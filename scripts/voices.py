"""앱에 담는 영어 목소리 만들기: 문장마다 mp3 하나 → dist/site/audio/<목소리>/<열쇠>.mp3 (이미 있는 파일은 건너뜀)

쓰는 모델(내려받는 곳은 GitHub releases)
  Kokoro-82M v1.0 (Apache 2.0)   thewh1teagle/kokoro-onnx  model-files-v1.0/kokoro-v1.0.onnx, voices-v1.0.bin
  Supertonic 3 (OpenRAIL-M)      k2-fsa/sherpa-onnx        tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2
준비(파이썬 3.12): pip install kokoro-onnx "misaki[en]" sherpa-onnx soundfile en_core_web_sm(GitHub의 spacy-models), ffmpeg
쓰기: python scripts/voices.py voice-texts.json <모델 폴더> [몇 번째 주]
"""
import glob, json, os, re, subprocess, sys, time
import numpy as np
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dist', 'site', 'audio')
# 목소리: (엔진, 화자, 빠르기). 빠르기는 문장 사이 0.35초를 넣어 분당 165~173단어쯤 되게 맞춘 값
VOICES = {'heart': ('kokoro', 'af_heart', .793), 'bella': ('kokoro', 'af_bella', .81), 'f3': ('super', 2, .88), 'f1': ('super', 0, .82), 'michael': ('kokoro', 'am_michael', .846)}
# Kokoro의 발음 사전이 잘못 읽는 곳: 부산, 끝의 z가 빠지는 tours, ~하곤 했다(used to), 그리고 뜻에 따라 소리가 다른 단어(문장을 보고 고름)
SAY = [(r'\bBusan\b', 'busˈɑn'), (r'\btours\b', 'tˈʊɹz'), (r'\bused(?= to\b)', 'jˈust'), (r'\bclose(?= on weekdays)', 'klˈOz'), (r'\bread(?= the reviews\.| the bad reviews| all day)', 'ɹˈid'), (r'(?<=^We )separate', 'sˈɛpəɹˌAt')]
# Supertonic은 발음 기호를 받지 않아 같은 소리가 나는 철자로 바꿔 넣음(지난 일 read는 red, 동사 separate는 seppa rate)
SPELL = [(r'\bBusan\b', 'Boosaan'), (r'\bcafe\b', 'café'), (r'\bclose(?= on weekdays)', 'cloze'), (r'\bread(?= the map| three books)', 'red'), (r'\bread\b', 'reed'), (r'(?<!a )\bseparate\b', 'seppa rate')]
_m = {}
def kokoro(models, text, who, speed):
    if 'k' not in _m:
        import onnxruntime as ort; from kokoro_onnx import Kokoro; from misaki import en, espeak
        o = ort.SessionOptions(); o.intra_op_num_threads = os.cpu_count()   # 기본값은 코어 하나만 씀
        _m['k'] = Kokoro.from_session(ort.InferenceSession(models + '/kk/kokoro-v1.0.onnx', o, providers=['CPUExecutionProvider']), models + '/kk/voices-v1.0.bin'); _m['g'] = en.G2P(trf=False, british=False, fallback=espeak.EspeakFallback(british=False))
    if not re.search(r'[.!?,]["”]?$', text): text += ','   # 부호 없는 표현 조각은 끝 낱말이 잘릴 때가 있음
    for p, ph in SAY: text = re.sub(p, lambda m: f'[{m.group()}](/{ph}/)', text)
    a, sr = _m['k'].create(_m['g'](text)[0], voice=who, speed=speed, is_phonemes=True, trim=True); return a, sr
def super3(models, text, who, speed):
    import sherpa_onnx as so
    if 's' not in _m:
        d = glob.glob(models + '/dl_sherpa-onnx-supertonic-3*/*')[0]
        _m['s'] = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=os.cpu_count(), supertonic=so.OfflineTtsSupertonicModelConfig(tts_json=d + '/tts.json', unicode_indexer=d + '/unicode_indexer.bin', voice_style=d + '/voice.bin', **{k: f'{d}/{k}.int8.onnx' for k in ('duration_predictor', 'text_encoder', 'vector_estimator', 'vocoder')}))))
    for p, sp in SPELL: text = re.sub(p, sp, text)
    g = so.GenerationConfig(); g.sid = who; g.num_steps = 16; g.speed = speed; g.extra = {'lang': 'en'}
    return np.array(_m['s'].generate(text, g).samples, np.float32), _m['s'].sample_rate
def clip(models, text, voice, speed=None):
    eng, who, sp = VOICES[voice]; a, sr = (kokoro if eng == 'kokoro' else super3)(models, text, who, speed or sp)
    loud = np.flatnonzero(np.abs(a) > .008); m = int(sr * .04); a = a[max(0, loud[0] - m):loud[-1] + m].astype(np.float32)   # 앞뒤 빈 소리 자르기
    a *= min(.1 / np.sqrt(np.mean(a[np.abs(a) > .01] ** 2)), .95 / np.abs(a).max()); n = int(sr * .01); a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n)
    return a, sr
def save(a, sr, path):
    tmp = path + '.part'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-b:a', '40k' if sr == 24000 else '56k', '-f', 'mp3', tmp], input=a.tobytes(), check=True); os.replace(tmp, path)
if __name__ == '__main__':
    texts, models, weeks = json.load(open(sys.argv[1], encoding='utf-8')), sys.argv[2], [int(w) - 1 for w in sys.argv[3:]]; t0 = time.time(); made = 0
    for w in weeks or list(dict.fromkeys(t['week'] for t in texts)):
        for v in VOICES:
            os.makedirs(f'{OUT}/{v}', exist_ok=True); n = 0; sec = 0
            for t in texts:
                p = f'{OUT}/{v}/{t["key"]}.mp3'
                if t['week'] != w or os.path.exists(p): continue
                a, sr = clip(models, t['text'], v); save(a, sr, p); n += 1; sec += len(a) / sr
            made += n; print(f'{w + 1}주차 {v}: {n}문장, 음성 {sec / 60:.1f}분, 지금까지 {(time.time() - t0) / 60:.1f}분', flush=True)
    print('끝', made)
