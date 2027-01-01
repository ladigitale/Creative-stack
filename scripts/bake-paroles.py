# Fabrique src/addons/audio/modular/paroles/*.ts et la table de paroles.ts : des phrases dites d'avance par une voix de synthèse neuronale.
# Voix : Piper fr_FR-siwis-medium (corpus SIWIS, CC BY 4.0) et en_US-ljspeech-medium (domaine public).
# Les modèles doivent donner leurs durées : python3 -m piper.patch_voice_with_alignment <modèle>.onnx
# Besoin de piper-tts, numpy, ffmpeg ; VOIX = dossier des deux modèles .onnx. Usage : python3 scripts/bake-paroles.py
import base64, glob, json, os, re, subprocess, numpy as np
from piper import PiperVoice
from piper.config import SynthesisConfig

HERE = os.path.dirname(os.path.abspath(__file__)) + "/../src/addons/audio/modular/"
src = open(HERE + "paroles.ts", encoding="utf8").read()
texts = json.loads(re.search(r"export const SAID[^=]*= (\[.*?\n\]);", src, re.S)[1].replace(",\n]", "\n]"))
FILE = 8
voices = {}
def voice(lang):
    if lang not in voices:
        voices[lang] = PiperVoice.load(glob.glob(f"{os.environ['VOIX']}/**/{'en_US-ljspeech' if lang else 'fr_FR-siwis'}-medium.onnx", recursive=True)[0])
    return voices[lang]
VOWELS = set("aeiouyøœɐɑɒæɔəɘɛɜɝɚɪʊʌʉɨɯ") | {"ᵻ", "œ"}
def syllables(al, sr):
    """Par syllabe : début des consonnes, début et fin de la voyelle (s), 1 si un silence suit."""
    seq, t, stress = [], 0, 0
    for p in al:
        d, c = int(p.num_samples) / sr, p.phoneme
        if c == " ":
            seq.append([" ", t, t + d, False])
        elif c in "ˈˌ":
            stress = d
        elif c in "ː\u0303-" and seq:
            seq[-1][2] = t + d
        else:
            # [signe, début, fin, accentué] ; l'accent appartient au son qui le suit
            seq.append([c, t - stress if stress else t, t + d, bool(stress)])
            stress = 0
        t += d
    out, word = [], []
    for k, (c, a, b, _) in enumerate(seq):
        if c not in VOWELS:
            continue
        near = seq[k + 1] if k + 1 < len(seq) else None
        if near and near[0] in VOWELS and near[3]:
            continue  # « nuit », « bien » : la première glisse vers la seconde
        if k and seq[k - 1][0] in VOWELS and out and abs(out[-1][2] - a) < 1e-6:
            out[-1][2] = b  # diphtongue
            continue
        prev = out[-1][2] if out else 0
        word.append(sum(1 for q in seq[:k] if q[0] == " "))
        out.append([prev, a, b, 0])
    for n, s in enumerate(out):
        nxt = out[n + 1][1] if n + 1 < len(out) else 1e9
        if n + 1 == len(out) or any(c in ",;:.!?" and s[2] <= a < nxt for c, a, _, _ in seq):
            s[3] = 1
    return out, word
def say(text, lang):
    v = voice(lang)
    # posée, sans hésitation : elle sera rejouée syllabe par syllabe
    c = list(v.synthesize(text + ".", syn_config=SynthesisConfig(length_scale=1.3, noise_scale=0.5, noise_w_scale=0.4), include_alignments=True))
    assert len(c) == 1, text
    x, sr = c[0].audio_float_array, v.config.sample_rate
    notes, word = syllables(c[0].phoneme_alignments, sr)
    loud = [np.sqrt(np.mean(x[int(a * sr): int(b * sr)] ** 2)) for _, a, b, _ in notes]
    top = np.abs(x).max() / 0.9
    # une voyelle soufflée reste plus douce que les autres
    mid = np.median(loud)
    rows = [[round(a * 1000), round(b * 1000), round(c * 1000), round(float(0.16 * top / mid * min(1.35, max(0.75, mid / l))) * 100), r] for (a, b, c, r), l in zip(notes, loud)]
    return x / np.abs(x).max() * 0.9, sr, rows, word
def mp3(x, sr):
    # un déclic 0,1 s avant la voix : le décodeur mp3 décale tout de quelques millisecondes, la lecture s'y recale
    head = np.zeros(int(0.15 * sr), np.float32)
    head[int(0.05 * sr)] = 0.95
    head[int(0.05 * sr) + 1] = -0.95
    x = np.concatenate([head, x])
    return subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-b:a", "40k", "-f", "mp3", "-"], input=x.astype("<f4").tobytes(), capture_output=True, check=True).stdout
os.makedirs(HERE + "paroles", exist_ok=True)
for old in glob.glob(HERE + "paroles/*.ts"): os.remove(old)
rows = []
for k, (lang, text, *_) in enumerate(texts):
    x, sr, notes, word = say(text, lang)
    words = len(text.split())
    per = [word.count(w) for w in range(words)] if max(word) < words else []
    if sum(per) != len(notes):
        per = []
        print('mots non suivis', word)
    texts[k] = [lang, text, ",".join(map(str, per))]
    rows.append((mp3(x, sr), " ".join(",".join(map(str, n)) for n in notes)))
    print(k, text, round(len(x) / sr, 1), len(notes))
for f in range(0, len(rows), FILE):
    with open(f"{HERE}paroles/p{f // FILE}.ts", "w") as o:
        o.write("// Fabriqué par scripts/bake-paroles.py\nexport default [\n" + "".join(f'  ["{n}", "{base64.b64encode(r).decode()}"],\n' for r, n in rows[f: f + FILE]) + "];\n")
table = "[\n" + "".join(f"  {json.dumps(x, ensure_ascii=False)},\n" for x in texts) + "];"
open(HERE + "paroles.ts", "w", encoding="utf8").write(re.sub(r"(export const SAID[^=]*= )\[.*?\n\];", lambda m: m[1] + table, src, count=1, flags=re.S))
