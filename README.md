# Valpum Reels

Κάθετα βίντεο (1080×1920, 30fps) για Instagram / TikTok / YouTube Shorts,
φτιαγμένα με [Remotion](https://remotion.dev) και αφήγηση από [ElevenLabs](https://elevenlabs.io).

## Γρήγορη εκκίνηση

```bash
npm install
npm run dev        # Remotion Studio για προεπισκόπηση
npm run scripts    # σενάρια → content/scripts/*.md
npm run render -- 01-giati-den-se-vriskoun out/01.mp4
```

## Ροή δουλειάς: πρώτα η φωνή, μετά το βίντεο

1. **Σενάριο:** γράφεται στο `src/reels/<reel>/script.ts` (πρόβλημα → εξήγηση → λύση) και
   με `npm run scripts` βγαίνει σε έγγραφο στο `content/scripts/<reel>.md`.
2. **Φωνή:** στο ElevenLabs (**Eleven v3**) επικολλάς όλο το κείμενο της ενότητας
   «Ενιαία ηχογράφηση» σε **μία** παραγωγή, με φυσικό ρυθμό.
3. **Ανέβασμα:** `public/voices/<reel>/full.mp3` (αν ανέβει με το όνομα του ElevenLabs, απλώς μετονομάζεται).
4. **Συγχρονισμός:** `npm run split -- <reel>` βρίσκει πού αλλάζει κάθε σκηνή μέσα στη
   φωνή, δένει κάθε φράση (ως το κόμμα/τελεία) σε πραγματική παύση και γράφει
   `timings.json` με χρόνους σκηνών και λέξεων. Αν κάτι δεν πέσει σωστά: `--cuts=3.2,7.9,...` (δευτ.).
5. **Βίντεο:** η φωνή παίζει ενιαία· οι σκηνές αλλάζουν στα σημεία του `timings.json` και
   τα animations «πέφτουν» πάνω στις λέξεις (`useWordFrame("λέξη", ...)` μέσα στις σκηνές).
   Στο τέλος μπαίνει αυτόματα το λογότυπο.

Χωρίς φωνή, το reel παίζει με εκτιμώμενη διάρκεια, μόνο για προεπισκόπηση.

**ElevenLabs:** τα tags σε αγκύλες (`[calm]`, `[thoughtful]`, `[warm]`) δίνουν ύφος και δεν
εκφωνούνται· στους υπότιτλους αφαιρούνται αυτόματα. Ξένες λέξεις γράφονται `{Google|Γκούγκλ}`:
στους υπότιτλους φαίνεται «Google», στο ElevenLabs πάει «Γκούγκλ» (χωρίς αγγλική προφορά).

## Εξώφυλλα και κείμενα για τα social

Κάθε `script.ts` έχει `cover` (ετικέτα, τίτλος, εικονίδιο), `social` (κείμενα για Instagram,
TikTok, Facebook, YouTube Shorts, LinkedIn) και `hashtags`.

```bash
npm run thumbnails   # εξώφυλλα → content/social/<reel>/thumbnail.jpg
npm run scripts      # κείμενα  → content/social/<reel>/README.md (έτοιμα για αντιγραφή)
```

Τα εξώφυλλα είναι 1080×1920 με το περιεχόμενο στο κέντρο, ώστε να φαίνονται σωστά και στο
πλέγμα του προφίλ.

## Ηχητικά εφέ

Τα εφέ είναι δικά μας (συνθετικά, χωρίς άδειες): `python3 scripts/make-sfx.py` → `public/sfx/*.wav`.

- **Αυτόματα σε κάθε reel:** whoosh σε κάθε αλλαγή σκηνής, κλικ όταν πατάει ο κέρσορας,
  λάμψη στο λογότυπο του τέλους.
- **Κλείσιμο:** λογότυπο + «Κατασκευή ιστοσελίδων για επιχειρήσεις» + υπηρεσίες· τα κείμενα στο `src/brand/brand.ts`.
- **Μέσα στις σκηνές:** `<Sfx name="pop" at={useWordFrame("λέξη", 30)} />`, πληκτρολόγηση με
  `<TypingSfx from={..} to={..} chars={..} />`.
- Διαθέσιμα: `whoosh`, `rise`, `pop`, `tick`, `key1-3`, `click`, `success`, `ding`, `shimmer`, `scan`.
- Εντάσεις στο `src/components/Sfx.tsx` (`SFX`, `SFX_MASTER`). Για να αλλάξεις έναν ήχο,
  αντικατέστησε το `.wav` με το ίδιο όνομα.

## Δομή φακέλων

```
brand/                    πρωτότυπα αρχεία brand (λογότυπο κ.λπ.)
content/ideas.md          πλάνο θεμάτων για reels
content/scripts/          τα σενάρια σε έγγραφα, έτοιμα για ηχογράφηση
content/social/<reel>/    εξώφυλλο + κείμενα ανάρτησης ανά πλατφόρμα
scripts/
  export-scripts.ts       σενάρια → content/scripts/*.md
  split-voice.ts          βρίσκει τα όρια των σκηνών μέσα στη φωνή
  make-sfx.py             φτιάχνει τα ηχητικά εφέ
  generate-voiceover.ts   (προαιρετικό) φωνή μέσω ElevenLabs API
public/                   αρχεία που φορτώνει το βίντεο (staticFile)
  brand/                  λογότυπο για χρήση στα βίντεο
  voices/<reel>/          full.mp3 (η ηχογράφηση) + timings.json (όρια σκηνών)
  sfx/                    ηχητικά εφέ (scripts/make-sfx.py)
  music/  images/         μουσική, εικόνες
src/
  Root.tsx                λίστα όλων των reels
  brand/                  theme.ts (χρώματα, γραμματοσειρά, μεγέθη), Logo.tsx
  components/             επαναχρησιμοποιούμενα: KineticText, BrowserMockup,
                          PhoneMockup, Cursor, Counter, Captions, EndCard, ReelBackground, Sfx
  lib/                    ReelVideo (σύνθεση σκηνών + ήχος + υπότιτλοι), voiceover, types
  reels/<id>/
    script.ts             το κείμενο του αφηγητή ανά σκηνή
    scenes/*.tsx          η «αναπαράσταση» κάθε σκηνής
    Reel.tsx              σύνδεση id σκηνής → component
```

## Νέο reel

1. Αντέγραψε τον φάκελο `src/reels/01-giati-den-se-vriskoun` σε π.χ. `src/reels/02-argo-site`.
2. Άλλαξε το `id` και τις σκηνές στο `script.ts`.
3. Φτιάξε τις σκηνές στο `scenes/` και σύνδεσέ τες στο `Reel.tsx`.
4. Πρόσθεσε το reel στο `src/Root.tsx`.
5. `npm run scripts`, ηχογράφηση, `full.mp3` στο `public/voices/02-argo-site/`, `npm run split -- 02-argo-site`.

Η διάρκεια κάθε σκηνής υπολογίζεται αυτόματα από το mp3 της αφήγησης.
