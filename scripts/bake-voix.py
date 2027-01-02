# Fabrique src/addons/audio/modular/voix/*.ts : des chanteurs, cinq voyelles tenues chacun, ramenées à une période exacte.
# Source : VocalSet (Wilkins, Seetharaman, Wahl, Pardo 2018), CC BY 4.0, https://doi.org/10.5281/zenodo.1442513,
# prises « long straight » reprises dans github.com/mblackman/vocalset-vowel-voicebanks (source/vocalset), dossier donné par VOIX.
# Besoin de ffmpeg, numpy, soundfile. Usage : VOIX=… python3 scripts/bake-voix.py
import numpy as np, soundfile as sf, subprocess, os, base64, sys
S = os.environ.get('VOIX', 'vocalset') + '/'
SR = 32000
LEN = 35136  # 576 périodes de femme (61), 288 d'homme (122)
FILES = {'femmes': (61, ['f1', 'f3', 'f4', 'f5', 'f8']), 'hommes': (122, ['m3', 'm7', 'm1', 'm5', 'm10'])}
VOY = 'aeiou'

def load(f):
    x, sr = sf.read(f)
    x = x if x.ndim == 1 else x.mean(1)
    n = int(len(x) * SR / sr)
    X = np.fft.rfft(x)
    m = n // 2 + 1
    Y = np.zeros(m, complex); k = min(m, len(X)); Y[:k] = X[:k]
    fr = np.fft.rfftfreq(n, 1 / SR); Y[fr < 70] = 0
    return np.fft.irfft(Y, n) * n / len(x)

def track(x, guess):
    # fréquence toutes les 5 ms, par autocorrélation normalisée autour de la note attendue
    hop = SR // 200; w = int(SR / guess * 6); lo = int(SR / guess / 1.19); hi = int(SR / guess * 1.19); F = []
    for a in range(0, len(x) - w - hi - 2, hop):
        s = x[a:a + w]; e = np.sqrt((s * s).sum()) + 1e-9
        c = np.array([(s * x[a + k:a + k + w]).sum() / (e * (np.sqrt((x[a + k:a + k + w] ** 2).sum()) + 1e-9)) for k in range(lo, hi + 1)])
        i = int(np.argmax(c)); i = min(max(i, 1), len(c) - 2); d = c[i - 1] - 2 * c[i] + c[i + 1]
        F.append((a + w / 2, SR / (lo + i + (0 if d >= -1e-9 else float(np.clip(.5 * (c[i - 1] - c[i + 1]) / d, -.5, .5)))), c[i]))
    return np.array(F)

def clip(name, v, P):
    x = load(f'{S}{name}_long_straight_{v}.wav')
    guess = SR / P
    T = track(x, guess)
    f = np.convolve(np.pad(T[:, 1], 3, 'edge'), np.ones(7) / 7, 'valid')
    need = int(LEN / P + 8)
    # le passage le plus stable et le plus périodique, loin des bords
    span = int((need / guess) * 200) + 4; best = None
    f[~np.isfinite(f)] = guess
    env = np.array([np.sqrt((x[max(0, int(t) - 400):int(t) + 400] ** 2).mean()) for t in T[:, 0]])
    for a in range(60, len(f) - span - 60, 10):
        seg = slice(a, a + span)
        cost = np.std(np.log2(f[seg])) * 40 + (1 - T[seg, 2].mean()) * 30 + np.std(env[seg]) / env[seg].mean() * 2 + (env[seg].mean() < .5 * env.max()) * 3
        if best is None or cost < best[0]: best = (cost, a)
    a = best[1]; t = np.arange(int(T[a, 0]), int(T[min(a + span, len(T) - 1), 0]))
    ph = np.concatenate([[0], np.cumsum(np.interp(t, T[:, 0], f) / SR)[:-1]])
    y = np.interp(np.arange(0, min(ph[-1], need) * P) / P, ph, t)
    i = y.astype(int); r = y - i
    c0, c1, c2, c3 = x[i - 1], x[i], x[i + 1], x[i + 2]
    z = c1 + .5 * r * (c2 - c0 + r * (2 * c0 - 5 * c1 + 4 * c2 - c3 + r * (3 * (c1 - c2) + c3 - c0)))
    return z, best[0]

def level(z):
    # niveau égal ; les lents mouvements de volume s'effacent, la vie reste dans le timbre
    e = np.sqrt(np.convolve(z * z, np.ones(3200) / 3200, 'same')) + 1e-6
    return z / e * .16

for file, (P, singers) in FILES.items():
    y = [np.zeros(int(.05 * SR)), np.array([.95, -.95] * 8), np.zeros(int(.15 * SR) - 16)]
    for s in singers:
        ref = None
        for v in VOY:
            z, cost = clip(s, v, P)
            z = level(z)
            # même phase pour toutes les voyelles d'un chanteur : on passe de l'une à l'autre sans creux
            n = len(z) // P * P; one = z[:n].reshape(-1, P).mean(0)
            if ref is None:
                k = int(np.argmax(np.abs(one))); k = (k - P // 2) % P; z = z[k:]; ref = np.roll(one, -k)
            else:
                c = [np.dot(np.roll(one, -q), ref) for q in range(P)]; z = z[int(np.argmax(c)):]
            if len(z) < LEN + 2 * P: print('court', s, v, len(z))
            # prise trop courte : on repart en arrière, période par période
            while len(z) < LEN + 2 * P: q = z[:len(z) // P * P].reshape(-1, P); z = np.concatenate([q.ravel(), q[::-1].ravel()])
            z = z[:LEN + 2 * P]
            z = np.pad(z, (0, LEN + 2 * P - len(z))); m = np.abs(z).max(); z = z * min(1, .9 / m)
            print(s, v, 'stabilité', round(cost, 2), 'crête', round(m, 2), 'accord avec a', round(float(np.corrcoef(z[:n // 2 // P * P].reshape(-1, P).mean(0), ref)[0, 1]), 2))
            y += [z, np.zeros(P * 4)]
    w = np.concatenate(y); out = os.environ.get('TMP_VOIX', '/tmp') + '/' + file
    sf.write(out + '.wav', w, SR)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', out + '.wav', '-c:a', 'libmp3lame', '-b:a', '72k', out + '.mp3'], check=True)
    b = open(out + '.mp3', 'rb').read(); D = 'src/addons/audio/modular/voix/'; os.makedirs(D, exist_ok=True)
    open(D + file + '.ts', 'w').write('// Fichier généré par scripts/bake-voix.py : ne pas modifier à la main.\nexport default "' + base64.b64encode(b).decode() + '";\n')
    print(file, round(len(w) / SR, 1), 's', len(b) // 1024, 'Ko')
