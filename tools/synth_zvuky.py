# Syntéza hudby a zvuků pro dungeony Planety followerů (bez externích služeb)
import numpy as np, subprocess, os, sys
from scipy.signal import butter, sosfilt, sosfiltfilt
SR = 22050
rng = np.random.default_rng(7)
OUT = sys.argv[1] if len(sys.argv) > 1 else 'out'
os.makedirs(OUT, exist_ok=True)

def t_(d): return np.arange(int(d * SR)) / SR
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def norm(x, peak=.89): m = np.max(np.abs(x)) or 1; return x / m * peak
def env(n, a, d, sus=0.0):
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    rest = n - na; e[na:] = sus + (1 - sus) * np.exp(-np.arange(rest) / (d * SR))
    return e
def circ_reverb(x, sec=3.5, mix=.35):  # kruhová konvoluce = smyčka bez švu
    n = len(x); ir = rng.standard_normal(int(sec * SR)) * np.exp(-np.arange(int(sec * SR)) / (sec * SR / 5))
    ir = lp(ir, 3500); h = np.zeros(n); h[:len(ir)] = ir[:n]
    y = np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(h), n); return x * (1 - mix) + norm(y, np.max(np.abs(x))) * mix
def place(buf, snd, pos):  # vloží zvuk do smyčky (přetečení na začátek)
    i = int(pos * SR) % len(buf); n = len(snd); end = i + n
    if end <= len(buf): buf[i:end] += snd
    else: k = len(buf) - i; buf[i:] += snd[:k]; buf[:n - k] += snd[k:]
def bell(f, d=4.0, v=1.0):
    t = t_(d); s = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * (1.2 + r * .9)) for r, a in [(1, 1), (2.01, .45), (2.76, .3), (4.07, .15), (5.4, .08)])
    return s * v * env(len(t), .004, 9)
def pad(freqs, d, v=1.0, det=.004):
    t = t_(d); s = np.zeros(len(t))
    for f in freqs:
        for dd in (-det, 0, det):
            vib = 1 + .002 * np.sin(2 * np.pi * (4.3 + dd * 300) * t)
            s += np.sin(2 * np.pi * f * (1 + dd) * np.cumsum(vib) / SR * 1) * 1.0
    return s * v / (len(freqs) * 3)
def mp3(x, name, br='64k', mono=True):
    x = np.clip(x, -1, 1); wav = (x * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', br, f'{OUT}/{name}.mp3'], input=wav, check=True)
N = lambda s: 440 * 2 ** ((s - 69) / 12)  # MIDI → Hz

# ---------------- HUDBA: Krypta (temná, D moll, sbor + kapky) ----------------
def music_krypta(L=64.0):
    n = int(L * SR); t = np.arange(n) / SR; m = np.zeros(n)
    drone = (np.sin(2 * np.pi * N(38) * t) + .6 * np.sin(2 * np.pi * N(45) * t) + .3 * np.sin(2 * np.pi * N(26) * t))
    drone *= .55 + .45 * np.sin(2 * np.pi * t / L * 4) ** 2; m += .32 * drone
    chords = [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 49, 52]]  # Dm Bb C A
    seg = L / 8
    for i in range(8):
        c = chords[i % 4]; p = pad([N(x) for x in c], seg + 2.5) * env(int((seg + 2.5) * SR), 1.8, 2.5, .6)
        p[-int(2.5 * SR):] *= np.linspace(1, 0, int(2.5 * SR)); place(m, lp(p, 1600) * .5, i * seg)
    mel = [62, 65, 69, 67, 65, 64, 62, 57, 58, 62, 65, 64, 62, 61, 62, None]
    for i, s in enumerate(mel):
        if s: place(m, bell(N(s + 12), 5, .16), i * L / 16 + .3)
    for k in range(22):  # kapky vody
        f = rng.uniform(900, 1700); d = t_(.25); drip = np.sin(2 * np.pi * f * (1 + 2.5 * d) * d) * np.exp(-d * 28)
        place(m, drip * .12, rng.uniform(0, L))
    wind = lp(rng.standard_normal(n), 400) * (.5 + .5 * np.sin(2 * np.pi * t / L * 3 + 1)) ; m += .05 * norm(wind)
    return norm(circ_reverb(m, 4.0, .4), .8)

# ---------------- HUDBA: Hrobka vládce pirátů (A frygická, vlny, vrzání, kytara/zvonky) ----------------
def music_hrobka(L=64.0):
    n = int(L * SR); t = np.arange(n) / SR; m = np.zeros(n)
    m += .3 * (np.sin(2 * np.pi * N(33) * t) + .5 * np.sin(2 * np.pi * N(40) * t)) * (.6 + .4 * np.sin(2 * np.pi * t / L * 8) ** 2)
    waves = lp(rng.standard_normal(n), 450, 4); we = (np.sin(2 * np.pi * t / L * 8) * .5 + .5) ** 3; m += .11 * norm(waves * we)
    for k in range(6):  # vrzání lodního dřeva
        d = t_(1.1); f0 = rng.uniform(180, 320); ph = 2 * np.pi * np.cumsum(f0 * (1 + .15 * np.sin(2 * np.pi * 3 * d))) / SR
        cr = np.sign(np.sin(ph)) * (rng.random(len(d)) < .35) * np.sin(np.pi * d / 1.1); place(m, bp(cr, 200, 1800) * .05, rng.uniform(0, L))
    prog = [[45, 48, 52], [46, 50, 53], [43, 47, 50], [45, 48, 52]]  # Am Bb G Am (frygické)
    beat = L / 32
    for i in range(32):  # brnkání basy v 6/8 pocitu
        c = prog[(i // 8) % 4]; note = c[0] - 12 if i % 2 == 0 else c[(i // 2) % 3]
        d = t_(1.6); pl = sum(np.sin(2 * np.pi * N(note) * r * d) / r ** 1.3 for r in (1, 2, 3, 4)) * np.exp(-d * 3.2)
        place(m, lp(pl, 2200) * .22, i * beat)
    mel = [69, 70, 72, 70, 69, 67, 69, None, 72, 74, 76, 74, 72, 70, 69, None]
    for i, s in enumerate(mel):
        if s: place(m, bell(N(s), 3.5, .14), i * L / 16 + beat * .5)
    return norm(circ_reverb(m, 3.0, .35), .8)


# ---------------- HUDBA: Dračí jeskyně (C moll harmonická, válečné bubny, láva, praskání ohně, vzdálený drak) ----------------
def music_jeskyne(L=64.0):
    n = int(L * SR); t = np.arange(n) / SR; m = np.zeros(n)
    # hluboký „mosazný“ dron (pila přes dolní propust) s pomalým dýcháním
    def saw(f): return 2 * ((f * t) % 1) - 1
    drone = lp(saw(N(36)) + .7 * saw(N(43)) * 1.003 + .5 * saw(N(24)), 260, 4)
    m += .30 * norm(drone) * (.6 + .4 * np.sin(2 * np.pi * t / L * 4 - 1) ** 2)
    # sbor (pad) C moll – Ab – Fm – G
    chords = [[48, 51, 55], [44, 48, 51], [41, 44, 48], [43, 47, 50]]
    seg = L / 8
    for i in range(8):
        c = chords[i % 4]; p = pad([N(x) for x in c] + [N(c[0] + 12)], seg + 2.5, det=.006) * env(int((seg + 2.5) * SR), 2.2, 2.5, .6)
        p[-int(2.5 * SR):] *= np.linspace(1, 0, int(2.5 * SR)); place(m, bp(p, 200, 1400) * .42, i * seg)
    # válečné bubny: BUM . . BUM BUM . . . (pomalý pochod)
    beat = L / 64
    for i in range(64):
        if i % 8 in (0, 3, 4):
            d = t_(1.2); f = 55 * (1 + 1.6 * np.exp(-d * 18)); k = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-d * 4.5)
            k += .25 * lp(rng.standard_normal(len(d)), 900) * np.exp(-d * 30); place(m, k * (.34 if i % 8 == 0 else .22), i * beat)
    # láva: hluboké dunění + bublání
    rumble = lp(rng.standard_normal(n), 90, 4); m += .16 * norm(rumble) * (.6 + .4 * np.sin(2 * np.pi * t / L * 2) ** 2)
    for k in range(70):
        d = t_(.18); f = rng.uniform(70, 160); b = np.sin(2 * np.pi * f * (1 + 3 * d) * d) * np.exp(-d * 30)
        place(m, b * rng.uniform(.05, .11), rng.uniform(0, L))
    # praskání ohně
    cr = np.zeros(n); idx = rng.integers(0, n, 900); cr[idx] = rng.uniform(-1, 1, len(idx)); m += .06 * norm(hp(lp(cr, 5000), 1000))
    # vzdálený řev draka dvakrát za smyčku (tlumený, hodně v dozvuku)
    for pos in (L * .30, L * .78):
        g = growl(2.6, 52, 1.0, 700) * np.sin(np.pi * t_(2.6) / 2.6) ** .7
        place(m, lp(g, 600) * .22, pos)
    # melodie v harmonické moll (h ↔ as) na zvonech, hodně řídká
    mel = [60, None, 63, 62, 60, None, 59, None, 60, 63, 67, 68, 67, None, 63, None]
    for i, s in enumerate(mel):
        if s: place(m, bell(N(s), 5, .12), i * L / 16 + beat)
    return norm(circ_reverb(m, 4.5, .42), .86)

# ---------------- ZVUKY PŘÍŠER ----------------
def rattle(d=.6, rate=38, pitch=2200):  # chrastění kostí
    n = int(d * SR); s = np.zeros(n)
    for k in range(int(d * rate)):
        c = t_(.04); click = bp(rng.standard_normal(len(c)), pitch * .6, pitch * 1.6) * np.exp(-c * 140)
        pos = int(rng.uniform(0, d - .05) * SR); s[pos:pos + len(c)] += click * rng.uniform(.4, 1)
    return s * env(n, .01, d / 2, .3)
def growl(d=1.0, f0=70, rough=.6, bright=900):
    t = t_(d); f = f0 * (1 + .25 * np.sin(2 * np.pi * 2.3 * t)) * (1 - .25 * t / d)
    ph = 2 * np.pi * np.cumsum(f) / SR; s = (2 * ((ph / (2 * np.pi)) % 1) - 1)  # pila
    s *= 1 + rough * lp(rng.standard_normal(len(t)), 60) * 3
    s += .4 * bp(rng.standard_normal(len(t)), 300, bright)
    return lp(s, bright) * env(len(t), .08, d / 2.5, .4) * np.sin(np.pi * np.minimum(1, t / d))**.3
def whoosh(d=.35):
    t = t_(d); s = rng.standard_normal(len(t)); y = np.zeros(len(t)); seg = 64
    for i in range(0, len(t), seg):
        fc = 400 + 2600 * np.sin(np.pi * i / len(t)); y[i:i + seg] = bp(s[i:i + seg + 200], fc * .7, fc * 1.3)[:len(y[i:i + seg])]
    return lp(y, 4000) * np.sin(np.pi * t / d) ** 2
def thud(d=.35, f=90):
    t = t_(d); return (np.sin(2 * np.pi * f * (1 - .5 * t / d) * t) * np.exp(-t * 14) + .5 * lp(rng.standard_normal(len(t)), 800) * np.exp(-t * 30))
def clack(d=.12):
    t = t_(d); return bp(rng.standard_normal(len(t)), 1500, 5000) * np.exp(-t * 70) + .6 * np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 90)
def gurgle(d=1.0):
    n = int(d * SR); s = .3 * lp(rng.standard_normal(n), 500)
    for k in range(int(d * 14)):
        c = t_(.07); f = rng.uniform(250, 700); b = np.sin(2 * np.pi * f * (1 + 4 * c) * c) * np.exp(-c * 45); pos = int(rng.uniform(0, d - .08) * SR); s[pos:pos + len(c)] += b * .6
    return s * env(n, .05, d / 2, .4) + .5 * growl(d, 55, .9, 500)
def mx(*a):
    n = max(len(x) for x in a); return sum(np.pad(x, (0, n - len(x))) for x in a)
def at(x, sec): return np.pad(x, (int(sec * SR), 0))
def sfx_all():
    S = {}
    S['kost_aggro'] = norm(mx(rattle(.7), .55 * growl(.7, 110, .5, 1400)))
    S['kost_hit'] = norm(mx(clack(), .3 * rattle(.18, 60)))
    S['kost_death'] = norm(mx(rattle(.5, 60), at(rattle(.6, 25, 1500) * np.linspace(1, 0, int(.6 * SR)), .45), at(.6 * thud(.4, 70), .5)))
    S['swing'] = norm(whoosh(.32), .7)
    S['swing_heavy'] = norm(mx(whoosh(.5), .3 * growl(.5, 60, .3, 600)), .8)
    S['golem_aggro'] = norm(mx(growl(1.4, 42, 1.2, 500), .5 * thud(1.4, 40)))
    S['golem_hit'] = norm(mx(thud(.35, 120), .4 * clack(.1)))
    S['krab_aggro'] = norm(mx(*[at(clack(.08), i * .09) for i in range(6)], .3 * gurgle(.6)))
    S['utopenec_aggro'] = norm(gurgle(1.2))
    S['boss_aggro'] = norm(mx(growl(2.2, 58, .9, 1300), .6 * growl(2.2, 87, .7, 2000), .5 * rattle(2.2, 30)))
    S['boss_hit'] = norm(mx(clack(.15), .5 * thud(.3, 80)))
    S['boss_death'] = norm(np.concatenate([growl(1.6, 70, 1.0, 1500) * np.linspace(1, .2, int(1.6 * SR)), rattle(1.0, 40) * np.linspace(1, 0, int(1.0 * SR))]))
    S['hrdina_zasah'] = norm(mx(thud(.25, 160), .4 * bp(rng.standard_normal(int(.25 * SR)), 300, 2500) * np.exp(-t_(.25) * 25)), .75)
    return S

if __name__ == '__main__':
    if '--jeskyne' in sys.argv: mp3(music_jeskyne(), 'hudba_jeskyne', '64k'); print('hotovo'); sys.exit(0)
    if '--sfx' not in sys.argv: mp3(music_krypta(), 'hudba_krypta', '64k'); mp3(music_hrobka(), 'hudba_hrobka', '64k'); mp3(music_jeskyne(), 'hudba_jeskyne', '64k')
    for k, v in sfx_all().items(): mp3(np.concatenate([v, np.zeros(int(.05 * SR))]), k, '64k')
    print('hotovo')
