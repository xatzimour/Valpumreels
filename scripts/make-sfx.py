"""
Συνθέτει τα ηχητικά εφέ των reels (δικά μας, χωρίς άδειες χρήσης).

Χρήση:  python3 scripts/make-sfx.py
Γράφει: public/sfx/*.wav

Θέλεις να αλλάξεις κάποιο ήχο; Αντικατέστησε το αντίστοιχο .wav στο public/sfx/
(π.χ. με εφέ από το ElevenLabs Sound Effects) με το ίδιο όνομα.
"""
import os
import wave

import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sfx")
rng = np.random.default_rng(7)


def t(sec):
    return np.arange(int(SR * sec)) / SR


def lowpass(x, cutoff):
    """Lowpass ενός πόλου με μεταβλητή συχνότητα αποκοπής (array ή αριθμός)."""
    cutoff = np.broadcast_to(cutoff, x.shape)
    a = 1 - np.exp(-2 * np.pi * cutoff / SR)
    y = np.zeros_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += a[i] * (x[i] - acc)
        y[i] = acc
    return y


def highpass(x, cutoff):
    return x - lowpass(x, cutoff)


def env(n, attack, release, curve=2.0):
    """Περιβάλλουσα: γρήγορη άνοδος, ομαλή πτώση."""
    e = np.ones(n)
    a = max(1, int(SR * attack))
    r = max(1, int(SR * release))
    e[:a] = np.linspace(0, 1, a) ** 0.7
    e[-r:] = np.linspace(1, 0, r) ** curve
    return e


def save(name, x, peak_db=-3.0):
    x = x - np.mean(x)
    x = x / (np.max(np.abs(x)) + 1e-9) * 10 ** (peak_db / 20)
    fade = int(SR * 0.004)
    x[:fade] *= np.linspace(0, 1, fade)
    x[-fade:] *= np.linspace(1, 0, fade)
    data = (x * 32767).astype(np.int16)
    with wave.open(os.path.join(OUT, f"{name}.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())
    print(f"✓ {name}.wav  {len(x) / SR:.2f}s")


def whoosh(dur, f_from, f_peak, f_to, peak_at=0.55):
    n = int(SR * dur)
    x = rng.standard_normal(n)
    k = np.linspace(0, 1, n)
    up = k < peak_at
    fc = np.where(
        up,
        f_from * (f_peak / f_from) ** (k / peak_at),
        f_peak * (f_to / f_peak) ** ((k - peak_at) / (1 - peak_at)),
    )
    y = lowpass(lowpass(x, fc), fc * 1.3)
    y = highpass(y, 120)
    shape = np.where(up, (k / peak_at) ** 1.8, ((1 - k) / (1 - peak_at)) ** 1.4)
    return y * shape


def chime(freqs, dur, decay, gains=None):
    tt = t(dur)
    gains = gains or [1.0] * len(freqs)
    y = np.zeros_like(tt)
    for f, g in zip(freqs, gains):
        y += g * np.sin(2 * np.pi * f * tt) * np.exp(-tt / decay)
        y += 0.25 * g * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt / (decay * 0.3))
    return y * env(len(tt), 0.003, dur * 0.3)


os.makedirs(OUT, exist_ok=True)

# Μετάβαση σκηνής: απαλό «φσσσ»
save("whoosh", whoosh(0.6, 300, 3800, 500), -6)

# Είσοδος κινητού/κάρτας: ανοδικό, λίγο πιο σύντομο
save("rise", whoosh(0.45, 200, 5000, 2500, peak_at=0.8), -6)

# Εμφάνιση στοιχείου (ετικέτα, κάρτα, badge): στρογγυλό «ποπ»
tt = t(0.12)
freq = 300 + 700 * np.exp(-tt / 0.018)
pop = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-tt / 0.035)
pop += 0.15 * lowpass(rng.standard_normal(len(tt)), 3000) * np.exp(-tt / 0.004)
save("pop", pop, -4)

# Μικρό «τικ» για λίστες/τιμές
tt = t(0.05)
tick = np.sin(2 * np.pi * 2600 * tt) * np.exp(-tt / 0.008)
tick += 0.5 * highpass(rng.standard_normal(len(tt)), 2000) * np.exp(-tt / 0.003)
save("tick", tick, -8)

# Πλήκτρα (τρεις παραλλαγές για φυσική πληκτρολόγηση)
for i in range(3):
    tt = t(0.045)
    body = lowpass(highpass(rng.standard_normal(len(tt)), 1200 + i * 300), 5000)
    key = body * np.exp(-tt / 0.006)
    key += 0.3 * np.sin(2 * np.pi * (180 + i * 25) * tt) * np.exp(-tt / 0.01)
    save(f"key{i + 1}", key, -10)

# Κλικ ποντικιού (πάτημα + άφημα)
tt = t(0.12)
click = np.zeros_like(tt)
for start, g in [(0.0, 1.0), (0.055, 0.6)]:
    s = int(start * SR)
    seg = t(0.02)
    burst = highpass(rng.standard_normal(len(seg)), 1500) * np.exp(-seg / 0.0025)
    burst += 0.4 * np.sin(2 * np.pi * 3400 * seg) * np.exp(-seg / 0.004)
    click[s : s + len(seg)] += g * burst
save("click", click, -6)

# Επιτυχία (ραντεβού κλείστηκε / βρίσκουν εσένα): δύο απαλές νότες
a = chime([1046.5], 0.9, 0.35)
b = chime([1318.5], 1.1, 0.45)
success = np.zeros(int(SR * 1.25))
success[: len(a)] += a
off = int(SR * 0.12)
success[off : off + len(b)] += b
save("success", success, -6)

# Μεμονωμένο καμπανάκι
save("ding", chime([1567.98, 2349.3], 1.2, 0.4, [1.0, 0.35]), -7)

# Λάμψη (χρυσή λάμψη, λογότυπο): αραιά ψηλά «αστεράκια»
dur = 1.6
shimmer = np.zeros(int(SR * dur))
for _ in range(28):
    f = rng.uniform(2200, 6500)
    start = rng.uniform(0, 0.9)
    s = int(start * SR)
    seg = t(0.5)
    tone = np.sin(2 * np.pi * f * seg) * np.exp(-seg / 0.12) * rng.uniform(0.3, 1)
    end = min(len(shimmer), s + len(seg))
    shimmer[s:end] += tone[: end - s]
shimmer += 0.5 * whoosh(dur, 2000, 7000, 3000, 0.3)
shimmer *= env(len(shimmer), 0.05, 0.8)
save("shimmer", shimmer, -8)

# Σάρωση (η Google «διαβάζει» το site): απαλό ηλεκτρονικό σκούπισμα
tt = t(1.4)
freq = 400 + 900 * tt / 1.4
scan = 0.5 * np.sin(2 * np.pi * np.cumsum(freq) / SR)
scan *= 0.6 + 0.4 * np.sin(2 * np.pi * 9 * tt)
scan = lowpass(scan, 2500) + 0.3 * whoosh(1.4, 800, 3000, 1500, 0.5)
scan *= env(len(tt), 0.15, 0.5)
save("scan", scan, -10)
